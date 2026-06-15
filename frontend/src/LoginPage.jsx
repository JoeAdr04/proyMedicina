import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from './images/logo.png';
import { loginUsuario } from './services/usuariosService';

function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = await loginUsuario({ identifier: identifier.trim(), contrasena });
      const token = payload.token;
      if (token) {
        localStorage.setItem('authToken', token);
        localStorage.setItem('authUser', JSON.stringify(payload.usuario || {}));
        navigate('/panel');
      } else {
        setError('Token no recibido.');
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesion');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell login-page">
      <div className="ambient-backdrop ambient-backdrop-left" />
      <div className="ambient-backdrop ambient-backdrop-right" />
      <main className="login-stage">
        <section className="login-card">
          <div className="login-logo-badge">
            <img src={logo} alt="Sistema de Medicina" />
          </div>

          <div className="login-heading">
            <span className="eyebrow">Inicio de sesion</span>
            <h1>Accede a tu cuenta</h1>
            <p className="hero-copy">Ingresa con tu correo o telefono y la contraseña.</p>
          </div>

          <form className="event-form single-column-form login-form" onSubmit={handleSubmit}>
            <label>
              Correo o Telefono
              <input type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
            </label>

            <label className="password-field">
              <div className="password-label-row">
                <span>Contraseña</span>
                
              </div>
              <div className="password-input-wrap">
                <input type={showPassword ? 'text' : 'password'} value={contrasena} onChange={(e) => setContrasena(e.target.value)} required />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={showPassword}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    {showPassword ? (
                      <>
                        <path d="M3.53 2.47 2.47 3.53l3.2 3.2C4.06 8.38 2.56 10.17 1.5 12c1.95 3.56 5.8 7.5 10.5 7.5 1.86 0 3.58-.45 5.12-1.2l3.35 3.35 1.06-1.06-18-18Zm8.97 15.03c-3.74 0-6.96-3.02-8.66-5.5.87-1.26 2.11-2.8 3.74-4.08l1.92 1.92a3 3 0 0 0 3.76 3.76l1.76 1.76a6.5 6.5 0 0 1-2.52.14Zm.01-10.5a3 3 0 0 0-2.08.83l1.5 1.5a1 1 0 0 1 1.18 1.18l1.5 1.5A3 3 0 0 0 12.5 7Z" />
                        <path d="M12 5.5c4.7 0 8.55 3.94 10.5 7.5a18.46 18.46 0 0 1-2.41 3.37l-1.15-1.15c.68-.72 1.29-1.51 1.82-2.38C18.94 10.2 15.9 7 12 7c-.74 0-1.46.09-2.15.27L8.58 5.99C9.64 5.68 10.79 5.5 12 5.5Z" />
                      </>
                    ) : (
                      <>
                        <path d="M12 5.5c4.7 0 8.55 3.94 10.5 7.5-1.95 3.56-5.8 7.5-10.5 7.5S3.45 16.56 1.5 13c1.95-3.56 5.8-7.5 10.5-7.5Zm0 2c-3.6 0-6.61 2.95-8.27 5.5C5.39 15.55 8.4 18.5 12 18.5s6.61-2.95 8.27-5.5C18.61 10.45 15.6 7.5 12 7.5Zm0 1.5A3.5 3.5 0 1 1 12 16a3.5 3.5 0 0 1 0-7Z" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
            </label>

            {error && <p className="event-error">{error}</p>}

            <div className="result-actions login-actions">
              <button type="submit" className="action-btn action-register" disabled={loading}>
                {loading ? 'Ingresando...' : 'Iniciar sesion'}
              </button>

              <button type="button" className="action-btn action-clear" onClick={() => navigate('/registrar-usuario')}>
                Registrar
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default LoginPage;
