// Plugin de Vite que sirve las funciones de /api en local (npm run dev y npm run preview)
// con el MISMO código que ejecuta Vercel en producción. Así no hace falta Vercel CLI.
//
// Flujo: navegador -> http://localhost:5173/api/games -> este middleware
//        -> import de api/games.js -> GET(Request) -> Response -> navegador
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Solo nombres simples (games, game, genres, platforms): evita rutas como /api/../vite.config
const ROUTE = /^\/api\/([a-z][a-z0-9-]*)\/?$/;

/** Convierte la petición de Node (IncomingMessage) en un Request estándar. */
function toWebRequest(req, origin) {
  return new Request(new URL(req.url, origin), {
    method: req.method,
    headers: Object.entries(req.headers)
      .filter(([, value]) => typeof value === 'string')
      .map(([name, value]) => [name, value]),
  });
}

/** Copia un Response estándar en la respuesta de Node (ServerResponse). */
async function sendWebResponse(response, res) {
  res.statusCode = response.status;
  response.headers.forEach((value, name) => res.setHeader(name, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}

function createMiddleware(root, loadModule) {
  return async (req, res, next) => {
    const pathname = (req.url ?? '').split('?')[0];
    const match = ROUTE.exec(pathname);
    if (!match) return next();

    const file = resolve(root, 'api', `${match[1]}.js`);
    if (!existsSync(file)) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Endpoint no encontrado.' }));
      return undefined;
    }

    try {
      const mod = await loadModule(file);
      const handler = mod[req.method ?? 'GET'];
      if (typeof handler !== 'function') {
        res.statusCode = 405;
        res.setHeader('Allow', 'GET');
        res.end();
        return undefined;
      }
      const response = await handler(toWebRequest(req, `http://${req.headers.host ?? 'localhost'}`));
      await sendWebResponse(response, res);
    } catch (error) {
      console.error('[apiDevPlugin]', error?.name ?? 'Error');
      res.statusCode = 500;
      res.end(JSON.stringify({ error: 'Error interno del servidor de desarrollo.' }));
    }
    return undefined;
  };
}

/** Cabeceras globales ("source": "/(.*)") definidas en vercel.json. */
function readVercelHeaders(root) {
  const file = resolve(root, 'vercel.json');
  if (!existsSync(file)) return [];
  const config = JSON.parse(readFileSync(file, 'utf8'));
  return (config.headers ?? []).filter((rule) => rule.source === '/(.*)').flatMap((rule) => rule.headers);
}

export function apiDevPlugin() {
  let root = process.cwd();
  return {
    name: 'rawg-api-dev',
    configResolved(config) {
      root = config.root;
    },
    // npm run dev: se usa ssrLoadModule para recargar los cambios de api/ sin reiniciar.
    configureServer(server) {
      server.middlewares.use(createMiddleware(root, (file) => server.ssrLoadModule(file)));
    },
    // npm run preview: se importan los ficheros tal cual con Node y, además, se
    // aplican las mismas cabeceras de seguridad que vercel.json (para probar la CSP
    // en local antes de desplegar).
    configurePreviewServer(server) {
      const headers = readVercelHeaders(root);
      server.middlewares.use((req, res, next) => {
        for (const { key, value } of headers) res.setHeader(key, value);
        next();
      });
      server.middlewares.use(createMiddleware(root, (file) => import(pathToFileURL(file).href)));
    },
  };
}
