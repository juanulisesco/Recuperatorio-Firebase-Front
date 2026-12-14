import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorApi } from '../src/services/clienteApi';
import * as clientesService from '../src/services/clientesService';
import { ADMIN, CLIENTE, PELUQUERO, renderizarApp, sembrarSesion } from './utilidades';

vi.mock('../src/services/clientesService');
vi.mock('../src/services/peluquerosService');
vi.mock('../src/services/serviciosService');
vi.mock('../src/services/turnosService');
vi.mock('../src/services/usuariosService');
vi.mock('../src/services/horariosExcepcionalesService');

async function completar(campos: { nombre?: string; apellido?: string; email?: string; contrasenia?: string }) {
  const u = userEvent.setup();
  if (campos.nombre) await u.type(screen.getByLabelText('Nombre'), campos.nombre);
  if (campos.apellido) await u.type(screen.getByLabelText('Apellido'), campos.apellido);
  if (campos.email) await u.type(screen.getByLabelText('Email'), campos.email);
  if (campos.contrasenia) await u.type(screen.getByLabelText('Contraseña'), campos.contrasenia);
  await u.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('registro de clientes', () => {
  it('valida los campos antes de enviar', async () => {
    renderizarApp('/registro');
    await completar({ nombre: 'Ana', email: 'no-es-email', contrasenia: 'corta' });

    expect(screen.getByText('Ingresá el apellido.')).toBeInTheDocument();
    expect(screen.getByText('Ingresá un email válido.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña debe tener entre 8 y 72 caracteres.')).toBeInTheDocument();
    expect(clientesService.registrarCliente).not.toHaveBeenCalled();
  });

  it('registra al cliente y ofrece iniciar sesión', async () => {
    vi.mocked(clientesService.registrarCliente).mockResolvedValue(CLIENTE);
    renderizarApp('/registro');
    await completar({ nombre: ' Ana ', apellido: 'Gómez', email: 'ana@correo.com', contrasenia: 'Clave12345' });

    expect(await screen.findByRole('status')).toHaveTextContent('Tu cuenta se creó correctamente.');
    expect(clientesService.registrarCliente).toHaveBeenCalledWith({
      nombre: 'Ana',
      apellido: 'Gómez',
      email: 'ana@correo.com',
      contrasenia: 'Clave12345',
    });
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('muestra el error cuando el email ya está en uso', async () => {
    vi.mocked(clientesService.registrarCliente).mockRejectedValue(
      new ErrorApi(409, 'EMAIL_DUPLICADO', 'Ya existe una cuenta con ese email.'),
    );
    renderizarApp('/registro');
    await completar({ nombre: 'Ana', apellido: 'Gómez', email: 'ana@correo.com', contrasenia: 'Clave12345' });

    expect(await screen.findByRole('alert')).toHaveTextContent('Ya existe una cuenta con ese email.');
  });

  it('el registro público no ofrece elegir peluquero ni administrador', () => {
    renderizarApp('/registro');
    expect(screen.queryByLabelText(/peluquero/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/administrador/i)).not.toBeInTheDocument();
  });
});

describe('rutas protegidas', () => {
  it('un cliente no accede al panel del administrador ni a la agenda del peluquero', async () => {
    sembrarSesion(CLIENTE);
    renderizarApp('/admin/turnos');
    expect(await screen.findByRole('heading', { name: 'Acceso denegado' })).toBeInTheDocument();
  });

  it('un peluquero no accede a la reserva de turnos', async () => {
    sembrarSesion(PELUQUERO);
    renderizarApp('/reservar');
    expect(await screen.findByRole('heading', { name: 'Acceso denegado' })).toBeInTheDocument();
  });

  it('un administrador no accede a las pantallas del cliente', async () => {
    sembrarSesion(ADMIN);
    renderizarApp('/mis-turnos');
    expect(await screen.findByRole('heading', { name: 'Acceso denegado' })).toBeInTheDocument();
  });

  it('una dirección inexistente muestra la pantalla de no encontrada', async () => {
    sembrarSesion(CLIENTE);
    renderizarApp('/no-existe');
    expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  });
});
