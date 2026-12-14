import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorApi } from '../src/services/clienteApi';
import * as peluquerosService from '../src/services/peluquerosService';
import * as serviciosService from '../src/services/serviciosService';
import * as turnosService from '../src/services/turnosService';
import { CLIENTE, PELUQUEROS, SERVICIOS, renderizarApp, sembrarSesion, turno } from './utilidades';

vi.mock('../src/services/peluquerosService');
vi.mock('../src/services/serviciosService');
vi.mock('../src/services/turnosService');
vi.mock('../src/services/sesionesService');

const DIA = '2030-01-07';

async function elegirPeluqueroYDia() {
  const u = userEvent.setup();
  await u.selectOptions(await screen.findByLabelText('Peluquero'), '2');
  fireEvent.change(screen.getByLabelText('Día'), { target: { value: DIA } });
  return u;
}

describe('reserva de un turno', () => {
  beforeEach(() => {
    sembrarSesion(CLIENTE);
    vi.mocked(peluquerosService.listarPeluqueros).mockResolvedValue(PELUQUEROS);
    vi.mocked(serviciosService.listarServicios).mockResolvedValue(SERVICIOS);
    vi.mocked(peluquerosService.obtenerHorariosDisponibles).mockResolvedValue([
      { fechaHoraInicio: `${DIA}T10:00:00`, fechaHoraFin: `${DIA}T11:00:00`, origen: 'HABITUAL' },
      { fechaHoraInicio: `${DIA}T11:00:00`, fechaHoraFin: `${DIA}T12:00:00`, origen: 'HABITUAL' },
      { fechaHoraInicio: `${DIA}T20:17:00`, fechaHoraFin: `${DIA}T21:17:00`, origen: 'EXCEPCIONAL' },
    ]);
  });

  it('pide elegir peluquero y día antes de mostrar horarios y no permite reservar incompleto', async () => {
    renderizarApp('/reservar');
    expect(await screen.findByText('Elegí un peluquero y un día para ver los horarios.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reservar turno' })).toBeDisabled();
  });

  it('muestra los horarios del peluquero y del día, marcando los especiales', async () => {
    renderizarApp('/reservar');
    await elegirPeluqueroYDia();

    const grilla = await screen.findByRole('list', { name: 'Horarios disponibles' });
    expect(grilla).toHaveTextContent('10:00');
    expect(grilla).toHaveTextContent('11:00');
    expect(grilla).toHaveTextContent('20:17');
    expect(grilla).toHaveTextContent('horario especial');
    expect(peluquerosService.obtenerHorariosDisponibles).toHaveBeenCalledWith(2, DIA);
  });

  it('reserva el turno con peluquero, horario y servicio elegidos y confirma al cliente', async () => {
    vi.mocked(turnosService.reservarTurno).mockResolvedValue(
      turno({ fechaHoraInicio: `${DIA}T10:00:00`, servicio: SERVICIOS[2], precio: 25000 }),
    );
    renderizarApp('/reservar');
    const u = await elegirPeluqueroYDia();

    await u.click(await screen.findByRole('button', { name: '10:00' }));
    await u.selectOptions(screen.getByLabelText('Servicio'), '3');
    expect(screen.getByText(/Precio:/)).toHaveTextContent('25.000');
    const consultasAntes = vi.mocked(peluquerosService.obtenerHorariosDisponibles).mock.calls.length;
    await u.click(screen.getByRole('button', { name: 'Reservar turno' }));

    await waitFor(() =>
      expect(turnosService.reservarTurno).toHaveBeenCalledWith({ peluqueroId: 2, fechaHoraInicio: `${DIA}T10:00:00`, servicioId: 3 }),
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Turno reservado');
    expect(screen.getByRole('link', { name: 'Ver mis turnos' })).toBeInTheDocument();
    await waitFor(() =>
      expect(vi.mocked(peluquerosService.obtenerHorariosDisponibles).mock.calls.length).toBeGreaterThan(consultasAntes),
    );
  });

  it('informa cuando el horario ya no está disponible y vuelve a cargar los horarios', async () => {
    vi.mocked(turnosService.reservarTurno).mockRejectedValue(
      new ErrorApi(409, 'HORARIO_NO_DISPONIBLE', 'Ese horario ya no está disponible.'),
    );
    renderizarApp('/reservar');
    const u = await elegirPeluqueroYDia();

    await u.click(await screen.findByRole('button', { name: '10:00' }));
    await u.selectOptions(screen.getByLabelText('Servicio'), '1');
    const consultasAntes = vi.mocked(peluquerosService.obtenerHorariosDisponibles).mock.calls.length;
    await u.click(screen.getByRole('button', { name: 'Reservar turno' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya no está disponible.');
    await waitFor(() =>
      expect(vi.mocked(peluquerosService.obtenerHorariosDisponibles).mock.calls.length).toBeGreaterThan(consultasAntes),
    );
    expect(screen.queryByText(/Turno reservado/)).not.toBeInTheDocument();
  });

  it('avisa cuando no hay horarios para el día elegido', async () => {
    vi.mocked(peluquerosService.obtenerHorariosDisponibles).mockResolvedValue([]);
    renderizarApp('/reservar');
    await elegirPeluqueroYDia();
    expect(await screen.findByText('No hay horarios disponibles para ese día.')).toBeInTheDocument();
  });
});
