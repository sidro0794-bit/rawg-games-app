/** Pie con la atribución que exigen las condiciones de uso de RAWG. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p>
          Datos e imágenes de{' '}
          <a href="https://rawg.io" target="_blank" rel="noopener noreferrer">RAWG</a>
          {' '}· Proyecto de clase hecho con React y Vite, publicado en Vercel
        </p>
      </div>
    </footer>
  );
}
