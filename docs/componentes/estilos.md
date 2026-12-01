# Estilos: `src/styles/`

CSS plano dividido por zonas e importado en `src/main.jsx`. Vite lo empaqueta en un único fichero `dist/assets/index-*.css`.

| Fichero | Contiene |
| --- | --- |
| `global.css` | Variables de color (`--bg`, `--accent`, `--green`…), *reset* mínimo, botones, cabecera, pie, cuadrícula, estados (*spinner*) y paginación |
| `cards.css` | Tarjeta, Metacritic (4 colores) y pastillas de plataformas |
| `detail.css` | Ficha: rejilla de dos columnas que pasa a una por debajo de 800 px, lista de datos y descripción |
| `search.css` | Buscador y filtros (rama `feature/search-filters`) |

## Por qué no hay `style={...}` en ningún componente

La CSP de producción tiene `style-src 'self'`: solo se aceptan hojas de estilo servidas por nuestro dominio. Un atributo `style` inline lo bloquearía el navegador. Por eso los colores dinámicos (Metacritic) se resuelven con **clases** (`metacritic--high`, etc.).

## Accesibilidad y diseño

- Tema oscuro (`color-scheme: dark`) con contraste suficiente para texto normal.
- `:focus-visible` con contorno morado de 3 px: se ve dónde está el foco al navegar con teclado.
- `prefers-reduced-motion`: el *spinner* gira más despacio para quien lo pide en su sistema.
- Diseño *mobile-first* sin scroll horizontal: márgenes laterales de 16 px y cuadrícula `auto-fill`.
