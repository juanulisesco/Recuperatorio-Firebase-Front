import { Link, NavLink } from 'react-router-dom';
import { useAutenticacion } from '../hooks/useAutenticacion';
import type { Rol } from '../types/api';

const ENLACES: Record<Rol, { a: string; texto: string }[]> = {
  CLIENTE: [
    { a: '/reservar', texto: 'Nuevo turno' },
    { a: '/mis-turnos', texto: 'Mis turnos' },
  ],
  PELUQUERO: [{ a: '/agenda', texto: 'Mi agenda' }],
  ADMIN: [
    { a: '/admin/turnos', texto: 'Turnos' },
    { a: '/admin/horarios-excepcionales', texto: 'Horarios excepcionales' },
    { a: '/admin/usuarios', texto: 'Usuarios' },
  ],
};

const ETIQUETA_ROL: Record<Rol, string> = { CLIENTE: 'Cliente', PELUQUERO: 'Peluquero', ADMIN: 'Administrador' };

export function BarraNavegacion() {
  const { usuario, rol, cerrarSesion } = useAutenticacion();

  return (
    <header className="barra">
      <Link to="/" className="marca">
        Ulicut
      </Link>
      {usuario && rol ? (
        <>
          <nav aria-label="Principal" className="barra-enlaces">
            {ENLACES[rol].map((enlace) => (
              <NavLink key={enlace.a} to={enlace.a}>
                {enlace.texto}
              </NavLink>
            ))}
          </nav>
          <div className="barra-usuario">
            <span>
              {usuario.nombre} {usuario.apellido} · {ETIQUETA_ROL[rol]}
            </span>
            <Link to="/cambiar-contrasenia">Cambiar contraseña</Link>
            <button type="button" className="boton boton-secundario" onClick={() => void cerrarSesion()}>
              Cerrar sesión
            </button>
          </div>
        </>
      ) : null}
    </header>
  );
}
