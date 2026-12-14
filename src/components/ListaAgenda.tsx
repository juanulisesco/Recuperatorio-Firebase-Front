import type { TurnoAgenda } from '../types/api';
import { formatearFecha, formatearHora } from '../utilidades/fechas';

interface Props {
  turnos: TurnoAgenda[];
}

/** Turnos ocupados agrupados por día, ya ordenados por la API. */
export function ListaAgenda({ turnos }: Props) {
  if (turnos.length === 0) {
    return <p className="vacio">No tenés turnos ocupados.</p>;
  }
  const porDia = new Map<string, TurnoAgenda[]>();
  turnos.forEach((turno) => {
    const dia = turno.fechaHoraInicio.slice(0, 10);
    porDia.set(dia, [...(porDia.get(dia) ?? []), turno]);
  });

  return (
    <div className="agenda">
      {[...porDia.entries()].map(([dia, delDia]) => (
        <section key={dia} className="tarjeta" aria-label={formatearFecha(delDia[0].fechaHoraInicio)}>
          <h3>{formatearFecha(delDia[0].fechaHoraInicio)}</h3>
          <ul className="lista-agenda">
            {delDia.map((turno) => (
              <li key={turno.id}>
                <strong>
                  {formatearHora(turno.fechaHoraInicio)} a {formatearHora(turno.fechaHoraFin)}
                </strong>
                <span>
                  {turno.clienteNombre} {turno.clienteApellido}
                </span>
                <span className="secundario">{turno.servicio}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
