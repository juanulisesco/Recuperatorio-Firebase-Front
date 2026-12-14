import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as clientesService from '../src/services/clientesService';
import { ErrorApi } from '../src/services/clienteApi';
import * as peluquerosService from '../src/services/peluquerosService';
import * as serviciosService from '../src/services/serviciosService';
import * as sesionesService from '../src/services/sesionesService';
import * as turnosService from '../src/services/turnosService';
import { ADMIN, CLIENTE, PELUQUERO, PELUQUEROS, SERVICIOS, renderizarApp, sembrarSesion } from './utilidades';

vi.mock('../src/services/sesionesService');
vi.mock('../src/services/peluquerosService');
vi.mock('../src/services/serviciosService');
vi.mock('../src/services/turnosService');
vi.mock('../src/services/clientesService');
vi.mock('../src/services/horariosExcepcionalesService');
vi.mock('../src/services/usuariosService');

function sesion(usuario: typeof CLIENTE) {
  return { token: 't', expiraEn: new Date(Date.now() + 3_600_000).toISOString(), usuario };
}

describe('inicio de sesión y navegación por rol', () => {
  beforeEach(() => {
    vi.mocked(peluquerosService.listarPeluqueros).mockResolvedValue(PELUQUEROS);
    vi.mocked(serviciosService.listarServicios).mockResolvedValue(SERVICIOS);
    vi.mocked(peluquerosService.obtenerHorariosDisponibles).mockResolvedValue([]);
    vi.mocked(turnosService.obtenerAgenda).mockResolvedValue([]);
    vi.mocked(turnosService.listarTodosLosTurnos).mockResolvedValue([]);
    vi.mocked(clientesService.listarClientes).mockResolvedValue([]);
  });

  it('quien no inició sesión es llevado a la pantalla de ingreso', async () => {
    renderizarApp('/');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it.each([
    [CLIENTE, 'Reservar un turno'],
    [PELUQUERO, 'Mi agenda'],
    [ADMIN, 'Panel de administración'],
  ])('cada tipo de cuenta aterriza en su pantalla (%#)', async (usuario, titulo) => {
    vi.mocked(sesionesService.iniciarSesion).mockResolvedValue(sesion(usuario));
    renderizarApp('/inicio-sesion');
    const usuarioEvento = userEvent.setup();

    await usuarioEvento.type(screen.getByLabelText('Email'), usuario.email);
    await usuarioEvento.type(screen.getByLabelText('Contraseña'), 'Clave12345');
    await usuarioEvento.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByRole('heading', { name: titulo })).toBeInTheDocument();
    expect(sesionesService.iniciarSesion).toHaveBeenCalledWith(usuario.email, 'Clave12345');
    expect(JSON.parse(sessionStorage.getItem('ulicut.sesion') as string).usuario.email).toBe(usuario.email);
  });

  it('muestra el mensaje de credenciales inválidas sin iniciar sesión', async () => {
    vi.mocked(sesionesService.iniciarSesion).mockRejectedValue(
      new ErrorApi(401, 'CREDENCIALES_INVALIDAS', 'Email o contraseña incorrectos.'),
    );
    renderizarApp('/inicio-sesion');
    const usuarioEvento = userEvent.setup();

    await usuarioEvento.type(screen.getByLabelText('Email'), 'x@x.com');
    await usuarioEvento.type(screen.getByLabelText('Contraseña'), 'mala-clave');
    await usuarioEvento.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.');
    expect(sessionStorage.getItem('ulicut.sesion')).toBeNull();
  });

  it('la barra muestra solo los enlaces del rol y permite cerrar sesión', async () => {
    sembrarSesion(CLIENTE);
    vi.mocked(sesionesService.cerrarSesion).mockResolvedValue(undefined);
    renderizarApp('/reservar');

    const navegacion = await screen.findByRole('navigation', { name: 'Principal' });
    expect(navegacion).toHaveTextContent('Nuevo turno');
    expect(navegacion).toHaveTextContent('Mis turnos');
    expect(navegacion).not.toHaveTextContent('Horarios excepcionales');

    await userEvent.setup().click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(sesionesService.cerrarSesion).toHaveBeenCalled();
    expect(sessionStorage.getItem('ulicut.sesion')).toBeNull();
  });

  it('el administrador ve los enlaces del panel', async () => {
    sembrarSesion(ADMIN);
    renderizarApp('/admin');
    const navegacion = await screen.findByRole('navigation', { name: 'Principal' });
    expect(navegacion).toHaveTextContent('Horarios excepcionales');
    await waitFor(() => expect(turnosService.listarTodosLosTurnos).toHaveBeenCalled());
  });

  it('una sesión vencida guardada no se reutiliza', async () => {
    sessionStorage.setItem('ulicut.sesion', JSON.stringify({ token: 't', expiraEn: '2000-01-01T00:00:00', usuario: CLIENTE }));
    renderizarApp('/mis-turnos');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });
});
