/** Logotipo: un cartucho de consola dibujado en SVG (sin imágenes externas). */
function Logo() {
  return (
    <svg className="header__logo" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect x="6" y="3" width="28" height="34" rx="5" fill="#ddd5f7" stroke="#2f2a3b" strokeWidth="2.5" />
      <rect x="11" y="8" width="18" height="13" rx="2" fill="#ffd9c7" stroke="#2f2a3b" strokeWidth="2" />
      <path d="M14 30h12" stroke="#2f2a3b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M12 37v-4M17 37v-4M23 37v-4M28 37v-4" stroke="#2f2a3b" strokeWidth="2" />
      <circle cx="26" cy="14.5" r="2.2" fill="#c8ecd9" stroke="#2f2a3b" strokeWidth="1.5" />
    </svg>
  );
}

/** Cabecera con el nombre de la app. `children` recibe el buscador y los filtros. */
export default function Header({ children }) {
  return (
    <header className="header">
      <div className="container header__inner">
        <a className="header__brand" href="#/">
          <Logo />
          <span>GameFinder</span>
        </a>
        <p className="header__tagline">Notas, plataformas y fichas de casi un millón de juegos.</p>
      </div>
      {children && <div className="container header__tools">{children}</div>}
    </header>
  );
}
