import type { FiltrosHorarios, HorarioExcepcional } from '../types/api';
import { solicitar } from './clienteApi';

interface DatosHorario {
  peluqueroId: number;
  fechaHoraInicio: string;
}

export const crearHorarioExcepcional = (datos: DatosHorario) =>
  solicitar<HorarioExcepcional>('POST', '/horarios-excepcionales', { cuerpo: datos });

export const listarHorariosExcepcionales = (filtros: FiltrosHorarios = {}) =>
  solicitar<HorarioExcepcional[]>('GET', '/horarios-excepcionales', { parametros: { ...filtros } });

export const modificarHorarioExcepcional = (id: number, datos: DatosHorario) =>
  solicitar<HorarioExcepcional>('PUT', `/horarios-excepcionales/${id}`, { cuerpo: datos });

export const eliminarHorarioExcepcional = (id: number) => solicitar<void>('DELETE', `/horarios-excepcionales/${id}`);
