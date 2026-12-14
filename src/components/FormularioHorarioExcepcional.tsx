import { useState, type FormEvent } from 'react';
import type { HorarioExcepcional, Persona } from '../types/api';
import { aFechaHoraApi, aValorCampo } from '../utilidades/fechas';
import { Alerta } from './Alerta';

interface Props {
  peluqueros: Persona[];
  /** Si se indica, el formulario edita ese horario. */
  horario?: HorarioExcepcional;
  enCurso: boolean;
  error: string | null;
  onEnviar: (datos: { peluqueroId: number; fechaHoraInicio: string }) => void;
  onCancelarEdicion?: () => void;
}

export function FormularioHorarioExcepcional({ peluqueros, horario, enCurso, error, onEnviar, onCancelarEdicion }: Props) {
  const [peluqueroId, setPeluqueroId] = useState(horario ? String(horario.peluqueroId) : '');
  const [inicio, setInicio] = useState(horario ? aValorCampo(horario.fechaHoraInicio) : '');

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    onEnviar({ peluqueroId: Number(peluqueroId), fechaHoraInicio: aFechaHoraApi(inicio) });
  }

  return (
    <form onSubmit={enviar} className="formulario formulario-en-linea" aria-label={horario ? 'Modificar horario' : 'Nuevo horario'}>
      <div className="campo">
        <label htmlFor="horario-peluquero">Peluquero</label>
        <select id="horario-peluquero" required value={peluqueroId} onChange={(e) => setPeluqueroId(e.target.value)}>
          <option value="">Elegí un peluquero</option>
          {peluqueros.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} {p.apellido}
            </option>
          ))}
        </select>
      </div>
      <div className="campo">
        <label htmlFor="horario-inicio">Día y hora de inicio (dura 1 hora)</label>
        <input id="horario-inicio" type="datetime-local" required value={inicio} onChange={(e) => setInicio(e.target.value)} />
      </div>
      {error ? <Alerta tipo="error">{error}</Alerta> : null}
      <div className="acciones">
        <button type="submit" className="boton" disabled={enCurso || !peluqueroId || !inicio}>
          {enCurso ? 'Guardando…' : horario ? 'Guardar cambios' : 'Crear horario'}
        </button>
        {onCancelarEdicion ? (
          <button type="button" className="boton boton-secundario" onClick={onCancelarEdicion}>
            Descartar
          </button>
        ) : null}
      </div>
    </form>
  );
}
