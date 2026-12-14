import { ErrorApi, configurarSesion, solicitar } from '../src/services/clienteApi';

function responder(estado: number, cuerpo?: unknown) {
  return Promise.resolve(
    new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
      status: estado,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}

describe('cliente de la API', () => {
  const alSesionInvalida = vi.fn();

  beforeEach(() => {
    alSesionInvalida.mockClear();
    configurarSesion({ obtenerToken: () => 'mi-token', alSesionInvalida });
  });

  it('usa la URL base configurada, envía el token y serializa el cuerpo y los parámetros', async () => {
    const fetchSimulado = vi.fn().mockReturnValue(responder(200, { ok: true }));
    vi.stubGlobal('fetch', fetchSimulado);

    const resultado = await solicitar<{ ok: boolean }>('POST', '/turnos', {
      cuerpo: { a: 1 },
      parametros: { fecha: '2030-01-07', vacio: undefined, cadenaVacia: '' },
    });

    expect(resultado).toEqual({ ok: true });
    const [url, opciones] = fetchSimulado.mock.calls[0];
    expect(url).toBe('http://api.test/api/turnos?fecha=2030-01-07');
    expect(opciones.headers.Authorization).toBe('Bearer mi-token');
    expect(opciones.headers['Content-Type']).toBe('application/json');
    expect(opciones.body).toBe('{"a":1}');
  });

  it('no envía token en los pedidos públicos', async () => {
    const fetchSimulado = vi.fn().mockReturnValue(responder(200, {}));
    vi.stubGlobal('fetch', fetchSimulado);
    await solicitar('POST', '/sesiones', { cuerpo: {}, publico: true });
    expect(fetchSimulado.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('devuelve undefined ante un 204', async () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(responder(204)));
    await expect(solicitar('DELETE', '/sesiones/actual')).resolves.toBeUndefined();
  });

  it('convierte los errores de la API en ErrorApi con su código y mensaje', async () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(responder(409, { codigo: 'HORARIO_NO_DISPONIBLE', mensaje: 'Ese horario ya no está disponible.' })));
    const error = await solicitar('POST', '/turnos').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error).toMatchObject({ estado: 409, codigo: 'HORARIO_NO_DISPONIBLE', message: 'Ese horario ya no está disponible.' });
    expect(alSesionInvalida).not.toHaveBeenCalled();
  });

  it('ante un 401 de un pedido autenticado cierra la sesión local', async () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(responder(401, { codigo: 'NO_AUTENTICADO', mensaje: 'Necesitás iniciar sesión.' })));
    await expect(solicitar('GET', '/turnos/mios')).rejects.toBeInstanceOf(ErrorApi);
    expect(alSesionInvalida).toHaveBeenCalledTimes(1);
  });

  it('un 401 de un pedido público (credenciales inválidas) no cierra la sesión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(responder(401, { codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'Email o contraseña incorrectos.' })));
    await expect(solicitar('POST', '/sesiones', { cuerpo: {}, publico: true })).rejects.toMatchObject({ codigo: 'CREDENCIALES_INVALIDAS' });
    expect(alSesionInvalida).not.toHaveBeenCalled();
  });

  it('usa un mensaje genérico si la respuesta de error no es JSON y avisa si no hay conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(Promise.resolve(new Response('<html>', { status: 500 }))));
    await expect(solicitar('GET', '/x')).rejects.toMatchObject({ estado: 500, codigo: 'ERROR' });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    await expect(solicitar('GET', '/x')).rejects.toMatchObject({ codigo: 'SIN_CONEXION' });
  });
});
