function parseAmbienteIdsFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = params.get('ambientes') || '';

  return Array.from(
    new Set(
      raw
        .split(',')
        .map((value) => Number(value.trim()))
        .filter((value) => Number.isInteger(value) && value > 0)
    )
  );
}

function parseAmbienteIdsFromStorage(storageKey = 'selectedAmbienteIds') {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return Array.from(
      new Set(
        parsed
          .map((value) => Number(value))
          .filter((value) => Number.isInteger(value) && value > 0)
      )
    );
  } catch {
    return [];
  }
}

export {
  parseAmbienteIdsFromQuery,
  parseAmbienteIdsFromStorage
};
