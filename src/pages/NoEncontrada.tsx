import { Link } from 'react-router-dom';

export function NoEncontrada() {
  return (
    <main className="pagina pagina-angosta">
      <h1>Página no encontrada</h1>
      <p>La dirección que buscás no existe.</p>
      <Link to="/" className="boton">
        Volver al inicio
      </Link>
    </main>
  );
}
