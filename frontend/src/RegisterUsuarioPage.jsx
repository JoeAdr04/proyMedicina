import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUsuario } from './services/usuariosService';

function RegisterUsuarioPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ paterno: '', materno: '', nombre: '', telefono: '', correo: '', contrasena: '', rol: 'docente' });
  const [repeatPassword, setRepeatPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState({ status: 'idle', message: '' });

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setResult({ status: 'idle', message: '' });
    // validate password match
    if (String(form.contrasena) !== String(repeatPassword)) {
      setResult({ status: 'error', message: 'Las contraseñas no coinciden.' });
      setLoading(false);
      return;
    }
    try {
      const payload = await registerUsuario(form);
      setResult({ status: 'success', message: payload.message || 'Usuario registrado.' });
      setForm({ paterno: '', materno: '', nombre: '', telefono: '', correo: '', contrasena: '', rol: 'docente' });
    } catch (err) {
      setResult({ status: 'error', message: err.message || 'Error al registrar.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <main className="app-frame">
        <section className="hero-card event-hero">
          <div>
            <span className="eyebrow">Registro de usuario</span>
            <h1>Crear cuenta</h1>
            <p className="hero-copy">Registra un usuario administrativo o docente.</p>
          </div>
        </section>

        <section className="event-card">
          <h2>Formulario</h2>
          {result.status === 'success' ? (
            <div className="result-card success">
              <h2>Registro exitoso</h2>
              <p>{result.message}</p>
              <div className="result-actions">
                <button type="button" className="action-btn action-events" onClick={() => navigate('/login')}>
                  Ir a login
                </button>
              </div>
            </div>
          ) : (
            <form className="event-form single-column-form" onSubmit={handleSubmit}>
              <label>
                Paterno
                <input type="text" value={form.paterno} onChange={(e) => updateField('paterno', e.target.value)} required />
              </label>

              <label>
                Materno
                <input type="text" value={form.materno} onChange={(e) => updateField('materno', e.target.value)} required />
              </label>

              <label>
                Nombre
                <input type="text" value={form.nombre} onChange={(e) => updateField('nombre', e.target.value)} required />
              </label>

              <label>
                Telefono
                <input type="text" value={form.telefono} onChange={(e) => updateField('telefono', e.target.value)} />
              </label>

              <label className="full-width">
                Correo
                <input type="email" value={form.correo} onChange={(e) => updateField('correo', e.target.value)} required />
              </label>

              <label>
                Contraseña
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.contrasena}
                  onChange={(e) => updateField('contrasena', e.target.value)}
                  required
                />
              </label>

              <label>
                Repetir contraseña
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  required
                />
              </label>

              <label className="full-width" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
                <span>Mostrar contraseña</span>
              </label>

              {repeatPassword && form.contrasena !== repeatPassword && (
                <p className="event-error">Las contraseñas no coinciden.</p>
              )}

              <label>
                Rol
                <select value={form.rol} onChange={(e) => updateField('rol', e.target.value)}>
                  <option value="administrativo">administrativo</option>
                  <option value="docente">docente</option>
                </select>
              </label>

              {result.status === 'error' && <p className="event-error">{result.message}</p>}

              <div className="result-actions">
                <button type="submit" className="action-btn action-register" disabled={loading}>
                  {loading ? 'Registrando...' : 'Registrar'}
                </button>

                <button type="button" className="action-btn action-clear" onClick={() => navigate('/login')}>
                  Ir a login
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

export default RegisterUsuarioPage;
