import type { ReactNode } from 'react';

interface Props {
  tipo: 'error' | 'exito' | 'info';
  children: ReactNode;
}

export function Alerta({ tipo, children }: Props) {
  return (
    <div className={`alerta alerta-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
