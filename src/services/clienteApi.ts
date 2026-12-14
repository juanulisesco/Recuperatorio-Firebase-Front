import { obtenerConfiguracion } from './configuracion';

/** Error devuelto por la API con su código de negocio estable. */
export class ErrorApi extends Error {
  constructor(
    public readonly estado: number,
    public readonly codigo: string,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = 'ErrorApi';
  }
}

type Parametros = Record<string, string | number | undefined>;

interface Opciones {
  cuerpo?: unknown;
  parametros?: Parametros;
  /** Para pedidos públicos (registro e inicio de sesión) no se envía token ni se cierra la sesión ante un 401. */
  publico?: boolean;
}

interface ProveedorSesion {
  obtenerToken: () => string | null;
  alSesionInvalida: () => void;
}

let proveedor: ProveedorSesion = { obtenerToken: () => null, alSesionInvalida: () => undefined };

export function configurarSesion(nuevo: ProveedorSesion): void {
  proveedor = nuevo;
}

function armarUrl(ruta: string, parametros?: Parametros): string {
  const url = new URL(`${obtenerConfiguracion().API_URL}${ruta}`, window.location.origin);
  Object.entries(parametros ?? {}).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== '') {
      url.searchParams.set(clave, String(valor));
    }
  });
  return url.toString();
}

export async function solicitar<T>(metodo: string, ruta: string, opciones: Opciones = {}): Promise<T> {
  const cabeceras: Record<string, string> = {};
  if (opciones.cuerpo !== undefined) {
    cabeceras['Content-Type'] = 'application/json';
  }
  const token = opciones.publico ? null : proveedor.obtenerToken();
  if (token) {
    cabeceras.Authorization = `Bearer ${token}`;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(armarUrl(ruta, opciones.parametros), {
      method: metodo,
      headers: cabeceras,
      body: opciones.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'SIN_CONEXION', 'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.');
  }

  if (respuesta.ok) {
    return (respuesta.status === 204 ? undefined : await respuesta.json()) as T;
  }

  let codigo = 'ERROR';
  let mensaje = 'Ocurrió un error inesperado. Intentá de nuevo más tarde.';
  try {
    const error = await respuesta.json();
    codigo = error.codigo ?? codigo;
    mensaje = error.mensaje ?? mensaje;
  } catch {
    // la respuesta no tenía cuerpo JSON: se usa el mensaje genérico
  }
  if (respuesta.status === 401 && !opciones.publico) {
    proveedor.alSesionInvalida();
  }
  throw new ErrorApi(respuesta.status, codigo, mensaje);
}
