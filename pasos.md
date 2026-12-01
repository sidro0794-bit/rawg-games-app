# Guía paso a paso (clic a clic) para hacer el proyecto desde cero

Esta guía explica cómo repetir **todo** el proyecto en un PC con Windows, en el mismo orden en que se hizo. Los comandos son de **PowerShell**. Donde pone **Clic en «…»**, es el texto exacto del botón en la web (GitHub, RAWG y Vercel están en inglés).

> Convención: `código` = lo que escribes o copias · **«Botón»** = lo que pulsas · ➜ = resultado esperado.

---

## Índice

- [0. Preparar el ordenador](#0-preparar-el-ordenador)
- [1. Conseguir la API Key de RAWG](#1-conseguir-la-api-key-de-rawg)
- [2. Crear la carpeta e inicializar git y OpenSpec](#2-crear-la-carpeta-e-inicializar-git-y-openspec)
- [3. Explorar con `/opsx:explore`](#3-explorar-con-opsxexplore)
- [4. Proponer con `/opsx:propose` y revisar la seguridad a mano](#4-proponer-con-opsxpropose-y-revisar-la-seguridad-a-mano)
- [5. Tarea de Seguridad 1: `.gitignore` y `.env.example`](#5-tarea-de-seguridad-1-gitignore-y-envexample)
- [6. Crear el proyecto React + Vite](#6-crear-el-proyecto-react--vite)
- [7. Crear el repositorio en GitHub](#7-crear-el-repositorio-en-github)
- [8. Crear el tablero Kanban (GitHub Project)](#8-crear-el-tablero-kanban-github-project)
- [9. Rama `feature/api-security`](#9-rama-featureapi-security)
- [10. Rama `feature/game-cards`](#10-rama-featuregame-cards)
- [11. Rama `feature/search-filters`](#11-rama-featuresearch-filters)
- [12. Abrir, revisar y fusionar cada Pull Request](#12-abrir-revisar-y-fusionar-cada-pull-request)
- [13. Tarea de Seguridad 3 y cabeceras (`vercel.json`)](#13-tarea-de-seguridad-3-y-cabeceras-verceljson)
- [14. Desplegar en Vercel](#14-desplegar-en-vercel)
- [15. Verificar en producción con F12](#15-verificar-en-producción-con-f12)
- [16. Cerrar OpenSpec y el tablero](#16-cerrar-openspec-y-el-tablero)
- [17. Entregar](#17-entregar)
- [Problemas frecuentes](#problemas-frecuentes)

---

## 0. Preparar el ordenador

1. **Node.js** (20 o superior): ve a <https://nodejs.org> → **«Download Node.js (LTS)»** → abre el `.msi` → **«Next»** en todas las pantallas → **«Install»** → **«Finish»**.
2. **Git**: <https://git-scm.com/download/win> → **«Click here to download»** → instalar con las opciones por defecto (**«Next»** … **«Install»**).
3. **GitHub CLI** (para crear el repo y el tablero desde la terminal). Abre PowerShell y escribe:
   ```powershell
   winget install --id GitHub.cli -e
   ```
4. **OpenSpec**:
   ```powershell
   npm install -g @fission-ai/openspec
   ```
5. Cierra PowerShell y ábrelo de nuevo. Comprueba que todo responde:
   ```powershell
   node -v; npm -v; git --version; gh --version; openspec --version
   ```
   ➜ salen los números de versión.
6. Dile a git quién eres (solo la primera vez):
   ```powershell
   git config --global user.name "tu-usuario-de-github"
   git config --global user.email "tu-usuario@users.noreply.github.com"
   ```

## 1. Conseguir la API Key de RAWG

1. Abre <https://rawg.io/apidocs>.
2. Clic en **«Get API Key»**.
3. Si no tienes cuenta: **«Sign up»** → rellena correo, usuario y contraseña → **«Sign up»** → confirma el correo que te envían.
4. Vuelve a <https://rawg.io/apidocs> → **«Get API Key»**. Rellena el formulario (*App name*: `GameFinder`; *App URL*: puedes poner la de GitHub) → **«Submit»**.
5. ➜ Ves tu clave (32 caracteres). **No la pegues en ningún fichero del proyecto todavía** y nunca en el código.

## 2. Crear la carpeta e inicializar git y OpenSpec

```powershell
mkdir C:\Users\$env:USERNAME\Documents\proyectos\rawg-games-app
cd C:\Users\$env:USERNAME\Documents\proyectos\rawg-games-app
git init -b main
openspec init --tools claude --language es --scope project
```

➜ Aparecen `openspec/` (con `config.yaml`, `specs/` y `changes/`) y `.claude/skills/` (las órdenes de OpenSpec para la IA).

Abre `openspec/config.yaml` con el Bloc de notas o VS Code y, bajo `context: |`, describe el proyecto: stack (React + Vite + funciones de Vercel), las reglas de seguridad y las ramas. Añade al final:

```yaml
rules:
  design:
    - Incluir siempre una sección "Seguridad" con decisiones sobre secretos, XSS y arquitectura
  tasks:
    - Agrupar las tareas por rama feature/...
    - Las tareas de seguridad se marcan como "Tarea de Seguridad N"
```

## 3. Explorar con `/opsx:explore`

1. Abre la carpeta del proyecto en tu IA (Claude Code: `claude` en la terminal, dentro de la carpeta).
2. Escribe:
   ```text
   /opsx:explore "Quiero crear una web-app en JavaScript/React que consuma la API de RAWG para mostrar videojuegos populares, buscador y ficha de detalle. Necesito que la arquitectura contemple la seguridad de la API Key, sanitización de datos en el DOM y buenas prácticas de repositorio."
   ```
   (En OpenSpec 2.x la orden también aparece como la *skill* `openspec-explore`.)
3. Lee las conclusiones y apúntalas. Las importantes:
   - la clave va en la URL de RAWG (`?key=`);
   - con Vite, una variable `VITE_*` acaba dentro del JavaScript del navegador;
   - hace falta un **proxy** en el servidor;
   - `description` trae HTML, así que hay que usar `description_raw`.

## 4. Proponer con `/opsx:propose` y revisar la seguridad a mano

1. En la IA:
   ```text
   /opsx:propose crear-app-rawg
   ```
   ➜ Se crea `openspec/changes/crear-app-rawg/` con `proposal.md`, `specs/*/spec.md`, `design.md` y `tasks.md`.
2. **Revisión manual (obligatoria).** Abre cada fichero y comprueba que tiene:
   - **`specs/rawg-proxy/spec.md`**: "la clave solo existe en el entorno del servidor", con escenarios para *Repositorio* (`.env` ignorado, `.env.example` vacío) y *Bundle de producción*; errores 401 y 429; lista blanca de parámetros (escenario `key=otra`).
   - **`specs/safe-rendering/spec.md`**: prohibido `innerHTML`/`dangerouslySetInnerHTML`, con el escenario del nombre `<img src=x onerror=alert(1)>`.
   - **`design.md`**: una sección `## Seguridad` con *Gestión de secretos*, *Prevención de XSS* y *Frontend puro vs. proxy* (qué se ve en F12).
   - **`tasks.md`**: las tres líneas `Tarea de Seguridad 1/2/3`.
   Si falta algo, escríbelo tú en el fichero.
3. Valida:
   ```powershell
   openspec validate crear-app-rawg --strict
   openspec status --change crear-app-rawg
   ```
   ➜ `Change 'crear-app-rawg' is valid` y `4/4 artifacts complete`.

## 5. Tarea de Seguridad 1: `.gitignore` y `.env.example`

1. Crea `.gitignore` con al menos:
   ```text
   .env
   .env.*
   !.env.example
   .vercel
   node_modules/
   dist/
   ```
2. Crea `.env.example`:
   ```text
   RAWG_API_KEY=
   ```
3. Crea tu `.env` local y pega la clave:
   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
   En el Bloc de notas: pega la clave justo después de `RAWG_API_KEY=` → **Ctrl+S** → cierra.
4. Comprueba que git ignora `.env`:
   ```powershell
   git check-ignore -v .env
   ```
   ➜ `.gitignore:1:.env  .env`.
5. **Primer commit, sin código de API:**
   ```powershell
   git add -A
   git status            # .env NO debe aparecer en la lista
   git commit -m "chore: OpenSpec, .gitignore y .env.example (Tarea de Seguridad 1)"
   ```
6. En `tasks.md` cambia `- [ ] 1.1` por `- [x] 1.1`.

## 6. Crear el proyecto React + Vite

```powershell
npm init -y
npm install react react-dom
npm install -D vite @vitejs/plugin-react vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

1. En `package.json` pon `"type": "module"` y los scripts:
   ```json
   "dev": "vite", "build": "vite build", "preview": "vite preview", "test": "vitest run",
   "audit:secrets": "node scripts/audit-secrets.mjs", "audit:deps": "npm audit --audit-level=moderate",
   "check": "npm test && npm run build && npm run audit:secrets && npm run audit:deps"
   ```
2. Crea `index.html`, `src/main.jsx`, `src/App.jsx`, `vite.config.js` (con `test: { environment: 'jsdom' }`) y `src/test/setup.js`. Puedes copiarlos de este repositorio.
3. Comprueba:
   ```powershell
   npm test
   npm run build
   ```
   ➜ tests en verde y carpeta `dist/` creada.
4. Commit:
   ```powershell
   git add -A
   git commit -m "chore: esqueleto React + Vite con Vitest"
   ```

## 7. Crear el repositorio en GitHub

1. Inicia sesión con GitHub CLI:
   ```powershell
   gh auth login --hostname github.com --git-protocol https --web --scopes project
   ```
   - Pregunta *Authenticate Git with your GitHub credentials?* → pulsa **Enter** (Yes).
   - Copia el código de 8 caracteres que aparece (`XXXX-XXXX`) y pulsa **Enter**: se abre el navegador.
   - En GitHub: **«Continue»** → escribe el código → **«Continue»** → **«Authorize github»**.
   - ➜ En la terminal: `Logged in as tu-usuario`.
2. Crea el repositorio **público** y sube `main`:
   ```powershell
   gh repo create rawg-games-app --public --source . --remote origin --push
   ```
   ➜ `https://github.com/tu-usuario/rawg-games-app`.

*Alternativa desde la web:* en github.com → **«+»** (arriba a la derecha) → **«New repository»** → *Repository name*: `rawg-games-app` → **«Public»** → **«Create repository»**. Después:
```powershell
git remote add origin https://github.com/tu-usuario/rawg-games-app.git
git push -u origin main
```

## 8. Crear el tablero Kanban (GitHub Project)

1. Ve a tu repositorio en GitHub → pestaña **«Projects»** → **«Link a project»** ▾ → **«New project»**.
2. Elige la plantilla **«Board»** → *Project name*: `RAWG Games App - Kanban` → **«Create project»**.
3. Las columnas por defecto son *Todo*, *In Progress* y *Done*. Para dejarlas como pide el enunciado:
   - En la columna **«Todo»** → **«⋯»** → **«Edit details»** → nombre `To Do` → **«Save»**.
   - A la derecha del todo → **«+»** (*Add column*) → nombre `Review / Testing` → **«Save»**. Arrástrala entre *In Progress* y *Done*.
4. Hazlo público: **«⋯»** (arriba a la derecha) → **«Settings»** → *Visibility* → **«Public»** → confirma.
5. Crea una tarjeta por módulo. Ve al repositorio → **«Issues»** → **«New issue»**:
   - `Preparación: OpenSpec, .gitignore, .env.example y esqueleto React + Vite`
   - `feature/api-security: proxy seguro hacia RAWG y paginación`
   - `feature/game-cards: tarjetas modulares y ficha de detalle`
   - `feature/search-filters: buscador y filtros por género y plataforma`
   - `Auditoría de seguridad y despliegue en Vercel`

   En cada una, en el lateral derecho: **«Projects»** → marca `RAWG Games App - Kanban` → **«Submit new issue»**.
6. En el tablero arrastra cada tarjeta a su columna: *Preparación* a **Done** y el resto a **To Do**.

## 9. Rama `feature/api-security`

```powershell
git switch -c feature/api-security
```

En el tablero, arrastra la tarjeta `feature/api-security` a **In Progress**.

Crea, en este orden (puedes copiar los ficheros de este repositorio y leer su explicación en [docs/api-proxy.md](docs/api-proxy.md)):

| Paso | Ficheros | Commit |
| --- | --- | --- |
| 9.1 | `api/_lib/http.js`, `validate.js`, `rawg.js`, `transform.js` | `feat(api): librería del proxy` |
| 9.2 | `api/games.js`, `game.js`, `genres.js`, `platforms.js` + `tests/api/proxy.test.js` | `feat(api): endpoints … (Tarea de Seguridad 2)` |
| 9.3 | `dev/apiDevPlugin.js` y `vite.config.js` (con `loadEnv` y el plugin) | `feat(dev): plugin de Vite que sirve /api en local` |
| 9.4 | `src/services/rawgClient.js`, `src/hooks/useGames.js` + tests | `feat(client): cliente /api y hook useGames` |
| 9.5 | `scripts/audit-secrets.mjs` | `feat(security): script audit-secrets (Tarea de Seguridad 3)` |

Después de cada paso:
```powershell
npm test
git add -A
git commit -m "<mensaje de la tabla>"
```

**Prueba con la clave real:**
```powershell
npm run dev
```
Abre <http://localhost:5173/api/games?page=2> en el navegador ➜ JSON con 20 juegos. Pulsa **Ctrl+F** y busca los primeros caracteres de tu clave ➜ **no aparece**.

Marca en `tasks.md` las tareas 2.x hechas (`[x]`), haz commit y sube la rama:
```powershell
git push -u origin feature/api-security
```

## 10. Rama `feature/game-cards`

```powershell
git switch -c feature/game-cards
```

Tablero: tarjeta `feature/game-cards` a **In Progress**.

| Paso | Ficheros | Explicación |
| --- | --- | --- |
| 10.1 | `GameCard.jsx`, `MetacriticBadge.jsx`, `PlatformList.jsx`, `styles/cards.css`, `utils/format.js` | [docs/componentes/game-card.md](docs/componentes/game-card.md) |
| 10.2 | `GameGrid.jsx`, `Pagination.jsx`, `StatusMessage.jsx`, `Header.jsx`, `Footer.jsx` | [docs/componentes/listado.md](docs/componentes/listado.md) |
| 10.3 | `GameDetail.jsx`, `hooks/useGameDetail.js`, `hooks/useHashRoute.js`, `App.jsx` | [docs/componentes/game-detail.md](docs/componentes/game-detail.md) |
| 10.4 | Tests, incluido el **test XSS** de `GameCard.test.jsx` | — |

Comprueba en <http://localhost:5173>:
- se ven las tarjetas con portada y Metacritic en color;
- **«Siguiente →»** cambia de página;
- un clic en una tarjeta abre la ficha y **«← Volver»** regresa.

Commit por paso, marca 3.x en `tasks.md` y:
```powershell
git push -u origin feature/game-cards
```

## 11. Rama `feature/search-filters`

```powershell
git switch -c feature/search-filters
```

Tablero: tarjeta a **In Progress**.

| Paso | Ficheros | Explicación |
| --- | --- | --- |
| 11.1 | `SearchBar.jsx`, `hooks/useDebouncedValue.js`, `styles/search.css` | [docs/componentes/busqueda-y-filtros.md](docs/componentes/busqueda-y-filtros.md) |
| 11.2 | `Filters.jsx`, `hooks/useFilterOptions.js`, cambios en `App.jsx` | (mismo documento) |

Comprueba en el navegador:
1. Escribe `witcher` en el buscador ➜ a los 300 ms cambia el título a "Resultados" con "N resultados".
2. En **Género** elige `RPG` y en **Plataforma** `PC` ➜ los resultados se combinan.
3. Pulsa **«Limpiar filtros»** ➜ vuelve "Juegos populares".

Commit, marca 4.x y:
```powershell
git push -u origin feature/search-filters
```

## 12. Abrir, revisar y fusionar cada Pull Request

Repite para `feature/api-security`, después `feature/game-cards` y por último `feature/search-filters` (en ese orden).

1. En GitHub, en el repositorio, aparece el aviso amarillo *"feature/… had recent pushes"* → **«Compare & pull request»**.
   (O bien **«Pull requests»** → **«New pull request»** → *base:* `main`, *compare:* `feature/…` → **«Create pull request»**.)
2. *Title*: el nombre de la rama y qué hace. *Description*: qué incluye, medidas de seguridad y una lista de verificación. Escribe `Closes #N` (en inglés) para que la issue se cierre sola → **«Create pull request»**.
3. Tablero: tarjeta a **Review / Testing**.
4. **Revisión local antes de fusionar** (trae `main` a la rama y pasa todas las comprobaciones):
   ```powershell
   git switch feature/api-security
   git pull
   git merge origin/main
   npm run check
   ```
   ➜ tests en verde, build OK, `✓ Sin hallazgos` y `found 0 vulnerabilities`.
   ```powershell
   git push
   ```
5. En el PR, pestaña **«Conversation»**: escribe un comentario con el resultado de `npm run check` → **«Comment»**.
6. **«Merge pull request»** (deja la opción *Create a merge commit*) → **«Confirm merge»**.
7. Tablero: tarjeta a **Done**. Si la issue no se cerró sola: ábrela → **«Close issue»**.
8. Actualiza tu `main` local:
   ```powershell
   git switch main
   git pull
   ```

## 13. Tarea de Seguridad 3 y cabeceras (`vercel.json`)

1. Crea `vercel.json` con las cabeceras de seguridad (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`). Cópialo de este repositorio; está explicado en [docs/seguridad.md](docs/seguridad.md#5-cabeceras-http-en-producción-verceljson).
2. Pruébalo en local:
   ```powershell
   npm run build
   npm run preview
   ```
   Abre <http://localhost:4173> → **F12** → pestaña **«Console»** ➜ sin errores de *Content Security Policy*.
3. Auditoría completa:
   ```powershell
   npm run check
   ```
4. Marca 5.1 y 5.2 en `tasks.md` y sube:
   ```powershell
   git add -A
   git commit -m "feat(security): cabeceras de seguridad en vercel.json"
   git push
   ```

## 14. Desplegar en Vercel

1. Abre <https://vercel.com/signup> → **«Continue with GitHub»** → **«Authorize Vercel»** (si ya tienes cuenta: <https://vercel.com/login>).
2. Arriba a la derecha → **«Add New…»** ▾ → **«Project»**.
3. En *Import Git Repository* → **«GitHub»**. Si Vercel pide verificar la identidad: **«Send Code»** → escribe el código de 6 dígitos de tu correo → **«Verify Code»**.
4. Si GitHub pide instalar la app de Vercel: **«Only select repositories»** → elige `rawg-games-app` → **«Install»**.
5. Junto a `rawg-games-app` → **«Import»**.
6. En la pantalla *New Project*:
   - *Application Preset*: debe poner **Vite** (*Set by vercel.json*). No cambies *Build and Output Settings*.
   - Despliega **«Environment Variables»**:
     - *Key*: `RAWG_API_KEY`
     - *Value*: pega tu clave (**Ctrl+V**)
     - *Environments*: `Production and Preview`
7. **«Deploy»** ➜ en unos segundos sale *"Deployed to Production"* / *Congratulations*.
8. **«Continue to Project»** ➜ en *Domains* ves tu URL pública (por ejemplo `rawg-games-app-xxxx.vercel.app`).
9. Comprueba que la variable es secreta: **«Settings»** → **«Environment Variables»** ➜ `RAWG_API_KEY` con candado y sin valor visible.

**Despliegue continuo:** a partir de ahora, cada `git push` a `main` vuelve a desplegar solo. Lo puedes ver en la pestaña **«Deployments»**.

## 15. Verificar en producción con F12

1. Abre tu URL pública ➜ se ven los juegos.
2. Pulsa **F12** → pestaña **«Network»** → recarga con **F5**.
3. En el filtro de Network escribe `api` ➜ solo salen `api/genres`, `api/platforms` y `api/games?page=1`, **todas de tu dominio**.
4. Clic en `games?page=1` → pestaña **«Headers»** ➜ la *Request URL* es `https://tu-app.vercel.app/api/games?page=1`, **sin** `key=`.
5. Pestaña **«Response»** ➜ JSON con juegos y sin la clave. Pulsa **Ctrl+F** y busca un trozo de tu clave ➜ no aparece.
6. En el filtro escribe `rawg.io/api` ➜ **0 peticiones**.
7. Clic en la petición del documento (la primera, `/`) → **«Headers»** → *Response Headers* ➜ aparecen `content-security-policy`, `x-frame-options: DENY`, `x-content-type-options: nosniff`…
8. Pestaña **«Sources»** → `assets/index-….js` → **Ctrl+F** → busca un trozo de tu clave ➜ no aparece.
9. Haz capturas de los pasos 3, 4, 5 y 7 y guárdalas en `docs/capturas/`.

Comprobación rápida desde PowerShell (cambia la URL):
```powershell
$u = 'https://tu-app.vercel.app'
curl.exe -s -D - -o NUL "$u/"
curl.exe -s -o NUL -w "%{http_code}" "$u/api/games?page=0"    # 400
curl.exe -s -o NUL -w "%{http_code}" -X POST "$u/api/games"   # 405
```

## 16. Cerrar OpenSpec y el tablero

1. Marca 5.3, 5.4 y 5.5 en `tasks.md` (todas deben quedar `[x]`).
2. Valida y archiva el cambio:
   ```powershell
   openspec validate crear-app-rawg --strict
   openspec archive crear-app-rawg -y
   ```
   ➜ Las specs pasan a `openspec/specs/` y el cambio se mueve a `openspec/changes/archive/AAAA-MM-DD-crear-app-rawg/`.
3. Escribe el `README.md` con: URL pública, tabla comparativa de hosting completa y las tres respuestas del informe.
4. Sube:
   ```powershell
   git add -A
   git commit -m "docs: README final y cambio OpenSpec archivado"
   git push
   ```
5. Tablero: tarjeta *Auditoría de seguridad y despliegue en Vercel* a **Done** y cierra su issue.

## 17. Entregar

Entrega el enlace del repositorio: `https://github.com/tu-usuario/rawg-games-app`. En él el profesor encuentra:
- el historial de ramas `feature/...`, los PR y las fusiones a `main` (**«Insights» → «Network»** lo muestra en gráfico);
- el tablero, en la pestaña **«Projects»**;
- `openspec/` con la sección de Seguridad y `tasks.md` con todo `[x]`;
- la URL pública y el informe, en el `README.md`.

---

## Problemas frecuentes

| Síntoma | Causa | Solución |
| --- | --- | --- |
| La web dice "falta la variable de entorno RAWG_API_KEY" | `.env` vacío (local) o variable no puesta (Vercel) | Local: rellena `.env` y reinicia `npm run dev`. Vercel: **Settings → Environment Variables → Add** y luego **Deployments → ⋯ → Redeploy** |
| "El servidor no puede autenticarse con RAWG" | Clave mal copiada (espacios, incompleta) | Vuelve a copiarla de rawg.io y pégala sin espacios |
| "Demasiadas peticiones" | Límite de RAWG | Espera un minuto y pulsa **«Reintentar»** |
| `git status` muestra `.env` | Falta en `.gitignore` | Añádelo **antes** de hacer commit. Si ya lo subiste: regenera la clave en rawg.io, porque queda en el historial |
| Acentos rotos en títulos de issues creados con `gh` desde PowerShell 5.1 | PowerShell 5.1 no pasa bien el UTF-8 a programas externos | Usa la web de GitHub, PowerShell 7 o `--body-file` con un fichero UTF-8 |
| `gh auth login` dice que el código no existe | El código caduca a los 15 minutos | Vuelve a ejecutar `gh auth login` y usa el código nuevo |
| En el navegador sale *Refused to apply inline style* | Se usó `style={{…}}` en un componente | Usa clases CSS: la CSP solo permite hojas de estilo del propio dominio |
