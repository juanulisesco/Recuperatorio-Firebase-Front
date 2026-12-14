import { createContext } from 'react';
import type { Rol, Usuario } from '../types/api';

export interface ValorAutenticacion {
  usuario: Usuario | null;
  rol: Rol | null;
  iniciarSesion: (email: string, contrasenia: string) => Promise<Usuario>;
  cerrarSesion: () => Promise<void>;
}

export const ContextoAutenticacion = createContext<ValorAutenticacion | null>(null);

export function rolDe(usuario: Usuario | null): Rol | null {
  if (!usuario) {
    return null;
  }
  if (usuario.esAdmin) {
    return 'ADMIN';
  }
  return usuario.esPeluquero ? 'PELUQUERO' : 'CLIENTE';
}
