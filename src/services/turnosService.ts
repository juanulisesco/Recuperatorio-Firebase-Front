import type { FiltrosTurnos, SolicitudReserva, Turno, TurnoAgenda } from '../types/api';
import { solicitar } from './clienteApi';

export const reservarTurno = (solicitud: SolicitudReserva) => solicitar<Turno>('POST', '/turnos', { cuerpo: solicitud });

export const listarMisTurnos = () => solicitar<Turno[]>('GET', '/turnos/mios');

export const obtenerAgenda = (fecha?: string) => solicitar<TurnoAgenda[]>('GET', '/turnos/agenda', { parametros: { fecha } });

export const listarTodosLosTurnos = (filtros: FiltrosTurnos = {}) =>
  solicitar<Turno[]>('GET', '/turnos', { parametros: { ...filtros } });

export const cancelarTurno = (id: number) => solicitar<Turno>('POST', `/turnos/${id}/cancelacion`);
