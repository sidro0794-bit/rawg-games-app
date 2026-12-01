// @vitest-environment node
// Tests del proxy /api: validación, errores de RAWG y que la clave nunca se filtra.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as getGames, POST as postGames } from '../../api/games.js';
import { GET as getGame } from '../../api/game.js';
import { GET as getGenres } from '../../api/genres.js';
import { GET as getPlatforms } from '../../api/platforms.js';

const FAKE_KEY = 'clave-de-prueba-1234567890';

const rawgGame = {
  id: 3498,
  slug: 'grand-theft-auto-v',
  name: 'Grand Theft Auto V',
  released: '2013-09-17',
  background_image: 'https://media.rawg.io/media/games/gta.jpg',
  metacritic: 92,
  rating: 4.47,
  parent_platforms: [{ platform: { id: 1, name: 'PC', slug: 'pc' } }],
  genres: [{ id: 4, name: 'Action', slug: 'action' }],
  // Campos que NO deben llegar al navegador:
  tags: [{ id: 31, name: 'Singleplayer' }],
  short_screenshots: [{ id: 1, image: 'https://media.rawg.io/x.jpg' }],
};

function mockFetch(status, body, headers = {}) {
  const fn = vi.fn(async () => new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

const req = (path) => new Request(`http://localhost${path}`);
const calledUrl = (fetchMock) => new URL(fetchMock.mock.calls[0][0]);

beforeEach(() => {
  process.env.RAWG_API_KEY = FAKE_KEY;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  delete process.env.RAWG_API_KEY;
});

describe('GET /api/games', () => {
  it('devuelve los juegos recortados y con caché de CDN', async () => {
    mockFetch(200, { count: 1, next: 'https://api.rawg.io/api/games?page=2', previous: null, results: [rawgGame] });
    const res = await getGames(req('/api/games?page=1'));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=600');
    expect(body).toMatchObject({ count: 1, page: 1, hasNext: true, hasPrevious: false });
    expect(Object.keys(body.results[0]).sort()).toEqual(
      ['background_image', 'genres', 'id', 'metacritic', 'name', 'platforms', 'rating', 'released', 'slug'],
    );
    expect(body.results[0].platforms).toEqual([{ id: 1, name: 'PC', slug: 'pc' }]);
  });

  it('añade la clave solo en la petición servidor -> RAWG y nunca en la respuesta', async () => {
    const fetchMock = mockFetch(200, { count: 0, results: [] });
    const res = await getGames(req('/api/games'));
    const text = await res.text();

    expect(calledUrl(fetchMock).searchParams.get('key')).toBe(FAKE_KEY);
    expect(text).not.toContain(FAKE_KEY);
    expect(text).not.toContain('api.rawg.io');
  });

  it('reenvía solo los parámetros de la lista blanca y traduce platforms a parent_platforms', async () => {
    const fetchMock = mockFetch(200, { count: 0, results: [] });
    await getGames(req('/api/games?page=2&search=zelda&genres=4&platforms=2,3&key=CLAVE-AJENA&ordering=-hack&dates=x'));
    const params = calledUrl(fetchMock).searchParams;

    expect(params.get('key')).toBe(FAKE_KEY); // la de ?key= se ignora
    expect(params.get('page')).toBe('2');
    expect(params.get('page_size')).toBe('20');
    expect(params.get('search')).toBe('zelda');
    expect(params.get('genres')).toBe('4');
    expect(params.get('parent_platforms')).toBe('2,3');
    expect(params.has('platforms')).toBe(false);
    expect(params.has('dates')).toBe(false);
    expect(params.get('ordering')).toBeNull(); // con búsqueda: orden por relevancia
  });

  it.each([
    ['page=0'], ['page=501'], ['page=abc'], ['page=1.5'],
    [`search=${'a'.repeat(101)}`],
    ['genres=action'], ['genres=1,,2'], ['platforms=1,2,3,4,5,6'], ['platforms=<script>'],
  ])('responde 400 con parámetros inválidos (%s) sin llamar a RAWG', async (query) => {
    const fetchMock = mockFetch(200, {});
    const res = await getGames(req(`/api/games?${query}`));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('responde 500 si falta RAWG_API_KEY y no llama a RAWG', async () => {
    delete process.env.RAWG_API_KEY;
    const fetchMock = mockFetch(200, {});
    const res = await getGames(req('/api/games'));
    expect(res.status).toBe(500);
    expect((await res.json()).error).toMatch(/RAWG_API_KEY/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([401, 403])('traduce %i de RAWG (clave rechazada) a 502 sin revelar la clave', async (status) => {
    mockFetch(status, { error: 'The key parameter is not provided' });
    const res = await getGames(req('/api/games'));
    const text = await res.text();
    expect(res.status).toBe(502);
    expect(text).toMatch(/autenticarse/);
    expect(text).not.toContain(FAKE_KEY);
  });

  it('traduce 429 de RAWG a 429 y reenvía Retry-After', async () => {
    mockFetch(429, {}, { 'Retry-After': '30' });
    const res = await getGames(req('/api/games'));
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBe('30');
    expect((await res.json()).error).toMatch(/Demasiadas peticiones/);
  });

  it('traduce 500 de RAWG a 502', async () => {
    mockFetch(500, {});
    expect((await getGames(req('/api/games'))).status).toBe(502);
  });

  it('responde 504 si RAWG tarda demasiado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new DOMException('timeout', 'TimeoutError');
    }));
    expect((await getGames(req('/api/games'))).status).toBe(504);
  });

  it('responde 502 si no hay conexión con RAWG', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('fetch failed');
    }));
    const res = await getGames(req('/api/games'));
    expect(res.status).toBe(502);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('responde 405 a métodos distintos de GET', async () => {
    const res = await postGames(req('/api/games'));
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('GET');
  });
});

describe('GET /api/game', () => {
  it('devuelve la ficha con description_raw y sin el HTML de description', async () => {
    const fetchMock = mockFetch(200, {
      ...rawgGame,
      description: '<p>Texto <script>alert(1)</script></p>',
      description_raw: 'Texto plano',
      website: 'https://www.rockstargames.com/V/',
      developers: [{ id: 1, name: 'Rockstar North', slug: 'rockstar-north' }],
      publishers: [],
      esrb_rating: { id: 4, name: 'Mature' },
      playtime: 74,
    });
    const res = await getGame(req('/api/game?id=3498'));
    const body = await res.json();

    expect(calledUrl(fetchMock).pathname).toBe('/api/games/3498');
    expect(body.description).toBe('Texto plano');
    expect(JSON.stringify(body)).not.toContain('<script>');
    expect(body.website).toBe('https://www.rockstargames.com/V/');
    expect(body.esrb).toBe('Mature');
  });

  it('descarta webs con protocolos peligrosos e imágenes sin https', async () => {
    mockFetch(200, { ...rawgGame, website: 'javascript:alert(1)', background_image: 'http://inseguro/x.jpg' });
    const body = await (await getGame(req('/api/game?id=1'))).json();
    expect(body.website).toBeNull();
    expect(body.background_image).toBeNull();
  });

  it.each(['abc', '0', '-1', '1e3', ''])('responde 400 con id inválido (%s)', async (id) => {
    const fetchMock = mockFetch(200, {});
    expect((await getGame(req(`/api/game?id=${id}`))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('responde 404 si RAWG no encuentra el juego', async () => {
    mockFetch(404, { detail: 'Not found.' });
    expect((await getGame(req('/api/game?id=999999'))).status).toBe(404);
  });
});

describe('GET /api/genres y /api/platforms', () => {
  it('devuelve solo id y nombre de cada género', async () => {
    const fetchMock = mockFetch(200, { results: [{ id: 4, name: 'Action', games_count: 1, image_background: 'x' }, { name: 'sin id' }] });
    const body = await (await getGenres(req('/api/genres'))).json();
    expect(calledUrl(fetchMock).pathname).toBe('/api/genres');
    expect(body.results).toEqual([{ id: 4, name: 'Action' }]);
  });

  it('pide las plataformas padre', async () => {
    const fetchMock = mockFetch(200, { results: [{ id: 1, name: 'PC', platforms: [] }] });
    const res = await getPlatforms(req('/api/platforms'));
    expect(calledUrl(fetchMock).pathname).toBe('/api/platforms/lists/parents');
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=86400');
    expect((await res.json()).results).toEqual([{ id: 1, name: 'PC' }]);
  });
});
