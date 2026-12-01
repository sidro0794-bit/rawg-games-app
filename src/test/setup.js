// Se ejecuta antes de cada fichero de test.
// Añade los "matchers" de jest-dom (toBeInTheDocument, toHaveTextContent...).
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
