/** Cabecera con el nombre de la app. `children` recibe el buscador y los filtros. */
export default function Header({ children }) {
  return (
    <header className="header">
      <div className="container header__inner">
        <a className="header__brand" href="#/">
          <span className="header__logo" aria-hidden="true">🎮</span>
          <span>GameFinder</span>
        </a>
        <p className="header__tagline">Descubre, busca y filtra videojuegos</p>
      </div>
      {children && <div className="container header__tools">{children}</div>}
    </header>
  );
}
