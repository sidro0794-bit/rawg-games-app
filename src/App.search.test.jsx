import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { gameSummary, gamesPage, jsonResponse } from './test/fixtures.js';

/** Integración: búsqueda + género + plataforma combinados en una sola petición. */
describe('App: búsqueda y filtros', () => {
  it('combina búsqueda, género y plataforma, vuelve a la página 1 y muestra "N resultados"', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (url === '/api/genres') return jsonResponse(200, { results: [{ id: 4, name: 'Action' }] });
      if (url === '/api/platforms') return jsonResponse(200, { results: [{ id: 1, name: 'PC' }] });
      return jsonResponse(200, gamesPage([gameSummary], { count: 12345, hasNext: true }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);

    // Página 2 del listado popular
    await user.click(await screen.findByRole('button', { name: /Siguiente/ }));
    await waitFor(() => expect(screen.getByText('Página 2')).toBeInTheDocument());

    await waitFor(() => expect(screen.getByLabelText('Género')).toBeEnabled());
    await user.selectOptions(screen.getByLabelText('Género'), 'Action');
    await user.selectOptions(screen.getByLabelText('Plataforma'), 'PC');
    await user.type(screen.getByRole('searchbox'), 'witcher{Enter}');

    const gameUrls = () => fetchMock.mock.calls.map(([url]) => url).filter((url) => url.startsWith('/api/games'));
    await waitFor(() => expect(gameUrls().at(-1)).toBe('/api/games?page=1&search=witcher&genres=4&platforms=1'));
    expect(await screen.findByRole('heading', { name: 'Resultados' })).toBeInTheDocument();
    expect(await screen.findByText('12.345 resultados')).toBeInTheDocument();

    // Limpiar filtros -> listado popular
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    await waitFor(() => expect(gameUrls().at(-1)).toBe('/api/games?page=1'));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByRole('heading', { name: 'Juegos populares' })).toBeInTheDocument();
  });
});
