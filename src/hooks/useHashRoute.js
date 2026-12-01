import { useEffect, useState } from 'react';

/**
 * Router mínimo basado en el hash de la URL (sin dependencias):
 *   ""  o "#/"          -> { view: 'list' }
 *   "#/game/3498"       -> { view: 'detail', id: 3498 }
 *   "#/game/abc"        -> { view: 'detail', id: null }   (id inválido: sin petición)
 * Al usar el hash, los enlaces directos y el botón Atrás funcionan sin
 * configurar redirecciones en el hosting.
 */
export function parseHash(hash) {
  const match = /^#\/game\/([^/?#]+)\/?$/.exec(hash ?? '');
  if (!match) return { view: 'list' };
  const id = /^[1-9]\d{0,8}$/.test(match[1]) ? Number(match[1]) : null;
  return { view: 'detail', id };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}
