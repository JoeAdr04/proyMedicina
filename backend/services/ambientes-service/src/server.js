const express = require('express');
const dotenv = require('dotenv');
const { createPool } = require('@proymedicina/shared');

dotenv.config({ path: require('path').resolve(__dirname, '../../../.env') });

const app = express();
const port = Number(process.env.AMBIENTES_SERVICE_PORT || 3002);
const pool = createPool();

const WEEKDAY_LABELS = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];
const WEEKDAY_KEYS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const DISPLAY_START_HOUR = 7;
const DISPLAY_END_HOUR = 22;

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatDateOnly(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateOnly(value) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
  }

  const rawValue = String(value);
  const dateText = rawValue.includes('T') ? rawValue.slice(0, 10) : rawValue;
  const parts = dateText.split('-').map((part) => Number(part));
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) {
    return null;
  }

  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

function getWeekRange(referenceValue) {
  const referenceDate = parseDateOnly(referenceValue) || new Date();
  const dayOffset = (referenceDate.getDay() + 6) % 7;
  const start = new Date(referenceDate);
  start.setDate(referenceDate.getDate() - dayOffset);

  const end = new Date(start);
  end.setDate(start.getDate() + 5);

  return { start, end };
}

function getWeekdayIndex(dateValue) {
  const date = parseDateOnly(dateValue);
  if (!date) {
    return null;
  }

  const day = date.getDay();
  if (day === 0 || day > 6) {
    return null;
  }

  return day - 1;
}

function parseTimeToMinutes(timeValue) {
  if (!timeValue) {
    return Number.MAX_SAFE_INTEGER;
  }

  const [hours, minutes] = String(timeValue).split(':').map((part) => Number(part));
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) {
    return Number.MAX_SAFE_INTEGER;
  }

  return hours * 60 + minutes;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseBooleanInput(value, fallback = true) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (value === undefined || value === null) {
    return fallback;
  }

  if (typeof value === 'number') {
    if (value === 1) {
      return true;
    }

    if (value === 0) {
      return false;
    }
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }

    if (normalized === 'false' || normalized === '0') {
      return false;
    }
  }

  return fallback;
}

function buildDayBuckets(startDate) {
  return WEEKDAY_LABELS.map((label, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);

    return {
      key: WEEKDAY_KEYS[index],
      label,
      fecha: formatDateOnly(date),
      items: []
    };
  });
}

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, service: 'ambientes-service', db: 'up' });
  } catch (error) {
    res.status(500).json({ ok: false, service: 'ambientes-service', db: 'down', error: error.message });
  }
});

app.get('/ambientes', async (_req, res) => {
  const query = 'SELECT id, nombre, capacidad, area, tipo FROM public.ambiente ORDER BY id DESC LIMIT 100';
  const { rows } = await pool.query(query);
  res.json(rows);
});

app.get('/activos', async (_req, res) => {
  try {
    const query = `
      SELECT
        ac.id,
        ac.nombre,
        ac.descripcion,
        ac.tipo,
        ac.estado,
        ac.id_ambiente,
        am.nombre AS ambiente_nombre,
        am.area AS ambiente_area
      FROM public.activo ac
      LEFT JOIN public.ambiente am ON am.id = ac.id_ambiente
      ORDER BY ac.id DESC
      LIMIT 300
    `;

    const { rows } = await pool.query(query);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.get('/ambientes/:id/activos', async (req, res) => {
  const ambienteId = Number(req.params.id);

  if (!Number.isInteger(ambienteId) || ambienteId <= 0) {
    return res.status(400).json({ ok: false, error: 'El ambiente no es valido.' });
  }

  try {
    const { rows } = await pool.query(
      `
        SELECT id, nombre, tipo, estado
        FROM public.activo
        WHERE id_ambiente = $1
        ORDER BY tipo ASC, nombre ASC
      `,
      [ambienteId]
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.post('/activos', async (req, res) => {
  const { nombre, descripcion, tipo, id_ambiente: idAmbienteRaw, estado: estadoRaw } = req.body || {};
  const idAmbiente = Number(idAmbienteRaw);

  if (!isNonEmptyString(nombre)) {
    return res.status(400).json({ ok: false, error: 'El nombre del activo es obligatorio.' });
  }

  if (!isNonEmptyString(descripcion)) {
    return res.status(400).json({ ok: false, error: 'La descripcion del activo es obligatoria.' });
  }

  if (!isNonEmptyString(tipo)) {
    return res.status(400).json({ ok: false, error: 'El tipo del activo es obligatorio.' });
  }

  if (!Number.isInteger(idAmbiente) || idAmbiente <= 0) {
    return res.status(400).json({ ok: false, error: 'Debes seleccionar un ambiente valido.' });
  }

  const estado = parseBooleanInput(estadoRaw, true);

  try {
    const ambienteExists = await pool.query('SELECT id FROM public.ambiente WHERE id = $1', [idAmbiente]);
    if (!ambienteExists.rowCount) {
      return res.status(404).json({ ok: false, error: 'No se encontro el ambiente seleccionado.' });
    }

    const result = await pool.query(
      `
        INSERT INTO public.activo (nombre, descripcion, tipo, estado, id_ambiente)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, nombre, descripcion, tipo, estado, id_ambiente
      `,
      [nombre.trim(), descripcion.trim(), tipo.trim(), estado, idAmbiente]
    );

    return res.status(201).json({
      ok: true,
      message: 'Activo registrado con exito.',
      activo: result.rows[0]
    });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.get('/ambientes/:id/horario-semanal', async (req, res) => {
  const ambienteId = Number(req.params.id);

  if (!Number.isInteger(ambienteId) || ambienteId <= 0) {
    return res.status(400).json({ ok: false, error: 'El ambiente no es valido.' });
  }

  const { fecha } = req.query;
  const weekRange = getWeekRange(fecha);
  const startDate = weekRange.start;
  const endDate = weekRange.end;

  try {
    const ambienteResult = await pool.query(
      'SELECT id, nombre, capacidad, area, tipo FROM public.ambiente WHERE id = $1',
      [ambienteId]
    );

    if (!ambienteResult.rowCount) {
      return res.status(404).json({ ok: false, error: 'No se encontro el ambiente.' });
    }

    const materiasResult = await pool.query(
      `
        SELECT id_materia, nombre, docente, dias, hora_inicio, hora_fin
        FROM public.materia
        WHERE id_ambiente = $1
        ORDER BY id_materia DESC
      `,
      [ambienteId]
    );

    const eventosResult = await pool.query(
      `
        SELECT e.id_evento, e.nombre, e.docente, e.dia, e.hora_inicio, e.hora_fin
        FROM public.evento e
        INNER JOIN public.evento_ambiente ea ON ea.id_evento = e.id_evento
        WHERE ea.id_ambiente = $1
          AND e.dia BETWEEN $2::date AND $3::date
        ORDER BY e.dia ASC, e.hora_inicio ASC, e.id_evento ASC
      `,
      [ambienteId, formatDateOnly(startDate), formatDateOnly(endDate)]
    );

    const dayBuckets = buildDayBuckets(startDate);

    for (const materia of materiasResult.rows) {
      const rawDays = Array.isArray(materia.dias) ? materia.dias : [];
      const normalizedDays = rawDays
        .map((day) => normalizeText(day))
        .filter((day) => WEEKDAY_KEYS.includes(day));

      for (const dayKey of normalizedDays) {
        const dayIndex = WEEKDAY_KEYS.indexOf(dayKey);
        if (dayIndex < 0) {
          continue;
        }

        dayBuckets[dayIndex].items.push({
          tipo: 'materia',
          origen: 'materia',
          id: materia.id_materia,
          nombre: materia.nombre,
          docente: materia.docente,
          hora_inicio: materia.hora_inicio,
          hora_fin: materia.hora_fin,
          dia: dayBuckets[dayIndex].label,
          fecha: dayBuckets[dayIndex].fecha
        });
      }
    }

    for (const evento of eventosResult.rows) {
      const dayIndex = getWeekdayIndex(evento.dia);
      if (dayIndex === null) {
        continue;
      }

      dayBuckets[dayIndex].items.push({
        tipo: 'evento',
        origen: 'evento',
        id: evento.id_evento,
        nombre: evento.nombre,
        docente: evento.docente,
        hora_inicio: evento.hora_inicio,
        hora_fin: evento.hora_fin,
        dia: dayBuckets[dayIndex].label,
        fecha: dayBuckets[dayIndex].fecha,
        fecha_evento: evento.dia
      });
    }

    for (const bucket of dayBuckets) {
      bucket.items.sort((left, right) => {
        const timeDiff = parseTimeToMinutes(left.hora_inicio) - parseTimeToMinutes(right.hora_inicio);
        if (timeDiff !== 0) {
          return timeDiff;
        }

        return String(left.nombre || '').localeCompare(String(right.nombre || ''));
      });
    }

    return res.json({
      ok: true,
      ambiente: ambienteResult.rows[0],
      rango: {
        inicio: formatDateOnly(startDate),
        fin: formatDateOnly(endDate)
      },
      horario: {
        inicio: `${String(DISPLAY_START_HOUR).padStart(2, '0')}:00`,
        fin: `${String(DISPLAY_END_HOUR).padStart(2, '0')}:00`
      },
      dias: dayBuckets
    });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.listen(port, () => {
  console.log(`ambientes-service running on port ${port}`);
});
