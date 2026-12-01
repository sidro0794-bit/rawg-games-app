// Cliente de RAWG que SOLO se ejecuta en el servidor (funciones de Vercel o
// servidor de desarrollo de Vite). Es el único sitio del proyecto que lee la clave.
import { HttpError } from './http.js';

export const RAWG_BASE_URL = 'https://api.rawg.io/api';
export const RAWG_TIMEOUT_MS = 8000;

/** Lee la clave del entorno. Si falta, error 500 sin llamar a RAWG. */
export function getApiKey() {
  const key = process.env.RAWG_API_KEY?.trim();
  if (!key) {
    throw new HttpError(500, 'El servidor no está configurado: falta la variable de entorno RAWG_API_KEY.');
  }
  return key;
}

/** Construye la URL de RAWG con la clave. Esta URL nunca se registra ni se devuelve. */
export function buildRawgUrl(path, params = {}, apiKey = getApiKey()) {
  const url = new URL(`${RAWG_BASE_URL}${path}`);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(name, String(value));
    }
  }
  url.searchParams.set('key', apiKey);
  return url;
}

/** Traduce el estado HTTP de RAWG a un error para nuestro cliente. */
export function mapRawgError(response) {
  switch (response.status) {
    case 401:
    case 403:
      // Problema de NUESTRA configuración (clave inválida o revocada): 502 Bad Gateway.
      return new HttpError(502, 'El servidor no puede autenticarse con RAWG. Revisa la configuración de la clave.');
    case 404:
      return new HttpError(404, 'No se ha encontrado el recurso solicitado.');
    case 429: {
      const retryAfter = response.headers.get('Retry-After');
      return new HttpError(
        429,
        'Demasiadas peticiones a RAWG. Espera un momento y vuelve a intentarlo.',
        retryAfter ? { 'Retry-After': retryAfter } : {},
      );
    }
    default:
      return new HttpError(502, 'RAWG no está disponible en este momento.');
  }
}

/**
 * Hace la petición a RAWG con timeout y devuelve el JSON.
 * Lanza HttpError con mensajes seguros (sin URL ni clave).
 */
export async function fetchRawg(path, params = {}, { fetchImpl = fetch, timeoutMs = RAWG_TIMEOUT_MS } = {}) {
  const url = buildRawgUrl(path, params);
  let response;
  try {
    response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new HttpError(504, 'RAWG ha tardado demasiado en responder.');
    }
    throw new HttpError(502, 'No se ha podido conectar con RAWG.');
  }
  if (!response.ok) throw mapRawgError(response);
  try {
    return await response.json();
  } catch {
    throw new HttpError(502, 'RAWG ha devuelto una respuesta no válida.');
  }
}
