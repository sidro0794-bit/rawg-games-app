import { useFilterOptions } from '../hooks/useFilterOptions.js';

/** Un desplegable de filtro. Si sus opciones fallan, queda desactivado con "No disponible". */
function FilterSelect({ id, label, allLabel, state, value, onChange }) {
  const unavailable = state.status === 'error';
  const loading = state.status === 'loading';
  let placeholder = allLabel;
  if (loading) placeholder = 'Cargando…';
  if (unavailable) placeholder = 'No disponible';

  return (
    <div className="filters__field">
      <label htmlFor={id} className="filters__label">{label}</label>
      <select
        id={id}
        className="filters__select"
        value={value}
        disabled={loading || unavailable}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {state.options.map((option) => (
          <option key={option.id} value={String(option.id)}>{option.name}</option>
        ))}
      </select>
    </div>
  );
}

/**
 * Filtros por género y plataforma + botón "Limpiar filtros".
 * Los valores son ids numéricos en texto ("4"), que es lo que valida el servidor.
 */
export default function Filters({ genre, platform, onGenreChange, onPlatformChange, onClear, canClear }) {
  const { genres, platforms } = useFilterOptions();
  return (
    <div className="filters">
      <FilterSelect id="filter-genre" label="Género" allLabel="Todos los géneros" state={genres} value={genre} onChange={onGenreChange} />
      <FilterSelect id="filter-platform" label="Plataforma" allLabel="Todas las plataformas" state={platforms} value={platform} onChange={onPlatformChange} />
      <button type="button" className="button button--ghost filters__clear" onClick={onClear} disabled={!canClear}>
        Limpiar filtros
      </button>
    </div>
  );
}
