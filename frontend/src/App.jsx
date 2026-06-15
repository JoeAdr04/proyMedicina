import { useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

function App() {
  const navigate = useNavigate();
  const authUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('authUser') || '{}');
    } catch {
      return {};
    }
  }, []);
  const role = String(authUser?.rol || '').toLowerCase();
  const isAdministrativo = role === 'administrativo';
  const isDocente = role === 'docente';

  if (!localStorage.getItem('authToken')) {
    return <Navigate to="/login" replace />;
  }

  function goToRegistrarEvento() {
    navigate('/gestion-eventos');
  }

  function goToRegistrarMateria() {
    navigate('/registrar-materia');
  }

  function goToRegistrarActivo() {
    navigate('/registrar-activo');
  }

  function goToEventos() {
    navigate('/eventos');
  }

  function goToAmbientesHorarios() {
    navigate('/ambientes-horarios');
  }

  function handleLogout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    navigate('/login');
  }

  return (
    <div className="page-shell home-page">
      <div className="ambient-backdrop ambient-backdrop-left" />
      <div className="ambient-backdrop ambient-backdrop-right" />
      <main className="app-frame">
        <section className="hero-card home-hero">
          <div>
            <h1>Panel principal</h1>
            <span className="eyebrow">Selecciona una de la opciones</span>
          </div>
        </section>
        <section className="home-actions-card">
          {isAdministrativo && (
            <button type="button" className="home-main-action home-event" onClick={goToRegistrarEvento}>
              <span>Registrar evento</span>
              <small>Usa los ambientes seleccionados guardados</small>
            </button>
          )}

          {isDocente && (
            <button type="button" className="home-main-action home-materia" onClick={goToRegistrarMateria}>
              <span>Registrar materia</span>
              <small>Con dias (lunes a sabado) y ambiente</small>
            </button>
          )}

          {isAdministrativo && (
            <button type="button" className="home-main-action home-activo" onClick={goToRegistrarActivo}>
              <span>Registrar nuevo activo</span>
              <small>Inventario de recursos por ambiente</small>
            </button>
          )}

          <button type="button" className="home-main-action home-login" onClick={goToEventos}>
            <span>Ver todos los eventos</span>
            <small>Consulta el listado general</small>
          </button>

          <button type="button" className="home-main-action home-schedule" onClick={goToAmbientesHorarios}>
              <span>Ver todos los ambientes</span>
              <small>Abre la lista sin filtros y luego el horario completo</small>
          </button>

          {!isAdministrativo && !isDocente && (
            <p className="event-error">Tu usuario no tiene un rol habilitado para registrar.</p>
          )}
        </section>

        
      </main>
    </div>
  );
}
export default App;