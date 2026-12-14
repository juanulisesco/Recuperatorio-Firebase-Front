import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alerta } from '../components/Alerta';
import { SelectorTurno } from '../components/SelectorTurno';
import { useAccion } from '../hooks/useAccion';
import { reservarTurno } from '../services/turnosService';
import type { SolicitudReserva, Turno } from '../types/api';
import { formatearFechaHora, formatearPrecio } from '../utilidades/fechas';

export function ReservaTurno() {
  const { enCurso, error, ejecutar, limpiar } = useAccion();
  const [reservado, setReservado] = useState<Turno | null>(null);
  const [reinicio, setReinicio] = useState(0);

  async function reservar(solicitud: Omit<SolicitudReserva, 'clienteId'>) {
    limpiar();
    const turno = await ejecutar(() => reservarTurno(solicitud));
    if (turno) {
      setReservado(turno);
    }
    // En cualquier caso se vuelven a pedir los horarios: pudo haberse ocupado alguno.
    setReinicio((n) => n + 1);
  }

  return (
    <main className="pagina">
      <h1>Reservar un turno</h1>
      {reservado ? (
        <Alerta tipo="exito">
          ¡Turno reservado! {reservado.peluquero.nombre} {reservado.peluquero.apellido} te espera el{' '}
          {formatearFechaHora(reservado.fechaHoraInicio)} ({reservado.servicio.nombre}, {formatearPrecio(reservado.precio)}).{' '}
          <Link to="/mis-turnos">Ver mis turnos</Link>
        </Alerta>
      ) : null}
      <div className="tarjeta">
        <SelectorTurno textoBoton="Reservar turno" enCurso={enCurso} error={error} reinicio={reinicio} onConfirmar={(s) => void reservar(s)} />
      </div>
    </main>
  );
}
