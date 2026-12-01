import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseHash, useHashRoute } from './useHashRoute.js';

describe('parseHash', () => {
  it.each([
    ['', { view: 'list' }],
    ['#/', { view: 'list' }],
    ['#/otra-cosa', { view: 'list' }],
    ['#/game/3498', { view: 'detail', id: 3498 }],
    ['#/game/3498/', { view: 'detail', id: 3498 }],
    ['#/game/abc', { view: 'detail', id: null }],
    ['#/game/0', { view: 'detail', id: null }],
    ['#/game/<script>', { view: 'detail', id: null }],
  ])('%s -> %j', (hash, expected) => {
    expect(parseHash(hash)).toEqual(expected);
  });
});

describe('useHashRoute', () => {
  it('se actualiza cuando cambia el hash', () => {
    window.location.hash = '';
    const { result } = renderHook(() => useHashRoute());
    expect(result.current).toEqual({ view: 'list' });

    act(() => {
      window.location.hash = '#/game/42';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current).toEqual({ view: 'detail', id: 42 });
    window.location.hash = '';
  });
});
