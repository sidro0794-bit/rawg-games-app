# Componentes y hooks del frontend

Mapa de la interfaz y enlace a la explicación de cada pieza. Todo el código está en `src/`.

```text
App ─────────────────────────────── estado: página, búsqueda, filtros · vista según el hash
├── Header
│   ├── SearchBar                    (feature/search-filters)
│   └── Filters                      (feature/search-filters)
├── main
│   ├── vista "list"
│   │   ├── StatusMessage            carga / vacío / error + Reintentar
│   │   ├── GameGrid
│   │   │   └── GameCard × 20
│   │   │       ├── PlatformList
│   │   │       └── MetacriticBadge
│   │   └── Pagination
│   └── vista "detail"  (#/game/<id>)
│       └── GameDetail
│           ├── MetacriticBadge
│           ├── PlatformList
│           └── StatusMessage
└── Footer                           atribución a RAWG
```

| Fichero | Documento |
| --- | --- |
| `App.jsx` | [app.md](app.md) |
| `components/GameCard.jsx`, `MetacriticBadge.jsx`, `PlatformList.jsx` | [game-card.md](game-card.md) |
| `components/GameGrid.jsx`, `Pagination.jsx`, `StatusMessage.jsx`, `Header.jsx`, `Footer.jsx` | [listado.md](listado.md) |
| `components/GameDetail.jsx`, `hooks/useGameDetail.js`, `hooks/useHashRoute.js` | [game-detail.md](game-detail.md) |
| `components/SearchBar.jsx`, `components/Filters.jsx`, `hooks/useDebouncedValue.js`, `hooks/useFilterOptions.js` | [busqueda-y-filtros.md](busqueda-y-filtros.md) |
| `services/rawgClient.js`, `hooks/useGames.js` | [cliente-y-datos.md](cliente-y-datos.md) |
| `utils/format.js` | [utilidades.md](utilidades.md) |
| `styles/*.css` | [estilos.md](estilos.md) |

## Reglas comunes a todos los componentes

1. **Nada de HTML de la API.** Los textos se pintan con `{valor}`; React los escapa. No se usa `dangerouslySetInnerHTML` en ningún sitio (`npm run audit:secrets` lo comprueba).
2. **Sin estilos inline** (`style={...}`): todo va por clases CSS, porque la CSP de producción solo permite hojas de estilo del propio dominio (`style-src 'self'`).
3. **Accesibilidad:** las tarjetas son enlaces reales (Tab + Enter), los mensajes usan `role="status"` / `role="alert"`, las imágenes tienen `alt` y la ficha mueve el foco a su título.
4. **Cada componente tiene su test** junto a él (`*.test.jsx`).
