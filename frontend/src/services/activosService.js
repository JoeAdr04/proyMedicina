import { getJson, postJson } from './http';

const ACTIVOS_BASE_URL = '/api/ambientes/activos';

async function listActivos() {
  const payload = await getJson(ACTIVOS_BASE_URL);
  return Array.isArray(payload) ? payload : [];
}

async function listActivosByAmbiente(ambienteId) {
  const payload = await getJson(`/api/ambientes/ambientes/${ambienteId}/activos`);
  return Array.isArray(payload) ? payload : [];
}

async function createActivo(activoData) {
  return postJson(ACTIVOS_BASE_URL, activoData);
}

export {
  listActivos,
  listActivosByAmbiente,
  createActivo
};
