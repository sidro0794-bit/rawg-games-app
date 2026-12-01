# `App.jsx`: componente raíz

`App` es el único componente con estado de "pantalla". Todo lo demás recibe datos por *props*.

## Estado

| Estado | Para qué |
| --- | --- |
| `route` (de `useHashRoute`) | Qué vista se ve: listado o ficha |
| `page` | Página del listado |
| `search`, `genres`, `platforms` | Criterios del buscador y filtros (rama `feature/search-filters`) |
| `games` (de `useGames`) | Resultado de la petición actual |

Cambiar la búsqueda o un filtro **vuelve a la página 1** (se piden resultados nuevos desde el principio).

## Flujo

1. Al montar, `useGames({ page: 1 })` pide `/api/games?page=1`.
2. `GameList` (componente interno) elige entre `StatusMessage` y `GameGrid` según `status`, y siempre muestra `Pagination` salvo en error.
3. Al pulsar una tarjeta cambia el hash a `#/game/<id>` → `useHashRoute` devuelve `view: 'detail'` → se muestra `GameDetail`.
4. El listado no se borra del estado: al volver con Atrás, `useGames` pide la misma página con los mismos criterios.

## Botón Volver

`App` guarda en un `useRef` la vista anterior. Si la ficha se abrió desde el listado, Volver hace `history.back()`; si se entró por un enlace directo, va a `#/` (así nunca te saca de la web). Detalle en [game-detail.md](game-detail.md#botón-volver-appjsx).

## Por qué no hay React Router ni un gestor de estado

La app tiene dos vistas y un único listado. `useState` + un hook de hash de 20 líneas cubren todo, y así hay menos dependencias que auditar con `npm audit`.
