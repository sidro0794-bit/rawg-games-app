# GameFinder · App de videojuegos con RAWG

Web-app hecha en React que usa la API de [RAWG](https://rawg.io/apidocs). Muestra los videojuegos populares, permite buscar por nombre, filtrar por género y plataforma y abrir la ficha de cada juego. La clave de la API **nunca llega al navegador**: todas las peticiones pasan por un proxy *serverless* en Vercel.

Proyecto individual hecho con el flujo **OpenSpec** (SDD + ODD), con la seguridad escrita en los artefactos **antes** de programar.

| Entregable | Enlace |
| --- | --- |
| 🌐 **Aplicación en producción** | **<https://rawg-games-app-gray.vercel.app>** |
| 📦 Repositorio | <https://github.com/sidro0794-bit/rawg-games-app> |
| 📋 Tablero Kanban (GitHub Project) | <https://github.com/users/sidro0794-bit/projects/1/views/2> |
| 🔀 Pull Requests de las ramas `feature/...` | [#6 api-security](https://github.com/sidro0794-bit/rawg-games-app/pull/6) · [#7 game-cards](https://github.com/sidro0794-bit/rawg-games-app/pull/7) · [#8 search-filters](https://github.com/sidro0794-bit/rawg-games-app/pull/8) · [#10 pastel-redesign](https://github.com/sidro0794-bit/rawg-games-app/pull/10) |
| 📐 Artefactos OpenSpec | [`openspec/`](openspec/): [proposal](openspec/changes/archive/2026-12-01-crear-app-rawg/proposal.md) · [specs](openspec/specs/) · [design (sección Seguridad)](openspec/changes/archive/2026-12-01-crear-app-rawg/design.md#seguridad) · [tasks (todas `[x]`)](openspec/changes/archive/2026-12-01-crear-app-rawg/tasks.md) |
| 🧭 Guía paso a paso y clic a clic | [`pasos.md`](pasos.md) |

![Cuadrícula de juegos populares en vista de escritorio](docs/capturas/07-cuadricula-escritorio.jpg)

---

## Índice

1. [Funcionalidades](#1-funcionalidades)
2. [Arquitectura y seguridad](#2-arquitectura-y-seguridad)
3. [Cómo ejecutarlo en local](#3-cómo-ejecutarlo-en-local)
4. [Estructura del proyecto](#4-estructura-del-proyecto)
5. [Fase 1 · OpenSpec con seguridad integrada](#5-fase-1--openspec-con-seguridad-integrada)
6. [Fase 2 · Desarrollo por ramas y Kanban](#6-fase-2--desarrollo-por-ramas-y-kanban)
7. [Fase 3 · Comparativa de hosting y despliegue](#7-fase-3--comparativa-de-hosting-y-despliegue)
8. [Informe de decisión (respuestas)](#8-informe-de-decisión-respuestas)
9. [Documentación detallada](#9-documentación-detallada)

---

## 1. Funcionalidades

- **Juegos populares** en una cuadrícula de tarjetas: portada, nombre, nota Metacritic con color (verde ≥ 75, amarillo 50-74, rojo < 50), plataformas, géneros y año.
- **Paginación** (Anterior / Siguiente).
- **Buscador por nombre** que espera a que dejes de escribir (300 ms) o a que pulses Enter.
- **Filtros por género y plataforma**, combinables con la búsqueda, con contador "N resultados" y botón *Limpiar filtros*.
- **Ficha de detalle** (`#/game/<id>`): descripción, fecha, Metacritic, valoración, géneros, plataformas, desarrolladores, editores, ESRB, duración y web oficial. Se puede compartir el enlace directo.
- **Errores comprensibles** en español (límite de peticiones, sin conexión, juego no encontrado) con botón *Reintentar*.
- Accesible con teclado y lector de pantalla, y adaptada a móvil.
- Diseño propio en **tonos pastel** sobre fondo crema: tarjetas tipo pegatina con sombra de color, titulares serif y logotipo de cartucho en SVG (explicado en [docs/componentes/estilos.md](docs/componentes/estilos.md)).

![Cabecera con buscador y filtros](docs/capturas/00-produccion-cabecera.jpg)

| Búsqueda + filtros | Ficha de detalle |
| --- | --- |
| ![Búsqueda "witcher" con RPG y PC](docs/capturas/02-busqueda-y-filtros.jpg) | ![Ficha de The Witcher 3](docs/capturas/03-ficha-detalle.jpg) |

## 2. Arquitectura y seguridad

```text
 Navegador (React + Vite)                Vercel                                  RAWG
 ───────────────────────                 ─────────────────────────────           ─────────────────
 GET /api/games?search=witcher  ──────▶  api/games.js (función serverless)
                                          1. valida parámetros (lista blanca)
                                          2. lee RAWG_API_KEY de process.env
                                          3. GET /games?…&key=****  ─────────▶  api.rawg.io
                                          4. recorta la respuesta   ◀─────────
 JSON sin clave                 ◀──────  5. Cache-Control: s-maxage (CDN)
 <img src="https://media.rawg.io/…">  (imágenes públicas, sin clave)
```

| Riesgo | Medida | Dónde |
| --- | --- | --- |
| Clave subida a GitHub | `.env` en `.gitignore`, `.env.example` vacío, primer commit sin código de API | `.gitignore`, commit `d6c175f` |
| Clave visible en el navegador (F12) | Proxy serverless: la clave solo existe en el servidor. Sin prefijo `VITE_` | `api/`, `api/_lib/rawg.js` |
| XSS con datos de la API | Todo se pinta con `{…}` de React; nunca `innerHTML` ni `dangerouslySetInnerHTML`; descripción en texto plano (`description_raw`) | `src/components/`, test XSS |
| Enlaces o imágenes maliciosos | Solo `http(s)` en enlaces y `https` en imágenes; `rel="noopener noreferrer"` | `api/_lib/transform.js` |
| Parámetros manipulados (`?key=`…) | Lista blanca y límites; lo demás se descarta | `api/_lib/validate.js` |
| Abuso del cupo de RAWG | Caché en el CDN de Vercel, `page_size` fijo y *debounce* en el buscador | `api/_lib/http.js`, `SearchBar` |
| Inyección de scripts externos / clickjacking | CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` | `vercel.json` |
| Dependencias vulnerables | `npm audit` antes de cada fusión (0 vulnerabilidades) | `npm run check` |

Detalle completo: [docs/seguridad.md](docs/seguridad.md).

## 3. Cómo ejecutarlo en local

Requisitos: Node.js 20 o superior y una API Key gratuita de [rawg.io/apidocs](https://rawg.io/apidocs).

```powershell
git clone https://github.com/sidro0794-bit/rawg-games-app.git
cd rawg-games-app
npm install
Copy-Item .env.example .env        # y pega tu clave después de RAWG_API_KEY=
npm run dev                        # http://localhost:5173
```

No hace falta Vercel CLI: un plugin de Vite ([`dev/apiDevPlugin.js`](dev/apiDevPlugin.js)) sirve en local las mismas funciones de `api/` que usa Vercel.

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con `/api` |
| `npm test` | 87 tests (Vitest + Testing Library) |
| `npm run build` | Compila a `dist/` |
| `npm run preview` | Sirve `dist/` con `/api` **y las cabeceras de `vercel.json`** (para probar la CSP) |
| `npm run audit:secrets` | Busca la clave real en git y en `dist/`, y métodos que insertan HTML |
| `npm run audit:deps` | `npm audit --audit-level=moderate` |
| `npm run check` | Todo lo anterior seguido (se ejecuta antes de cada fusión a `main`) |

## 4. Estructura del proyecto

```text
rawg-games-app/
├── api/                     Funciones serverless de Vercel (proxy hacia RAWG)
│   ├── _lib/                Lógica compartida (no se publica: empieza por "_")
│   │   ├── http.js          Respuestas JSON, errores, caché, 405
│   │   ├── rawg.js          ÚNICO sitio que lee RAWG_API_KEY; fetch con timeout
│   │   ├── transform.js     Recorte de campos, URLs seguras, description_raw
│   │   └── validate.js      Lista blanca de parámetros
│   ├── games.js  game.js  genres.js  platforms.js
├── dev/apiDevPlugin.js      /api en local y cabeceras de vercel.json en preview
├── docs/                    Documentación por fase, componente y seguridad
├── openspec/                Artefactos OpenSpec (config, specs, cambio archivado)
├── scripts/audit-secrets.mjs  Auditoría propia (Tarea de Seguridad 3)
├── src/
│   ├── components/          GameCard, GameGrid, GameDetail, SearchBar, Filters…
│   ├── hooks/               useGames, useGameDetail, useHashRoute, useDebouncedValue, useFilterOptions
│   ├── services/rawgClient.js  Cliente HTTP (solo llama a /api)
│   ├── styles/              CSS sin estilos inline (compatible con la CSP)
│   └── utils/format.js
├── tests/api/proxy.test.js  Tests del proxy
├── .env.example             Plantilla vacía (.env real ignorado por git)
├── vercel.json              Cabeceras de seguridad
└── pasos.md                 Guía para repetirlo todo clic a clic
```

## 5. Fase 1 · OpenSpec con seguridad integrada

- `openspec init --tools claude --language es`. El contexto del proyecto y las reglas ("el design debe tener sección Seguridad", "tareas de seguridad numeradas") se escribieron en [`openspec/config.yaml`](openspec/config.yaml).
- **Exploración** (`/opsx:explore`): la clave viaja en la URL de RAWG; `.env` no basta en un frontend; hace falta un proxy; RAWG devuelve HTML en `description`.
- **Propuesta** (`/opsx:propose`) del cambio `crear-app-rawg` con 5 capacidades: `rawg-proxy`, `game-catalog`, `game-search`, `game-detail` y `safe-rendering`.
- **Revisión manual** del bloque de seguridad en `spec.md`, `design.md` y `tasks.md`. Validado con `openspec validate --strict`.
- Al terminar, el cambio se **archivó** (`openspec archive`): sus specs pasaron a [`openspec/specs/`](openspec/specs/) y el cambio completo quedó en [`openspec/changes/archive/2026-12-01-crear-app-rawg/`](openspec/changes/archive/2026-12-01-crear-app-rawg/).

Tareas de seguridad del [`tasks.md`](openspec/changes/archive/2026-12-01-crear-app-rawg/tasks.md), todas `[x]`:

| Tarea | Cómo se cumplió |
| --- | --- |
| **Tarea de Seguridad 1** · `.gitignore` y `.env.example` antes del primer commit con código de API | Primer commit `d6c175f` (solo OpenSpec + `.gitignore` + `.env.example`). `git check-ignore -v .env` → ignorado |
| **Tarea de Seguridad 2** · módulo de peticiones con la clave del entorno, errores 401 y 429 | `api/_lib/rawg.js`: 401/403 → 502 sin revelar la clave; 429 → 429 + `Retry-After`; timeout → 504. 30 tests |
| **Tarea de Seguridad 3** · auditoría personal antes de subir + `npm audit` | `scripts/audit-secrets.mjs` + `npm audit` en `npm run check` antes de cada fusión. 0 hallazgos, 0 vulnerabilidades, 0 apariciones de la clave en el historial de git |

Más detalle: [docs/fase-1-exploracion-y-propuesta.md](docs/fase-1-exploracion-y-propuesta.md).

## 6. Fase 2 · Desarrollo por ramas y Kanban

- **Tablero** [GitHub Project](https://github.com/users/sidro0794-bit/projects/1/views/2) con las columnas `To Do`, `In Progress`, `Review / Testing` y `Done`, y una tarjeta (issue) por módulo.
- **Ramas** `feature/api-security` → `feature/game-cards` → `feature/search-filters` y, al final, `feature/pastel-redesign` para el rediseño visual. Cada una con commits por tarea, un Pull Request con su lista de verificación, `npm run check` comentado en el PR y fusión con *merge commit* a `main`.

![Tablero Kanban](docs/capturas/06-tablero-kanban.jpg)

Más detalle: [docs/fase-2-desarrollo-por-ramas.md](docs/fase-2-desarrollo-por-ramas.md).

## 7. Fase 3 · Comparativa de hosting y despliegue

| Plataforma | Tipo de alojamiento ideal | ¿Soporta Backend / Serverless para ocultar API Keys? | Plan gratuito (Free Tier) | Cuándo elegirla |
| --- | --- | --- | --- | --- |
| **GitHub Pages** | Solo sitios estáticos (HTML/CSS/JS o React compilado). | **No.** Todo el código es público en el navegador. | Sí, gratuito para repositorios públicos. | Portafolios o demos que usan APIs sin clave o con claves públicas. Aquí expondría la clave: **descartada**. |
| **Vercel** | Frontend moderno (React, Vite, Next.js) + *Serverless Functions*. | **Sí.** Permite crear `/api/...` y guardar variables de entorno en la nube. | Sí, plan gratuito para proyectos personales/educativos. | Frontend Vite/React con unas pocas funciones de servidor (proxy). Detecta Vite, publica `api/` sin configurar y crea *previews* por PR. **Elegida.** |
| **Railway** | Backend completo (Node.js, Python, bases de datos) y contenedores. | **Sí.** Ejecuta servidores completos 24/7 con variables de entorno seguras. | Crédito gratuito limitado (trial / hobby). | Servidores siempre encendidos (WebSockets, colas, BD propia). Para 4 rutas de proxy es demasiado y gasta crédito. |
| **Netlify** | Sitios estáticos + *Netlify Functions* (similar a Vercel). | **Sí.** Variables de entorno y funciones *serverless*. | Sí, plan gratuito. | Alternativa equivalente a Vercel; exige mover `api/` a `netlify/functions/` y añadir redirecciones. |
| **Render** | Webs estáticas, backends (Node/Python) y bases de datos. | **Sí.** Soporta servidores backend reales gratuitos (con reposo tras inactividad). | Sí, plan gratuito para estáticos y servicios web. | Backend Express/FastAPI gratis si no importa el arranque en frío (~1 min) tras inactividad; serían 2 servicios. |

**Despliegue:** repositorio importado en Vercel, `RAWG_API_KEY` añadida como variable *sensitive* en *Production* y *Preview* (sin subir nunca `.env`) y despliegue continuo desde `main`. Verificado en producción con F12 → Network, cabeceras y `curl`. Detalle: [docs/comparativa-hosting.md](docs/comparativa-hosting.md) y [docs/fase-3-despliegue.md](docs/fase-3-despliegue.md).

## 8. Informe de decisión (respuestas)

### ¿Qué plataforma elegiste y por qué descartaste las otras?

Elegí **Vercel**. El proyecto es un frontend React compilado con Vite que necesita un pequeño backend para esconder la clave, y Vercel hace las dos cosas en el mismo despliegue:

- convierte cada fichero de `api/` en una función *serverless* sin configuración;
- guarda `RAWG_API_KEY` cifrada por entorno;
- detecta Vite solo;
- se conecta a GitHub para desplegar en cada `push` a `main` y crear una *preview* por PR;
- su CDN cachea las respuestas de `/api` (`s-maxage`), lo que ahorra cupo de RAWG. En producción, la segunda petición devuelve `X-Vercel-Cache: HIT`.

Es gratis en el plan *Hobby*.

Descarté las demás por esto:

- **GitHub Pages** solo sirve ficheros estáticos. La clave tendría que ir en el JavaScript del navegador, que es justo lo que prohíbe la sección de Seguridad del `design.md`.
- **Railway** está pensado para servidores 24/7 y su plan gratuito es un crédito limitado. Es demasiado para un proxy de cuatro rutas.
- **Netlify** habría funcionado, pero obliga a mover las funciones a `netlify/functions/` y a escribir redirecciones. Vercel acepta la estructura `api/` tal cual.
- **Render** obliga a desplegar dos servicios (estático + backend), y en el plan gratuito el backend se duerme: la primera visita tras un rato tarda cerca de un minuto.

### ¿Cómo protegiste la API_KEY en el repositorio y qué ocurre con ella en producción al inspeccionar con F12?

**En el repositorio:**

1. Antes de escribir código de API, el primer commit (`d6c175f`) añadió `.gitignore` con `.env`, `.env.*` y `.vercel`, y un `.env.example` con `RAWG_API_KEY=` vacío.
2. La variable se llama `RAWG_API_KEY`, **sin** el prefijo `VITE_`. Vite solo mete en el JavaScript del navegador las variables `VITE_*`, así que esta nunca llega al bundle.
3. Solo un fichero lee la clave: `api/_lib/rawg.js` (`process.env.RAWG_API_KEY`), que se ejecuta en el servidor. Los errores nunca devuelven ni registran la URL con la clave.
4. Antes de cada fusión, `npm run audit:secrets` busca el valor real de la clave en todos los ficheros versionados y en `dist/`. Al final se buscó también en todo el historial (`git log --all -p`): **0 apariciones**.
5. En Vercel, la clave se pegó a mano en *Settings → Environment Variables* y está marcada como *sensitive*: ni siquiera el panel la vuelve a mostrar.

**En producción, con F12:** en la pestaña Network solo aparecen peticiones a nuestro dominio (`/`, `/assets/…`, `/api/genres`, `/api/platforms`, `/api/games?…`) y las imágenes públicas de `media.rawg.io`. Ninguna petición va a `api.rawg.io` y ninguna lleva `key=`. Las respuestas de `/api` son JSON recortado sin la clave, y el fichero `assets/index-*.js` tampoco la contiene (comprobado buscando su valor exacto). La clave solo existe dentro de la función de Vercel mientras se ejecuta. Si la app fuera solo frontend, la clave aparecería en la URL de cada petición y dentro del JavaScript, aunque `.env` estuviera en `.gitignore`.

### ¿Qué vulnerabilidad o fallo de seguridad evitaste gracias a incluir la seguridad en los artefactos de OpenSpec antes de programar?

La principal: **exponer la API Key en el navegador**. El camino "obvio" con Vite habría sido poner `VITE_RAWG_API_KEY` en `.env` y llamar a RAWG desde React. Habría funcionado, `.env` no se habría subido a GitHub y parecería seguro. Pero la clave habría quedado incrustada en `dist/assets/*.js` y visible en cada petición en F12, al alcance de cualquiera para gastar el cupo. Como el `design.md` tenía que responder antes de programar "frontend puro o proxy", la arquitectura nació con el proxy y no hubo que rehacer nada.

Gracias a los artefactos también se evitaron:

- **XSS:** la spec `safe-rendering` exigía mostrar `<img src=x onerror=alert(1)>` como texto. Por eso la ficha usa `description_raw` en vez del HTML de `description`, que habría tentado a usar `dangerouslySetInnerHTML`. Hay un test que lo comprueba.
- **Inyección de parámetros:** el escenario "Parámetro no permitido" de `rawg-proxy` obligó a la lista blanca, así que nadie puede colar `?key=otra` ni parámetros arbitrarios hacia RAWG.
- **Enlaces `javascript:`** en la web oficial del juego: se descartan en el servidor.
- **Subir la clave por descuido:** la Tarea de Seguridad 1 forzó a que `.gitignore` existiera antes del primer código que la usa, y la Tarea de Seguridad 3 dejó un script que lo comprueba en cada fusión.

## 9. Documentación detallada

| Documento | Contenido |
| --- | --- |
| [pasos.md](pasos.md) | **Guía completa para repetir el proyecto paso a paso y clic a clic** |
| [docs/fase-1-exploracion-y-propuesta.md](docs/fase-1-exploracion-y-propuesta.md) | OpenSpec: init, explore, propose y revisión de seguridad |
| [docs/fase-2-desarrollo-por-ramas.md](docs/fase-2-desarrollo-por-ramas.md) | Tablero, ramas, PR, pruebas |
| [docs/fase-3-despliegue.md](docs/fase-3-despliegue.md) | Vercel, verificación con F12 y `curl`, rollback |
| [docs/comparativa-hosting.md](docs/comparativa-hosting.md) | Tabla y decisión de hosting |
| [docs/seguridad.md](docs/seguridad.md) | Todas las medidas de seguridad |
| [docs/auditoria.md](docs/auditoria.md) | Script `audit-secrets` y resultados |
| [docs/api-proxy.md](docs/api-proxy.md) | Cada fichero de `api/` y el plugin de desarrollo |
| [docs/componentes/](docs/componentes/README.md) | Cada componente, hook, utilidad y hoja de estilos |

---

Datos e imágenes de [RAWG](https://rawg.io). Proyecto educativo.
