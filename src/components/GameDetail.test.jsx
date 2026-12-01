import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import GameDetail from './GameDetail.jsx';
import { gameDetail, jsonResponse } from '../test/fixtures.js';

describe('GameDetail', () => {
  it('carga la ficha desde /api/game y muestra la descripción en párrafos', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, gameDetail));
    vi.stubGlobal('fetch', fetchMock);
    render(<GameDetail id={3498} onBack={() => {}} />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Grand Theft Auto V' })).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe('/api/game?id=3498');
    expect(screen.getByText('Primer párrafo.').tagName).toBe('P');
    expect(screen.getByText('Segundo párrafo.').tagName).toBe('P');
    expect(screen.getByText('Rockstar North')).toBeInTheDocument();
    expect(screen.getByText('Mature')).toBeInTheDocument();
  });

  it('la web oficial se abre en otra pestaña con rel="noopener noreferrer"', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(200, gameDetail)));
    render(<GameDetail id={3498} onBack={() => {}} />);
    const link = await screen.findByRole('link', { name: /Web oficial/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('XSS: una descripción con etiquetas se pinta como texto', async () => {
    const description = '<script>alert(1)</script><b>negrita</b>';
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(200, { ...gameDetail, description })));
    const { container } = render(<GameDetail id={3498} onBack={() => {}} />);

    expect(await screen.findByText(description)).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
  });

  it('id inválido: "Juego no encontrado" sin hacer petición', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<GameDetail id={null} onBack={() => {}} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Juego no encontrado');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('404 de la API: "Juego no encontrado" y botón Volver', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(404, { error: 'No encontrado' })));
    const onBack = vi.fn();
    render(<GameDetail id={999999} onBack={onBack} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Juego no encontrado');
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Volver/ }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
