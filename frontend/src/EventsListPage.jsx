import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listEventos } from './services/eventosService';

function formatDate(value) {
  if (!value) {
    return 'Sin fecha';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function formatTime(value) {
  if (!value) {
    return '--:--';
  }

  return String(value).slice(0, 5);
}

function formatVenues(event) {
  if (event.ambientes && String(event.ambientes).trim().length > 0) {
    return event.ambientes;
  }

  if (Array.isArray(event.ambiente_ids) && event.ambiente_ids.length > 0) {
    return `Ambientes: ${event.ambiente_ids.join(', ')}`;
  }

  return 'Sin ambientes asociados';
}

function EventsListPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      try {
        setLoading(true);
        setError('');

        const payload = await listEventos();
        if (active) {
          setEvents(payload);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'No se pudo cargar la lista de eventos.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      active = false;
    };
  }, []);

  const totalEvents = useMemo(() => events.length, [events]);

  function goBack() {
    navigate('/gestion-eventos');
  }

  return (
    <div className="page-shell">
      <main className="app-frame events-page">
        <section className="hero-card events-hero">
          <div>
            <span className="eyebrow">Eventos</span>
            <h1>Todos los eventos</h1>
            
          </div>

          <div className="hero-stats">
            <div>
              <strong>{totalEvents}</strong>
              <span>eventos cargados</span>
            </div>
            <div>
            </div>
              <button type="button" className="action-btn action-clear" onClick={goBack}>
            Volver al listado
          </button>
            
          </div>
        </section>

        <section className="content-card events-card">
          {loading && <div className="state-box">Cargando eventos...</div>}

          {!loading && error && <div className="state-box error">{error}</div>}

          {!loading && !error && events.length === 0 && <div className="state-box">No hay eventos registrados.</div>}

          {!loading && !error && events.length > 0 && (
            <div className="events-list">
              {events.map((event) => (
                <article key={event.id_evento} className="event-item-card">
                  <div className="event-item-main">
                    <div>
                      <span className="event-item-date">{formatDate(event.dia)}</span>
                      <h2>{event.nombre}</h2>
                    </div>

                    <div className="event-item-meta">
                      <span>
                        {formatTime(event.hora_inicio)} - {formatTime(event.hora_fin)}
                      </span>
                      <span>{event.docente || 'Sin docente'}</span>
                    </div>
                  </div>

                  <p className="event-item-venues">{formatVenues(event)}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default EventsListPage;