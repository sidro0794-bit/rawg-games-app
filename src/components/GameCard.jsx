import MetacriticBadge from './MetacriticBadge.jsx';
import PlatformList from './PlatformList.jsx';
import { formatYear } from '../utils/format.js';

/**
 * Tarjeta de un juego. Es un enlace a #/game/<id>: se abre con clic,
 * con Tab + Enter y también en una pestaña nueva (rueda del ratón).
 * Todos los textos se pintan con {…}: React los escapa, no hay HTML de la API.
 */
export default function GameCard({ game }) {
  const genres = game.genres.slice(0, 3).map((genre) => genre.name).join(' · ');
  return (
    <article className="card">
      <a className="card__link" href={`#/game/${game.id}`} aria-label={`Ver ficha de ${game.name}`}>
        <div className="card__media">
          {game.background_image ? (
            <img
              className="card__image"
              src={game.background_image}
              alt={game.name}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="card__placeholder" role="img" aria-label={`${game.name}: sin imagen`}>
              Sin imagen
            </div>
          )}
        </div>
        <div className="card__body">
          <PlatformList platforms={game.platforms} />
          <h3 className="card__title">{game.name}</h3>
          <div className="card__meta">
            <MetacriticBadge score={game.metacritic} />
            <span className="card__year">{formatYear(game.released)}</span>
          </div>
          {genres && <p className="card__genres">{genres}</p>}
        </div>
      </a>
    </article>
  );
}
