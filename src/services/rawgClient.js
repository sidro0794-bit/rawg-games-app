// Cliente HTTP del navegador. Solo habla con NUESTRO servidor (/api/...),
// nunca con api.rawg.io: por eso aquí no hay ni puede haber ninguna clave.

/** Error de la API con el código HTTP y un mensaje en español para el usuario. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const DEFAULT_MESSAGES = {
  0: 'No hay conexión con el servidor. Comprueba tu conexión a Internet.',
  400: 'La petición no es válida.',
  404: 'No se ha encontrado lo que buscas.',
  429: 'Demasiadas peticiones, espera un momento y vuelve a intentarlo.',
  500: 'El servidor ha tenido un problema.',
  502: 'El servicio de juegos no está disponible ahora mismo.',
  504: 'El servicio de juegos ha tardado demasiado en responder.',
};

export function messageFor(status) {
  return DEFAULT_MESSAGES[status] ?? 'Ha ocurrido un error inesperado.';
}

/** Hace GET a /api/<path> y devuelve el JSON o lanza ApiError. */
export async function apiGet(path, params = {}, { signal } = {}) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(name, String(value));
  }
  const url = `/api/${path}${query.size ? `?${query}` : ''}`;

  let response;
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error?.name === 'AbortError') throw error; // petición cancelada a propósito
    throw new ApiError(0, messageFor(0));
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    // 429 siempre con el mensaje fijo de la interfaz; el resto, el del servidor si viene.
    const serverMessage = typeof body?.error === 'string' ? body.error : '';
    const message = response.status === 429 || !serverMessage ? messageFor(response.status) : serverMessage;
    throw new ApiError(response.status, message);
  }
  if (body === null) throw new ApiError(502, messageFor(502));
  return body;
}

export const getGames = ({ page = 1, search = '', genres = '', platforms = '' } = {}, options) =>
  apiGet('games', { page, search, genres, platforms }, options);

export const getGame = (id, options) => apiGet('game', { id }, options);
export const getGenres = (options) => apiGet('genres', {}, options);
export const getPlatforms = (options) => apiGet('platforms', {}, options);
