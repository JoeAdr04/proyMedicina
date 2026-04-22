import { getJson } from './http';

const AMBIENTES_BASE_URL = '/api/ambientes/ambientes';

async function listAmbientes() {
  const payload = await getJson(AMBIENTES_BASE_URL);
  return Array.isArray(payload) ? payload : [];
}

async function getHorarioSemanal(ambienteId, fecha) {
  const query = fecha ? `?fecha=${encodeURIComponent(fecha)}` : '';
  const payload = await getJson(`${AMBIENTES_BASE_URL}/${ambienteId}/horario-semanal${query}`);

  if (!payload?.ok) {
    throw new Error(payload?.error || 'No se pudo cargar el horario semanal.');
  }

  return payload;
}

export {
  listAmbientes,
  getHorarioSemanal
};
