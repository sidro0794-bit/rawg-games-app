# Fase 1 · Exploración y propuesta con seguridad integrada

Este documento cuenta cómo se hizo la Fase 1 del proyecto: obtener la clave, explorar el problema con OpenSpec (`/opsx:explore`), generar los artefactos (`/opsx:propose`) y revisarlos a mano para meter la seguridad **antes** de escribir código.

## 1. Preparación

| Paso | Comando / acción | Resultado |
| --- | --- | --- |
| Instalar OpenSpec (ya estaba) | `npm install -g @fission-ai/openspec` | `openspec --version` → 2.1.1 |
| Crear la carpeta | `mkdir rawg-games-app` y `git init -b main` | Repositorio vacío en `main` |
| Inicializar OpenSpec | `openspec init --tools claude --language es --scope project` | Carpeta `openspec/` (con `config.yaml`, `specs/`, `changes/`) y las *skills* de OpenSpec para Claude Code en `.claude/skills/` |
| API Key de RAWG | Registro en <https://rawg.io/apidocs> → *Get API Key* | Clave personal, que **solo** se pega en `.env` y en Vercel |

> En esta versión de OpenSpec los comandos `/opsx:explore` y `/opsx:propose` del enunciado se instalan como *skills* llamadas `openspec-explore` y `openspec-propose` (ficheros `.claude/skills/*/SKILL.md`). Hacen lo mismo.

### Contexto del proyecto en `openspec/config.yaml`

Antes de proponer nada se rellenó el campo `context` de `openspec/config.yaml` con el stack (React + Vite + funciones de Vercel), las reglas de seguridad y el flujo de ramas. Además se añadieron reglas por artefacto:

```yaml
rules:
  design:
    - Incluir siempre una sección "Seguridad" con decisiones sobre secretos, XSS y arquitectura
  tasks:
    - Agrupar las tareas por rama feature/...
    - Las tareas de seguridad se marcan como "Tarea de Seguridad N"
```

Así, cualquier artefacto que se genere después ya nace con la seguridad como requisito.

## 2. Exploración (`/opsx:explore`)

Petición usada:

> "Quiero crear una web-app en JavaScript/React que consuma la API de RAWG para mostrar videojuegos populares, buscador y ficha de detalle. Necesito que la arquitectura contemple la seguridad de la API Key, sanitización de datos en el DOM y buenas prácticas de repositorio."

Conclusiones de la exploración:

1. **La clave va en la URL.** RAWG pide `https://api.rawg.io/api/games?key=TU_CLAVE`. Si el navegador hace esa petición, la clave aparece en F12 → Network.
2. **`.env` no basta en un frontend.** Con Vite, una variable `VITE_RAWG_API_KEY` se copia literalmente dentro de `dist/assets/*.js` al compilar. Ignorar `.env` en git evita subirla a GitHub, pero no evita que llegue al navegador.
3. **Hace falta un intermediario.** Una función *serverless* (`/api/games`) recibe la petición del navegador, añade la clave en el servidor y devuelve el JSON. El navegador nunca ve la clave.
4. **XSS.** RAWG devuelve `description` con HTML. Pintarla con `innerHTML` permitiría inyectar código si la API (o alguien que la suplante) mandara `<script>` o `<img onerror>`. RAWG también ofrece `description_raw` en texto plano: se usa esa.
5. **Hosting.** Como hay funciones de servidor, GitHub Pages queda descartado. Vercel encaja con Vite y permite `/api` y variables de entorno cifradas.
6. **Endpoints de RAWG necesarios:** `/games` (lista, búsqueda, filtros, paginación), `/games/{id}` (detalle), `/genres` y `/platforms/lists/parents` (opciones de filtros).

## 3. Propuesta (`/opsx:propose`)

Con `openspec new change crear-app-rawg` se creó el cambio y se generaron, en orden, los artefactos que pide el esquema `spec-driven` (`openspec status --change crear-app-rawg --json` da el orden):

| Artefacto | Fichero | Qué contiene |
| --- | --- | --- |
| proposal | [`proposal.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/proposal.md) | Por qué, qué cambia, capacidades e impacto |
| specs | [`specs/*/spec.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/) | Requisitos (SHALL/MUST) con escenarios WHEN/THEN |
| design | [`design.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/design.md) | Decisiones técnicas, alternativas y sección **Seguridad** |
| tasks | [`tasks.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/tasks.md) | Tareas por rama, con las 3 Tareas de Seguridad |

Capacidades (una `spec.md` por cada una):

- `rawg-proxy` → clave solo en el servidor, validación, errores 401/404/429, respuestas recortadas.
- `game-catalog` → listado popular, tarjetas, paginación, errores visibles.
- `game-search` → buscador con *debounce* y filtros por género y plataforma.
- `game-detail` → ficha `#/game/<id>`.
- `safe-rendering` → anti-XSS, enlaces e imágenes seguros, cabeceras HTTP.

## 4. Revisión manual del bloque de seguridad

El enunciado pide editar a mano `spec.md`, `design.md` y `tasks.md`. Lo que se comprobó/añadió en cada uno:

| Requisito del enunciado | Dónde quedó |
| --- | --- |
| Clave nunca *hardcoded*, `.env` en `.gitignore`, `.env.example` vacío | `specs/rawg-proxy/spec.md` → *La clave de RAWG solo existe en el entorno del servidor* (escenario "Repositorio"); `design.md` → Seguridad → Gestión de secretos |
| Prohibido `innerHTML` sin sanitizar, usar `textContent` / renderizado seguro | `specs/safe-rendering/spec.md` → *Texto de la API mostrado como texto* (escenario del `<img onerror>`); `design.md` → Prevención de XSS |
| Frontend puro vs. proxy, qué se ve en F12 | `design.md` → Decisión 1 y Seguridad de arquitectura |
| Tarea de Seguridad 1 (`.gitignore` + `.env.example` antes del primer commit con API) | `tasks.md` 1.1 |
| Tarea de Seguridad 2 (módulo de peticiones con la clave del entorno, errores 401 y 429) | `tasks.md` 2.2 |
| Tarea de Seguridad 3 (buscar la clave real y `npm audit`) | `tasks.md` 5.1 |

Correcciones hechas durante la revisión:

- El filtro de plataformas se cambió a **plataformas padre** (`parent_platforms`): había ~50 plataformas concretas y el desplegable era incómodo. Se corrigió el escenario de `rawg-proxy` para que nombre el parámetro real.
- Se añadió el escenario "Parámetro no permitido" (`key=otra`) para que nadie pueda inyectar otra clave por la URL.

Validación final de la propuesta:

```powershell
openspec validate crear-app-rawg --strict
# Change 'crear-app-rawg' is valid
openspec status --change crear-app-rawg
# Progress: 4/4 artifacts complete
```

## 5. Primer commit (Tarea de Seguridad 1)

El primer commit de `main` solo contiene OpenSpec, `.gitignore`, `.gitattributes` y `.env.example`: ningún código que use la API.

```powershell
Copy-Item .env.example .env      # .env local para pegar la clave
git check-ignore -v .env         # .gitignore:3:.env  .env  -> ignorado
git check-ignore -v .env.example # .gitignore:5:!.env.example -> excepción: sí se sube
git add -A
git commit -m "chore: OpenSpec, .gitignore y .env.example (Tarea de Seguridad 1)"
```

## 6. Cierre del ciclo (al final del proyecto)

Con las 20 tareas de `tasks.md` marcadas `[x]`:

```powershell
openspec validate crear-app-rawg --strict   # Change 'crear-app-rawg' is valid
openspec archive crear-app-rawg -y
# Totals: + 17 requisitos · Change 'crear-app-rawg' archived as '2026-12-01-crear-app-rawg'.
```

Resultado:

- [`openspec/specs/`](../openspec/specs/): especificación viva del sistema (las 5 capacidades, 17 requisitos).
- [`openspec/changes/archive/2026-12-01-crear-app-rawg/`](../openspec/changes/archive/2026-12-01-crear-app-rawg/): el cambio completo (propuesta, specs, design con Seguridad y tasks con todo `[x]`), tal como se usó durante el desarrollo.

Siguiente fase: [Fase 2 · Desarrollo por ramas](fase-2-desarrollo-por-ramas.md).
