// Validación de parámetros con lista blanca.
// Todo lo que no se lea aquí (por ejemplo ?key=...) se descarta y no llega a RAWG.
import { HttpError } from './http.js';

export const MAX_PAGE = 500;
export const MAX_SEARCH_LENGTH = 100;
export const MAX_FILTER_VALUES = 5;
export const PAGE_SIZE = 20;

const ID_LIST = /^\d{1,6}(,\d{1,6})*$/;
const POSITIVE_INT = /^[1-9]\d{0,8}$/;

/** page: entero 1..500. Si no viene, 1. */
export function parsePage(value) {
  if (value === null || value === '') return 1;
  if (!POSITIVE_INT.test(value) || Number(value) > MAX_PAGE) {
    throw new HttpError(400, `El parámetro "page" debe ser un número entre 1 y ${MAX_PAGE}.`);
  }
  return Number(value);
}

/** search: texto recortado de hasta 100 caracteres. Vacío = sin búsqueda. */
export function parseSearch(value) {
  if (value === null) return '';
  const text = value.trim();
  if (text.length > MAX_SEARCH_LENGTH) {
    throw new HttpError(400, `La búsqueda no puede superar ${MAX_SEARCH_LENGTH} caracteres.`);
  }
  return text;
}

/** genres / platforms: "4" o "4,51" (máximo 5 identificadores numéricos). */
export function parseIdList(value, name) {
  if (value === null || value === '') return '';
  if (!ID_LIST.test(value) || value.split(',').length > MAX_FILTER_VALUES) {
    throw new HttpError(400, `El filtro "${name}" debe ser una lista de hasta ${MAX_FILTER_VALUES} números separados por comas.`);
  }
  return value;
}

/** id de juego: entero positivo obligatorio. */
export function parseGameId(value) {
  if (value === null || !POSITIVE_INT.test(value)) {
    throw new HttpError(400, 'El parámetro "id" debe ser un número entero positivo.');
  }
  return Number(value);
}

/**
 * Convierte la query de /api/games en los parámetros que se mandan a RAWG.
 * Nuestro filtro "platforms" usa plataformas padre -> parent_platforms en RAWG.
 */
export function buildGamesQuery(searchParams) {
  const query = {
    page: parsePage(searchParams.get('page')),
    page_size: PAGE_SIZE,
  };
  const search = parseSearch(searchParams.get('search'));
  const genres = parseIdList(searchParams.get('genres'), 'genres');
  const platforms = parseIdList(searchParams.get('platforms'), 'platforms');

  if (search) {
    query.search = search;
    query.search_precise = true;
  }
  if (genres) query.genres = genres;
  if (platforms) query.parent_platforms = platforms;
  // Sin búsqueda, "populares" = los más añadidos a bibliotecas de usuarios de RAWG.
  // Con búsqueda se deja el orden por relevancia que aplica RAWG.
  if (!search) query.ordering = '-added';
  return query;
}
