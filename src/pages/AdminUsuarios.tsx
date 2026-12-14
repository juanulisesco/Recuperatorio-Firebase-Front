import { useState } from 'react';
import { Alerta } from '../components/Alerta';
import { EstadoCarga } from '../components/EstadoCarga';
import { FormularioRegistro } from '../components/FormularioRegistro';
import { TablaUsuarios } from '../components/TablaUsuarios';
import { useAccion } from '../hooks/useAccion';
import { useCarga } from '../hooks/useCarga';
import { crearPeluquero } from '../services/peluquerosService';
import { listarUsuarios } from '../services/usuariosService';
import type { SolicitudRegistro } from '../types/api';

export function AdminUsuarios() {
  const usuarios = useCarga(listarUsuarios, []);
  const { enCurso, error, exito, ejecutar } = useAccion();
  const [version, setVersion] = useState(0);

  async function crear(datos: SolicitudRegistro) {
    const creado = await ejecutar(() => crearPeluquero(datos), `Se creó la cuenta de ${datos.nombre} ${datos.apellido} como peluquero.`);
    if (creado) {
      usuarios.recargar();
      setVersion((n) => n + 1);
    }
  }

  return (
    <>
      <section className="tarjeta" aria-labelledby="titulo-usuarios">
        <h2 id="titulo-usuarios">Usuarios</h2>
        <EstadoCarga cargando={usuarios.cargando} error={usuarios.error}>
          <TablaUsuarios usuarios={usuarios.datos ?? []} />
        </EstadoCarga>
      </section>

      <section className="tarjeta" aria-labelledby="titulo-peluquero">
        <h2 id="titulo-peluquero">Dar de alta un peluquero</h2>
        {exito ? <Alerta tipo="exito">{exito}</Alerta> : null}
        <FormularioRegistro key={version} textoBoton="Crear peluquero" enCurso={enCurso} error={error} onEnviar={(d) => void crear(d)} />
      </section>
    </>
  );
}
