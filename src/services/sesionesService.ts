import type { Sesion } from '../types/api';
import { solicitar } from './clienteApi';

export const iniciarSesion = (email: string, contrasenia: string) =>
  solicitar<Sesion>('POST', '/sesiones', { cuerpo: { email, contrasenia }, publico: true });

export const cerrarSesion = () => solicitar<void>('DELETE', '/sesiones/actual');
