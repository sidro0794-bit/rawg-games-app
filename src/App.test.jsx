import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { gameDetail, gameSummary, gamesPage, jsonResponse } from './test/fixtures.js';

/** fetch simulado que responde según la ruta pedida. */
function mockApi() {
  const fetchMock = vi.fn(async (url) => {
    if (url.startsWith('/api/game?')) return jsonResponse(200, gameDetail);
    if (url.startsWith('/api/games')) return jsonResponse(200, gamesPage([gameSummary], { hasNext: true }));
    return jsonResponse(200, { results: [] });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  window.location.hash = '';
});

describe('App', () => {
  it('muestra el listado de juegos populares al entrar', async () => {
    mockApi();
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Grand Theft Auto V' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Juegos populares' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Siguiente/ })).toBeEnabled();
  });

  it('abre la ficha con #/game/<id>', async () => {
    mockApi();
    render(<App />);
    await act(async () => {
      window.location.hash = '#/game/3498';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByRole('heading', { level: 1, name: 'Grand Theft Auto V' })).toBeInTheDocument();
  });

  it('muestra el error y "Reintentar" si /api/games falla', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(429, { error: 'x' })));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Demasiadas peticiones');
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
