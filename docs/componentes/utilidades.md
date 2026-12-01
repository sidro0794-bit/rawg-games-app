# Utilidades: `src/utils/format.js`

Funciones puras (sin React) que convierten datos en **texto**. Ninguna devuelve HTML.

| Función | Entrada → salida | Uso |
| --- | --- | --- |
| `formatDate(iso)` | `"2013-09-17"` → `"17 sept 2013"`; vacío o inválido → `"Fecha desconocida"` | Ficha: lanzamiento |
| `formatYear(iso)` | `"2013-09-17"` → `"2013"`; vacío → `"—"` | Tarjeta |
| `metacriticLevel(score)` | `92` → `"high"`, `60` → `"mid"`, `30` → `"low"`, `null` → `"none"` | `MetacriticBadge` |
| `formatNumber(n)` | `12345` → `"12.345"` | Contador de resultados |
| `toParagraphs(text)` | `"a\n\nb"` → `["a", "b"]` | Descripción de la ficha |

`formatDate` añade `T00:00:00` a la fecha para que se interprete en hora local; sin eso, `new Date("2013-09-17")` se toma en UTC y en algunas zonas horarias saldría el día anterior.

Las fechas y los números usan `Intl` con `es-ES`: no se necesita ninguna librería.
