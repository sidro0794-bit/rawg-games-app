// GET /api/game?id=3328
// Ficha de detalle de un juego.
import { jsonOk, methodNotAllowed, withErrorHandling } from './_lib/http.js';
import { fetchRawg } from './_lib/rawg.js';
import { toGameDetail } from './_lib/transform.js';
import { parseGameId } from './_lib/validate.js';

export const GET = withErrorHandling(async (request) => {
  const { searchParams } = new URL(request.url);
  const id = parseGameId(searchParams.get('id'));
  const data = await fetchRawg(`/games/${id}`);
  return jsonOk(toGameDetail(data), { cacheSeconds: 3600 });
});

export const POST = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
