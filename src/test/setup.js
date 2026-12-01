// Se ejecuta antes de cada fichero de test.
// Añade los "matchers" de jest-dom (toBeInTheDocument, toHaveTextContent...).
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom no implementa scrollTo: se sustituye por una función vacía.
// (Los tests del proxy usan el entorno "node", donde no existe window.)
if (typeof window !== 'undefined') window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
