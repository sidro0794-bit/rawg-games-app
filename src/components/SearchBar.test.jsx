import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SearchBar from './SearchBar.jsx';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const type = (text) => fireEvent.change(screen.getByRole('searchbox'), { target: { value: text } });

describe('SearchBar', () => {
  it('solo busca cuando el usuario deja de escribir 300 ms', () => {
    const onSearch = vi.fn();
    render(<SearchBar value="" onSearch={onSearch} />);

    type('w');
    act(() => vi.advanceTimersByTime(100));
    type('wit');
    act(() => vi.advanceTimersByTime(100));
    type('witcher');
    act(() => vi.advanceTimersByTime(299));
    expect(onSearch).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('witcher');
  });

  it('busca al momento al pulsar Enter y recorta espacios', () => {
    const onSearch = vi.fn();
    render(<SearchBar value="" onSearch={onSearch} />);
    type('  zelda  ');
    fireEvent.submit(screen.getByRole('search'));
    expect(onSearch).toHaveBeenCalledWith('zelda');
  });

  it('vaciar el campo vuelve a la búsqueda vacía (listado popular)', () => {
    const onSearch = vi.fn();
    render(<SearchBar value="zelda" onSearch={onSearch} />);
    type('');
    act(() => vi.advanceTimersByTime(300));
    expect(onSearch).toHaveBeenCalledWith('');
  });

  it('limita el texto a 100 caracteres', () => {
    render(<SearchBar value="" onSearch={() => {}} />);
    expect(screen.getByRole('searchbox')).toHaveAttribute('maxLength', '100');
  });

  it('se sincroniza si App lo vacía desde fuera (Limpiar filtros)', () => {
    const { rerender } = render(<SearchBar value="zelda" onSearch={() => {}} />);
    expect(screen.getByRole('searchbox')).toHaveValue('zelda');
    rerender(<SearchBar value="" onSearch={() => {}} />);
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});
