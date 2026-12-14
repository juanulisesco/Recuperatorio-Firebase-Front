import { Link } from 'react-router-dom';
import { Alerta } from '../components/Alerta';
import { EstadoCarga } from '../components/EstadoCarga';
import { TablaTurnos } from '../components/TablaTurnos';
import { useAccion } from '../hooks/useAccion';
import { useCarga } from '../hooks/useCarga';
import { cancelarTurno, listarMisTurnos } from '../services/turnosService';
import type { Turno } from '../types/api';
import { formatearFechaHora } from '../utilidades/fechas';

export function HistorialTurnos() {
  const turnos = useCarga(listarMisTurnos, []);
  const { enCurso, error, exito, ejecutar } = useAccion();

  async function cancelar(turno: Turno) {
    if (!window.confirm(`¿Cancelar el turno del ${formatearFechaHora(turno.fechaHoraInicio)}?`)) {
      return;
    }
    const cancelado = await ejecutar(() => cancelarTurno(turno.id), 'El turno se canceló y el horario quedó libre.');
    if (cancelado) {
      turnos.recargar();
    }
  }

  return (
    <main className="pagina">
      <h1>Mis turnos</h1>
      <p>
        <Link to="/reservar" className="boton">
          Reservar un turno nuevo
        </Link>
      </p>
      {error ? <Alerta tipo="error">{error}</Alerta> : null}
      {exito ? <Alerta tipo="exito">{exito}</Alerta> : null}
      <EstadoCarga cargando={turnos.cargando} error={turnos.error}>
        <TablaTurnos
          turnos={turnos.datos ?? []}
          deshabilitado={enCurso}
          puedeCancelar={(t) => t.estado === 'RESERVADO' && !t.esPasado}
          onCancelar={(t) => void cancelar(t)}
        />
      </EstadoCarga>
    </main>
  );
}
