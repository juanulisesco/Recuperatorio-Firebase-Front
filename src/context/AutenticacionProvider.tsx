import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { configurarSesion } from '../services/clienteApi';
import * as sesionesService from '../services/sesionesService';
import type { Sesion } from '../types/api';
import { ContextoAutenticacion, rolDe, type ValorAutenticacion } from './ContextoAutenticacion';

const CLAVE_ALMACEN = 'ulicut.sesion';

/** El token se guarda en sessionStorage: sobrevive a recargar la pestaña y se borra al cerrarla. */
function leerSesionGuardada(): Sesion | null {
  try {
    const crudo = sessionStorage.getItem(CLAVE_ALMACEN);
    if (!crudo) {
      return null;
    }
    const sesion = JSON.parse(crudo) as Sesion;
    return new Date(sesion.expiraEn).getTime() > Date.now() ? sesion : null;
  } catch {
    return null;
  }
}

export function AutenticacionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesionGuardada);
  const sesionActual = useRef(sesion);
  sesionActual.current = sesion;

  const olvidarSesion = useCallback(() => {
    sessionStorage.removeItem(CLAVE_ALMACEN);
    setSesion(null);
  }, []);

  // Se configura durante el render para que las cargas iniciales de los hijos ya envíen el token.
  configurarSesion({ obtenerToken: () => sesionActual.current?.token ?? null, alSesionInvalida: olvidarSesion });

  const iniciarSesion = useCallback(async (email: string, contrasenia: string) => {
    const nueva = await sesionesService.iniciarSesion(email, contrasenia);
    sessionStorage.setItem(CLAVE_ALMACEN, JSON.stringify(nueva));
    setSesion(nueva);
    return nueva.usuario;
  }, []);

  const cerrarSesion = useCallback(async () => {
    try {
      await sesionesService.cerrarSesion();
    } catch {
      // aunque el servidor no responda, la sesión local se cierra igual
    }
    olvidarSesion();
  }, [olvidarSesion]);

  const valor = useMemo<ValorAutenticacion>(
    () => ({ usuario: sesion?.usuario ?? null, rol: rolDe(sesion?.usuario ?? null), iniciarSesion, cerrarSesion }),
    [sesion, iniciarSesion, cerrarSesion],
  );

  return <ContextoAutenticacion.Provider value={valor}>{children}</ContextoAutenticacion.Provider>;
}
