import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GameCard from './GameCard.jsx';
import { gameSummary } from '../test/fixtures.js';

describe('GameCard', () => {
  it('muestra portada, nombre, Metacritic, año, plataformas y géneros', () => {
    render(<GameCard game={gameSummary} />);

    const image = screen.getByRole('img', { name: 'Grand Theft Auto V' });
    expect(image).toHaveAttribute('src', gameSummary.background_image);
    expect(screen.getByRole('heading', { name: 'Grand Theft Auto V' })).toBeInTheDocument();
    expect(screen.getByText('Metacritic:').parentElement).toHaveTextContent('Metacritic: 92');
    expect(screen.getByText('2013')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Plataformas' })).toHaveTextContent('PCPlayStationXbox');
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('es un enlace a la ficha #/game/<id> (accesible con teclado)', () => {
    render(<GameCard game={gameSummary} />);
    const link = screen.getByRole('link', { name: 'Ver ficha de Grand Theft Auto V' });
    expect(link).toHaveAttribute('href', '#/game/3498');
  });

  it('muestra "Sin imagen" y "N/D" si faltan portada y nota', () => {
    render(<GameCard game={{ ...gameSummary, background_image: null, metacritic: null }} />);
    expect(screen.getByText('Sin imagen')).toBeInTheDocument();
    expect(screen.getByText('Metacritic:').parentElement).toHaveTextContent('Metacritic: N/D');
  });

  it('XSS: un nombre con HTML se muestra como texto y no crea elementos', () => {
    const malicious = '<img src=x onerror=alert(1)>';
    const { container } = render(
      <GameCard game={{ ...gameSummary, name: malicious, background_image: null, genres: [{ id: 9, name: '<script>alert(2)</script>' }] }} />,
    );

    expect(screen.getByRole('heading')).toHaveTextContent(malicious);
    expect(screen.getByText('<script>alert(2)</script>')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onerror]')).toBeNull();
  });
});
