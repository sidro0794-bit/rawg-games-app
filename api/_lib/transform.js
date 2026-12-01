// Recorte de las respuestas de RAWG: solo viajan al navegador los campos que usa
// la interfaz. Menos datos = respuestas más ligeras y menos superficie de ataque.

const isHttpsUrl = (value) => typeof value === 'string' && value.startsWith('https://');
const isHttpUrl = (value) => {
  if (typeof value !== 'string' || value === '') return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
};

const asText = (value) => (typeof value === 'string' ? value : '');
const asNumberOrNull = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);
const namedList = (list, pick) => (Array.isArray(list) ? list.map(pick).filter((item) => item && item.name) : []);

const pickNamed = (item) => (item && typeof item === 'object'
  ? { id: item.id, name: asText(item.name), slug: asText(item.slug) }
  : null);

/** Juego tal como aparece en una tarjeta del listado. */
export function toGameSummary(game) {
  return {
    id: game.id,
    slug: asText(game.slug),
    name: asText(game.name),
    released: game.released ?? null,
    background_image: isHttpsUrl(game.background_image) ? game.background_image : null,
    metacritic: asNumberOrNull(game.metacritic),
    rating: asNumberOrNull(game.rating),
    // Plataformas padre (PC, PlayStation...) que da RAWG en parent_platforms.
    platforms: namedList(game.parent_platforms, (entry) => pickNamed(entry?.platform)),
    genres: namedList(game.genres, pickNamed),
  };
}

/** Página del listado: total, si hay siguiente/anterior y los juegos. */
export function toGamesPage(data, page) {
  return {
    count: typeof data.count === 'number' ? data.count : 0,
    page,
    hasNext: Boolean(data.next),
    hasPrevious: Boolean(data.previous),
    results: Array.isArray(data.results) ? data.results.map(toGameSummary) : [],
  };
}

/** Ficha de detalle. Se usa description_raw (texto plano), NUNCA description (HTML). */
export function toGameDetail(game) {
  return {
    ...toGameSummary(game),
    description: asText(game.description_raw),
    website: isHttpUrl(game.website) ? game.website : null,
    developers: namedList(game.developers, pickNamed),
    publishers: namedList(game.publishers, pickNamed),
    esrb: game.esrb_rating ? asText(game.esrb_rating.name) : null,
    playtime: asNumberOrNull(game.playtime),
  };
}

/** Opciones de un filtro (géneros o plataformas). */
export function toOptions(data) {
  const results = Array.isArray(data?.results) ? data.results : [];
  return results
    .map((item) => ({ id: item.id, name: asText(item.name) }))
    .filter((item) => Number.isInteger(item.id) && item.name);
}
