import type { Turno } from '../types/api';
import { formatearFecha, formatearHora, formatearPrecio } from '../utilidades/fechas';

interface Props {
  turnos: Turno[];
  mostrarCliente?: boolean;
  puedeCancelar: (turno: Turno) => boolean;
  onCancelar: (turno: Turno) => void;
  deshabilitado?: boolean;
}

export function TablaTurnos({ turnos, mostrarCliente = false, puedeCancelar, onCancelar, deshabilitado }: Props) {
  if (turnos.length === 0) {
    return <p className="vacio">Todavía no hay turnos.</p>;
  }
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>Día</th>
            <th>Horario</th>
            <th>Peluquero</th>
            {mostrarCliente ? <th>Cliente</th> : null}
            <th>Servicio</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>
              <span className="solo-lectores">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {turnos.map((turno) => (
            <tr key={turno.id} className={turno.estado === 'CANCELADO' ? 'fila-cancelada' : undefined}>
              <td>{formatearFecha(turno.fechaHoraInicio)}</td>
              <td>{formatearHora(turno.fechaHoraInicio)}</td>
              <td>
                {turno.peluquero.nombre} {turno.peluquero.apellido}
              </td>
              {mostrarCliente ? (
                <td>
                  {turno.cliente.nombre} {turno.cliente.apellido}
                </td>
              ) : null}
              <td>{turno.servicio.nombre}</td>
              <td>{formatearPrecio(turno.precio)}</td>
              <td>
                {turno.estado === 'CANCELADO' ? (
                  <span className="etiqueta-estado etiqueta-cancelado">Cancelado</span>
                ) : turno.esPasado ? (
                  <span className="etiqueta-estado">Pasado</span>
                ) : (
                  <span className="etiqueta-estado etiqueta-vigente">Reservado</span>
                )}
              </td>
              <td>
                {puedeCancelar(turno) ? (
                  <button type="button" className="boton boton-peligro" disabled={deshabilitado} onClick={() => onCancelar(turno)}>
                    Cancelar turno
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
