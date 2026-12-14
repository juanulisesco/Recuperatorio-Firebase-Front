import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alerta } from '../components/Alerta';
import { useAccion } from '../hooks/useAccion';
import { useAutenticacion } from '../hooks/useAutenticacion';

export function InicioSesion() {
  const { rol, iniciarSesion } = useAutenticacion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [email, setEmail] = useState('');
  const [contrasenia, setContrasenia] = useState('');
  const { enCurso, error, ejecutar } = useAccion();

  if (rol) {
    return <Navigate to="/" replace />;
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const usuario = await ejecutar(() => iniciarSesion(email.trim(), contrasenia));
    if (usuario) {
      const desde = (ubicacion.state as { desde?: string } | null)?.desde;
      navegar(desde ?? '/', { replace: true });
    }
  }

  return (
    <main className="pagina pagina-angosta">
      <h1>Iniciar sesión</h1>
      <form onSubmit={(e) => void enviar(e)} className="formulario">
        <div className="campo">
          <label htmlFor="sesion-email">Email</label>
          <input id="sesion-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="sesion-contrasenia">Contraseña</label>
          <input
            id="sesion-contrasenia"
            type="password"
            autoComplete="current-password"
            required
            value={contrasenia}
            onChange={(e) => setContrasenia(e.target.value)}
          />
        </div>
        {error ? <Alerta tipo="error">{error}</Alerta> : null}
        <button type="submit" className="boton" disabled={enCurso || !email || !contrasenia}>
          {enCurso ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      <p>
        ¿No tenés cuenta? <Link to="/registro">Registrate como cliente</Link>
      </p>
    </main>
  );
}
