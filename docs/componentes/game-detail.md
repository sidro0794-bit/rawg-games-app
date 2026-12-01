# Ficha de detalle: GameDetail, useGameDetail y useHashRoute

Rama: `feature/game-cards` · Spec: [`game-detail`](../../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/game-detail/spec.md)

## `hooks/useHashRoute.js` — router mínimo

No se usa React Router: con el hash basta y no hace falta configurar redirecciones en Vercel.

`parseHash(hash)`:

| Hash | Resultado |
| --- | --- |
| `""`, `#/`, `#/lo-que-sea` | `{ view: 'list' }` |
| `#/game/3498` | `{ view: 'detail', id: 3498 }` |
| `#/game/abc`, `#/game/0`, `#/game/<script>` | `{ view: 'detail', id: null }` |

`useHashRoute()` lee el hash al montar y escucha el evento `hashchange`. Los enlaces directos (`https://.../#/game/3498`) y los botones Atrás/Adelante del navegador funcionan solos.

## `hooks/useGameDetail.js`

`useGameDetail(id)` → `{ status, game, error, retry }`.

- `id === null` (URL inválida) → error 404 "Juego no encontrado" **sin llamar a la API**.
- Si no, `GET /api/game?id=<id>` con `AbortController` (si cambias de juego rápido, se cancela la petición anterior).
- `retry()` repite la petición.

## `components/GameDetail.jsx`

**Recibe:** `id` y `onBack`.

Estados:

| status | Se muestra |
| --- | --- |
| `loading` | Volver + "Cargando ficha…" |
| `error` 404 | Volver + "Juego no encontrado" (sin Reintentar: no serviría) |
| `error` otro | Volver + mensaje + Reintentar |
| `success` | Ficha completa |

Ficha completa: portada (o "Sin imagen"), título `<h1>`, Metacritic, valoración media (★ x.xx / 5), plataformas, una lista `<dl>` con lanzamiento, géneros, desarrollo, edición, ESRB y duración media (cada fila solo si tiene dato), botón **Web oficial ↗** y la descripción.

Seguridad:

- La descripción es `description_raw` (texto plano) y la divide `toParagraphs()` en `<p>` por saltos de línea. Ningún HTML de RAWG se interpreta.
- La web oficial solo llega si su protocolo es `http`/`https` (lo filtra el servidor) y se abre con `target="_blank" rel="noopener noreferrer"`.

Accesibilidad: al cargar, la página sube arriba y el foco pasa al título (`tabIndex={-1}`), así un lector de pantalla anuncia el juego abierto.

## Botón Volver (`App.jsx`)

`App` recuerda si la ficha se abrió desde el listado en esta visita:

- **Sí** → `history.back()`: vuelve al listado con la misma página, búsqueda y filtros, porque ese estado vive en `App`, que nunca se desmonta.
- **No** (enlace directo) → `location.hash = '#/'`: va al inicio en vez de salir de la web.

## Tests

[`GameDetail.test.jsx`](../../src/components/GameDetail.test.jsx) y [`useHashRoute.test.js`](../../src/hooks/useHashRoute.test.js): llamada a `/api/game?id=3498`, párrafos, enlace seguro, test XSS de la descripción (`<script>` y `<b>` salen como texto), id inválido sin petición, 404 con Volver y sin Reintentar, y 8 casos de `parseHash`.
