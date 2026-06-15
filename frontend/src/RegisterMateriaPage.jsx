import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listAmbientes } from './services/ambientesService';
import { createMateria } from './services/eventosService';
import { getDefaultEndTimeFromStart } from './utils/dateTime';

const WEEK_DAYS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];
const DAY_TONES = ['blue', 'rose', 'emerald', 'amber', 'violet', 'slate'];

function RegisterMateriaPage() {
  const navigate = useNavigate();
  const [ambientes, setAmbientes] = useState([]);
  const [loadingAmbientes, setLoadingAmbientes] = useState(true);
  const [formValues, setFormValues] = useState({
    nombre: '',
    docente: '',
    dias: [],
    hora_inicio: '',
    hora_fin: '',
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

  function handleHoraInicioChange(value) {
    setFormValues((current) => ({
      ...current,
      hora_inicio: value,
      hora_fin: value ? getDefaultEndTimeFromStart(value) : ''
    }));
  }

  function toggleDay(day) {
    setFormValues((current) => {
      const isSelected = current.dias.includes(day);

      if (isSelected) {
        return { ...current, dias: current.dias.filter((item) => item !== day) };
      }

      if (current.dias.length >= 2) {
        return current;
      }

      return { ...current, dias: [...current.dias, day] };
    });
  }

  function validateForm() {
    if (!formValues.nombre.trim()) {
      return 'El nombre de la materia es obligatorio.';
    }

    if (!formValues.id_ambiente) {
      return 'Debes seleccionar un ambiente.';
    }

    if (!formValues.dias.length) {
      return 'Selecciona al menos un dia.';
    }

    if (formValues.dias.length > 2) {
      return 'La materia puede tener maximo 2 dias.';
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
      const payload = await createMateria({
        nombre: formValues.nombre.trim(),
        docente: formValues.docente.trim() || null,
        dias: formValues.dias,
        hora_inicio: formValues.hora_inicio || null,
        hora_fin: formValues.hora_fin || null,
        id_ambiente: Number(formValues.id_ambiente)
      });

      setResult({
        status: 'success',
        message: payload.message || 'Materia registrada con exito.',
        data: payload
      });
    } catch (error) {
      setResult({ status: 'error', message: error.message || 'Error al registrar la materia.', data: null });
    } finally {
      setSubmitting(false);
    }
  }

  function goHome() {
    navigate('/');
  }

  function goToGestion() {
    navigate('/');
  }

  return (
    <div className="page-shell">
      <main className="app-frame">
        <section className="hero-card event-hero">
          <div>
            <span className="eyebrow">Registro de Materia</span>
            <h1>Crear nueva materia</h1>
            <p className="hero-copy">
              Registra materias de lunes a sabado, con un maximo de 2 dias por materia y un ambiente asignado.
            </p>
          </div>
        </section>

        {result.status === 'success' ? (
          <section className="result-card success">
            <h2>Materia creada con exito</h2>
            <p>{result.message}</p>
            <p>Id materia: {result.data?.materia?.id_materia}</p>
            <div className="result-actions">
              <button type="button" className="action-btn action-events" onClick={goToGestion}>
                Volver al listado
              </button>
              <button type="button" className="action-btn action-register" onClick={goHome}>
                Ir al inicio
              </button>
            </div>
          </section>
        ) : (
          <section className="event-card">
            <h2>Formulario de materia</h2>
            <form className="event-form" onSubmit={handleSubmit}>
              <label>
                Nombre de la materia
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

              <fieldset className="days-fieldset">
                <legend>Dias (maximo 2)</legend>
                <div className="days-schedule-layout">
                  <div className="days-grid">
                    {WEEK_DAYS.map((day, index) => {
                      const checked = formValues.dias.includes(day);
                      const disableNewSelection = !checked && formValues.dias.length >= 2;

                      return (
                        <label
                          key={day}
                          className={`day-option day-option-${DAY_TONES[index]} ${checked ? 'active' : ''} ${disableNewSelection ? 'disabled' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDay(day)}
                            disabled={disableNewSelection}
                          />
                          <span className="day-option-chip">
                            <span className="day-option-dot" aria-hidden="true" />
                            <span>{day}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="schedule-time-panel">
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
                  </div>
                </div>
              </fieldset>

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

              {result.status === 'error' && <p className="event-error">{result.message}</p>}

              <div className="result-actions">
                <button type="button" className="action-btn action-clear" onClick={goToGestion}>
                  Cancelar
                </button>
                <button type="submit" className="action-btn action-register" disabled={submitting || loadingAmbientes}>
                  {submitting ? 'Guardando...' : 'Guardar materia'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

export default RegisterMateriaPage;
