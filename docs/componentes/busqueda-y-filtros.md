# Búsqueda y filtros: SearchBar, Filters, useDebouncedValue y useFilterOptions

Rama: `feature/search-filters` · Spec: [`game-search`](../../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/game-search/spec.md)

## `hooks/useDebouncedValue.js`

`useDebouncedValue(value, 300)` devuelve `value` solo cuando lleva 300 ms sin cambiar: cada cambio reinicia un `setTimeout` y el *cleanup* cancela el anterior. Si escribes "witcher" seguido, se hace **una** petición en vez de siete. Así se ahorra cupo de RAWG y se evitan parpadeos.

## `components/SearchBar.jsx`

**Recibe:** `value` (búsqueda actual en `App`) y `onSearch(texto)`.

- Guarda su propio `text` mientras escribes. El `input` es `type="search"` con `maxLength={100}`, el mismo límite que valida el servidor (si alguien lo salta, el servidor responde 400).
- Cuando el texto "se asienta" (300 ms), llama a `onSearch(texto.trim())` si es distinto del actual.
- **Enter** (envío del `<form role="search">`) busca al momento. `preventDefault()` evita que se recargue la página.
- Borrar el texto → `onSearch('')` → `App` vuelve a "Juegos populares".
- Si `App` cambia `value` desde fuera (botón *Limpiar filtros*), un `useEffect` sincroniza el campo.
- Accesibilidad: `<label>` oculto visualmente ("Buscar juegos por nombre").

## `hooks/useFilterOptions.js`

Pide `/api/genres` y `/api/platforms` **en paralelo** al montar y devuelve `{ genres, platforms }`, cada uno con su propio `{ status, options }`. Si uno falla, el otro no se ve afectado. Las respuestas del servidor tienen 24 h de caché en el CDN, porque estas listas casi nunca cambian.

## `components/Filters.jsx`

**Recibe:** `genre`, `platform`, `onGenreChange`, `onPlatformChange`, `onClear` y `canClear`.

- Dos `<select>` (componente interno `FilterSelect`) con `<label>` visible: **Género** y **Plataforma**.
- Primera opción: "Todos los géneros" / "Todas las plataformas" (valor `""` = sin filtro).
- Mientras cargan: "Cargando…" y desactivado. Si fallan: **"No disponible"** y desactivado (spec: *Fallo al cargar las opciones*).
- Los valores son ids numéricos como texto (`"4"`). Es justo el formato que acepta la lista blanca del servidor (`^\d+(,\d+)*$`).
- Las plataformas son **plataformas padre** (PC, PlayStation, Xbox, Nintendo…). El servidor traduce `platforms` a `parent_platforms` de RAWG.
- **Limpiar filtros** solo se activa si hay algún criterio puesto.

## Integración en `App.jsx`

```text
SearchBar ─onSearch──▶ setSearch + setPage(1) ┐
Filters ───onGenre───▶ setGenre  + setPage(1) ├─▶ useGames({ page, search, genres, platforms })
        ───onPlatform▶ setPlatform+setPage(1) ┘          │
        ───onClear───▶ todo a '' y página 1               ▼
                                     GET /api/games?page=1&search=witcher&genres=4&platforms=1
```

- Todos los criterios van en **una sola petición** (spec: *Combinar búsqueda y filtros*).
- Con criterios activos el título pasa a "Resultados" y aparece "N resultados" (`formatNumber`, `aria-live="polite"`).
- El buscador y los filtros se ocultan en la ficha de detalle.
- Si cambia un criterio mientras una petición anterior sigue en marcha, `useGames` la cancela con `AbortController`.

## Tests

- [`SearchBar.test.jsx`](../../src/components/SearchBar.test.jsx): con temporizadores falsos, a los 299 ms no busca y a los 300 ms sí, una sola vez. También Enter, recorte de espacios, campo vacío, `maxLength` y sincronización.
- [`Filters.test.jsx`](../../src/components/Filters.test.jsx): opciones cargadas, ids enviados, "No disponible" con el otro desplegable operativo, y Limpiar.
- [`App.search.test.jsx`](../../src/App.search.test.jsx): integración completa (página 2 → filtros + búsqueda → URL combinada en página 1 → "12.345 resultados" → Limpiar → listado popular).
