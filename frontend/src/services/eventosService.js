import { getJson, postJson } from './http';

const EVENTOS_BASE_URL = '/api/eventos/eventos';
const MATERIAS_BASE_URL = '/api/eventos/materias';

async function listEventos() {
  const payload = await getJson(EVENTOS_BASE_URL);
  return Array.isArray(payload) ? payload : [];
}

async function createEvento(eventoData) {
  return postJson(EVENTOS_BASE_URL, eventoData);
}

async function createMateria(materiaData) {
  return postJson(MATERIAS_BASE_URL, materiaData);
}

export {
  listEventos,
  createEvento,
  createMateria
};
