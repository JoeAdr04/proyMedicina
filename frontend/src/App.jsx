import { useNavigate } from 'react-router-dom';

function App() {
  const navigate = useNavigate();

  function goToRegistrarEvento() {
    navigate('/gestion-eventos');
  }

  function goToRegistrarMateria() {
    navigate('/registrar-materia');
  }

  function goToRegistrarActivo() {
    navigate('/registrar-activo');
  }

  return (
    <div className="page-shell home-page">
      <div className="ambient-backdrop ambient-backdrop-left" />
      <div className="ambient-backdrop ambient-backdrop-right" />
      <main className="app-frame">
        <section className="hero-card home-hero">
          <div>
            <span className="eyebrow">Sistema de Medicina</span>
            <h1>Panel principal</h1>
            <p className="hero-copy">
              Elige el tipo de registro que deseas gestionar. Puedes crear eventos, materias o nuevos activos.
            </p>
          </div>
        </section>
        <section className="home-actions-card">
          <button type="button" className="home-main-action home-event" onClick={goToRegistrarEvento}>
            <span>Registrar evento</span>
            <small>Usa los ambientes seleccionados guardados</small>
          </button>

          <button type="button" className="home-main-action home-materia" onClick={goToRegistrarMateria}>
            <span>Registrar materia</span>
            <small>Con dias (lunes a sabado) y ambiente</small>
          </button>

          <button type="button" className="home-main-action home-activo" onClick={goToRegistrarActivo}>
            <span>Registrar nuevo activo</span>
            <small>Inventario de recursos por ambiente</small>
          </button>
        </section>
      </main>
    </div>
  );
}
export default App;