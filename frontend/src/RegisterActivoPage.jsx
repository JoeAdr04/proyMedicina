import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listAmbientes } from './services/ambientesService';
import { createActivo, listActivos } from './services/activosService';

function RegisterActivoPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('registrar');
  const [ambientes, setAmbientes] = useState([]);
  const [loadingAmbientes, setLoadingAmbientes] = useState(true);
  const [loadingActivos, setLoadingActivos] = useState(false);
  const [activos, setActivos] = useState([]);
  const [formValues, setFormValues] = useState({
    nombre: '',
    descripcion: '',
    tipo: '',
    estado: true,
    id_ambiente: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState({ status: 'idle', message: '', data: null });

  useEffect(() => {
    let active = true;

    async function loadAmbientes() {
      try {
        setLoadingAmbientes(true);
        const payload = await listAmbientes();

        if (active) {
          setAmbientes(payload);
        }
      } catch (error) {
        if (active) {
          setResult({ status: 'error', message: error.message || 'No se pudieron cargar ambientes.', data: null });
          setAmbientes([]);
        }
      } finally {
        if (active) {
          setLoadingAmbientes(false);
        }
      }
    }

    loadAmbientes();

    return () => {
      active = false;
    };
  }, []);

  async function loadActivosData() {
    try {
      setLoadingActivos(true);
      const payload = await listActivos();
      setActivos(payload);
    } catch (error) {
      setResult({ status: 'error', message: error.message || 'No se pudieron cargar los activos.', data: null });
      setActivos([]);
    } finally {
      setLoadingActivos(false);
    }
  }

  useEffect(() => {
    if (viewMode !== 'listar') {
      return;
    }

    loadActivosData();
  }, [viewMode]);

  const ambienteOptions = useMemo(() => {
    return [...ambientes].sort((a, b) => {
      const areaCompare = String(a.area || '').localeCompare(String(b.area || ''));
      if (areaCompare !== 0) {
        return areaCompare;
      }

      return String(a.nombre || '').localeCompare(String(b.nombre || ''));
    });
  }, [ambientes]);

  function updateField(field, value) {
    setFormValues((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setFormValues({
      nombre: '',
      descripcion: '',
      tipo: '',
      estado: true,
      id_ambiente: ''
    });
  }

  function validateForm() {
    if (!formValues.nombre.trim()) {
      return 'El nombre del activo es obligatorio.';
    }

    if (!formValues.descripcion.trim()) {
      return 'La descripcion del activo es obligatoria.';
    }

    if (!formValues.tipo.trim()) {
      return 'El tipo del activo es obligatorio.';
    }

    if (!formValues.id_ambiente) {
      return 'Debes seleccionar un ambiente.';
    }

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setResult({ status: 'error', message: validationError, data: null });
      return;
    }

    setSubmitting(true);
    setResult({ status: 'idle', message: '', data: null });

    try {
      const payload = await createActivo({
        nombre: formValues.nombre.trim(),
        descripcion: formValues.descripcion.trim(),
        tipo: formValues.tipo.trim(),
        estado: Boolean(formValues.estado),
        id_ambiente: Number(formValues.id_ambiente)
      });

      setResult({
        status: 'success',
        message: payload.message || 'Activo registrado con exito.',
        data: payload
      });

      resetForm();
      if (viewMode === 'listar') {
        loadActivosData();
      }
    } catch (error) {
      setResult({ status: 'error', message: error.message || 'Error al registrar el activo.', data: null });
    } finally {
      setSubmitting(false);
    }
  }

  function goHome() {
    navigate('/panel');
  }

  function goToGestion() {
    navigate('/gestion-eventos');
  }

  return (
    <div className="page-shell">
      <main className="app-frame">
        <section className="hero-card event-hero">
          <div>
            <span className="eyebrow">Registro de Activos</span>
            <h1>Activos de ambientes</h1>
            <p className="hero-copy">
              Registra nuevos activos y revisa el listado para conocer a que ambiente pertenece cada uno.
            </p>
          </div>
        </section>

        <section className="event-card activos-options-card">
          <h2>Opciones</h2>
          <div className="activos-options-actions">
            <button
              type="button"
              className={`action-btn action-events ${viewMode === 'registrar' ? 'active-view' : ''}`}
              onClick={() => setViewMode('registrar')}
            >
              <span>Registrar activo</span>
              <small>Formulario de alta</small>
            </button>

            <button
              type="button"
              className={`action-btn action-register ${viewMode === 'listar' ? 'active-view' : ''}`}
              onClick={() => setViewMode('listar')}
            >
              <span>Listar activos</span>
              <small>Ver inventario por ambiente</small>
            </button>
          </div>
        </section>

        {viewMode === 'registrar' && (
          <section className="event-card">
            <h2>Formulario de activo</h2>
            <form className="event-form" onSubmit={handleSubmit}>
              <label>
                Nombre del activo
                <input
                  type="text"
                  value={formValues.nombre}
                  onChange={(e) => updateField('nombre', e.target.value)}
                  required
                />
              </label>

              <label>
                Tipo
                <input
                  type="text"
                  value={formValues.tipo}
                  onChange={(e) => updateField('tipo', e.target.value)}
                  required
                />
              </label>

              <label className="full-width">
                Descripcion
                <input
                  type="text"
                  value={formValues.descripcion}
                  onChange={(e) => updateField('descripcion', e.target.value)}
                  required
                />
              </label>

              <label className="full-width">
                Ambiente
                <select
                  value={formValues.id_ambiente}
                  onChange={(e) => updateField('id_ambiente', e.target.value)}
                  disabled={loadingAmbientes}
                  required
                >
                  <option value="">Selecciona un ambiente</option>
                  {ambienteOptions.map((ambiente) => (
                    <option key={ambiente.id} value={ambiente.id}>
                      {ambiente.area} - {ambiente.nombre}
                    </option>
                  ))}
                </select>
              </label>

              <label className="full-width activo-estado-toggle">
                <input
                  type="checkbox"
                  checked={formValues.estado}
                  onChange={(e) => updateField('estado', e.target.checked)}
                />
                <span>Activo disponible</span>
              </label>

              {result.status === 'error' && <p className="event-error">{result.message}</p>}
              {result.status === 'success' && <p className="event-selected-total">{result.message}</p>}

              <div className="result-actions">
                <button type="submit" className="action-btn action-register" disabled={submitting || loadingAmbientes}>
                  {submitting ? 'Guardando...' : 'Guardar activo'}
                </button>
              </div>
            </form>
          </section>
        )}

        {viewMode === 'listar' && (
          <section className="content-card activos-list-card">
            <div className="inline-schedule-head activos-list-head">
              <div>
                <span className="eyebrow">Inventario</span>
                <h2>Lista de activos</h2>
              </div>

              <button type="button" className="action-btn action-events" onClick={loadActivosData} disabled={loadingActivos}>
                <span>{loadingActivos ? 'Actualizando...' : 'Actualizar lista'}</span>
                <small>Recargar activos</small>
              </button>
            </div>

            {loadingActivos && <div className="state-box">Cargando activos...</div>}

            {!loadingActivos && activos.length === 0 && (
              <div className="state-box">Aun no hay activos registrados.</div>
            )}

            {!loadingActivos && activos.length > 0 && (
              <ul className="activos-list-grid">
                {activos.map((activo) => (
                  <li key={activo.id} className="activos-list-item">
                    <strong>{activo.nombre}</strong>
                    <span>Tipo: {activo.tipo}</span>
                    <span>Estado: {activo.estado ? 'Disponible' : 'No disponible'}</span>
                    <small>
                      Ambiente: {activo.ambiente_nombre || 'Sin ambiente'} ({activo.ambiente_area || 'Sin area'})
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="result-actions">
          <button type="button" className="action-btn action-clear" onClick={goToGestion}>
            Volver a ambientes
          </button>
          <button type="button" className="action-btn action-register" onClick={goHome}>
            Ir al inicio
          </button>
        </section>
      </main>
    </div>
  );
}

export default RegisterActivoPage;
