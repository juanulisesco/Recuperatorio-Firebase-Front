import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorApi } from '../src/services/clienteApi';
import * as clientesService from '../src/services/clientesService';
import * as horariosService from '../src/services/horariosExcepcionalesService';
import * as peluquerosService from '../src/services/peluquerosService';
import * as serviciosService from '../src/services/serviciosService';
import * as turnosService from '../src/services/turnosService';
import * as usuariosService from '../src/services/usuariosService';
import type { HorarioExcepcional } from '../src/types/api';
import { ADMIN, CLIENTE, PELUQUEROS, SERVICIOS, renderizarApp, sembrarSesion, turno } from './utilidades';

vi.mock('../src/services/clientesService');
vi.mock('../src/services/horariosExcepcionalesService');
vi.mock('../src/services/peluquerosService');
vi.mock('../src/services/serviciosService');
vi.mock('../src/services/turnosService');
vi.mock('../src/services/usuariosService');
vi.mock('../src/services/sesionesService');

function horario(extra: Partial<HorarioExcepcional> = {}): HorarioExcepcional {
  return {
    id: 10,
    peluqueroId: 2,
    peluqueroNombre: 'Pedro Navaja',
    fechaHoraInicio: '2030-01-06T20:17:00',
    fechaHoraFin: '2030-01-06T21:17:00',
    estado: 'LIBRE',
    turnoId: null,
    ...extra,
  };
}

describe('ABM de horarios excepcionales (administrador)', () => {
  beforeEach(() => {
    sembrarSesion(ADMIN);
    vi.mocked(peluquerosService.listarPeluqueros).mockResolvedValue(PELUQUEROS);
    vi.mocked(horariosService.listarHorariosExcepcionales).mockResolvedValue([
      horario({ id: 10 }),
      horario({ id: 11, estado: 'RESERVADO', turnoId: 5, fechaHoraInicio: '2030-01-06T22:30:00', fechaHoraFin: '2030-01-06T23:30:00' }),
    ]);
  });

  it('lista los horarios y deshabilita modificar y eliminar en los reservados', async () => {
    renderizarApp('/admin/horarios-excepcionales');
    const tabla = await screen.findByRole('table');
    const filas = within(tabla).getAllByRole('row').slice(1);

    expect(filas).toHaveLength(2);
    expect(filas[0]).toHaveTextContent('20:17 a 21:17');
    expect(filas[0]).toHaveTextContent('Libre');
    expect(within(filas[0]).getByRole('button', { name: 'Modificar' })).toBeEnabled();
    expect(within(filas[0]).getByRole('button', { name: 'Eliminar' })).toBeEnabled();
    expect(filas[1]).toHaveTextContent('Reservado');
    expect(within(filas[1]).getByRole('button', { name: 'Modificar' })).toBeDisabled();
    expect(within(filas[1]).getByRole('button', { name: 'Eliminar' })).toBeDisabled();
  });

  it('crea un horario con minutos arbitrarios y vuelve a cargar el listado', async () => {
    vi.mocked(horariosService.crearHorarioExcepcional).mockResolvedValue(horario());
    renderizarApp('/admin/horarios-excepcionales');
    const u = userEvent.setup();

    await u.selectOptions(await screen.findByLabelText('Peluquero', { selector: '#horario-peluquero' }), '2');
    fireEvent.change(screen.getByLabelText(/Día y hora de inicio/), { target: { value: '2030-01-06T20:17' } });
    await u.click(screen.getByRole('button', { name: 'Crear horario' }));

    await waitFor(() =>
      expect(horariosService.crearHorarioExcepcional).toHaveBeenCalledWith({ peluqueroId: 2, fechaHoraInicio: '2030-01-06T20:17:00' }),
    );
    expect(await screen.findByText(/ya se ofrece a los clientes/)).toBeInTheDocument();
    await waitFor(() => expect(horariosService.listarHorariosExcepcionales).toHaveBeenCalledTimes(2));
  });

  it('muestra el error cuando el horario se superpone con la jornada habitual', async () => {
    vi.mocked(horariosService.crearHorarioExcepcional).mockRejectedValue(
      new ErrorApi(409, 'SOLAPAMIENTO_JORNADA_HABITUAL', 'Ese horario se superpone con la jornada habitual, que ya está disponible para reservar.'),
    );
    renderizarApp('/admin/horarios-excepcionales');
    const u = userEvent.setup();

    await u.selectOptions(await screen.findByLabelText('Peluquero', { selector: '#horario-peluquero' }), '2');
    fireEvent.change(screen.getByLabelText(/Día y hora de inicio/), { target: { value: '2030-01-07T10:30' } });
    await u.click(screen.getByRole('button', { name: 'Crear horario' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('se superpone con la jornada habitual');
  });

  it('modifica un horario libre cargando sus datos en el formulario', async () => {
    vi.mocked(horariosService.modificarHorarioExcepcional).mockResolvedValue(horario({ fechaHoraInicio: '2030-01-06T20:45:00' }));
    renderizarApp('/admin/horarios-excepcionales');
    const u = userEvent.setup();

    const tabla = await screen.findByRole('table');
    await u.click(within(within(tabla).getAllByRole('row')[1]).getByRole('button', { name: 'Modificar' }));

    expect(screen.getByRole('heading', { name: 'Modificar horario excepcional' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Día y hora de inicio/)).toHaveValue('2030-01-06T20:17');
    fireEvent.change(screen.getByLabelText(/Día y hora de inicio/), { target: { value: '2030-01-06T20:45' } });
    await u.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() =>
      expect(horariosService.modificarHorarioExcepcional).toHaveBeenCalledWith(10, { peluqueroId: 2, fechaHoraInicio: '2030-01-06T20:45:00' }),
    );
    expect(await screen.findByRole('heading', { name: 'Nuevo horario excepcional' })).toBeInTheDocument();
  });

  it('elimina un horario libre tras confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(horariosService.eliminarHorarioExcepcional).mockResolvedValue(undefined);
    renderizarApp('/admin/horarios-excepcionales');

    const tabla = await screen.findByRole('table');
    await userEvent.setup().click(within(within(tabla).getAllByRole('row')[1]).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(horariosService.eliminarHorarioExcepcional).toHaveBeenCalledWith(10));
    expect(await screen.findByText('El horario se eliminó.')).toBeInTheDocument();
    await waitFor(() => expect(horariosService.listarHorariosExcepcionales).toHaveBeenCalledTimes(2));
  });

  it('aplica los filtros por peluquero, día y estado', async () => {
    renderizarApp('/admin/horarios-excepcionales');
    const u = userEvent.setup();
    await screen.findByRole('table');

    await u.selectOptions(screen.getByLabelText('Estado'), 'RESERVADO');
    await waitFor(() =>
      expect(horariosService.listarHorariosExcepcionales).toHaveBeenLastCalledWith({ peluqueroId: undefined, fecha: undefined, estado: 'RESERVADO' }),
    );
  });
});

describe('panel del administrador: turnos y usuarios', () => {
  beforeEach(() => {
    sembrarSesion(ADMIN);
    vi.mocked(peluquerosService.listarPeluqueros).mockResolvedValue(PELUQUEROS);
    vi.mocked(serviciosService.listarServicios).mockResolvedValue(SERVICIOS);
    vi.mocked(clientesService.listarClientes).mockResolvedValue([CLIENTE]);
    vi.mocked(peluquerosService.obtenerHorariosDisponibles).mockResolvedValue([]);
  });

  it('muestra todos los turnos con su cliente y cancela cualquier turno reservado', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(turnosService.listarTodosLosTurnos).mockResolvedValue([turno({ id: 7 }), turno({ id: 8, estado: 'CANCELADO' })]);
    vi.mocked(turnosService.cancelarTurno).mockResolvedValue(turno({ id: 7, estado: 'CANCELADO' }));
    renderizarApp('/admin/turnos');

    const tabla = await screen.findByRole('table');
    expect(tabla).toHaveTextContent('Ana Gómez');
    expect(within(tabla).getAllByRole('button', { name: 'Cancelar turno' })).toHaveLength(1);

    await userEvent.setup().click(within(tabla).getByRole('button', { name: 'Cancelar turno' }));
    await waitFor(() => expect(turnosService.cancelarTurno).toHaveBeenCalledWith(7));
  });

  it('filtra los turnos por estado', async () => {
    vi.mocked(turnosService.listarTodosLosTurnos).mockResolvedValue([]);
    renderizarApp('/admin/turnos');
    await screen.findByText('Todavía no hay turnos.');

    await userEvent.setup().selectOptions(screen.getByLabelText('Estado'), 'CANCELADO');
    await waitFor(() =>
      expect(turnosService.listarTodosLosTurnos).toHaveBeenLastCalledWith({
        peluqueroId: undefined,
        clienteId: undefined,
        fecha: undefined,
        estado: 'CANCELADO',
      }),
    );
  });

  it('reserva en nombre de un cliente y exige elegir al cliente', async () => {
    vi.mocked(turnosService.listarTodosLosTurnos).mockResolvedValue([]);
    vi.mocked(peluquerosService.obtenerHorariosDisponibles).mockResolvedValue([
      { fechaHoraInicio: '2030-01-07T10:00:00', fechaHoraFin: '2030-01-07T11:00:00', origen: 'HABITUAL' },
    ]);
    vi.mocked(turnosService.reservarTurno).mockResolvedValue(turno());
    renderizarApp('/admin/turnos');
    const u = userEvent.setup();

    await screen.findByLabelText('Cliente', { selector: '#admin-cliente' });
    await u.selectOptions(screen.getByLabelText('Peluquero', { selector: '#selector-peluquero' }), '2');
    fireEvent.change(screen.getByLabelText('Día', { selector: '#selector-fecha' }), { target: { value: '2030-01-07' } });
    await u.click(await screen.findByRole('button', { name: '10:00' }));
    await u.selectOptions(screen.getByLabelText('Servicio'), '2');
    expect(screen.getByRole('button', { name: 'Reservar en nombre del cliente' })).toBeDisabled();

    await u.selectOptions(screen.getByLabelText('Cliente', { selector: '#admin-cliente' }), '3');
    await u.click(screen.getByRole('button', { name: 'Reservar en nombre del cliente' }));

    await waitFor(() =>
      expect(turnosService.reservarTurno).toHaveBeenCalledWith({ peluqueroId: 2, fechaHoraInicio: '2030-01-07T10:00:00', servicioId: 2, clienteId: 3 }),
    );
    expect(await screen.findByText('El turno se reservó en nombre del cliente.')).toBeInTheDocument();
  });

  it('lista los usuarios y da de alta un peluquero', async () => {
    vi.mocked(usuariosService.listarUsuarios).mockResolvedValue([
      CLIENTE,
      { id: 2, nombre: 'Pedro', apellido: 'Navaja', email: 'peluquero@ulicut.local', esPeluquero: true, esAdmin: false },
    ]);
    vi.mocked(peluquerosService.crearPeluquero).mockResolvedValue(CLIENTE);
    renderizarApp('/admin/usuarios');
    const u = userEvent.setup();

    const tabla = await screen.findByRole('table');
    expect(tabla).toHaveTextContent('Cliente');
    expect(tabla).toHaveTextContent('Peluquero');

    await u.type(screen.getByLabelText('Nombre'), 'Lucía');
    await u.type(screen.getByLabelText('Apellido'), 'Tijera');
    await u.type(screen.getByLabelText('Email'), 'lucia@correo.com');
    await u.type(screen.getByLabelText('Contraseña'), 'Clave12345');
    await u.click(screen.getByRole('button', { name: 'Crear peluquero' }));

    await waitFor(() =>
      expect(peluquerosService.crearPeluquero).toHaveBeenCalledWith({ nombre: 'Lucía', apellido: 'Tijera', email: 'lucia@correo.com', contrasenia: 'Clave12345' }),
    );
    expect(await screen.findByText(/Se creó la cuenta de Lucía Tijera como peluquero/)).toBeInTheDocument();
    await waitFor(() => expect(usuariosService.listarUsuarios).toHaveBeenCalledTimes(2));
  });
});
