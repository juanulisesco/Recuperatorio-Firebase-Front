import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAutenticacion } from '../hooks/useAutenticacion';
import type { Rol } from '../types/api';
import { AccesoDenegado } from '../pages/AccesoDenegado';

interface Props {
  /** Roles que pueden ver la ruta; si se omite, alcanza con haber iniciado sesión. */
  roles?: Rol[];
}

export function RutaProtegida({ roles }: Props) {
  const { rol } = useAutenticacion();
  const ubicacion = useLocation();

  if (!rol) {
    return <Navigate to="/inicio-sesion" replace state={{ desde: ubicacion.pathname }} />;
  }
  if (roles && !roles.includes(rol)) {
    return <AccesoDenegado />;
  }
  return <Outlet />;
}
