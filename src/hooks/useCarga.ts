import { useCallback, useEffect, useState } from 'react';
import { mensajeDeError } from '../utilidades/errores';

/** Carga datos asíncronos y expone estado de carga, error y una función para volver a cargar. */
export function useCarga<T>(cargar: () => Promise<T>, dependencias: readonly unknown[]) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);
    cargar()
      .then((resultado) => {
        if (vigente) {
          setDatos(resultado);
          setCargando(false);
        }
      })
      .catch((e: unknown) => {
        if (vigente) {
          setError(mensajeDeError(e));
          setCargando(false);
        }
      });
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { datos, cargando, error, recargar };
}
