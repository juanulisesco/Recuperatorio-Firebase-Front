import type { HorarioDisponible, Persona, SolicitudRegistro, Usuario } from '../types/api';
import { solicitar } from './clienteApi';

export const listarPeluqueros = () => solicitar<Persona[]>('GET', '/peluqueros');

export const crearPeluquero = (datos: SolicitudRegistro) => solicitar<Usuario>('POST', '/peluqueros', { cuerpo: datos });

export const obtenerHorariosDisponibles = (peluqueroId: number, fecha: string) =>
  solicitar<HorarioDisponible[]>('GET', `/peluqueros/${peluqueroId}/horarios-disponibles`, { parametros: { fecha } });
