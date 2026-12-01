import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Filters from './Filters.jsx';
import { jsonResponse } from '../test/fixtures.js';

const genres = { results: [{ id: 4, name: 'Action' }, { id: 5, name: 'RPG' }] };
const platforms = { results: [{ id: 1, name: 'PC' }, { id: 2, name: 'PlayStation' }] };

function mockOptions({ genresStatus = 200, platformsStatus = 200 } = {}) {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    if (url === '/api/genres') return jsonResponse(genresStatus, genresStatus === 200 ? genres : { error: 'x' });
    return jsonResponse(platformsStatus, platformsStatus === 200 ? platforms : { error: 'x' });
  }));
}

const props = (extra = {}) => ({
  genre: '', platform: '', onGenreChange: vi.fn(), onPlatformChange: vi.fn(), onClear: vi.fn(), canClear: false, ...extra,
});

describe('Filters', () => {
  it('rellena los desplegables con /api/genres y /api/platforms', async () => {
    mockOptions();
    render(<Filters {...props()} />);

    const genre = screen.getByLabelText('Género');
    await waitFor(() => expect(genre).toBeEnabled());
    expect([...genre.options].map((o) => o.textContent)).toEqual(['Todos los géneros', 'Action', 'RPG']);
    expect([...screen.getByLabelText('Plataforma').options].map((o) => o.textContent))
      .toEqual(['Todas las plataformas', 'PC', 'PlayStation']);
  });

  it('avisa del id elegido', async () => {
    mockOptions();
    const p = props();
    render(<Filters {...p} />);
    await waitFor(() => expect(screen.getByLabelText('Género')).toBeEnabled());

    await userEvent.selectOptions(screen.getByLabelText('Género'), 'Action');
    await userEvent.selectOptions(screen.getByLabelText('Plataforma'), 'PC');
    expect(p.onGenreChange).toHaveBeenCalledWith('4');
    expect(p.onPlatformChange).toHaveBeenCalledWith('1');
  });

  it('si falla un desplegable queda "No disponible" y el otro funciona', async () => {
    mockOptions({ genresStatus: 500 });
    render(<Filters {...props()} />);

    await waitFor(() => expect(screen.getByLabelText('Plataforma')).toBeEnabled());
    const genre = screen.getByLabelText('Género');
    expect(genre).toBeDisabled();
    expect(genre.options[0].textContent).toBe('No disponible');
  });

  it('"Limpiar filtros" solo se activa con filtros puestos', async () => {
    mockOptions();
    const p = props({ canClear: true });
    const { rerender } = render(<Filters {...props()} />);
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeDisabled();

    rerender(<Filters {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(p.onClear).toHaveBeenCalledOnce();
  });
});
