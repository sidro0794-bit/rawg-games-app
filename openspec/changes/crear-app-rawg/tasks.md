# Tasks

## 1. Preparación del repositorio (rama `main`, antes de cualquier código de API)

- [x] 1.1 Tarea de Seguridad 1: crear `.gitignore` (con `.env`, `.env.*`, `.vercel`, `node_modules`, `dist`, excepto `.env.example`) y `.env.example` con `RAWG_API_KEY=` vacío; verificar con `git check-ignore .env` que `.env` queda ignorado y hacer el commit inicial antes de escribir código que use la API
- [x] 1.2 Crear el proyecto React + Vite (`package.json`, `index.html`, `src/main.jsx`, `vite.config.js`) con Vitest configurado; verificar que `npm run build` y `npm test` terminan sin errores
- [x] 1.3 Crear el repositorio público `rawg-games-app` en GitHub, subir `main` y crear el tablero GitHub Project con las columnas To Do, In Progress, Review / Testing y Done; verificar que el tablero muestra una tarjeta por módulo

## 2. Rama `feature/api-security`: proxy seguro hacia RAWG y paginación

- [x] 2.1 Implementar `api/_lib/` (lectura de `RAWG_API_KEY`, validación de parámetros, `fetch` con timeout, traducción de errores, recorte de campos); verificar con tests unitarios de validación y de cada error (sin clave → 500, 401 → 502, 404 → 404, 429 → 429, timeout → 504)
- [x] 2.2 Tarea de Seguridad 2: implementar `api/games.js`, `api/game.js`, `api/genres.js` y `api/platforms.js` leyendo la clave solo del entorno y manejando 401 y 429; verificar con tests que la respuesta nunca contiene la clave y que los parámetros no permitidos (`key`) se descartan
- [ ] 2.3 Añadir el plugin de desarrollo de Vite que sirve `/api` en local leyendo `.env`; verificar con `npm run dev` que `/api/games?page=2` devuelve juegos reales y que la petición del navegador no lleva la clave
- [x] 2.4 Implementar `src/services/rawgClient.js` (`ApiError` con mensajes en español) y el hook `useGames` con paginación básica y `AbortController`; verificar con tests del cliente (200, 429, red caída)
- [x] 2.5 Documentar el proxy y la gestión de secretos en `docs/` y verificar que los ejemplos de comandos funcionan tal cual

## 3. Rama `feature/game-cards`: tarjetas modulares

- [x] 3.1 Implementar `GameCard`, `MetacriticBadge` y `PlatformList` con estilos en `src/styles/`; verificar con tests que se muestran portada, nombre, Metacritic con su color y plataformas, y los marcadores "Sin imagen" y "N/D"
- [x] 3.2 Implementar `GameGrid`, `Pagination`, `StatusMessage`, `Header` y `Footer` (con atribución a RAWG); verificar con tests los estados de carga, vacío y error con "Reintentar"
- [x] 3.3 Implementar `GameDetail`, `useGameDetail` y `useHashRoute` (`#/game/<id>`, botón Volver, enlace directo); verificar con tests que la descripción usa `description_raw` y que un `id` inválido no hace petición
- [x] 3.4 Añadir el test XSS (nombre `<img src=x onerror=alert(1)>` se muestra como texto) y verificar que pasa; documentar cada componente en `docs/componentes/`

## 4. Rama `feature/search-filters`: buscador y filtros

- [x] 4.1 Implementar `SearchBar` con `useDebouncedValue` (300 ms, máximo 100 caracteres, Enter para buscar); verificar con tests que solo se busca al dejar de escribir
- [x] 4.2 Implementar `Filters` y `useFilterOptions` (géneros y plataformas padre, botón "Limpiar filtros", desplegable desactivado si falla); verificar con tests la combinación búsqueda + género + plataforma y el texto "N resultados"
- [ ] 4.3 Documentar el buscador y los filtros en `docs/componentes/` y verificar en el navegador la búsqueda "witcher" con un filtro activo

## 5. Auditoría, despliegue y verificación final (rama `main`)

- [ ] 5.1 Tarea de Seguridad 3: crear `scripts/audit-secrets.mjs` (busca el valor real de la clave y los métodos HTML prohibidos en los ficheros versionados y en `dist/`), ejecutarlo junto a `npm audit` antes de cada fusión a `main` y verificar que ambos terminan sin hallazgos
- [ ] 5.2 Añadir `vercel.json` con las cabeceras de seguridad (CSP, nosniff, Referrer-Policy, frame-ancestors) y verificar con `npm run build && npm run preview` que la web carga sin errores de CSP en consola
- [ ] 5.3 Configurar `RAWG_API_KEY` en Vercel (Production y Preview), conectar el repositorio para despliegue continuo desde `main` y verificar que la URL pública carga juegos
- [ ] 5.4 Verificar en producción con F12 → Network que solo hay peticiones a `/api/...` y a `media.rawg.io`, que ninguna contiene la clave y que las cabeceras de seguridad están presentes; documentarlo en `docs/fase-3-despliegue.md`
- [ ] 5.5 Completar el README con la tabla comparativa de hosting, la elección justificada y las respuestas del informe; verificar que todos los enlaces del README funcionan

## Workflow follow-up

- Revisar que todas las tareas están marcadas `[x]` y ejecutar `openspec validate crear-app-rawg --strict`.
- Archivar el cambio con `openspec archive crear-app-rawg` para pasar las specs a `openspec/specs/`.
