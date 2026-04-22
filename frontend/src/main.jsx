import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import App from './App';
import EventsListPage from './EventsListPage';
import RegisterEventPage from './RegisterEventPage';
import RegisterMateriaPage from './RegisterMateriaPage';
import RegisterActivoPage from './RegisterActivoPage';
import EventManagementPage from './EventManagementPage';
import WeeklySchedulePage from './WeeklySchedulePage';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/gestion-eventos" element={<EventManagementPage />} />
        <Route path="/eventos" element={<EventsListPage />} />
        <Route path="/registrar-evento" element={<RegisterEventPage />} />
        <Route path="/registrar-materia" element={<RegisterMateriaPage />} />
        <Route path="/registrar-activo" element={<RegisterActivoPage />} />
        <Route path="/horario-semanal" element={<WeeklySchedulePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
