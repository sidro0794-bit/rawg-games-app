import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { apiDevPlugin } from './dev/apiDevPlugin.js';

// Configuración de Vite (frontend) y Vitest (tests).
export default defineConfig(({ mode }) => {
  // loadEnv con prefijo '' lee TODO el .env, pero solo copiamos RAWG_API_KEY al
  // proceso de Node (servidor). Al no empezar por VITE_, Vite nunca la mete en el
  // JavaScript del navegador (solo expone import.meta.env.VITE_*).
  const projectDir = fileURLToPath(new URL('.', import.meta.url));
  const env = loadEnv(mode, projectDir, '');
  if (env.RAWG_API_KEY && mode !== 'test') {
    process.env.RAWG_API_KEY = env.RAWG_API_KEY;
  }

  return {
    plugins: [react(), apiDevPlugin()],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.js'],
      css: false,
    },
  };
});
