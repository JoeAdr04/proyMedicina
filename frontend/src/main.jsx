import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import App from './App';
import EventsListPage from './EventsListPage';
import RegisterEventPage from './RegisterEventPage';
import RegisterMateriaPage from './RegisterMateriaPage';
import RegisterActivoPage from './RegisterActivoPage';
import LoginPage from './LoginPage';
import RegisterUsuarioPage from './RegisterUsuarioPage';
import EventManagementPage from './EventManagementPage';
import WeeklySchedulePage from './WeeklySchedulePage';
import AmbientesHorariosPage from './AmbientesHorariosPage';
import ProtectedLayout from './components/ProtectedLayout';
import './styles.css';

function getAuthToken() {
  return localStorage.getItem('authToken');
}

function getAuthRole() {
  try {
    const user = JSON.parse(localStorage.getItem('authUser') || '{}');
    return String(user?.rol || '').toLowerCase();
  } catch {
    return '';
  }
}

function RequireAuth({ children }) {
  return getAuthToken() ? children : <Navigate to="/login" replace />;
}

function RequireRole({ allowedRoles, children }) {
  const role = getAuthRole();
  return allowedRoles.includes(role) ? children : <Navigate to="/panel" replace />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route
          path="/panel"
          element={
            <RequireAuth>
              <ProtectedLayout>
                <App />
              </ProtectedLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/gestion-eventos"
          element={
            <RequireAuth>
              <RequireRole allowedRoles={['administrativo']}>
                <ProtectedLayout>
                  <EventManagementPage />
                </ProtectedLayout>
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/eventos"
          element={
            <RequireAuth>
              <ProtectedLayout>
                <EventsListPage />
              </ProtectedLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/registrar-evento"
          element={
            <RequireAuth>
              <RequireRole allowedRoles={['administrativo']}>
                <ProtectedLayout>
                  <RegisterEventPage />
                </ProtectedLayout>
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/registrar-materia"
          element={
            <RequireAuth>
              <RequireRole allowedRoles={['docente']}>
                <ProtectedLayout>
                  <RegisterMateriaPage />
                </ProtectedLayout>
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/registrar-activo"
          element={
            <RequireAuth>
              <RequireRole allowedRoles={['administrativo']}>
                <ProtectedLayout>
                  <RegisterActivoPage />
                </ProtectedLayout>
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registrar-usuario" element={<RegisterUsuarioPage />} />
        <Route
          path="/horario-semanal"
          element={
            <RequireAuth>
              <ProtectedLayout>
                <WeeklySchedulePage />
              </ProtectedLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/ambientes-horarios"
          element={
            <RequireAuth>
              <RequireRole allowedRoles={['docente']}>
                <ProtectedLayout>
                  <AmbientesHorariosPage />
                </ProtectedLayout>
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
