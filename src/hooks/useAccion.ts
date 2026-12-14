import { useState } from 'react';
import { mensajeDeError } from '../utilidades/errores';

/** Ejecuta una acción del usuario (enviar, cancelar, eliminar) controlando "en curso", error y éxito. */
export function useAccion() {
  const [enCurso, setEnCurso] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  async function ejecutar<T>(accion: () => Promise<T>, mensajeExito?: string): Promise<T | undefined> {
    setEnCurso(true);
    setError(null);
    setExito(null);
    try {
      const resultado = await accion();
      if (mensajeExito) {
        setExito(mensajeExito);
      }
      return resultado;
    } catch (e) {
      setError(mensajeDeError(e));
      return undefined;
    } finally {
      setEnCurso(false);
    }
  }

  function limpiar() {
    setError(null);
    setExito(null);
  }

  return { enCurso, error, exito, ejecutar, limpiar };
}
