/**
 * Lista de plataformas (PC, PlayStation...). Muestra como mucho `max`
 * y resume el resto como "+N".
 */
export default function PlatformList({ platforms = [], max = 4 }) {
  if (platforms.length === 0) {
    return <p className="platforms platforms--empty">Plataformas no indicadas</p>;
  }
  const visible = platforms.slice(0, max);
  const hidden = platforms.length - visible.length;
  return (
    <ul className="platforms" aria-label="Plataformas">
      {visible.map((platform) => (
        <li key={platform.id} className="platforms__item">{platform.name}</li>
      ))}
      {hidden > 0 && <li className="platforms__item platforms__item--more">+{hidden}</li>}
    </ul>
  );
}
