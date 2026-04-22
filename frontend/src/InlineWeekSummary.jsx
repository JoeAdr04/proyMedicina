import { useEffect, useMemo, useState } from 'react';
import { getHorarioSemanal } from './services/ambientesService';

function formatTime(value) {
  return value ? String(value).slice(0, 5) : '--:--';
}

function InlineWeekSummary({ ambienteId }) {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadWeekSummary() {
      if (!ambienteId) {
        if (active) {
          setSchedule(null);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError('');

        const payload = await getHorarioSemanal(ambienteId);

        if (active) {
          setSchedule(payload);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'No se pudo cargar el resumen semanal.');
          setSchedule(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadWeekSummary();
    return () => {
      active = false;
    };
  }, [ambienteId]);
  const days = useMemo(() => {
    if (!schedule?.dias) {
      return [];
    }

    return schedule.dias.map((day) => ({
      ...day,
      items: Array.isArray(day.items) ? day.items : []
    }));
  }, [schedule]);

  if (loading) {
    return <div className="state-box">Cargando resumen semanal...</div>;
  }

  if (error) {
    return <div className="state-box error">{error}</div>;
  }

  if (!schedule) {
    return <div className="state-box">Selecciona un ambiente para ver su semana.</div>;
  }

  return (
    <div className="inline-week-summary">
      <p className="inline-week-range">
        Semana: <strong>{schedule.rango?.inicio}</strong> a <strong>{schedule.rango?.fin}</strong>
      </p>

      <div className="inline-week-grid">
        {days.map((day) => (
          <article key={day.key} className="inline-week-day-card">
            <header>
              <strong>{day.label}</strong>
              <small>{day.fecha}</small>
            </header>

            {day.items.length ? (
              <ul>
                {day.items.map((item) => (
                  <li key={`${item.origen}-${item.id}-${day.key}`}>
                    <span>{formatTime(item.hora_inicio)} - {formatTime(item.hora_fin)}</span>
                    <strong>{item.nombre}</strong>
                    <small>{item.tipo}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="inline-week-empty">Sin actividad</p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export default InlineWeekSummary;