import type { Usuario } from '../types/api';
import { solicitar } from './clienteApi';

export const listarUsuarios = () => solicitar<Usuario[]>('GET', '/usuarios');

export const cambiarContrasenia = (contraseniaActual: string, contraseniaNueva: string) =>
  solicitar<void>('PUT', '/usuarios/actual/contrasenia', { cuerpo: { contraseniaActual, contraseniaNueva } });
