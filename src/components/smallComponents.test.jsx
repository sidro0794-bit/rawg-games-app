import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MetacriticBadge from './MetacriticBadge.jsx';
import PlatformList from './PlatformList.jsx';
import Pagination from './Pagination.jsx';
import StatusMessage from './StatusMessage.jsx';
import Footer from './Footer.jsx';
import GameGrid from './GameGrid.jsx';
import { gameSummary } from '../test/fixtures.js';

describe('MetacriticBadge', () => {
  it.each([
    [92, 'metacritic--high'],
    [75, 'metacritic--high'],
    [74, 'metacritic--mid'],
    [50, 'metacritic--mid'],
    [49, 'metacritic--low'],
    [null, 'metacritic--none'],
  ])('nota %s -> clase %s', (score, className) => {
    const { container } = render(<MetacriticBadge score={score} />);
    expect(container.firstChild).toHaveClass(className);
  });
});

describe('PlatformList', () => {
  it('muestra como mucho 2 y resume el resto con +N', () => {
    render(<PlatformList platforms={gameSummary.platforms} max={2} />);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['PC', 'PlayStation', '+1']);
  });

  it('indica cuando no hay plataformas', () => {
    render(<PlatformList platforms={[]} />);
    expect(screen.getByText('Plataformas no indicadas')).toBeInTheDocument();
  });
});

describe('Pagination', () => {
  it('desactiva Anterior en la página 1 y avanza con Siguiente', async () => {
    const onChange = vi.fn();
    render(<Pagination page={1} hasPrevious={false} hasNext onChange={onChange} />);

    expect(screen.getByRole('button', { name: /Anterior/ })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /Siguiente/ }));
    expect(onChange).toHaveBeenCalledWith(2);
    expect(screen.getByText('Página 1')).toBeInTheDocument();
  });

  it('desactiva Siguiente si no hay más páginas', () => {
    render(<Pagination page={3} hasPrevious hasNext={false} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: /Siguiente/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Anterior/ })).toBeEnabled();
  });
});

describe('StatusMessage', () => {
  it('estado de carga', () => {
    render(<StatusMessage type="loading" />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando juegos…');
  });

  it('estado vacío', () => {
    render(<StatusMessage type="empty" />);
    expect(screen.getByRole('status')).toHaveTextContent('No se han encontrado juegos');
  });

  it('error con botón Reintentar', async () => {
    const onRetry = vi.fn();
    render(<StatusMessage type="error" message="Demasiadas peticiones, espera un momento" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Demasiadas peticiones, espera un momento');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('Footer', () => {
  it('atribuye los datos a RAWG con un enlace seguro', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: 'RAWG' });
    expect(link).toHaveAttribute('href', 'https://rawg.io');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('GameGrid', () => {
  it('pinta una tarjeta por juego', () => {
    render(<GameGrid games={[gameSummary, { ...gameSummary, id: 1, name: 'Otro' }]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });
});
