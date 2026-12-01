# Proposal

## Why

Queremos una web-app de videojuegos que muestre los juegos populares, permita buscarlos y filtrarlos y enseñe una ficha de detalle, usando la API gratuita de RAWG. La API exige una clave privada (`RAWG_API_KEY`), así que la seguridad tiene que decidirse **antes** de programar: si la clave se escribe en el código o viaja en las peticiones del navegador, cualquiera puede copiarla y gastar nuestro cupo.

## What Changes

- Nueva aplicación React + Vite con tres vistas: listado de juegos populares, resultados de búsqueda/filtros y ficha de detalle.
- Nuevas funciones serverless en `/api` (Vercel) que hacen de **proxy** hacia RAWG: añaden la clave en el servidor, validan los parámetros y devuelven solo los campos necesarios.
- Gestión de secretos: `.env` local ignorado por git, `.env.example` vacío como plantilla y variable `RAWG_API_KEY` en el panel de Vercel.
- Renderizado seguro: ningún dato de RAWG se inserta como HTML (sin `innerHTML` ni `dangerouslySetInnerHTML`).
- Manejo explícito de errores HTTP de RAWG (401 clave inválida, 404, 429 límite de peticiones, errores de red).
- Cabeceras de seguridad HTTP (CSP, `X-Content-Type-Options`, `Referrer-Policy`, anti-iframe) en el despliegue.
- Script de auditoría propia (`npm run audit:secrets`) y `npm audit` antes de cada subida.

## Capabilities

### New Capabilities
- `rawg-proxy`: endpoints propios del servidor que consultan RAWG con la clave secreta, validan la entrada, recortan la respuesta y traducen los errores HTTP.
- `game-catalog`: listado paginado de juegos populares en tarjetas (portada, nombre, puntuación Metacritic, plataformas, géneros).
- `game-search`: búsqueda por nombre y filtros por género y plataforma, combinables y paginados.
- `game-detail`: ficha de detalle de un juego con descripción en texto plano, datos principales y enlace de vuelta.
- `safe-rendering`: reglas de presentación segura de datos externos (texto escapado, enlaces e imágenes controlados, cabeceras de seguridad).

### Modified Capabilities
- Ninguna (proyecto nuevo, `openspec/specs/` está vacío).

## Impact

- Código nuevo: `src/` (componentes React, hooks y cliente HTTP), `api/` (funciones serverless y librería compartida `api/_lib/`), `vite.config.js` (adaptador para usar las funciones en local), `vercel.json` (cabeceras).
- Dependencias: `react`, `react-dom`; desarrollo: `vite`, `@vitejs/plugin-react`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
- Sistemas externos: API de RAWG (`https://api.rawg.io/api`), imágenes de `media.rawg.io`, Vercel (hosting y variables de entorno) y GitHub (repositorio, ramas, Pull Requests y tablero Project).
- Fuera de alcance: cuentas de usuario, favoritos persistentes, base de datos propia.
