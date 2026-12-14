import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { AutenticacionProvider } from '../src/context/AutenticacionProvider';
import type { Persona, Servicio, Turno, Usuario } from '../src/types/api';

export const CLIENTE: Usuario = { id: 3, nombre: 'Ana', apellido: 'Gómez', email: 'cliente@ulicut.local', esPeluquero: false, esAdmin: false };
export const PELUQUERO: Usuario = { id: 2, nombre: 'Pedro', apellido: 'Navaja', email: 'peluquero@ulicut.local', esPeluquero: true, esAdmin: false };
export const ADMIN: Usuario = { id: 1, nombre: 'Dueño', apellido: 'Ulicut', email: 'admin@ulicut.local', esPeluquero: false, esAdmin: true };

export const PELUQUEROS: Persona[] = [
  { id: 2, nombre: 'Pedro', apellido: 'Navaja' },
  { id: 4, nombre: 'Lucía', apellido: 'Tijera' },
];

export const SERVICIOS: Servicio[] = [
  { id: 1, nombre: 'Corte de pelo', precio: 20000 },
  { id: 2, nombre: 'Barba', precio: 15000 },
  { id: 3, nombre: 'Corte y Barba', precio: 25000 },
];

export function turno(extra: Partial<Turno> = {}): Turno {
  return {
    id: 1,
    fechaHoraInicio: '2030-01-07T10:00:00',
    fechaHoraFin: '2030-01-07T11:00:00',
    peluquero: PELUQUEROS[0],
    cliente: { id: 3, nombre: 'Ana', apellido: 'Gómez' },
    servicio: SERVICIOS[0],
    precio: 20000,
    estado: 'RESERVADO',
    esPasado: false,
    ...extra,
  };
}

/** Deja una sesión iniciada como la que guarda la aplicación al ingresar. */
export function sembrarSesion(usuario: Usuario): void {
  sessionStorage.setItem(
    'ulicut.sesion',
    JSON.stringify({ token: 'token-de-prueba', expiraEn: new Date(Date.now() + 3_600_000).toISOString(), usuario }),
  );
}

export function renderizarApp(ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AutenticacionProvider>
        <App />
      </AutenticacionProvider>
    </MemoryRouter>,
  );
}
