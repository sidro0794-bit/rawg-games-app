import { useEffect, useState } from 'react';
import { getGenres, getPlatforms } from '../services/rawgClient.js';

const initial = { status: 'loading', options: [] };

/**
 * Carga las opciones de los dos desplegables en paralelo.
 * Cada uno tiene su propio estado: si falla uno, el otro sigue funcionando.
 */
export function useFilterOptions() {
  const [genres, setGenres] = useState(initial);
  const [platforms, setPlatforms] = useState(initial);

  useEffect(() => {
    const controller = new AbortController();
    const load = (request, setState) => request({ signal: controller.signal })
      .then((data) => setState({ status: 'success', options: data.results }))
      .catch((error) => {
        if (error?.name !== 'AbortError') setState({ status: 'error', options: [] });
      });

    load(getGenres, setGenres);
    load(getPlatforms, setPlatforms);
    return () => controller.abort();
  }, []);

  return { genres, platforms };
}
