import { useState } from 'react';
import { EstadoCarga } from '../components/EstadoCarga';
import { ListaAgenda } from '../components/ListaAgenda';
import { useCarga } from '../hooks/useCarga';
import { obtenerAgenda } from '../services/turnosService';

export function AgendaPeluquero() {
  const [fecha, setFecha] = useState('');
  const agenda = useCarga(() => obtenerAgenda(fecha || undefined), [fecha]);

  return (
    <main className="pagina">
      <h1>Mi agenda</h1>
      <div className="campo campo-corto">
        <label htmlFor="agenda-fecha">Filtrar por día</label>
        <div className="acciones">
          <input id="agenda-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          {fecha ? (
            <button type="button" className="boton boton-secundario" onClick={() => setFecha('')}>
              Ver todos
            </button>
          ) : null}
        </div>
      </div>
      <EstadoCarga cargando={agenda.cargando} error={agenda.error}>
        <ListaAgenda turnos={agenda.datos ?? []} />
      </EstadoCarga>
    </main>
  );
}
