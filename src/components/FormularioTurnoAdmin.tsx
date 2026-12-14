import { useState } from 'react';
import { useCarga } from '../hooks/useCarga';
import { listarClientes } from '../services/clientesService';
import type { SolicitudReserva } from '../types/api';
import { EstadoCarga } from './EstadoCarga';
import { SelectorTurno } from './SelectorTurno';

interface Props {
  enCurso: boolean;
  error: string | null;
  reinicio: number;
  onConfirmar: (solicitud: SolicitudReserva) => void;
}

/** Reserva del administrador en nombre de un cliente ya registrado. */
export function FormularioTurnoAdmin({ enCurso, error, reinicio, onConfirmar }: Props) {
  const [clienteId, setClienteId] = useState('');
  const clientes = useCarga(listarClientes, []);

  return (
    <div>
      <EstadoCarga cargando={clientes.cargando} error={clientes.error}>
        <div className="campo">
          <label htmlFor="admin-cliente">Cliente</label>
          <select id="admin-cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
            <option value="">Elegí un cliente</option>
            {clientes.datos?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} {c.apellido} ({c.email})
              </option>
            ))}
          </select>
        </div>
      </EstadoCarga>
      <SelectorTurno
        textoBoton="Reservar en nombre del cliente"
        enCurso={enCurso}
        error={error}
        bloqueado={!clienteId}
        reinicio={reinicio}
        onConfirmar={(solicitud) => onConfirmar({ ...solicitud, clienteId: Number(clienteId) })}
      />
    </div>
  );
}
