import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import EventsListPage from './EventsListPage';
import RegisterEventPage from './RegisterEventPage';
import RegisterMateriaPage from './RegisterMateriaPage';
import EventManagementPage from './EventManagementPage';
import WeeklySchedulePage from './WeeklySchedulePage';
import './styles.css';

const currentPath = window.location.pathname;
const RootComponent =
  currentPath === '/gestion-eventos'
    ? EventManagementPage
    : currentPath === '/eventos'
    ? EventsListPage
    : currentPath === '/registrar-evento'
      ? RegisterEventPage
      : currentPath === '/registrar-materia'
        ? RegisterMateriaPage
      : currentPath === '/horario-semanal'
        ? WeeklySchedulePage
        : App;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootComponent />
  </React.StrictMode>
);
