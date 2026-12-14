export type Rol = 'ADMIN' | 'PELUQUERO' | 'CLIENTE';
export type EstadoTurno = 'RESERVADO' | 'CANCELADO';
export type EstadoHorario = 'LIBRE' | 'RESERVADO';

export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  esPeluquero: boolean;
  esAdmin: boolean;
}

export interface Sesion {
  token: string;
  expiraEn: string;
  usuario: Usuario;
}

export interface Persona {
  id: number;
  nombre: string;
  apellido: string;
}

export interface Servicio {
  id: number;
  nombre: string;
  precio: number;
}

export interface HorarioDisponible {
  fechaHoraInicio: string;
  fechaHoraFin: string;
  origen: 'HABITUAL' | 'EXCEPCIONAL';
}

export interface Turno {
  id: number;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  peluquero: Persona;
  cliente: Persona;
  servicio: Servicio;
  precio: number;
  estado: EstadoTurno;
  esPasado: boolean;
}

export interface TurnoAgenda {
  id: number;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  clienteNombre: string;
  clienteApellido: string;
  servicio: string;
}

export interface HorarioExcepcional {
  id: number;
  peluqueroId: number;
  peluqueroNombre: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  estado: EstadoHorario;
  turnoId: number | null;
}

export interface SolicitudReserva {
  peluqueroId: number;
  fechaHoraInicio: string;
  servicioId: number;
  clienteId?: number;
}

export interface SolicitudRegistro {
  nombre: string;
  apellido: string;
  email: string;
  contrasenia: string;
}

export interface FiltrosTurnos {
  peluqueroId?: number;
  clienteId?: number;
  fecha?: string;
  estado?: EstadoTurno;
}

export interface FiltrosHorarios {
  peluqueroId?: number;
  fecha?: string;
  estado?: EstadoHorario;
}
