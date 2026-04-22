const express = require('express');
const dotenv = require('dotenv');
const { createPool } = require('@proymedicina/shared');

dotenv.config({ path: require('path').resolve(__dirname, '../../../.env') });

const app = express();
const port = Number(process.env.EVENTOS_SERVICE_PORT || 3003);
const pool = createPool();
const VALID_MATERIA_DAYS = new Set(['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']);

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, service: 'eventos-service', db: 'up' });
  } catch (error) {
    res.status(500).json({ ok: false, service: 'eventos-service', db: 'down', error: error.message });
  }
});

app.get('/eventos', async (_req, res) => {
  const query = `
    SELECT
      e.id_evento,
      e.nombre,
      e.docente,
      e.dia,
      e.hora_inicio,
      e.hora_fin,
      COALESCE(ARRAY_AGG(DISTINCT ea.id_ambiente ORDER BY ea.id_ambiente), '{}') AS ambiente_ids,
      COALESCE(
        STRING_AGG(DISTINCT a.nombre, ', ' ORDER BY a.nombre),
        ''
      ) AS ambientes
    FROM public.evento e
    LEFT JOIN public.evento_ambiente ea ON ea.id_evento = e.id_evento
    LEFT JOIN public.ambiente a ON a.id = ea.id_ambiente
    GROUP BY e.id_evento, e.nombre, e.docente, e.dia, e.hora_inicio, e.hora_fin
    ORDER BY e.dia ASC NULLS LAST, e.hora_inicio ASC NULLS LAST, e.id_evento ASC
    LIMIT 200
  `;
  const { rows } = await pool.query(query);
  res.json(rows);
});

app.post('/eventos', async (req, res) => {
  const { nombre, docente, dia, hora_inicio, hora_fin, ambienteIds } = req.body || {};

  if (!nombre || !String(nombre).trim()) {
    return res.status(400).json({ ok: false, error: 'El nombre del evento es obligatorio.' });
  }

  if (!Array.isArray(ambienteIds) || ambienteIds.length === 0) {
    return res.status(400).json({ ok: false, error: 'Debes enviar al menos un ambiente.' });
  }

  const normalizedAmbienteIds = Array.from(
    new Set(
      ambienteIds
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value) && value > 0)
    )
  );

  if (!normalizedAmbienteIds.length) {
    return res.status(400).json({ ok: false, error: 'Los IDs de ambientes no son validos.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const insertEventoQuery = `
      INSERT INTO public.evento (nombre, docente, dia, hora_inicio, hora_fin)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id_evento, nombre, docente, dia, hora_inicio, hora_fin
    `;

    const insertEventoValues = [
      String(nombre).trim(),
      docente ? String(docente).trim() : null,
      dia || null,
      hora_inicio || null,
      hora_fin || null
    ];

    const eventoResult = await client.query(insertEventoQuery, insertEventoValues);
    const evento = eventoResult.rows[0];

    await client.query(
      `
        INSERT INTO public.evento_ambiente (id_evento, id_ambiente)
        SELECT $1, UNNEST($2::int[])
      `,
      [evento.id_evento, normalizedAmbienteIds]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      ok: true,
      message: 'Evento registrado correctamente.',
      evento,
      ambienteIds: normalizedAmbienteIds
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ ok: false, error: error.message });
  } finally {
    client.release();
  }
});

app.post('/materias', async (req, res) => {
  const { nombre, docente, dias, hora_inicio, hora_fin, id_ambiente } = req.body || {};

  if (!nombre || !String(nombre).trim()) {
    return res.status(400).json({ ok: false, error: 'El nombre de la materia es obligatorio.' });
  }

  const normalizedDays = Array.isArray(dias)
    ? Array.from(
        new Set(
          dias
            .map((value) => String(value || '').trim().toLowerCase())
            .filter((value) => VALID_MATERIA_DAYS.has(value))
        )
      )
    : [];

  if (!normalizedDays.length) {
    return res.status(400).json({ ok: false, error: 'Debes enviar al menos un dia entre lunes y sabado.' });
  }

  if (normalizedDays.length > 2) {
    return res.status(400).json({ ok: false, error: 'Una materia puede tener maximo 2 dias.' });
  }

  const ambienteId = Number(id_ambiente);
  if (!Number.isInteger(ambienteId) || ambienteId <= 0) {
    return res.status(400).json({ ok: false, error: 'El id_ambiente enviado no es valido.' });
  }

  if ((hora_inicio && !hora_fin) || (!hora_inicio && hora_fin)) {
    return res
      .status(400)
      .json({ ok: false, error: 'Si envias hora_inicio tambien debes enviar hora_fin (y viceversa).' });
  }

  try {
    const ambienteResult = await pool.query('SELECT id FROM public.ambiente WHERE id = $1', [ambienteId]);
    if (!ambienteResult.rows.length) {
      return res.status(400).json({ ok: false, error: 'El ambiente seleccionado no existe.' });
    }

    const insertQuery = `
      INSERT INTO public.materia (nombre, docente, dias, hora_inicio, hora_fin, id_ambiente)
      VALUES ($1, $2, $3::text[], $4, $5, $6)
      RETURNING id_materia, nombre, docente, dias, hora_inicio, hora_fin, id_ambiente
    `;

    const insertValues = [
      String(nombre).trim(),
      docente ? String(docente).trim() : null,
      normalizedDays,
      hora_inicio || null,
      hora_fin || null,
      ambienteId
    ];

    const insertResult = await pool.query(insertQuery, insertValues);

    return res.status(201).json({
      ok: true,
      message: 'Materia registrada correctamente.',
      materia: insertResult.rows[0]
    });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.listen(port, () => {
  console.log(`eventos-service running on port ${port}`);
});
