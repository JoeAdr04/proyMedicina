function App() {
  function goToRegistrarEvento() {
    window.location.href = '/gestion-eventos';
  }
  function goToRegistrarMateria() {
    window.location.href = '/registrar-materia';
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
              Elige el tipo de registro que deseas gestionar. Puedes crear eventos o registrar materias.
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
        </section>
      </main>
    </div>
  );
}
export default App;