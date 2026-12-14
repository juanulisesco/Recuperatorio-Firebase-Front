import type { HorarioDisponible } from '../types/api';
import { formatearHora } from '../utilidades/fechas';

interface Props {
  horarios: HorarioDisponible[];
  seleccionado: string | null;
  onSeleccionar: (fechaHoraInicio: string) => void;
}

export function GrillaHorarios({ horarios, seleccionado, onSeleccionar }: Props) {
  if (horarios.length === 0) {
    return <p className="vacio">No hay horarios disponibles para ese día.</p>;
  }
  return (
    <ul className="grilla-horarios" aria-label="Horarios disponibles">
      {horarios.map((horario) => (
        <li key={horario.fechaHoraInicio}>
          <button
            type="button"
            className={`horario ${seleccionado === horario.fechaHoraInicio ? 'horario-activo' : ''}`}
            aria-pressed={seleccionado === horario.fechaHoraInicio}
            onClick={() => onSeleccionar(horario.fechaHoraInicio)}
          >
            {formatearHora(horario.fechaHoraInicio)}
            {horario.origen === 'EXCEPCIONAL' ? <small> horario especial</small> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}
