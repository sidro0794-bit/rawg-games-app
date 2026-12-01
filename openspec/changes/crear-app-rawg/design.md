# Design

## Context

Proyecto nuevo: el repositorio solo contiene la estructura de OpenSpec. La motivación está en `proposal.md` (sección Why) y los comportamientos en `specs/`. Restricciones que condicionan el diseño:

- RAWG exige enviar la clave como parámetro `?key=` en cada petición. Si el navegador llamara a RAWG directamente, la clave aparecería en la pestaña **Network** de F12.
- El hosting elegido es **Vercel**, que sirve el frontend estático compilado por Vite y ejecuta funciones serverless de la carpeta `api/`.
- RAWG pide atribución: hay que enlazar a rawg.io como fuente de los datos.
- Trabajo individual, por ramas `feature/...`, con un tablero Kanban en GitHub Projects.

## Goals / Non-Goals

**Goals:**
- Que la clave **no salga nunca del servidor** (ni repositorio, ni bundle, ni peticiones del navegador).
- Frontend modular: cada componente en su fichero, con su test.
- Que el mismo código de `/api` funcione en local (`npm run dev`) y en Vercel, sin instalar Vercel CLI.
- Errores claros para el usuario (401, 404, 429, red).

**Non-Goals:**
- Cuentas de usuario, favoritos o base de datos propia.
- Proteger `/api` frente a abuso masivo (rate limiting propio); se documenta como riesgo.
- Renderizado en servidor (SSR) o Next.js.

## Decisions

### 1. Arquitectura: frontend estático + proxy serverless (elegida) frente a solo frontend
- **Elegido:** el navegador solo llama a `/api/*` de nuestro dominio. Las funciones de `api/` añaden `RAWG_API_KEY` desde `process.env` y llaman a `https://api.rawg.io/api`.
- **Alternativa descartada — solo frontend con `VITE_RAWG_API_KEY`:** Vite incrusta en el JavaScript compilado toda variable que empieza por `VITE_`. Aunque `.env` no se suba a GitHub, la clave acabaría en `dist/assets/*.js` y en cada petición visible con F12. Solo serviría asumiendo que la clave es pública.
- **Alternativa descartada — backend Express 24/7 (Render/Railway):** funciona, pero añade un servidor que mantener y, en Render gratis, arranques en frío de ~1 minuto. Las funciones de Vercel cubren lo mismo con menos piezas.

### 2. Endpoints propios
| Endpoint | RAWG | Uso |
| --- | --- | --- |
| `GET /api/games?page&search&genres&platforms` | `/games` | Listado, búsqueda y filtros |
| `GET /api/game?id=<n>` | `/games/{id}` | Ficha de detalle |
| `GET /api/genres` | `/genres` | Opciones del filtro Género |
| `GET /api/platforms` | `/platforms/lists/parents` | Opciones del filtro Plataforma |

- Se usa `id` en query (`/api/game?id=3328`) en vez de ruta dinámica `[id].js` para que el adaptador local sea trivial.
- El filtro de plataforma usa **plataformas padre** (PC, PlayStation, Xbox…; 14 opciones) en lugar de las ~50 plataformas concretas: más usable. El parámetro propio `platforms` se traduce a `parent_platforms` de RAWG.
- `page_size` lo fija el servidor (20) y no lo elige el cliente.

### 3. Formato de las funciones: API web estándar (`Request` → `Response`)
- Cada fichero de `api/` exporta `GET(request)` y devuelve un `Response`. Vercel lo admite de forma nativa con el runtime Node.js.
- Ventajas: se puede probar con `new Request(...)` en Vitest sin servidor, y el adaptador local es pequeño.
- La lógica común (lectura de la clave, validación, `fetch` con timeout, traducción de errores, recorte de campos) vive en `api/_lib/`. Vercel no publica como ruta los ficheros que empiezan por `_`.

### 4. Desarrollo local sin Vercel CLI
- Un plugin propio en `vite.config.js` (`apiDevPlugin`) monta los mismos handlers de `api/` en el servidor de desarrollo de Vite: convierte la petición de Node en `Request`, llama a `GET` y copia el `Response`.
- `loadEnv(mode, cwd, '')` lee `.env` y copia **solo** `RAWG_API_KEY` a `process.env` del proceso de Vite (servidor). Como el nombre no empieza por `VITE_`, Vite nunca la incluye en el bundle.

### 5. Frontend
- React + Vite, sin router externo: un hook `useHashRoute` lee `#/game/<id>` (enlaces directos y botón atrás funcionan; no hace falta configurar *rewrites*).
- Estado de búsqueda/filtros/página en `App`, pasado por props a componentes pequeños: `Header`, `SearchBar`, `Filters`, `GameGrid`, `GameCard`, `MetacriticBadge`, `PlatformList`, `Pagination`, `StatusMessage`, `GameDetail`, `Footer`.
- Peticiones centralizadas en `src/services/rawgClient.js` (`ApiError` con `status` y mensaje en español) y hooks `useGames`, `useGameDetail`, `useFilterOptions`, `useDebouncedValue`.
- `AbortController` en los hooks para cancelar peticiones antiguas cuando cambia la búsqueda (evita resultados desordenados).

### 6. Pruebas
- Vitest + Testing Library + jsdom. Tests de: validación y errores del proxy (con `fetch` simulado), cliente HTTP, componentes (incluido el test XSS) y hooks principales.

## Seguridad

### Gestión de secretos (`.env` y `.gitignore`)
- `RAWG_API_KEY` solo en `.env` (local) y en *Settings → Environment Variables* de Vercel (Production y Preview).
- `.gitignore` bloquea `.env`, `.env.*` y `.vercel`, con excepción explícita de `.env.example`.
- `.env.example` con `RAWG_API_KEY=` vacío, versionado como plantilla.
- `.gitignore` y `.env.example` se suben **antes** del primer commit con código que use la API (Tarea de Seguridad 1).
- La clave nunca se imprime en logs ni se devuelve en errores; las URLs hacia RAWG no se registran.

### Prevención de XSS
- React escapa todo lo que se pinta con `{valor}`. Prohibido `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML` y `document.write`.
- La ficha usa `description_raw` (texto plano) y la divide en párrafos por saltos de línea; nunca `description` (HTML).
- Enlaces externos: solo `http:`/`https:` (se valida con `new URL`), `target="_blank"` + `rel="noopener noreferrer"`.
- Imágenes: solo URLs `https://`.
- `npm run audit:secrets` busca los métodos prohibidos y falla si aparecen.
- CSP en `vercel.json` como segunda barrera: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://media.rawg.io data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`.

### Seguridad de arquitectura (frontend puro vs. proxy)
- Con solo frontend, la clave **viajaría en la URL de cada petición** a `api.rawg.io` y se vería en F12 → Network, además de estar dentro del JS compilado. Ese límite **no se asume**: por eso existe el proxy.
- Con el proxy, en F12 solo se ven peticiones a `/api/...` de nuestro dominio y respuestas JSON sin clave. Las imágenes sí se descargan directamente de `media.rawg.io`, pero esas URLs son públicas y no llevan la clave.
- La clave queda cifrada en Vercel y solo la leen las funciones en tiempo de ejecución.

### Validación en el servidor
- Lista blanca de parámetros; cualquier otro (por ejemplo, alguien que intente `?key=...`) se descarta.
- `page` entero 1-500; `search` ≤ 100 caracteres; `genres`/`platforms` solo dígitos separados por comas (máx. 5 valores); `id` entero positivo.
- `fetch` hacia RAWG con *timeout* de 8 s mediante `AbortSignal.timeout`.
- Solo método GET (resto → 405).

## Risks / Trade-offs

- [Cualquiera puede llamar a nuestro `/api` y gastar el cupo de RAWG] → respuestas cacheadas en el CDN de Vercel (`s-maxage`), `page_size` fijo y validación estricta; un rate limit propio queda fuera de alcance.
- [RAWG cambia el formato de su respuesta] → el recorte de campos tolera campos ausentes (valores `null` / listas vacías) y los tests cubren juegos incompletos.
- [Límite mensual de peticiones del plan gratuito de RAWG] → caché del CDN y *debounce* de 300 ms en la búsqueda.
- [Las imágenes vienen de un dominio externo] → solo `https://media.rawg.io` permitido por la CSP.
- [Dependencias con vulnerabilidades] → `npm audit` antes de cada fusión a `main`.

## Migration Plan

1. Configurar `RAWG_API_KEY` en Vercel (Production y Preview) antes del primer despliegue.
2. Conectar el repositorio de GitHub a Vercel: cada *push* a `main` despliega producción y cada rama/PR genera una *preview*.
3. *Rollback*: en Vercel → Deployments → "Promote to Production" sobre el despliegue anterior, o `git revert` del merge en `main`.
4. Si la clave se filtrara: regenerarla en rawg.io, actualizarla en Vercel y en `.env`, y volver a desplegar.
