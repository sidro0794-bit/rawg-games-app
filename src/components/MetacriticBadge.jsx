import { metacriticLevel } from '../utils/format.js';

/**
 * Nota Metacritic con color: verde (>= 75), amarillo (50-74), rojo (< 50), gris (sin nota).
 * El color va por clase CSS (no por style inline) para respetar la CSP.
 */
export default function MetacriticBadge({ score }) {
  const level = metacriticLevel(score);
  const value = level === 'none' ? 'N/D' : score;
  return (
    <span className={`metacritic metacritic--${level}`} title="Puntuación Metacritic">
      <span className="metacritic__label">Metacritic:</span> {value}
    </span>
  );
}
