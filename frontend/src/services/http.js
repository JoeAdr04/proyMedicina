async function parseJsonResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  const rawBody = await response.text();

  if (!contentType.includes('application/json')) {
    console.error(`parseJsonResponse: URL=${response.url} STATUS=${response.status} CONTENT-TYPE=${contentType}`);
    console.error('parseJsonResponse body (non-json):', rawBody);
    return {
      ok: false,
      parseError: true,
      error: `El servidor respondio con formato no JSON (HTTP ${response.status}).`
    };
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    console.error(`parseJsonResponse: URL=${response.url} STATUS=${response.status} CONTENT-TYPE=${contentType}`);
    console.error('parseJsonResponse body (invalid json):', rawBody);
    return {
      ok: false,
      parseError: true,
      error: `La respuesta JSON del servidor no se pudo interpretar (HTTP ${response.status}).`
    };
  }
}

async function getJson(url) {
  const response = await fetch(url);
  const payload = await parseJsonResponse(response);

  if (!response.ok) {
    throw new Error(payload?.error || `Error HTTP ${response.status}`);
  }

  if (payload?.parseError) {
    throw new Error(payload.error || 'Error de formato en la respuesta.');
  }

  return payload;
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const payload = await parseJsonResponse(response);

  if (!response.ok || !payload?.ok) {
    throw new Error(payload?.error || `Error HTTP ${response.status}`);
  }

  return payload;
}

export {
  parseJsonResponse,
  getJson,
  postJson
};
