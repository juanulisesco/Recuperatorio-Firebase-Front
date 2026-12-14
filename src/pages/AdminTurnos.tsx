import { useState } from 'react';
import { Alerta } from '../components/Alerta';
import { EstadoCarga } from '../components/EstadoCarga';
import { FormularioTurnoAdmin } from '../components/FormularioTurnoAdmin';
import { TablaTurnos } from '../components/TablaTurnos';
import { useAccion } from '../hooks/useAccion';
import { useCarga } from '../hooks/useCarga';
import { listarClientes } from '../services/clientesService';
import { listarPeluqueros } from '../services/peluquerosService';
import { cancelarTurno, listarTodosLosTurnos, reservarTurno } from '../services/turnosService';
import type { EstadoTurno, SolicitudReserva, Turno } from '../types/api';
import { formatearFechaHora } from '../utilidades/fechas';

export function AdminTurnos() {
  const [peluqueroId, setPeluqueroId] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [fecha, setFecha] = useState('');
  const [estado, setEstado] = useState('');
  const [reinicio, setReinicio] = useState(0);

  const peluqueros = useCarga(listarPeluqueros, []);
  const clientes = useCarga(listarClientes, []);
  const turnos = useCarga(
    () =>
      listarTodosLosTurnos({
        peluqueroId: peluqueroId ? Number(peluqueroId) : undefined,
        clienteId: clienteId ? Number(clienteId) : undefined,
        fecha: fecha || undefined,
        estado: (estado as EstadoTurno) || undefined,
      }),
    [peluqueroId, clienteId, fecha, estado],
  );

  const cancelacion = useAccion();
  const creacion = useAccion();

  async function cancelar(turno: Turno) {
    if (!window.confirm(`¿Cancelar el turno de ${turno.cliente.nombre} ${turno.cliente.apellido} del ${formatearFechaHora(turno.fechaHoraInicio)}?`)) {
      return;
    }
    const cancelado = await cancelacion.ejecutar(() => cancelarTurno(turno.id), 'El turno se canceló y el horario quedó libre.');
    if (cancelado) {
      turnos.recargar();
    }
  }

  async function reservar(solicitud: SolicitudReserva) {
    const creado = await creacion.ejecutar(() => reservarTurno(solicitud), 'El turno se reservó en nombre del cliente.');
    if (creado) {
      turnos.recargar();
    }
    setReinicio((n) => n + 1);
  }

  return (
    <>
      <section className="tarjeta" aria-labelledby="titulo-turnos">
        <h2 id="titulo-turnos">Turnos</h2>
        <div className="filtros">
          <div className="campo">
            <label htmlFor="filtro-peluquero">Peluquero</label>
            <select id="filtro-peluquero" value={peluqueroId} onChange={(e) => setPeluqueroId(e.target.value)}>
              <option value="">Todos</option>
              {peluqueros.datos?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="filtro-cliente">Cliente</label>
            <select id="filtro-cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
              <option value="">Todos</option>
              {clientes.datos?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.apellido}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="filtro-fecha">Día</label>
            <input id="filtro-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="filtro-estado">Estado</label>
            <select id="filtro-estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos</option>
              <option value="RESERVADO">Reservados</option>
              <option value="CANCELADO">Cancelados</option>
            </select>
          </div>
        </div>
        {cancelacion.error ? <Alerta tipo="error">{cancelacion.error}</Alerta> : null}
        {cancelacion.exito ? <Alerta tipo="exito">{cancelacion.exito}</Alerta> : null}
        <EstadoCarga cargando={turnos.cargando} error={turnos.error}>
          <TablaTurnos
            turnos={turnos.datos ?? []}
            mostrarCliente
            deshabilitado={cancelacion.enCurso}
            puedeCancelar={(t) => t.estado === 'RESERVADO'}
            onCancelar={(t) => void cancelar(t)}
          />
        </EstadoCarga>
      </section>

      <section className="tarjeta" aria-labelledby="titulo-nuevo-turno">
        <h2 id="titulo-nuevo-turno">Reservar en nombre de un cliente</h2>
        {creacion.exito ? <Alerta tipo="exito">{creacion.exito}</Alerta> : null}
        <FormularioTurnoAdmin enCurso={creacion.enCurso} error={creacion.error} reinicio={reinicio} onConfirmar={(s) => void reservar(s)} />
      </section>
    </>
  );
}
