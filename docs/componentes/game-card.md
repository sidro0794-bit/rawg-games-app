# GameCard, MetacriticBadge y PlatformList

Rama: `feature/game-cards` · Spec: [`game-catalog`](../../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/game-catalog/spec.md) → *Tarjeta de juego*

## `GameCard.jsx`

**Recibe:** `game` con la forma que devuelve `/api/games`:

```js
{ id, slug, name, released, background_image, metacritic, rating, platforms: [{id,name}], genres: [{id,name}] }
```

**Pinta:**

```text
<article class="card">
  <a href="#/game/<id>" aria-label="Ver ficha de <nombre>">
    portada (img alt=<nombre>)  ó  "Sin imagen"
    PlatformList
    <h3> nombre
    MetacriticBadge · año
    géneros (máx. 3, separados por " · ")
```

Decisiones:

- **Es un enlace `<a href="#/game/id">`**, no un `div` con `onClick`. Así funciona con teclado (Tab + Enter), con clic central (nueva pestaña) y con lectores de pantalla, sin código extra.
- `loading="lazy"` y `decoding="async"` en la imagen: no se descargan las 20 portadas de golpe.
- Si `background_image` es `null` (no hay portada o el servidor la descartó por no ser `https://`), se muestra un recuadro "Sin imagen" con `role="img"` y la misma altura, para no romper la cuadrícula.

Seguridad: `game.name` y los géneros se pintan con `{…}`. El test *XSS* le pasa el nombre `<img src=x onerror=alert(1)>` y un género `<script>alert(2)</script>` y comprueba que aparecen **como texto** y que no se crea ningún `<img>`, `<script>` ni atributo `onerror`.

## `MetacriticBadge.jsx`

**Recibe:** `score` (número o `null`).

| Nota | Clase | Color |
| --- | --- | --- |
| ≥ 75 | `metacritic--high` | verde |
| 50-74 | `metacritic--mid` | amarillo |
| < 50 | `metacritic--low` | rojo |
| `null` | `metacritic--none` | gris, texto "N/D" |

El cálculo está en `metacriticLevel()` de `utils/format.js`. El color va por **clase CSS** y no por `style={{color}}`, para cumplir la CSP.

## `PlatformList.jsx`

**Recibe:** `platforms` (lista `{id, name}`) y `max` (por defecto 4).

- Muestra las `max` primeras como "pastillas" y el resto como `+N`.
- Lista vacía → texto "Plataformas no indicadas".
- En la ficha se usa con `max={10}` para verlas todas.

## Tests

[`GameCard.test.jsx`](../../src/components/GameCard.test.jsx) y [`smallComponents.test.jsx`](../../src/components/smallComponents.test.jsx):

- Portada, nombre, Metacritic, año, plataformas y géneros visibles.
- El enlace apunta a `#/game/3498`.
- "Sin imagen" y "Metacritic: N/D" con datos incompletos.
- Test XSS.
- Las 6 franjas de color de Metacritic (incluidos los límites 75, 74, 50 y 49).
- `+N` en `PlatformList`.
