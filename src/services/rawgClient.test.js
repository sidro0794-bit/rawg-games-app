import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiGet, getGames } from './rawgClient.js';

const jsonResponse = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' },
});

describe('rawgClient', () => {
  it('llama solo a /api de nuestro dominio y omite parámetros vacíos', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, { results: [] }));
    vi.stubGlobal('fetch', fetchMock);

    await getGames({ page: 2, search: 'zelda', genres: '', platforms: '' });

    const url = fetchMock.mock.calls[0][0];
    expect(url).toBe('/api/games?page=2&search=zelda');
    expect(url).not.toMatch(/rawg\.io|key=/);
  });

  it('devuelve el JSON si la respuesta es 200', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(200, { results: [{ id: 1 }] })));
    await expect(apiGet('games')).resolves.toEqual({ results: [{ id: 1 }] });
  });

  it('convierte 429 en ApiError con mensaje de límite de peticiones', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(429, { error: 'x' })));
    const error = await apiGet('games').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(429);
    expect(error.message).toMatch(/Demasiadas peticiones/);
  });

  it('usa el mensaje del servidor en otros errores', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(400, { error: 'El parámetro "page" no vale.' })));
    await expect(apiGet('games')).rejects.toMatchObject({ status: 400, message: 'El parámetro "page" no vale.' });
  });

  it('usa un mensaje por defecto si el error no trae JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>', { status: 504 })));
    await expect(apiGet('games')).rejects.toMatchObject({ status: 504, message: expect.stringMatching(/tardado/) });
  });

  it('convierte un fallo de red en ApiError con status 0', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));
    await expect(apiGet('games')).rejects.toMatchObject({ status: 0, message: expect.stringMatching(/conexión/) });
  });

  it('deja pasar la cancelación (AbortError) sin convertirla', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new DOMException('aborted', 'AbortError');
    }));
    await expect(apiGet('games')).rejects.toMatchObject({ name: 'AbortError' });
  });
});
