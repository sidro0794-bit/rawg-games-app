# Fase 3 · Comparativa de plataformas de hosting

Nuestro proyecto **no es un sitio estático puro**. Tiene un frontend compilado por Vite (`dist/`) y cuatro funciones *serverless* (`api/*.js`) que necesitan leer `RAWG_API_KEY` en el servidor. Ese es el criterio principal: la plataforma tiene que ejecutar código de servidor y guardar variables de entorno de forma segura.

## Tabla comparativa

| Plataforma | Tipo de alojamiento ideal | ¿Soporta Backend / Serverless para ocultar API Keys? | Plan gratuito (Free Tier) | Cuándo elegirla |
| --- | --- | --- | --- | --- |
| **GitHub Pages** | Solo sitios estáticos (HTML/CSS/JS o React compilado). | **No.** Todo el código es público en el navegador. | Sí, gratuito para repositorios públicos. | Portafolios, documentación o demos que usen APIs **sin clave** o con claves pensadas para ser públicas. Para este proyecto la clave quedaría expuesta, así que **no sirve**. |
| **Vercel** | Frontend moderno (React, Vite, Next.js) + *Serverless Functions*. | **Sí.** Permite crear `/api/...` y guardar variables de entorno en la nube. | Sí, plan gratuito para proyectos personales/educativos. | Frontend con Vite/React que necesita unas pocas funciones de servidor (proxy, formularios). Detecta Vite solo, publica `api/` sin configurar nada y crea una *preview* por cada PR. **Elegida.** |
| **Railway** | Backend completo (Node.js, Python, bases de datos) y contenedores. | **Sí.** Ejecuta servidores completos 24/7 con variables de entorno seguras. | Crédito gratuito limitado (trial / hobby). | Cuando hay un servidor que tiene que estar siempre encendido (WebSockets, colas, tareas programadas) o una base de datos propia. Para un proxy de 4 rutas es demasiado, y el crédito se gasta aunque nadie visite la web. |
| **Netlify** | Sitios estáticos + *Netlify Functions* (similar a Vercel). | **Sí.** Variables de entorno y funciones *serverless*. | Sí, plan gratuito. | Alternativa equivalente a Vercel para frontend + funciones. Habría que mover `api/` a `netlify/functions/` y añadir redirecciones `/api/* → /.netlify/functions/:splat`. Funcionaría, pero con más configuración para nuestra estructura. |
| **Render** | Webs estáticas, backends (Node/Python) y bases de datos. | **Sí.** Soporta servidores backend reales gratuitos (con reposo tras inactividad). | Sí, plan gratuito para estáticos y servicios web. | Cuando se quiere un backend Express/FastAPI "de verdad" gratis y no importa que la primera visita tras un rato tarde ~1 minuto en despertar. Obligaría a desplegar dos servicios (estático + API). |

## Decisión: Vercel

Encaja con lo que dice [`design.md`](../openspec/changes/archive/2026-12-01-crear-app-rawg/design.md) (Decisión 1):

1. **Proxy sin servidor que mantener.** Vercel convierte cada `api/*.js` en una función. El fichero `api/_lib/` no se publica porque empieza por `_`.
2. **Variables de entorno cifradas** por entorno (*Production*, *Preview*, *Development*). La clave nunca toca el repositorio.
3. **Cero configuración para Vite:** detecta `vite build` y sirve `dist/`. `vercel.json` solo añade las cabeceras de seguridad.
4. **CI/CD integrado:** cada *push* a `main` despliega producción y cada PR genera una URL de *preview*.
5. **CDN con caché.** El `Cache-Control: s-maxage` de nuestras respuestas hace que Vercel sirva desde caché y no gaste cupo de RAWG.
6. **Gratis** en el plan *Hobby* para uso personal/educativo.

### Por qué se descartaron las demás

| Plataforma | Motivo |
| --- | --- |
| GitHub Pages | No ejecuta código de servidor: la clave tendría que ir en el navegador. Contradice la sección de Seguridad. |
| Railway | Sobredimensionado (servidor 24/7) y solo con crédito de prueba limitado. |
| Netlify | Válida, pero exige reorganizar `api/` y añadir redirecciones. Vercel lo hace sin cambios. |
| Render | El plan gratis "duerme" el backend (arranque en frío lento) y harían falta dos servicios. |
