import { useEffect, useState } from 'react';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

export const MAX_SEARCH_LENGTH = 100;

/**
 * Buscador por nombre.
 * - Mantiene su propio texto mientras escribes y avisa a App (`onSearch`)
 *   cuando dejas de escribir 300 ms o pulsas Enter.
 * - maxLength=100: el mismo límite que valida el servidor.
 * - `value` permite a App vaciarlo (botón "Limpiar filtros").
 */
export default function SearchBar({ value, onSearch, delay = 300 }) {
  const [text, setText] = useState(value);
  const debounced = useDebouncedValue(text, delay);

  // Si App cambia el valor desde fuera (Limpiar filtros), se sincroniza.
  useEffect(() => {
    setText(value);
  }, [value]);

  // Solo reacciona al texto "asentado" (debounced), no a cada cambio de value u onSearch.
  useEffect(() => {
    const query = debounced.trim();
    if (query !== value) onSearch(query);
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (event) => {
    event.preventDefault(); // no recarga la página
    const query = text.trim();
    if (query !== value) onSearch(query);
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <label htmlFor="search-input" className="visually-hidden">Buscar juegos por nombre</label>
      <input
        id="search-input"
        className="search__input"
        type="search"
        placeholder="Busca un juego: Hades, Celeste, Zelda…"
        autoComplete="off"
        maxLength={MAX_SEARCH_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit" className="button">Buscar</button>
    </form>
  );
}
