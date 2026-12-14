import type { ReactNode } from 'react';
import { Alerta } from './Alerta';

interface Props {
  cargando: boolean;
  error: string | null;
  children: ReactNode;
}

/** Muestra "Cargando", el error de carga o el contenido. */
export function EstadoCarga({ cargando, error, children }: Props) {
  if (cargando) {
    return <p className="cargando">Cargando…</p>;
  }
  if (error) {
    return <Alerta tipo="error">{error}</Alerta>;
  }
  return <>{children}</>;
}
