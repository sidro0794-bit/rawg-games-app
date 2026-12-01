# Fase 2 · Desarrollo modular por ramas (ODD + GitHub)

Cómo se organizó el trabajo en ramas `feature/...`, Pull Requests y un tablero Kanban, aplicando las tareas de [`tasks.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/tasks.md) de una en una.

## 1. Repositorio y tablero

| Elemento | Dónde |
| --- | --- |
| Repositorio público | <https://github.com/sidro0794-bit/rawg-games-app> |
| Tablero GitHub Project (vista *Tablero Kanban*) | <https://github.com/users/sidro0794-bit/projects/1> |
| Columnas | `To Do` · `In Progress` · `Review / Testing` · `Done` |
| Tarjetas | Una *issue* por módulo: #1 preparación, #2 `feature/api-security`, #3 `feature/game-cards`, #4 `feature/search-filters`, #5 auditoría y despliegue |

Comandos usados (GitHub CLI):

```powershell
gh repo create rawg-games-app --public --source . --remote origin --push
gh project create --owner sidro0794-bit --title "RAWG Games App - Kanban"
gh project link 1 --owner sidro0794-bit --repo sidro0794-bit/rawg-games-app
# Columnas: mutación GraphQL updateProjectV2Field con las 4 opciones de "Status"
gh issue create --title "feature/api-security: ..." --body-file cuerpo.md
gh project item-add 1 --owner sidro0794-bit --url <url-de-la-issue>
gh project item-edit --id <item> --field-id <Status> --single-select-option-id <columna>
```

## 2. Ciclo de cada tarjeta

```text
To Do ──(git switch -c feature/x)──▶ In Progress ──(push + PR)──▶ Review / Testing ──(npm run check + merge)──▶ Done
```

1. **In Progress.** Se crea la rama y se programa tarea a tarea. Cada tarea se prueba en local y lleva su commit, con un mensaje que nombra la tarea (`Tarea 2.1`, `Tarea de Seguridad 2`…).
2. **Review / Testing.** `git push` y Pull Request con plantilla: qué incluye, medidas de seguridad y lista de verificación.
3. **Antes de fusionar** se actualiza la rama con `main` (`git merge origin/main`) y se ejecuta:
   ```powershell
   npm run check   # tests + build + audit:secrets + npm audit
   ```
   El resultado se deja como comentario en el PR.
4. **Done.** `gh pr merge --merge` (*merge commit*, para que el historial muestre cada rama) y se cierra la issue.
5. En `tasks.md` se marca `[x]` solo lo verificado.

## 3. Ramas y PR

| Rama | PR | Tareas | Commits principales |
| --- | --- | --- | --- |
| `main` | — | 1.1 – 1.3 | Tarea de Seguridad 1 (`.gitignore` + `.env.example`) **antes** de cualquier código de API; esqueleto React 19 + Vite 8 |
| `feature/api-security` | [#6](https://github.com/sidro0794-bit/rawg-games-app/pull/6) | 2.1 – 2.5 | `api/_lib`, endpoints `/api/*` (Tarea de Seguridad 2), plugin de Vite, cliente + `useGames`, docs, `audit-secrets` (Tarea de Seguridad 3) |
| `feature/game-cards` | [#7](https://github.com/sidro0794-bit/rawg-games-app/pull/7) | 3.1 – 3.4 | tarjetas, listado, ficha, router por hash, test XSS, docs de componentes |
| `feature/search-filters` | [#8](https://github.com/sidro0794-bit/rawg-games-app/pull/8) | 4.1 – 4.3 | buscador con *debounce*, filtros, integración en `App` |
| `main` | — | 5.1 – 5.5 | `vercel.json`, despliegue y README |
| `feature/pastel-redesign` | [#10](https://github.com/sidro0794-bit/rawg-games-app/pull/10) | issue #9 | rediseño en tonos pastel (solo CSS, cabecera y textos); Vercel creó una *preview* del PR antes de fusionar |

> `feature/game-cards` salió de `feature/api-security`, porque necesitaba `useGames`, y `feature/search-filters` salió de `feature/game-cards`. Se fusionaron en orden (#6 → #7 → #8) y, antes de cada fusión, se trajo `main` a la rama. Así cada PR acabó mostrando solo sus cambios y ninguna fusión tuvo conflictos.

Historial resultante (`git log --oneline --graph`):

```text
*   Merge pull request #8 from sidro0794-bit/feature/search-filters
|\
* \   Merge pull request #7 from sidro0794-bit/feature/game-cards
|\ \
* \ \   Merge pull request #6 from sidro0794-bit/feature/api-security
|\ \ \
| * | | feat(security): script audit-secrets (Tarea de Seguridad 3)
| ...
* chore: esqueleto React 19 + Vite 8 con Vitest
* chore: OpenSpec, .gitignore y .env.example (Tarea de Seguridad 1)
```

## 4. Pruebas

| Ámbito | Fichero | Tests |
| --- | --- | --- |
| Proxy `/api` | `tests/api/proxy.test.js` | 30 |
| Cliente y hooks | `src/services/*.test.js`, `src/hooks/*.test.js` | 20 |
| Componentes | `src/components/*.test.jsx` | 33 |
| App (integración) | `src/App.test.jsx`, `src/App.search.test.jsx` | 4 |
| **Total** | | **87** |

Se ejecutan con `npm test` (Vitest + Testing Library + jsdom). Las pruebas del proxy simulan `fetch`, así que no gastan peticiones reales de RAWG.

Verificación manual con la clave real (`npm run dev`):

- `/api/games?page=2` → 20 juegos reales, sin la clave en la respuesta.
- "witcher" + género RPG → `/api/games?page=1&search=witcher&genres=5` → 20 resultados.
- `#/game/3328` → ficha completa de *The Witcher 3*.

Siguiente fase: [Fase 3 · Hosting y despliegue](fase-3-despliegue.md).
