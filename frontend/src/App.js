import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [aulas, setAulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nuevaAula, setNuevaAula] = useState({
    nombre: '',
    capacidad: '',
    tipo: 'Teoría'
  });

  useEffect(() => {
    cargarAulas();
  }, []);

  const cargarAulas = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/aulas');
      const data = await response.json();
      setAulas(data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar aulas:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/aulas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: nuevaAula.nombre,
          capacidad: parseInt(nuevaAula.capacidad),
          tipo: nuevaAula.tipo
        }),
      });
      
      if (response.ok) {
        setNuevaAula({ nombre: '', capacidad: '', tipo: 'Teoría' });
        cargarAulas();
      }
    } catch (error) {
      console.error('Error al crear aula:', error);
    }
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>🏥 Sistema de Gestión de Aulas y Laboratorios</h1>
        <p>Facultad de Medicina</p>
      </header>

      <div className="container">
        <div className="form-section">
          <h2>Agregar Nueva Aula/Laboratorio</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nombre:</label>
              <input
                type="text"
                value={nuevaAula.nombre}
                onChange={(e) => setNuevaAula({ ...nuevaAula, nombre: e.target.value })}
                required
                placeholder="Ej: Aula 101"
              />
            </div>
            <div className="form-group">
              <label>Capacidad:</label>
              <input
                type="number"
                value={nuevaAula.capacidad}
                onChange={(e) => setNuevaAula({ ...nuevaAula, capacidad: e.target.value })}
                required
                min="1"
                placeholder="Ej: 40"
              />
            </div>
            <div className="form-group">
              <label>Tipo:</label>
              <select
                value={nuevaAula.tipo}
                onChange={(e) => setNuevaAula({ ...nuevaAula, tipo: e.target.value })}
              >
                <option value="Teoría">Teoría</option>
                <option value="Laboratorio">Laboratorio</option>
                <option value="Anfiteatro">Anfiteatro</option>
              </select>
            </div>
            <button type="submit" className="btn-submit">Agregar Aula</button>
          </form>
        </div>

        <div className="aulas-section">
          <h2>Aulas y Laboratorios Registrados</h2>
          <div className="aulas-grid">
            {aulas.map((aula) => (
              <div key={aula.id} className="aula-card">
                <h3>{aula.nombre}</h3>
                <p><strong>Tipo:</strong> {aula.tipo}</p>
                <p><strong>Capacidad:</strong> {aula.capacidad} personas</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
