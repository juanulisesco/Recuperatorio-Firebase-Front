import type { HorarioExcepcional } from '../types/api';
import { formatearFecha, formatearHora } from '../utilidades/fechas';

interface Props {
  horarios: HorarioExcepcional[];
  deshabilitado?: boolean;
  onEditar: (horario: HorarioExcepcional) => void;
  onEliminar: (horario: HorarioExcepcional) => void;
}

export function TablaHorariosExcepcionales({ horarios, deshabilitado, onEditar, onEliminar }: Props) {
  if (horarios.length === 0) {
    return <p className="vacio">Todavía no hay horarios excepcionales.</p>;
  }
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>Día</th>
            <th>Horario</th>
            <th>Peluquero</th>
            <th>Estado</th>
            <th>
              <span className="solo-lectores">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {horarios.map((horario) => {
            const reservado = horario.estado === 'RESERVADO';
            const ayuda = reservado ? 'Cancelá primero el turno reservado' : undefined;
            return (
              <tr key={horario.id}>
                <td>{formatearFecha(horario.fechaHoraInicio)}</td>
                <td>
                  {formatearHora(horario.fechaHoraInicio)} a {formatearHora(horario.fechaHoraFin)}
                </td>
                <td>{horario.peluqueroNombre}</td>
                <td>
                  <span className={`etiqueta-estado ${reservado ? 'etiqueta-vigente' : ''}`}>{reservado ? 'Reservado' : 'Libre'}</span>
                </td>
                <td className="acciones">
                  <button type="button" className="boton boton-secundario" disabled={deshabilitado || reservado} title={ayuda} onClick={() => onEditar(horario)}>
                    Modificar
                  </button>
                  <button type="button" className="boton boton-peligro" disabled={deshabilitado || reservado} title={ayuda} onClick={() => onEliminar(horario)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
