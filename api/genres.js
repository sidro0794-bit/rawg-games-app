// GET /api/genres
// Opciones del filtro "Género" (Action, RPG, Indie...).
import { jsonOk, methodNotAllowed, withErrorHandling } from './_lib/http.js';
import { fetchRawg } from './_lib/rawg.js';
import { toOptions } from './_lib/transform.js';

export const GET = withErrorHandling(async () => {
  const data = await fetchRawg('/genres', { page_size: 40, ordering: 'name' });
  return jsonOk({ results: toOptions(data) }, { cacheSeconds: 86400 });
});

export const POST = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
