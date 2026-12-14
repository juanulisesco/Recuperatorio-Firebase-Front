import { useState } from 'react';
import { Alerta } from '../components/Alerta';
import { EstadoCarga } from '../components/EstadoCarga';
import { FormularioHorarioExcepcional } from '../components/FormularioHorarioExcepcional';
import { TablaHorariosExcepcionales } from '../components/TablaHorariosExcepcionales';
import { useAccion } from '../hooks/useAccion';
import { useCarga } from '../hooks/useCarga';
import {
  crearHorarioExcepcional,
  eliminarHorarioExcepcional,
  listarHorariosExcepcionales,
  modificarHorarioExcepcional,
} from '../services/horariosExcepcionalesService';
import { listarPeluqueros } from '../services/peluquerosService';
import type { EstadoHorario, HorarioExcepcional } from '../types/api';
import { formatearFechaHora } from '../utilidades/fechas';

export function AdminHorariosExcepcionales() {
  const [peluqueroId, setPeluqueroId] = useState('');
  const [fecha, setFecha] = useState('');
  const [estado, setEstado] = useState('');
  const [editando, setEditando] = useState<HorarioExcepcional | null>(null);
  const [version, setVersion] = useState(0);

  const peluqueros = useCarga(listarPeluqueros, []);
  const horarios = useCarga(
    () =>
      listarHorariosExcepcionales({
        peluqueroId: peluqueroId ? Number(peluqueroId) : undefined,
        fecha: fecha || undefined,
        estado: (estado as EstadoHorario) || undefined,
      }),
    [peluqueroId, fecha, estado],
  );
  const formulario = useAccion();
  const tabla = useAccion();

  async function guardar(datos: { peluqueroId: number; fechaHoraInicio: string }) {
    const guardado = await formulario.ejecutar(
      () => (editando ? modificarHorarioExcepcional(editando.id, datos) : crearHorarioExcepcional(datos)),
      editando ? 'El horario se modificó.' : 'El horario excepcional se creó y ya se ofrece a los clientes.',
    );
    if (guardado) {
      setEditando(null);
      setVersion((n) => n + 1);
      horarios.recargar();
    }
  }

  async function eliminar(horario: HorarioExcepcional) {
    if (!window.confirm(`¿Eliminar el horario del ${formatearFechaHora(horario.fechaHoraInicio)}?`)) {
      return;
    }
    const eliminado = await tabla.ejecutar(() => eliminarHorarioExcepcional(horario.id).then(() => true), 'El horario se eliminó.');
    if (eliminado) {
      horarios.recargar();
    }
  }

  function editar(horario: HorarioExcepcional) {
    formulario.limpiar();
    setEditando(horario);
  }

  return (
    <>
      <section className="tarjeta" aria-labelledby="titulo-horario-form">
        <h2 id="titulo-horario-form">{editando ? 'Modificar horario excepcional' : 'Nuevo horario excepcional'}</h2>
        <p className="secundario">
          Horarios de 1 hora fuera de la jornada habitual (lunes a sábado, 10:00 a 12:00 y 14:00 a 19:00), por ejemplo un
          domingo o un horario nocturno.
        </p>
        {formulario.exito ? <Alerta tipo="exito">{formulario.exito}</Alerta> : null}
        <EstadoCarga cargando={peluqueros.cargando} error={peluqueros.error}>
          <FormularioHorarioExcepcional
            key={editando ? `editar-${editando.id}` : `nuevo-${version}`}
            peluqueros={peluqueros.datos ?? []}
            horario={editando ?? undefined}
            enCurso={formulario.enCurso}
            error={formulario.error}
            onEnviar={(d) => void guardar(d)}
            onCancelarEdicion={editando ? () => setEditando(null) : undefined}
          />
        </EstadoCarga>
      </section>

      <section className="tarjeta" aria-labelledby="titulo-horarios">
        <h2 id="titulo-horarios">Horarios excepcionales</h2>
        <div className="filtros">
          <div className="campo">
            <label htmlFor="horarios-peluquero">Peluquero</label>
            <select id="horarios-peluquero" value={peluqueroId} onChange={(e) => setPeluqueroId(e.target.value)}>
              <option value="">Todos</option>
              {peluqueros.datos?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="horarios-fecha">Día</label>
            <input id="horarios-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="horarios-estado">Estado</label>
            <select id="horarios-estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos</option>
              <option value="LIBRE">Libres</option>
              <option value="RESERVADO">Reservados</option>
            </select>
          </div>
        </div>
        {tabla.error ? <Alerta tipo="error">{tabla.error}</Alerta> : null}
        {tabla.exito ? <Alerta tipo="exito">{tabla.exito}</Alerta> : null}
        <EstadoCarga cargando={horarios.cargando} error={horarios.error}>
          <TablaHorariosExcepcionales
            horarios={horarios.datos ?? []}
            deshabilitado={tabla.enCurso}
            onEditar={editar}
            onEliminar={(h) => void eliminar(h)}
          />
        </EstadoCarga>
      </section>
    </>
  );
}
