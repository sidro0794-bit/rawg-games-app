// Utilidades HTTP compartidas por todas las funciones de /api.
// La carpeta empieza por "_" para que Vercel NO la publique como ruta.

/** Error con código HTTP y mensaje seguro para enseñar al usuario. */
export class HttpError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.headers = headers;
  }
}

const BASE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
};

/** Respuesta JSON correcta. Las respuestas con caché las guarda el CDN de Vercel. */
export function jsonOk(data, { cacheSeconds = 0 } = {}) {
  const headers = { ...BASE_HEADERS };
  headers['Cache-Control'] = cacheSeconds > 0
    ? `public, max-age=0, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 2}`
    : 'no-store';
  return new Response(JSON.stringify(data), { status: 200, headers });
}

/** Respuesta JSON de error: nunca incluye detalles internos ni la clave. */
export function jsonError(status, message, extraHeaders = {}) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...BASE_HEADERS, 'Cache-Control': 'no-store', ...extraHeaders },
  });
}

/**
 * Envuelve un manejador: captura HttpError y cualquier fallo inesperado.
 * Así ninguna excepción llega al cliente con su stack o con datos internos.
 */
export function withErrorHandling(handler) {
  return async function wrapped(request) {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof HttpError) {
        return jsonError(error.status, error.message, error.headers);
      }
      // Se registra solo el tipo de error, nunca la URL (llevaría la clave).
      console.error('[api] error inesperado:', error?.name ?? 'Error');
      return jsonError(500, 'Error interno del servidor.');
    }
  };
}

/** Respuesta 405 para métodos distintos de GET (POST, PUT, DELETE...). */
export function methodNotAllowed() {
  return jsonError(405, 'Método no permitido. Usa GET.', { Allow: 'GET' });
}
