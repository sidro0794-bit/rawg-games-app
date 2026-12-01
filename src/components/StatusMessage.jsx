/**
 * Mensajes de estado: carga, vacío y error (con botón "Reintentar").
 * role="status" / role="alert" hacen que los lectores de pantalla lo anuncien.
 */
export default function StatusMessage({ type, message, onRetry }) {
  if (type === 'loading') {
    return (
      <div className="status" role="status">
        <span className="status__spinner" aria-hidden="true" />
        <span>{message ?? 'Cargando juegos…'}</span>
      </div>
    );
  }
  if (type === 'error') {
    return (
      <div className="status status--error" role="alert">
        <p>{message ?? 'Ha ocurrido un error.'}</p>
        {onRetry && (
          <button type="button" className="button" onClick={onRetry}>
            Reintentar
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="status" role="status">
      <p>{message ?? 'No se han encontrado juegos'}</p>
    </div>
  );
}
