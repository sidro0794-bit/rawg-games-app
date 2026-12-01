import GameCard from './GameCard.jsx';

/** Cuadrícula responsive de tarjetas. */
export default function GameGrid({ games }) {
  return (
    <ul className="grid" aria-label="Lista de juegos">
      {games.map((game) => (
        <li key={game.id} className="grid__item">
          <GameCard game={game} />
        </li>
      ))}
    </ul>
  );
}
