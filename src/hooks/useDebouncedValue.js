import { useEffect, useState } from 'react';

/**
 * Devuelve `value` solo cuando lleva `delay` ms sin cambiar.
 * Se usa para no lanzar una petición por cada tecla del buscador.
 */
export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
