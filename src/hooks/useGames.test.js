import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useGames } from './useGames.js';

const page = (results, extra = {}) => ({ count: results.length, page: 1, hasNext: false, hasPrevious: false, results, ...extra });

const respond = (status, body) => new Response(JSON.stringify(body), { status });

describe('useGames', () => {
  it('pasa de loading a success con los juegos', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respond(200, page([{ id: 1, name: 'A' }]))));
    const { result } = renderHook(() => useGames({ page: 1 }));

    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data.results).toHaveLength(1);
  });

  it('pide otra página cuando cambia page', async () => {
    const fetchMock = vi.fn(async () => respond(200, page([])));
    vi.stubGlobal('fetch', fetchMock);
    const { rerender } = renderHook((props) => useGames(props), { initialProps: { page: 1 } });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    rerender({ page: 2 });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1][0]).toBe('/api/games?page=2');
  });

  it('cancela la petición anterior cuando cambian los criterios', async () => {
    const signals = [];
    vi.stubGlobal('fetch', vi.fn(async (_url, { signal }) => {
      signals.push(signal);
      return respond(200, page([]));
    }));
    const { rerender } = renderHook((props) => useGames(props), { initialProps: { search: 'a' } });
    rerender({ search: 'ab' });

    await waitFor(() => expect(signals).toHaveLength(2));
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
  });

  it('expone el error y permite reintentar', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(respond(429, { error: 'x' }))
      .mockResolvedValueOnce(respond(200, page([{ id: 7, name: 'B' }])));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useGames({ page: 1 }));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error.status).toBe(429);

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data.results[0].id).toBe(7);
  });
});
