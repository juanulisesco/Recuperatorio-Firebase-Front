import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Alerta } from '../components/Alerta';
import { FormularioRegistro } from '../components/FormularioRegistro';
import { useAccion } from '../hooks/useAccion';
import { useAutenticacion } from '../hooks/useAutenticacion';
import { registrarCliente } from '../services/clientesService';
import type { SolicitudRegistro } from '../types/api';

export function Registro() {
  const { rol } = useAutenticacion();
  const { enCurso, error, ejecutar } = useAccion();
  const [registrado, setRegistrado] = useState(false);

  if (rol) {
    return <Navigate to="/" replace />;
  }

  async function registrar(datos: SolicitudRegistro) {
    const creado = await ejecutar(() => registrarCliente(datos));
    if (creado) {
      setRegistrado(true);
    }
  }

  return (
    <main className="pagina pagina-angosta">
      <h1>Crear cuenta de cliente</h1>
      {registrado ? (
        <>
          <Alerta tipo="exito">Tu cuenta se creó correctamente.</Alerta>
          <p>
            <Link to="/inicio-sesion" className="boton">
              Iniciar sesión
            </Link>
          </p>
        </>
      ) : (
        <>
          <FormularioRegistro textoBoton="Crear cuenta" enCurso={enCurso} error={error} onEnviar={(d) => void registrar(d)} />
          <p>
            ¿Ya tenés cuenta? <Link to="/inicio-sesion">Iniciá sesión</Link>
          </p>
        </>
      )}
    </main>
  );
}
