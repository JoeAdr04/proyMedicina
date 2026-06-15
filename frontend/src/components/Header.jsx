import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { me as meService } from '../services/usuariosService';

export default function Header() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('authUser') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    async function refreshUser() {
      const token = localStorage.getItem('authToken');
      if (!token) return;
      if (!user) {
        try {
          const payload = await meService(token);
          if (payload && payload.ok && payload.usuario) {
            localStorage.setItem('authUser', JSON.stringify(payload.usuario));
            setUser(payload.usuario);
          }
        } catch (e) {
          // If token invalid, force logout
          console.error('Failed to refresh user:', e.message || e);
          handleLogout();
        }
      }
    }

    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleLogout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    navigate('/login');
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <h3>Sistema Medicina</h3>
      </div>
      <div className="header-right">
        {user ? (
          <>
            <span className="header-user">{user.nombre} {user.paterno}</span>
            <button className="action-btn action-clear header-logout" onClick={handleLogout}>Cerrar sesión</button>
          </>
        ) : (
          <button className="action-btn action-clear header-logout" onClick={() => navigate('/login')}>Iniciar sesión</button>
        )}
      </div>
    </header>
  );
}
