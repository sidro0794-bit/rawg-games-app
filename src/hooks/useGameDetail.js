import { useCallback, useEffect, useState } from 'react';
import { ApiError, getGame } from '../services/rawgClient.js';

/**
 * Carga la ficha de un juego. Si el id es null (URL inválida) no hace
 * ninguna petición y devuelve directamente un error 404.
 */
export function useGameDetail(id) {
  const [state, setState] = useState({ status: 'loading', game: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (id === null || id === undefined) {
      setState({ status: 'error', game: null, error: new ApiError(404, 'Juego no encontrado') });
      return undefined;
    }
    const controller = new AbortController();
    setState({ status: 'loading', game: null, error: null });

    getGame(id, { signal: controller.signal })
      .then((game) => setState({ status: 'success', game, error: null }))
      .catch((error) => {
        if (error?.name === 'AbortError') return;
        setState({ status: 'error', game: null, error });
      });

    return () => controller.abort();
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
