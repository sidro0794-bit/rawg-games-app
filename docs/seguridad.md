# Seguridad del proyecto

Resumen de **todas** las medidas de seguridad, dónde están en el código y cómo se comprueban. Los requisitos salen de [`specs/rawg-proxy`](../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/rawg-proxy/spec.md), [`specs/safe-rendering`](../openspec/changes/archive/2026-12-01-crear-app-rawg/specs/safe-rendering/spec.md) y de la sección *Seguridad* de [`design.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/design.md).

## 1. Gestión de secretos (`.env`, `.gitignore`, `.env.example`)

| Dónde está la clave | ¿Versionada? | ¿Llega al navegador? |
| --- | --- | --- |
| `.env` (tu PC) | **No** (`.gitignore`) | No: solo la lee el servidor de Vite |
| Vercel → *Settings → Environment Variables* | No (cifrada en Vercel) | No: solo la leen las funciones de `/api` |
| `.env.example` | Sí, pero **vacía** (`RAWG_API_KEY=`) | — |
| Código fuente (`src/`, `api/`) | **Nunca** aparece | — |

Reglas aplicadas:

1. **Orden de los commits.** El primer commit (`d6c175f`) solo trae `.gitignore`, `.gitattributes`, `.env.example` y OpenSpec. El código que usa la API llega después (Tarea de Seguridad 1).
2. **`.gitignore`** bloquea `.env`, `.env.*` y `.vercel`, con la excepción `!.env.example`. Se comprueba con:
   ```powershell
   git check-ignore -v .env           # .gitignore:3:.env  -> ignorado
   git ls-files | Select-String env   # solo aparece .env.example
   ```
3. **Sin prefijo `VITE_`.** Vite incrusta en el JavaScript del navegador toda variable que empieza por `VITE_`. La nuestra se llama `RAWG_API_KEY`, así que Vite no la expone. `vite.config.js` la copia solo a `process.env` del servidor de desarrollo.
4. **Un único punto de lectura:** `getApiKey()` en [`api/_lib/rawg.js`](../api/_lib/rawg.js). Si falta, responde 500 sin llamar a RAWG.
5. **Nada de clave en logs ni respuestas.** Los errores solo registran el tipo (`TypeError`, `TimeoutError`), nunca la URL. Los tests comprueban que la clave no aparece en ninguna respuesta.
6. **Nadie puede colar otra clave.** Un `?key=...` en nuestra URL se descarta (lista blanca) y, además, `buildRawgUrl` sobrescribe `key` al final.

### Cómo poner la clave en local

```powershell
Copy-Item .env.example .env
# Copia tu clave de https://rawg.io/apidocs (Ctrl+C) y ejecuta:
Set-Content -Path .env -Value ("RAWG_API_KEY=" + (Get-Clipboard).Trim()) -Encoding ascii
```

### Si la clave se filtra

1. Regenerarla en rawg.io (perfil → *API key*).
2. Actualizarla en `.env` y en Vercel (*Settings → Environment Variables → Edit*).
3. *Redeploy* en Vercel.
4. Si llegó a un commit, **no basta con borrarla en otro commit**: queda en el historial. Hay que considerarla comprometida y regenerarla igualmente.

## 2. Prevención de XSS

| Medida | Dónde |
| --- | --- |
| Todo texto de RAWG se pinta con `{valor}` de React (escapado automático) | Todos los componentes de `src/components/` |
| Prohibidos `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `dangerouslySetInnerHTML` | Comprobado por `npm run audit:secrets` |
| La ficha usa `description_raw` (texto plano), nunca `description` (HTML) | `api/_lib/transform.js` → `toGameDetail` |
| Webs externas solo con `http:`/`https:` (`javascript:` se descarta) | `transform.js` → `isHttpUrl` |
| Imágenes solo `https://` | `transform.js` → `isHttpsUrl` |
| Enlaces externos con `target="_blank" rel="noopener noreferrer"` | `GameDetail`, `Footer` |
| Test con un nombre `<img src=x onerror=alert(1)>` | `src/components/GameCard.test.jsx` |
| Content-Security-Policy como segunda barrera | `vercel.json` |

## 3. Arquitectura: ¿frontend puro o proxy?

**Frontend puro (descartado).** El navegador llamaría a `https://api.rawg.io/api/games?key=TU_CLAVE`. En F12 → Network se vería la URL completa con la clave, y la clave estaría también dentro de `dist/assets/index-*.js`. Ignorar `.env` en git **no** lo evita.

**Proxy serverless (elegido).** El navegador solo llama a `/api/games` de nuestro dominio. La función de Vercel añade la clave en el servidor. En F12 solo se ven:

- Peticiones a `https://<nuestro-dominio>/api/...` con respuestas JSON recortadas y sin clave.
- Imágenes de `https://media.rawg.io/...`, que son públicas y no llevan clave.

## 4. Validación y robustez del servidor

- Lista blanca de parámetros y límites (ver [api-proxy.md](api-proxy.md#apilibvalidatejs--lista-blanca-de-parámetros)).
- Timeout de 8 s hacia RAWG (504), errores traducidos (401/403 → 502, 429 → 429 con `Retry-After`).
- Solo GET (405 en el resto).
- `Cache-Control: s-maxage` para que el CDN de Vercel absorba peticiones repetidas y no se agote el cupo de RAWG.

## 5. Cabeceras HTTP en producción (`vercel.json`)

| Cabecera | Valor | Para qué |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://media.rawg.io data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'` | Solo se ejecuta JS propio y solo se habla con nuestro dominio |
| `X-Content-Type-Options` | `nosniff` | El navegador no "adivina" tipos de fichero |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | No se filtra la URL completa a otros dominios |
| `X-Frame-Options` | `DENY` | Nadie puede meter la web en un iframe (clickjacking) |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | La web no pide permisos que no necesita |

## 6. Auditoría antes de subir (Tarea de Seguridad 3)

```powershell
npm run audit:secrets   # busca la clave real y métodos HTML peligrosos en git y en dist/
npm run audit:deps      # npm audit --audit-level=moderate
npm run check           # tests + build + las dos auditorías
```

Ver [auditoria.md](auditoria.md) para el detalle del script y sus resultados.
