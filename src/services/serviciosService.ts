import type { Servicio } from '../types/api';
import { solicitar } from './clienteApi';

export const listarServicios = () => solicitar<Servicio[]>('GET', '/servicios');
