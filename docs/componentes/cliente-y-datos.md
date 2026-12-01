# Cliente HTTP y carga de datos: rawgClient y useGames

Rama: `feature/api-security` · Specs: [`rawg-proxy`](../../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/rawg-proxy/spec.md), [`game-catalog`](../../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/game-catalog/spec.md)

## `services/rawgClient.js`

Único sitio del frontend que hace `fetch`. **Solo llama a `/api/...` de nuestro dominio**, así que aquí no hay ni puede haber clave.

```js
apiGet(path, params, { signal })   // GET /api/<path>?<params sin vacíos>
getGames({ page, search, genres, platforms }, options)
getGame(id, options)
getGenres(options)
getPlatforms(options)
```

### `ApiError`

Error con `status` y `message` en español:

| status | Mensaje |
| --- | --- |
| 0 (sin red) | No hay conexión con el servidor. Comprueba tu conexión a Internet. |
| 400 | el del servidor (por ejemplo, "La búsqueda no puede superar 100 caracteres.") |
| 404 | No se ha encontrado lo que buscas. |
| 429 | Demasiadas peticiones, espera un momento y vuelve a intentarlo. *(siempre este)* |
| 500 / 502 / 504 | el del servidor o uno genérico si la respuesta no trae JSON |

Detalles:

- Los parámetros vacíos (`search=''`) no se envían: URLs más limpias y mejor caché.
- Un `AbortError` (petición cancelada a propósito) se deja pasar tal cual para que los hooks lo ignoren.
- Si el servidor responde algo que no es JSON (por ejemplo, una página de error HTML), se usa el mensaje por defecto de ese código.

## `hooks/useGames.js`

```js
const { status, data, error, retry } = useGames({ page, search, genres, platforms });
```

- `status`: `'loading'` → `'success'` | `'error'`.
- `data`: `{ count, page, hasNext, hasPrevious, results }`.
- Cada vez que cambia un criterio se crea un `AbortController` nuevo y el *cleanup* del efecto cancela la petición anterior. Sin esto, si escribes "wit" y luego "witcher", una respuesta lenta de "wit" podría llegar después y pisar los resultados buenos.
- `retry()` incrementa un contador interno que es dependencia del efecto: repite exactamente la misma petición.

## Tests

[`rawgClient.test.js`](../../src/services/rawgClient.test.js) (7) y [`useGames.test.js`](../../src/hooks/useGames.test.js) (4): la URL nunca contiene `rawg.io` ni `key=`, 200, 429, 400 con mensaje del servidor, 504 sin JSON, red caída, cancelación, cambio de página, petición anterior cancelada y reintento.
