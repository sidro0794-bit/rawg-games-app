// GET /api/games?page=1&search=zelda&genres=4&platforms=2
// Listado de juegos (populares, búsqueda y filtros) con paginación.
import { jsonOk, methodNotAllowed, withErrorHandling } from './_lib/http.js';
import { fetchRawg } from './_lib/rawg.js';
import { toGamesPage } from './_lib/transform.js';
import { buildGamesQuery } from './_lib/validate.js';

export const GET = withErrorHandling(async (request) => {
  const { searchParams } = new URL(request.url);
  const query = buildGamesQuery(searchParams); // valida y descarta parámetros extra
  const data = await fetchRawg('/games', query);
  return jsonOk(toGamesPage(data, query.page), { cacheSeconds: 600 });
});

export const POST = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
