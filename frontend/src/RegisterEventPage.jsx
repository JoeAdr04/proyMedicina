import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { listAmbientes } from './services/ambientesService';
import { createEvento } from './services/eventosService';
import { parseAmbienteIdsFromQuery, parseAmbienteIdsFromStorage } from './utils/ambienteSelection';
import { getDefaultEndTimeFromStart, isTimeRangeValid, parseDateKey, parseTimeToMinutes } from './utils/dateTime';

function getInitialFormValues(search) {
  const params = new URLSearchParams(search);
  const dateCandidate = parseDateKey(params.get('dia'));
  const startCandidate = params.get('hora_inicio') || '';
  const endCandidate = params.get('hora_fin') || '';
  const startMinutes = parseTimeToMinutes(startCandidate);
  const endMinutes = parseTimeToMinutes(endCandidate);

  const safeStart = Number.isInteger(startMinutes) ? startCandidate : '';
  const safeEnd = isTimeRangeValid(startMinutes, endMinutes)
    ? endCandidate
    : safeStart
      ? getDefaultEndTimeFromStart(safeStart)
      : '';

  return {
    nombre: '',
    docente: '',
    dia: dateCandidate || '',
    hora_inicio: safeStart,
    hora_fin: safeEnd
  };
}

function RegisterEventPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const ambienteIds = useMemo(() => {
    const fromQuery = parseAmbienteIdsFromQuery(location.search);
    if (fromQuery.length) {
      return fromQuery;
    }

    return parseAmbienteIdsFromStorage();
  }, [location.search]);
  const [ambientesData, setAmbientesData] = useState([]);

  const [formValues, setFormValues] = useState(() => getInitialFormValues(location.search));
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState({ status: 'idle', message: '', data: null });

  useEffect(() => {
    let active = true;

    async function loadAmbientes() {
      try {
        const payload = await listAmbientes();

        if (active) {
          setAmbientesData(payload);
        }
      } catch {
        if (active) {
          setAmbientesData([]);
        }
      }
    }

    loadAmbientes();

    return () => {
      active = false;
    };
  }, []);

  const selectedAmbientes = useMemo(() => {
    if (!ambienteIds.length) {
      return [];
    }

    const ambienteMap = new Map(ambientesData.map((item) => [Number(item.id), item]));

    return ambienteIds.map((id) => {
      const ambiente = ambienteMap.get(id);
      if (!ambiente) {
        return { id, nombre: `ID ${id}`, capacidad: 0 };
      }

      return {
        id,
        nombre: ambiente.nombre || `ID ${id}`,
        capacidad: Number(ambiente.capacidad) || 0
      };
    });
  }, [ambienteIds, ambientesData]);

  const selectedCapacityTotal = useMemo(
    () => selectedAmbientes.reduce((sum, ambiente) => sum + ambiente.capacidad, 0),
    [selectedAmbientes]
  );

  function updateField(field, value) {
    setFormValues((current) => ({ ...current, [field]: value }));
  }

  function handleHoraInicioChange(value) {
    setFormValues((current) => ({
      ...current,
      hora_inicio: value,
      hora_fin: value ? getDefaultEndTimeFromStart(value) : ''
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!ambienteIds.length) {
      setResult({ status: 'error', message: 'No hay ambientes seleccionados.', data: null });
      return;
    }

    setSubmitting(true);
    setResult({ status: 'idle', message: '', data: null });

    try {
      const payload = await createEvento({
        ...formValues,
        ambienteIds
      });

      setResult({
        status: 'success',
        message: payload.message || 'Evento creado con exito.',
        data: payload
      });
    } catch (error) {
      setResult({
        status: 'error',
        message: error.message || 'Error al registrar el evento.',
        data: null
      });
    } finally {
      setSubmitting(false);
    }
  }

  function goBackToAmbientes() {
    navigate('/gestion-eventos');
  }

  return (
    <div className="page-shell">
      <main className="app-frame">
        <section className="hero-card event-hero">
          <div>
            <span className="eyebrow">Registro de Evento</span>
            <h1>Crear nuevo evento</h1>
            <p className="hero-copy">Completa el formulario para registrar el evento en los ambientes seleccionados.</p>
          </div>
        </section>

        <section className="event-card">
          <h2>Ambientes seleccionados</h2>
          {ambienteIds.length ? (
            <>
              <div className="selected-chips">
                {selectedAmbientes.map((ambiente) => (
                  <span key={ambiente.id} className="chip">{ambiente.nombre}</span>
                ))}
              </div>
              <p className="event-selected-total">Capacidad total seleccionada: {selectedCapacityTotal}</p>
            </>
          ) : (
            <p className="event-warning">No hay ambientes seleccionados. Vuelve y selecciona al menos uno.</p>
          )}
        </section>

        {result.status === 'success' ? (
          <section className="result-card success">
            <h2>Evento creado con exito</h2>
            <p>{result.message}</p>
            <p>Id evento: {result.data?.evento?.id_evento}</p>
            <div className="result-actions">
              <button type="button" className="action-btn action-register" onClick={goBackToAmbientes}>
                Volver a ambientes
              </button>
            </div>
          </section>
        ) : (
          <section className="event-card">
            <h2>Formulario de evento</h2>
            <form className="event-form" onSubmit={handleSubmit}>
              <label>
                Nombre del evento
                <input
                  type="text"
                  value={formValues.nombre}
                  onChange={(e) => updateField('nombre', e.target.value)}
                  required
                />
              </label>

              <label>
                Docente
                <input
                  type="text"
                  value={formValues.docente}
                  onChange={(e) => updateField('docente', e.target.value)}
                />
              </label>

              <label>
                Dia
                <input
                  type="date"
                  value={formValues.dia}
                  onChange={(e) => updateField('dia', e.target.value)}
                />
              </label>

              <label>
                Hora inicio
                <input
                  type="time"
                  value={formValues.hora_inicio}
                  onChange={(e) => handleHoraInicioChange(e.target.value)}
                />
              </label>

              <label>
                Hora fin
                <input
                  type="time"
                  value={formValues.hora_fin}
                  onChange={(e) => updateField('hora_fin', e.target.value)}
                />
              </label>

              {result.status === 'error' && <p className="event-error">{result.message}</p>}

              <div className="result-actions">
                <button type="button" className="action-btn action-clear" onClick={goBackToAmbientes}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="action-btn action-register"
                  disabled={submitting || !ambienteIds.length}
                >
                  {submitting ? 'Guardando...' : 'Guardar evento'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

export default RegisterEventPage;
