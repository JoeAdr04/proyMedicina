import { postJson } from './http';

const REGISTER_URL = '/api/usuarios/register';
const LOGIN_URL = '/api/usuarios/login';
const ME_URL = '/api/usuarios/me';

async function registerUsuario(data) {
  return postJson(REGISTER_URL, data);
}

async function loginUsuario(credentials) {
  return postJson(LOGIN_URL, credentials);
}

async function me(token) {
  const response = await fetch(ME_URL, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const text = await response.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch (e) {
    throw new Error('Invalid JSON from server');
  }

  if (!response.ok || !payload?.ok) {
    throw new Error(payload?.error || `HTTP ${response.status}`);
  }

  return payload;
}

export { registerUsuario, loginUsuario, me };
