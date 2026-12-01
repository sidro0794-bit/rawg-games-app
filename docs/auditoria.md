# Auditoría personal de código (Tarea de Seguridad 3)

Antes de cada fusión a `main` se ejecuta:

```powershell
npm run check
```

que encadena:

| Paso | Comando | Falla si… |
| --- | --- | --- |
| 1 | `npm test` | algún test no pasa |
| 2 | `npm run build` | no compila |
| 3 | `npm run audit:secrets` | encuentra la clave o código peligroso (ver abajo) |
| 4 | `npm run audit:deps` (`npm audit --audit-level=moderate`) | hay dependencias con vulnerabilidades moderadas o peores |

## `scripts/audit-secrets.mjs`

Script propio en Node, sin dependencias. **Nunca imprime la clave**, solo el fichero donde aparece.

1. **`.env` fuera de git.** Revisa `git ls-files --cached --others --exclude-standard` (lo versionado y lo que se añadiría con `git add -A`) y `git check-ignore .env`.
2. **Valor real de la clave.** Lee `RAWG_API_KEY` de `.env` (o del entorno) y busca ese texto exacto en todos los ficheros versionados **y en `dist/`**. Así comprueba que la clave no se ha colado en el JavaScript compilado que llega al navegador.
3. **Asignaciones sospechosas.** Cualquier fichero versionado con `RAWG_API_KEY=<algo>` (salvo `.env.example`, que debe estar vacío) o que use `VITE_RAWG`.
4. **Inserción de HTML.** En `src/` y `api/` (sin contar tests) busca `dangerouslySetInnerHTML`, `.innerHTML =`, `.outerHTML =`, `insertAdjacentHTML(` y `document.write(`.

Termina con código 1 si hay hallazgos, así `npm run check` se detiene.

### Prueba de que funciona (prueba negativa)

```powershell
Set-Content src\_tmp_bad.js "el.innerHTML = x;"
npm run audit:secrets
# ✗ 1 problema(s):
#   - src/_tmp_bad.js usa innerHTML (prohibido: inserta HTML sin sanitizar)
Remove-Item src\_tmp_bad.js
```

## Resultados

| Momento | Tests | Build | audit:secrets | npm audit |
| --- | --- | --- | --- | --- |
| Antes de fusionar #6 (`feature/api-security`) | 42 ✅ | ✅ | ✅ sin hallazgos | 0 vulnerabilidades |
| Antes de fusionar #7 (`feature/game-cards`) | 77 ✅ | ✅ | ✅ sin hallazgos | 0 vulnerabilidades |
| Antes de fusionar #8 (`feature/search-filters`) | 87 ✅ | ✅ | ✅ sin hallazgos | 0 vulnerabilidades |
| `main` con `vercel.json` | 87 ✅ | ✅ | ✅ sin hallazgos | 0 vulnerabilidades |

Salida real:

```text
Auditoría de secretos y XSS: 96 ficheros versionados, 4 en dist/, 30 de código.
✓ Sin hallazgos: la clave no está en git ni en dist/ y no hay inserción de HTML.
found 0 vulnerabilities
```

## Revisión manual complementaria

- Búsqueda del valor exacto de la clave en `git log --all -p` (todas las ramas y todos los commits): **0 apariciones**. La clave no está en ningún commit del historial.
- En el navegador (F12 → Network) solo hay peticiones a `/api/...` y a `media.rawg.io`. Ver [fase-3-despliegue.md](fase-3-despliegue.md).
