import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as turnosService from '../src/services/turnosService';
import { CLIENTE, PELUQUERO, renderizarApp, sembrarSesion, turno } from './utilidades';

vi.mock('../src/services/turnosService');
vi.mock('../src/services/sesionesService');

describe('historial de turnos del cliente', () => {
  beforeEach(() => {
    sembrarSesion(CLIENTE);
  });

  it('indica cuando todavía no tiene turnos', async () => {
    vi.mocked(turnosService.listarMisTurnos).mockResolvedValue([]);
    renderizarApp('/mis-turnos');
    expect(await screen.findByText('Todavía no hay turnos.')).toBeInTheDocument();
  });

  it('muestra turnos vigentes, pasados y cancelados con su estado y solo permite cancelar el vigente', async () => {
    vi.mocked(turnosService.listarMisTurnos).mockResolvedValue([
      turno({ id: 1 }),
      turno({ id: 2, estado: 'CANCELADO', fechaHoraInicio: '2030-01-08T10:00:00' }),
      turno({ id: 3, esPasado: true, fechaHoraInicio: '2020-01-06T10:00:00' }),
    ]);
    renderizarApp('/mis-turnos');

    const tabla = await screen.findByRole('table');
    const filas = within(tabla).getAllByRole('row').slice(1);
    expect(filas).toHaveLength(3);
    expect(filas[0]).toHaveTextContent('Reservado');
    expect(filas[0]).toHaveTextContent('Pedro Navaja');
    expect(filas[0]).toHaveTextContent('Corte de pelo');
    expect(filas[0]).toHaveTextContent('20.000');
    expect(filas[1]).toHaveTextContent('Cancelado');
    expect(filas[2]).toHaveTextContent('Pasado');
    expect(screen.getAllByRole('button', { name: 'Cancelar turno' })).toHaveLength(1);
    expect(within(filas[0]).getByRole('button', { name: 'Cancelar turno' })).toBeInTheDocument();
  });

  it('cancela un turno tras confirmar y vuelve a cargar el historial', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(turnosService.cancelarTurno).mockResolvedValue(turno({ estado: 'CANCELADO' }));
    vi.mocked(turnosService.listarMisTurnos)
      .mockResolvedValueOnce([turno({ id: 1 })])
      .mockResolvedValueOnce([turno({ id: 1, estado: 'CANCELADO' })]);
    renderizarApp('/mis-turnos');

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Cancelar turno' }));

    await waitFor(() => expect(turnosService.cancelarTurno).toHaveBeenCalledWith(1));
    expect(await screen.findByText('El turno se canceló y el horario quedó libre.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Cancelar turno' })).not.toBeInTheDocument());
    expect(screen.getByText('Cancelado')).toBeInTheDocument();
  });

  it('no cancela si el cliente no confirma', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    vi.mocked(turnosService.listarMisTurnos).mockResolvedValue([turno({ id: 1 })]);
    renderizarApp('/mis-turnos');

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Cancelar turno' }));
    expect(turnosService.cancelarTurno).not.toHaveBeenCalled();
  });

  it('muestra el error de la API al cancelar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(turnosService.listarMisTurnos).mockResolvedValue([turno({ id: 1 })]);
    const { ErrorApi } = await import('../src/services/clienteApi');
    vi.mocked(turnosService.cancelarTurno).mockRejectedValue(new ErrorApi(409, 'TURNO_YA_CANCELADO', 'El turno ya fue cancelado.'));
    renderizarApp('/mis-turnos');

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Cancelar turno' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El turno ya fue cancelado.');
  });
});

describe('agenda del peluquero', () => {
  beforeEach(() => {
    sembrarSesion(PELUQUERO);
  });

  it('muestra los turnos ocupados agrupados por día con el cliente y el servicio', async () => {
    vi.mocked(turnosService.obtenerAgenda).mockResolvedValue([
      { id: 1, fechaHoraInicio: '2030-01-07T10:00:00', fechaHoraFin: '2030-01-07T11:00:00', clienteNombre: 'Ana', clienteApellido: 'Gómez', servicio: 'Corte de pelo' },
      { id: 2, fechaHoraInicio: '2030-01-07T15:00:00', fechaHoraFin: '2030-01-07T16:00:00', clienteNombre: 'Luis', clienteApellido: 'Paz', servicio: 'Barba' },
      { id: 3, fechaHoraInicio: '2030-01-08T10:00:00', fechaHoraFin: '2030-01-08T11:00:00', clienteNombre: 'Eva', clienteApellido: 'Sol', servicio: 'Corte y Barba' },
    ]);
    renderizarApp('/agenda');

    expect(await screen.findByText('Ana Gómez')).toBeInTheDocument();
    expect(screen.getAllByText('10:00 a 11:00')).toHaveLength(2);
    expect(screen.getByText('15:00 a 16:00')).toBeInTheDocument();
    expect(screen.getByText('Corte y Barba')).toBeInTheDocument();
    expect(screen.getAllByRole('region')).toHaveLength(2);
    expect(screen.queryByText(/@/)).not.toBeInTheDocument();
  });

  it('indica cuando no hay turnos ocupados', async () => {
    vi.mocked(turnosService.obtenerAgenda).mockResolvedValue([]);
    renderizarApp('/agenda');
    expect(await screen.findByText('No tenés turnos ocupados.')).toBeInTheDocument();
  });

  it('filtra por día y permite volver a ver todos', async () => {
    vi.mocked(turnosService.obtenerAgenda).mockResolvedValue([]);
    renderizarApp('/agenda');
    await screen.findByText('No tenés turnos ocupados.');

    const { fireEvent } = await import('@testing-library/react');
    fireEvent.change(screen.getByLabelText('Filtrar por día'), { target: { value: '2030-01-07' } });
    await waitFor(() => expect(turnosService.obtenerAgenda).toHaveBeenLastCalledWith('2030-01-07'));

    await userEvent.setup().click(screen.getByRole('button', { name: 'Ver todos' }));
    await waitFor(() => expect(turnosService.obtenerAgenda).toHaveBeenLastCalledWith(undefined));
  });
});
