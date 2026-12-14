import { useEffect, useState } from 'react';
import { useCarga } from '../hooks/useCarga';
import { listarPeluqueros, obtenerHorariosDisponibles } from '../services/peluquerosService';
import { listarServicios } from '../services/serviciosService';
import type { SolicitudReserva } from '../types/api';
import { formatearPrecio, hoyIso } from '../utilidades/fechas';
import { Alerta } from './Alerta';
import { EstadoCarga } from './EstadoCarga';
import { GrillaHorarios } from './GrillaHorarios';

interface Props {
  textoBoton: string;
  enCurso: boolean;
  error: string | null;
  /** Impide confirmar (por ejemplo, si falta elegir el cliente en la reserva del administrador). */
  bloqueado?: boolean;
  /** Cambia cuando una reserva se confirmó, para limpiar la selección y volver a cargar los horarios. */
  reinicio?: number;
  onConfirmar: (solicitud: Omit<SolicitudReserva, 'clienteId'>) => void;
}

/** Elección de peluquero, día, horario y servicio; la usan el cliente y el administrador. */
export function SelectorTurno({ textoBoton, enCurso, error, bloqueado, reinicio = 0, onConfirmar }: Props) {
  const [peluqueroId, setPeluqueroId] = useState('');
  const [fecha, setFecha] = useState(hoyIso());
  const [horario, setHorario] = useState<string | null>(null);
  const [servicioId, setServicioId] = useState('');

  const peluqueros = useCarga(listarPeluqueros, []);
  const servicios = useCarga(listarServicios, []);
  const horarios = useCarga(
    () => (peluqueroId && fecha ? obtenerHorariosDisponibles(Number(peluqueroId), fecha) : Promise.resolve([])),
    [peluqueroId, fecha, reinicio],
  );

  useEffect(() => {
    setHorario(null);
  }, [peluqueroId, fecha, reinicio]);

  const servicioElegido = servicios.datos?.find((s) => String(s.id) === servicioId);
  const completo = Boolean(peluqueroId && fecha && horario && servicioId);

  return (
    <div className="selector-turno">
      <EstadoCarga cargando={peluqueros.cargando || servicios.cargando} error={peluqueros.error ?? servicios.error}>
        <div className="campo">
          <label htmlFor="selector-peluquero">Peluquero</label>
          <select id="selector-peluquero" value={peluqueroId} onChange={(e) => setPeluqueroId(e.target.value)}>
            <option value="">Elegí un peluquero</option>
            {peluqueros.datos?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </select>
        </div>

        <div className="campo">
          <label htmlFor="selector-fecha">Día</label>
          <input id="selector-fecha" type="date" min={hoyIso()} value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </div>

        {peluqueroId && fecha ? (
          <div className="campo">
            <span className="etiqueta">Horario</span>
            <EstadoCarga cargando={horarios.cargando} error={horarios.error}>
              <GrillaHorarios horarios={horarios.datos ?? []} seleccionado={horario} onSeleccionar={setHorario} />
            </EstadoCarga>
          </div>
        ) : (
          <p className="vacio">Elegí un peluquero y un día para ver los horarios.</p>
        )}

        <div className="campo">
          <label htmlFor="selector-servicio">Servicio</label>
          <select id="selector-servicio" value={servicioId} onChange={(e) => setServicioId(e.target.value)}>
            <option value="">Elegí un servicio</option>
            {servicios.datos?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre} · {formatearPrecio(s.precio)}
              </option>
            ))}
          </select>
        </div>

        {servicioElegido ? <p className="precio">Precio: {formatearPrecio(servicioElegido.precio)}</p> : null}
        {error ? <Alerta tipo="error">{error}</Alerta> : null}

        <button
          type="button"
          className="boton"
          disabled={!completo || enCurso || bloqueado}
          onClick={() =>
            onConfirmar({ peluqueroId: Number(peluqueroId), fechaHoraInicio: horario as string, servicioId: Number(servicioId) })
          }
        >
          {enCurso ? 'Reservando…' : textoBoton}
        </button>
      </EstadoCarga>
    </div>
  );
}
