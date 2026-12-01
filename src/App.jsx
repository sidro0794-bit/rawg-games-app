import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import GameGrid from './components/GameGrid.jsx';
import GameDetail from './components/GameDetail.jsx';
import Pagination from './components/Pagination.jsx';
import StatusMessage from './components/StatusMessage.jsx';
import { useGames } from './hooks/useGames.js';
import { useHashRoute } from './hooks/useHashRoute.js';

/**
 * Componente raíz. Guarda el estado del listado (página) y decide qué vista
 * mostrar según el hash: listado o ficha. Como App no se desmonta al abrir
 * una ficha, al volver se conserva la página en la que estaba el usuario.
 */
export default function App() {
  const route = useHashRoute();
  const [page, setPage] = useState(1);
  const games = useGames({ page });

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

  return (
    <>
      <Header />
      <main className="container main" id="contenido">
        {route.view === 'detail' ? (
          <GameDetail id={route.id} onBack={goBack} />
        ) : (
          <GameList state={games} page={page} onPageChange={changePage} />
        )}
      </main>
      <Footer />
    </>
  );
}

function GameList({ state, page, onPageChange }) {
  const { status, data, error, retry } = state;
  return (
    <section aria-labelledby="titulo-listado">
      <div className="list-header">
        <h2 id="titulo-listado">Juegos populares</h2>
      </div>
      {status === 'loading' && <StatusMessage type="loading" />}
      {status === 'error' && <StatusMessage type="error" message={error?.message} onRetry={retry} />}
      {status === 'success' && data.results.length === 0 && <StatusMessage type="empty" />}
      {status === 'success' && data.results.length > 0 && <GameGrid games={data.results} />}
      {status !== 'error' && (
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
