import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Configuración de Vite (frontend) y Vitest (tests).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: false,
  },
});
