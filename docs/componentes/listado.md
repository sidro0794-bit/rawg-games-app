# Listado: GameGrid, Pagination, StatusMessage, Header y Footer

Rama: `feature/game-cards` · Spec: [`game-catalog`](../../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/game-catalog/spec.md)

## `GameGrid.jsx`

**Recibe:** `games` (lista). Devuelve un `<ul aria-label="Lista de juegos">` con un `<li>` y una `GameCard` por juego. La cuadrícula es CSS Grid con `repeat(auto-fill, minmax(240px, 1fr))`: en móvil sale una columna y en escritorio hasta cuatro, sin *media queries*.

## `Pagination.jsx`

**Recibe:** `page`, `hasPrevious`, `hasNext`, `onChange(nuevaPagina)` y `disabled`.

| Botón | Desactivado cuando |
| --- | --- |
| ← Anterior | `page <= 1`, `!hasPrevious` o está cargando |
| Siguiente → | `!hasNext` o está cargando |

`hasNext` / `hasPrevious` vienen del servidor (`toGamesPage` convierte los campos `next` / `previous` de RAWG en booleanos). El texto "Página N" tiene `aria-live="polite"` para que los lectores de pantalla anuncien el cambio.

## `StatusMessage.jsx`

**Recibe:** `type` (`loading` | `empty` | `error`), `message` opcional y `onRetry` opcional.

| type | Rol ARIA | Contenido por defecto |
| --- | --- | --- |
| `loading` | `status` | *spinner* + "Cargando juegos…" |
| `empty` | `status` | "No se han encontrado juegos" |
| `error` | `alert` | el mensaje + botón **Reintentar** si hay `onRetry` |

Los mensajes de error vienen de `ApiError` (ver [cliente-y-datos.md](cliente-y-datos.md)): por ejemplo, un 429 muestra "Demasiadas peticiones, espera un momento y vuelve a intentarlo."

## `Header.jsx`

Logo y nombre (enlace a `#/`, que vuelve al listado) y lema. Recibe `children` para colocar debajo el buscador y los filtros sin que `Header` tenga que saber nada de ellos (composición).

## `Footer.jsx`

Atribución obligatoria de RAWG: "Datos e imágenes de RAWG", con enlace `target="_blank" rel="noopener noreferrer"` (el `noopener` impide que la página abierta controle la nuestra con `window.opener`).

## Tests

[`smallComponents.test.jsx`](../../src/components/smallComponents.test.jsx) y [`App.test.jsx`](../../src/App.test.jsx): botones desactivados en la primera y la última página, `onChange(2)` al pulsar Siguiente, los tres estados de `StatusMessage`, el botón Reintentar, el enlace seguro del pie, una tarjeta por juego y el error 429 de la app completa.
