import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listAmbientes } from './services/ambientesService';
import './styles/eventManagement.css';

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function AmbientesHorariosPage() {
  const navigate = useNavigate();
  const [ambientes, setAmbientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAmbientes() {
      try {
        setLoading(true);
        setError('');
        const payload = await listAmbientes();

        if (active) {
          setAmbientes(payload);
        }
      } catch (requestError) {
        if (active) {
          setAmbientes([]);
          setError(requestError.message || 'No se pudieron cargar los ambientes.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAmbientes();

    return () => {
      active = false;
    };
  }, []);

  const sortedAmbientes = useMemo(() => {
    return [...ambientes].sort((left, right) => {
      const leftArea = String(left.area || '').localeCompare(String(right.area || ''));
      if (leftArea !== 0) {
        return leftArea;
      }

      return String(left.nombre || '').localeCompare(String(right.nombre || ''));
    });
  }, [ambientes]);

  function goBack() {
    navigate('/panel');
  }

  function goToHorarioSemanal(ambienteId) {
    const params = new URLSearchParams({ ambiente: String(ambienteId) });
    navigate(`/horario-semanal?${params.toString()}`);
  }

  return (
    <div className="page-shell">
      <div className="ambient-backdrop ambient-backdrop-left" />
      <div className="ambient-backdrop ambient-backdrop-right" />

      <main className="app-frame">
        <section className="hero-card schedule-hero">
          <div>
            <span className="eyebrow">Horarios de ambientes</span>
            <h1>Ver todos los ambientes</h1>
            <p className="hero-copy">
              Selecciona un ambiente para abrir su horario semanal completo.
            </p>
          </div>

          <div className="hero-actions-panel">
            <button type="button" className="action-btn action-clear" onClick={goBack}>
              <span>Volver</span>
              <small>Regresar al panel principal</small>
            </button>
          </div>
        </section>

        <section className="content-card ambientes-list-card">
          {loading && <div className="state-box">Cargando ambientes...</div>}

          {!loading && error && <div className="state-box error">{error}</div>}

          {!loading && !error && !sortedAmbientes.length && (
            <div className="state-box">No hay ambientes registrados.</div>
          )}

          {!loading && !error && sortedAmbientes.length > 0 && (
            <div className="ambient-table ambientes-table-simple" role="table" aria-label="Lista de ambientes">
              <div className="ambient-table-head" role="row">
                <span>Nombre</span>
                <span>Area</span>
                <span>Tipo</span>
                <span>Horario</span>
              </div>

              <ul className="ambient-list ambient-list-scroll">
                {sortedAmbientes.map((ambiente) => (
                  <li key={ambiente.id} className="ambient-row ambientes-row-simple" role="row">
                    <div className="ambient-row-grid ambientes-row-grid-simple">
                      <strong>{ambiente.nombre}</strong>
                      <span>{ambiente.area || 'Sin area definida'}</span>
                      <span className={`type-pill type-${normalizeText(ambiente.tipo) || 'unknown'}`}>
                        {ambiente.tipo || 'sin tipo'}
                      </span>
                      <button
                        type="button"
                        className="ambient-mini-action ambientes-open-schedule"
                        onClick={() => goToHorarioSemanal(ambiente.id)}
                      >
                        Ver horario completo
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AmbientesHorariosPage;
