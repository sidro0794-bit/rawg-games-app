import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import SearchBar from './components/SearchBar.jsx';
import Filters from './components/Filters.jsx';
import GameGrid from './components/GameGrid.jsx';
import GameDetail from './components/GameDetail.jsx';
import Pagination from './components/Pagination.jsx';
import StatusMessage from './components/StatusMessage.jsx';
import { useGames } from './hooks/useGames.js';
import { useHashRoute } from './hooks/useHashRoute.js';
import { formatNumber } from './utils/format.js';

/**
 * Componente raíz. Guarda el estado del listado (página, búsqueda y filtros)
 * y decide qué vista mostrar según el hash: listado o ficha. Como App no se
 * desmonta al abrir una ficha, al volver se conserva todo lo que había.
 */
export default function App() {
  const route = useHashRoute();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [platform, setPlatform] = useState('');
  const games = useGames({ page, search, genres: genre, platforms: platform });

  const isFiltered = Boolean(search || genre || platform);

  // Cualquier cambio de criterio empieza otra vez desde la página 1.
  const onSearch = useCallback((value) => { setSearch(value); setPage(1); }, []);
  const onGenre = useCallback((value) => { setGenre(value); setPage(1); }, []);
  const onPlatform = useCallback((value) => { setPlatform(value); setPage(1); }, []);
  const clearFilters = useCallback(() => {
    setSearch('');
    setGenre('');
    setPlatform('');
    setPage(1);
  }, []);

  const changePage = useCallback((next) => {
    setPage(next);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }, []);

  // ¿Se abrió la ficha desde el listado de esta misma visita? (para el botón Volver)
  const previousView = useRef(route.view);
  const openedFromList = useRef(false);
  useEffect(() => {
    if (route.view === 'detail') openedFromList.current = previousView.current === 'list';
    previousView.current = route.view;
  }, [route.view]);

  const goBack = useCallback(() => {
    // Desde el listado: Atrás del navegador (conserva todo). Enlace directo: al inicio.
    if (openedFromList.current) {
      window.history.back();
    } else {
      window.location.hash = '#/';
    }
  }, []);

  const isList = route.view !== 'detail';

  return (
    <>
      <Header>
        {isList && (
          <>
            <SearchBar value={search} onSearch={onSearch} />
            <Filters
              genre={genre}
              platform={platform}
              onGenreChange={onGenre}
              onPlatformChange={onPlatform}
              onClear={clearFilters}
              canClear={isFiltered}
            />
          </>
        )}
      </Header>
      <main className="container main" id="contenido">
        {isList ? (
          <GameList state={games} page={page} onPageChange={changePage} isFiltered={isFiltered} />
        ) : (
          <GameDetail id={route.id} onBack={goBack} />
        )}
      </main>
      <Footer />
    </>
  );
}

function GameList({ state, page, onPageChange, isFiltered }) {
  const { status, data, error, retry } = state;
  return (
    <section aria-labelledby="titulo-listado">
      <div className="list-header">
        <h2 id="titulo-listado">{isFiltered ? 'Resultados' : 'Juegos populares'}</h2>
        {isFiltered && status === 'success' && (
          <p className="list-header__count" aria-live="polite">
            {formatNumber(data.count)} {data.count === 1 ? 'resultado' : 'resultados'}
          </p>
        )}
      </div>
      {status === 'loading' && <StatusMessage type="loading" />}
      {status === 'error' && <StatusMessage type="error" message={error?.message} onRetry={retry} />}
      {status === 'success' && data.results.length === 0 && <StatusMessage type="empty" />}
      {status === 'success' && data.results.length > 0 && <GameGrid games={data.results} />}
      {status !== 'error' && data.results.length > 0 && (
        <Pagination
          page={page}
          hasPrevious={data.hasPrevious}
          hasNext={data.hasNext}
          onChange={onPageChange}
          disabled={status === 'loading'}
        />
      )}
    </section>
  );
}
