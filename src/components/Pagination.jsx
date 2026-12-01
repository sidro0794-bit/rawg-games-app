/** Botones Anterior / Siguiente con el número de página actual. */
export default function Pagination({ page, hasPrevious, hasNext, onChange, disabled = false }) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <button
        type="button"
        className="button"
        onClick={() => onChange(page - 1)}
        disabled={disabled || !hasPrevious || page <= 1}
      >
        ← Anterior
      </button>
      <span className="pagination__page" aria-live="polite">Página {page}</span>
      <button
        type="button"
        className="button"
        onClick={() => onChange(page + 1)}
        disabled={disabled || !hasNext}
      >
        Siguiente →
      </button>
    </nav>
  );
}
