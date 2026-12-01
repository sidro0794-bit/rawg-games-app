// Formateadores de datos para la interfaz (sin HTML: devuelven texto).

const dateFormatter = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

/** "2013-09-17" -> "17 sept 2013". Si no hay fecha: "Fecha desconocida". */
export function formatDate(isoDate) {
  if (!isoDate) return 'Fecha desconocida';
  const date = new Date(`${isoDate}T00:00:00`);
  return Number.isNaN(date.getTime()) ? 'Fecha desconocida' : dateFormatter.format(date);
}

/** Año de lanzamiento o "—". */
export function formatYear(isoDate) {
  return isoDate ? isoDate.slice(0, 4) : '—';
}

/** Categoría de color de la nota Metacritic según la spec game-catalog. */
export function metacriticLevel(score) {
  if (typeof score !== 'number') return 'none';
  if (score >= 75) return 'high';
  if (score >= 50) return 'mid';
  return 'low';
}

/** 12345 -> "12.345" */
export function formatNumber(value) {
  return new Intl.NumberFormat('es-ES').format(value);
}

/** Divide un texto plano en párrafos (por líneas en blanco o saltos de línea). */
export function toParagraphs(text) {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
