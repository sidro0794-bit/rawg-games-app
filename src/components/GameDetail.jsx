import { useEffect, useRef } from 'react';
import MetacriticBadge from './MetacriticBadge.jsx';
import PlatformList from './PlatformList.jsx';
import StatusMessage from './StatusMessage.jsx';
import { useGameDetail } from '../hooks/useGameDetail.js';
import { formatDate, toParagraphs } from '../utils/format.js';

const names = (list) => list.map((item) => item.name).join(', ');

/** Fila "dato: valor" de la ficha; no se pinta si no hay valor. */
function Fact({ label, children }) {
  if (!children) return null;
  return (
    <div className="detail__fact">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * Ficha de detalle. La descripción llega ya en texto plano (description_raw)
 * y se pinta en <p> con {…}: nunca se interpreta como HTML.
 */
export default function GameDetail({ id, onBack }) {
  const { status, game, error, retry } = useGameDetail(id);
  const headingRef = useRef(null);

  // Al cargar, el foco va al título (accesibilidad) y la página sube arriba.
  useEffect(() => {
    if (status === 'success') {
      window.scrollTo?.(0, 0);
      headingRef.current?.focus();
    }
  }, [status]);

  const back = (
    <button type="button" className="button button--ghost" onClick={onBack}>
      ← Volver
    </button>
  );

  if (status === 'loading') {
    return <section className="detail">{back}<StatusMessage type="loading" message="Cargando ficha…" /></section>;
  }

  if (status === 'error') {
    const notFound = error?.status === 404;
    return (
      <section className="detail">
        {back}
        <StatusMessage
          type="error"
          message={notFound ? 'Juego no encontrado' : error?.message}
          onRetry={notFound ? undefined : retry}
        />
      </section>
    );
  }

  const paragraphs = toParagraphs(game.description);

  return (
    <article className="detail">
      {back}
      <div className="detail__hero">
        {game.background_image ? (
          <img className="detail__image" src={game.background_image} alt={game.name} />
        ) : (
          <div className="detail__image card__placeholder" role="img" aria-label={`${game.name}: sin imagen`}>
            Sin imagen
          </div>
        )}
        <div className="detail__summary">
          <h1 className="detail__title" tabIndex={-1} ref={headingRef}>{game.name}</h1>
          <div className="detail__badges">
            <MetacriticBadge score={game.metacritic} />
            {game.rating !== null && <span className="rating">★ {game.rating.toFixed(2)} / 5</span>}
          </div>
          <PlatformList platforms={game.platforms} max={10} />
          <dl className="detail__facts">
            <Fact label="Lanzamiento">{formatDate(game.released)}</Fact>
            <Fact label="Géneros">{names(game.genres)}</Fact>
            <Fact label="Desarrollo">{names(game.developers)}</Fact>
            <Fact label="Edición">{names(game.publishers)}</Fact>
            <Fact label="Clasificación ESRB">{game.esrb}</Fact>
            <Fact label="Duración media">{game.playtime ? `${game.playtime} h` : null}</Fact>
          </dl>
          {game.website && (
            <a className="button" href={game.website} target="_blank" rel="noopener noreferrer">
              Web oficial ↗
            </a>
          )}
        </div>
      </div>
      <section className="detail__description" aria-labelledby="descripcion">
        <h2 id="descripcion">Descripción</h2>
        {paragraphs.length > 0
          ? paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          : <p>Este juego no tiene descripción en RAWG.</p>}
      </section>
    </article>
  );
}
