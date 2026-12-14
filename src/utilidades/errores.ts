import { ErrorApi } from '../services/clienteApi';

export function mensajeDeError(error: unknown): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return 'Ocurrió un error inesperado. Intentá de nuevo.';
}
