# Estilos: `src/styles/`

CSS plano dividido por zonas e importado en `src/main.jsx`. Vite lo empaqueta en un único fichero `dist/assets/index-*.css`.

| Fichero | Contiene |
| --- | --- |
| `global.css` | Variables de diseño (paleta, tipografías, radios), *reset* mínimo, botones, cabecera, pie, cuadrícula, estados y paginación |
| `cards.css` | Tarjeta "pegatina", nota Metacritic y pastillas de plataformas |
| `detail.css` | Ficha: rejilla de dos columnas (una por debajo de 800 px), cuadro de datos y descripción con letra capital |
| `search.css` | Buscador y filtros |

## Dirección visual (rama `feature/pastel-redesign`)

La primera versión tenía el típico tema oscuro con degradado morado y un emoji como logo. Se cambió a algo con más carácter propio:

- **Papel y tinta.** Fondo crema (`--paper: #fbf6ee`), tarjetas casi blancas (`--card`) y texto/bordes en un gris ciruela muy oscuro (`--ink: #2f2a3b`), en lugar de negro puro.
- **Seis pasteles** con un uso concreto:

  | Variable | Color | Dónde se usa |
  | --- | --- | --- |
  | `--lavender` | `#ddd5f7` | Sombra de tarjetas, foco, *hover* de botones, logotipo |
  | `--mint` | `#c8ecd9` | Metacritic ≥ 75, sombras, plataformas |
  | `--peach` | `#ffd9c7` | Sombras, plataformas, sombra de la portada en la ficha |
  | `--sky` | `#cde7f6` | Plataformas, contador "N resultados" |
  | `--butter` | `#fbecac` | Metacritic 50-74, subrayado de rotulador de los títulos, valoración ★ |
  | `--rose` | `#f9cfd8` | Metacritic < 50, mensajes de error |

- **Tarjetas tipo pegatina:** borde de 2 px en tinta y una sombra **sólida** desplazada (`box-shadow: 6px 6px 0 var(--tint)`), sin desenfoque. Cada tarjeta de la fila usa un pastel distinto con `:nth-child(5n + …)`, cambiando solo la variable `--tint`. Al pasar el ratón, la tarjeta "se levanta" (`translate(-2px, -2px)`) y la sombra crece.
- **Tipografía:** titulares en serif del sistema (`Iowan Old Style`, `Palatino Linotype`, `Georgia`…) y texto en `Segoe UI`/`system-ui`. No se cargan fuentes de Google porque la CSP solo permite `font-src 'self'`.
- **Detalles:** título del listado con subrayado de rotulador amarillo (un `linear-gradient` en el fondo), letra capital en la descripción (`::first-letter`), estados de carga y vacío con borde discontinuo, y logotipo de cartucho dibujado en SVG dentro de `Header.jsx`.
- **Textos** menos genéricos: lema "Notas, plataformas y fichas de casi un millón de juegos." y ejemplos reales en el buscador ("Hades, Celeste, Zelda…").

## Por qué no hay `style={...}` en ningún componente

La CSP de producción tiene `style-src 'self'`: solo se aceptan hojas de estilo servidas por nuestro dominio, y el navegador bloquearía un atributo `style` inline. Por eso los colores que dependen de datos (Metacritic) o de la posición (sombra de cada tarjeta) se resuelven con **clases** y **selectores CSS**. El logotipo SVG usa atributos de presentación (`fill`, `stroke`), que no son estilos inline y la CSP sí permite.

## Accesibilidad

- Texto sobre pastel con tonos oscuros específicos (`--mint-ink`, `--butter-ink`, `--rose-ink`) para superar el contraste AA.
- `:focus-visible` con contorno lavanda oscuro de 3 px.
- `prefers-reduced-motion`: el *spinner* gira más despacio y se quitan las transiciones.
- *Mobile-first* sin scroll horizontal: márgenes de 16 px y cuadrícula `auto-fill`. En móviles estrechos, el cuadro de datos de la ficha pasa a una columna.
