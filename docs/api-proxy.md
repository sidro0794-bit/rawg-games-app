# Proxy `/api`: cómo funciona el servidor

El navegador **nunca** habla con `api.rawg.io`. Habla con nuestras funciones de `/api`, que añaden la clave en el servidor. Este documento explica cada fichero de `api/` y del plugin de desarrollo.

```text
Navegador ──GET /api/games?page=2──▶ Función de Vercel (api/games.js)
                                       │ 1. valida parámetros (lista blanca)
                                       │ 2. lee RAWG_API_KEY de process.env
                                       │ 3. GET https://api.rawg.io/api/games?...&key=****
                                       │ 4. recorta la respuesta
Navegador ◀──JSON sin clave──────────┘ 5. Cache-Control: s-maxage (CDN)
```

## Endpoints

| Endpoint | Llama a RAWG | Caché CDN | Errores posibles |
| --- | --- | --- | --- |
| `GET /api/games?page&search&genres&platforms` | `/games` | 10 min | 400, 429, 500, 502, 504 |
| `GET /api/game?id=<n>` | `/games/{id}` | 1 h | 400, 404, 429, 500, 502, 504 |
| `GET /api/genres` | `/genres` | 24 h | 429, 500, 502, 504 |
| `GET /api/platforms` | `/platforms/lists/parents` | 24 h | 429, 500, 502, 504 |

Cualquier otro método (POST, PUT, PATCH, DELETE) → **405** con cabecera `Allow: GET`.

Formato de los errores (siempre JSON, siempre `Cache-Control: no-store`):

```json
{ "error": "Demasiadas peticiones a RAWG. Espera un momento y vuelve a intentarlo." }
```

## Ficheros

### `api/_lib/http.js` — respuestas y errores

- `HttpError(status, message, headers)`: error con código HTTP y un mensaje **apto para el usuario**.
- `jsonOk(data, { cacheSeconds })`: respuesta 200. Si `cacheSeconds > 0` añade `Cache-Control: public, max-age=0, s-maxage=N, stale-while-revalidate=2N`. `max-age=0` hace que el navegador pregunte siempre, y `s-maxage` deja que el CDN de Vercel guarde la respuesta y no gaste peticiones de RAWG.
- `jsonError(status, message)`: respuesta de error con `no-store` (los errores no se cachean).
- `withErrorHandling(handler)`: envoltorio de todos los endpoints. Convierte `HttpError` en su respuesta y cualquier otra excepción en un 500 genérico. En el log solo escribe el **tipo** del error, nunca la URL (llevaría la clave).
- `methodNotAllowed()`: respuesta 405.

> La carpeta se llama `_lib` porque Vercel **no publica como ruta** los ficheros de `api/` que empiezan por `_`.

### `api/_lib/validate.js` — lista blanca de parámetros

| Parámetro | Regla | Si no se cumple |
| --- | --- | --- |
| `page` | entero 1-500 (por defecto 1) | 400 |
| `search` | texto, máx. 100 caracteres, se recorta | 400 |
| `genres` | `^\d{1,6}(,\d{1,6})*$`, máx. 5 valores | 400 |
| `platforms` | igual que `genres`; se envía a RAWG como `parent_platforms` | 400 |
| `id` | entero positivo | 400 |
| cualquier otro (`key`, `ordering`, `dates`...) | se ignora | — |

`buildGamesQuery()` construye el objeto que se manda a RAWG: fija `page_size=20`, añade `search_precise=true` si hay búsqueda y, si **no** la hay, `ordering=-added` (los más añadidos a bibliotecas, es decir, los populares).

### `api/_lib/rawg.js` — el único sitio que toca la clave

- `getApiKey()`: lee `process.env.RAWG_API_KEY`. Si está vacía, lanza `HttpError(500)` **antes** de llamar a RAWG.
- `buildRawgUrl(path, params)`: monta `https://api.rawg.io/api<path>?...&key=<clave>`. La clave se pone la última y con `searchParams.set`, así que un `key` que viniera en `params` queda sobrescrito.
- `fetchRawg(path, params)`: `fetch` con `AbortSignal.timeout(8000)`.
  - Timeout → 504. Fallo de red → 502. JSON roto → 502.
  - Estado no OK → `mapRawgError()`.
- `mapRawgError(response)`:

| RAWG responde | Nosotros respondemos | Motivo |
| --- | --- | --- |
| 401 / 403 | **502** "no puede autenticarse con RAWG" | La clave es problema del servidor, no del usuario; no se dice cuál es |
| 404 | 404 | Juego inexistente |
| 429 | **429** + `Retry-After` | Límite de peticiones; el frontend muestra "espera un momento" |
| otro (5xx...) | 502 | RAWG caído |

### `api/_lib/transform.js` — recorte de respuestas

RAWG devuelve objetos muy grandes (capturas, tags, tiendas...). Aquí se eligen solo los campos que pinta la interfaz:

- `toGameSummary(game)` → `id, slug, name, released, background_image, metacritic, rating, platforms, genres`.
  - `background_image` solo si empieza por `https://`; si no, `null`.
  - `platforms` sale de `parent_platforms` (PC, PlayStation...).
- `toGamesPage(data, page)` → `{ count, page, hasNext, hasPrevious, results }`.
- `toGameDetail(game)` → lo anterior + `description` (**de `description_raw`, texto plano**), `website` (solo `http`/`https`), `developers`, `publishers`, `esrb`, `playtime`.
- `toOptions(data)` → `[{ id, name }]` para los desplegables.

### `api/games.js`, `api/game.js`, `api/genres.js`, `api/platforms.js`

Cada uno exporta `GET(request)` con la firma web estándar (`Request` → `Response`), que Vercel ejecuta directamente con el runtime de Node.js. Ejemplo completo:

```js
export const GET = withErrorHandling(async (request) => {
  const { searchParams } = new URL(request.url);
  const query = buildGamesQuery(searchParams); // valida y descarta parámetros extra
  const data = await fetchRawg('/games', query);
  return jsonOk(toGamesPage(data, query.page), { cacheSeconds: 600 });
});
```

## Desarrollo local: `dev/apiDevPlugin.js`

Para no depender de Vercel CLI, un plugin de Vite monta los mismos ficheros de `api/` en `npm run dev` y `npm run preview`:

1. Si la URL coincide con `^/api/([a-z][a-z0-9-]*)/?$` (sin `..` ni barras raras), busca `api/<nombre>.js`.
2. Convierte la petición de Node en un `Request` estándar.
3. Llama a la función exportada con el nombre del método (`GET`).
4. Copia el `Response` (estado, cabeceras y cuerpo) a la respuesta de Node.

En `vite.config.js`:

```js
const env = loadEnv(mode, projectDir, '');   // lee .env
if (env.RAWG_API_KEY && mode !== 'test') {
  process.env.RAWG_API_KEY = env.RAWG_API_KEY; // solo al proceso del servidor
}
```

Vite solo expone al navegador las variables con prefijo `VITE_` (`import.meta.env.VITE_*`). `RAWG_API_KEY` no lo tiene, así que nunca entra en el JavaScript compilado.

## Cómo probarlo

```powershell
npm run dev
# En otra terminal:
curl.exe -s "http://localhost:5175/api/games?page=1"          # 200 con juegos (o 500 si falta la clave)
curl.exe -s "http://localhost:5175/api/games?page=0"          # 400
curl.exe -s "http://localhost:5175/api/game?id=abc"           # 400
curl.exe -s -X POST "http://localhost:5175/api/games" -i      # 405
```

Tests automáticos: [`tests/api/proxy.test.js`](../tests/api/proxy.test.js) (30 casos, con `fetch` simulado: no gastan peticiones reales).
