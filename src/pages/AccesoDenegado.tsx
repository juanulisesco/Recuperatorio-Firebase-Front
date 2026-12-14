import { Link } from 'react-router-dom';

export function AccesoDenegado() {
  return (
    <main className="pagina pagina-angosta">
      <h1>Acceso denegado</h1>
      <p>No tenés permiso para ver esta pantalla.</p>
      <Link to="/" className="boton">
        Volver al inicio
      </Link>
    </main>
  );
}
