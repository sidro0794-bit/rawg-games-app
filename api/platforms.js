// GET /api/platforms
// Opciones del filtro "Plataforma": plataformas padre (PC, PlayStation, Xbox...).
import { jsonOk, methodNotAllowed, withErrorHandling } from './_lib/http.js';
import { fetchRawg } from './_lib/rawg.js';
import { toOptions } from './_lib/transform.js';

export const GET = withErrorHandling(async () => {
  const data = await fetchRawg('/platforms/lists/parents', { page_size: 40 });
  return jsonOk({ results: toOptions(data) }, { cacheSeconds: 86400 });
});

export const POST = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
