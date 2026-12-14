import type { SolicitudRegistro, Usuario } from '../types/api';
import { solicitar } from './clienteApi';

export const registrarCliente = (datos: SolicitudRegistro) =>
  solicitar<Usuario>('POST', '/clientes', { cuerpo: datos, publico: true });

export const listarClientes = () => solicitar<Usuario[]>('GET', '/clientes');
