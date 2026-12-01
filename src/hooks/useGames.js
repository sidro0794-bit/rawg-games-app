import { useCallback, useEffect, useState } from 'react';
import { getGames } from '../services/rawgClient.js';

const EMPTY_PAGE = { count: 0, page: 1, hasNext: false, hasPrevious: false, results: [] };

/**
 * Carga una página de juegos según búsqueda, filtros y página.
 * - status: 'loading' | 'success' | 'error'
 * - Cancela la petición anterior (AbortController) si los criterios cambian,
 *   para que una respuesta lenta y antigua no pise a la nueva.
 * - retry(): vuelve a pedir lo mismo (botón "Reintentar").
 */
export function useGames({ page = 1, search = '', genres = '', platforms = '' }) {
  const [state, setState] = useState({ status: 'loading', data: EMPTY_PAGE, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, status: 'loading', error: null }));

    getGames({ page, search, genres, platforms }, { signal: controller.signal })
      .then((data) => setState({ status: 'success', data, error: null }))
      .catch((error) => {
        if (error?.name === 'AbortError') return;
        setState({ status: 'error', data: EMPTY_PAGE, error });
      });

    return () => controller.abort();
  }, [page, search, genres, platforms, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
