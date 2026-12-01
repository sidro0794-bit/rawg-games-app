# Fase 3 · Despliegue en producción (Vercel)

Plataforma elegida: **Vercel** (justificación en [comparativa-hosting.md](comparativa-hosting.md)).

| Dato | Valor |
| --- | --- |
| URL pública | <https://rawg-games-app-gray.vercel.app> |
| Proyecto Vercel | `rawg-games-app` (plan *Hobby*) |
| Rama de producción | `main` (despliegue continuo) |
| Detección | *Application Preset*: Vite, fijado por `vercel.json` |
| Variable de entorno | `RAWG_API_KEY`, marcada como *sensitive*, en *Production* y *Preview* |

## 1. Pasos realizados

1. **Elección justificada.** El `design.md` define frontend Vite + funciones `/api`. Vercel ejecuta ambas cosas sin configuración extra.
2. **Importar el repositorio.** En vercel.com → *Add New → Project → Import Git Repository → GitHub*. Vercel pidió verificar la identidad con un código enviado al correo y después se eligió `sidro0794-bit/rawg-games-app` → **Import**.
3. **Variable de entorno en la nube.** En la misma pantalla, *Environment Variables*:
   - Key: `RAWG_API_KEY`
   - Value: la clave de RAWG, **pegada a mano** (nunca se subió el `.env`)
   - Environments: *Production and Preview*
4. **Deploy.** Primer despliegue en 9 segundos (*Ready*).
5. **CI/CD.** El repositorio queda conectado: cada `push` o fusión a `main` despliega producción y cada rama/PR recibe su propia URL de *preview*. Se comprobó haciendo `git push` de los documentos finales y viendo el nuevo despliegue en *Deployments*.

![Variable de entorno en Vercel: solo se ve el nombre, el valor está oculto](capturas/05-vercel-variable-entorno.jpg)

## 2. Verificación en producción

### La web funciona

| Prueba | Resultado |
| --- | --- |
| Abrir la URL | 20 juegos populares con portada, Metacritic y plataformas |
| "witcher" + RPG + PC | `/api/games?page=1&search=witcher&genres=5&platforms=1` → **18 resultados** |
| Rediseño pastel (PR #10) | Desplegado solo al fusionar en `main`; antes, Vercel creó una *preview* del PR (check "Vercel – Deployment has completed") |
| Ficha `#/game/3328` | *The Witcher 3: Wild Hunt* completa |
| Consola del navegador | Sin errores ni avisos de CSP |

![Listado en producción](capturas/01-produccion-listado.jpg)
![Búsqueda con filtros en producción](capturas/02-busqueda-y-filtros.jpg)
![Ficha de detalle](capturas/03-ficha-detalle.jpg)

### F12 → Network: qué ve el usuario final

Peticiones registradas por el navegador al cargar la página y buscar:

```text
GET https://rawg-games-app-gray.vercel.app/                                     200
GET https://rawg-games-app-gray.vercel.app/assets/index-DF4J0Lq-.js            200
GET https://rawg-games-app-gray.vercel.app/assets/index-C9yp2_Je.css           200
GET https://rawg-games-app-gray.vercel.app/api/genres                           200
GET https://rawg-games-app-gray.vercel.app/api/platforms                        200
GET https://rawg-games-app-gray.vercel.app/api/games?page=1                     200
GET .../api/games?page=1&genres=5                                       (cancelada)
GET .../api/games?page=1&genres=5&platforms=1                           (cancelada)
GET .../api/games?page=1&search=witcher&genres=5&platforms=1                    200
```

Además, las portadas (`<img src="https://media.rawg.io/media/games/...jpg">`) se descargan directamente de `media.rawg.io`.

Conclusiones:

- **Ninguna petición va a `api.rawg.io`** y ninguna URL lleva `key=`. El usuario solo ve nuestro dominio.
- Las respuestas de `/api` son JSON recortado (`id, name, metacritic, platforms...`). Buscando el valor de la clave en ellas: **no aparece**.
- Las peticiones "canceladas" son las que `useGames` aborta con `AbortController` al cambiar los filtros rápido.
- Las imágenes sí vienen de `media.rawg.io`, pero son URLs públicas y no llevan clave.

![Respuesta JSON de /api/games: sin clave ni URL de RAWG](capturas/04-respuesta-api-sin-clave.jpg)

### Comprobaciones automáticas contra producción

```powershell
$u = 'https://rawg-games-app-gray.vercel.app'
curl.exe -s -D - -o NUL "$u/"                   # cabeceras de seguridad
curl.exe -s "$u/api/games?page=1"               # JSON con 20 juegos
curl.exe -s -o NUL -w "%{http_code}" "$u/api/games?page=0"      # 400
curl.exe -s -o NUL -w "%{http_code}" "$u/api/game?id=abc"       # 400
curl.exe -s -o NUL -w "%{http_code}" "$u/api/game?id=999999999" # 404
curl.exe -s -o NUL -w "%{http_code}" -X POST "$u/api/games"     # 405
curl.exe -s -o NUL -w "%{http_code}" "$u/api/_lib/rawg"         # 404 (no se publica)
```

| Comprobación | Resultado |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://media.rawg.io data:; connect-src 'self'; …` |
| `X-Content-Type-Options` / `X-Frame-Options` / `Referrer-Policy` / `Permissions-Policy` | `nosniff` / `DENY` / `strict-origin-when-cross-origin` / `camera=(), microphone=(), geolocation=()` |
| Clave en la respuesta de `/api/games` | **No** |
| Clave en el bundle `assets/index-*.js` | **No** (tampoco contiene `api.rawg.io`) |
| `/api/games` 2.ª petición | `X-Vercel-Cache: HIT` (la sirve el CDN, no gasta cupo de RAWG) |
| Errores 400 / 404 / 405 | Correctos |
| `/api/_lib/rawg` | 404: la librería interna no es pública |

## 3. Rollback y mantenimiento

- **Volver a una versión anterior:** Vercel → *Deployments* → despliegue bueno → **⋯ → Promote to Production** (o `git revert` del merge en `main`).
- **Cambiar la clave:** Vercel → *Settings → Environment Variables* → `RAWG_API_KEY` → **Edit** → pegar la nueva → **Save** → *Deployments* → **Redeploy**.
- **Ver errores del proxy:** Vercel → *Logs* (solo registran el tipo de error, nunca la URL con la clave).
