import { useState, type FormEvent } from 'react';
import { Alerta } from '../components/Alerta';
import { useAccion } from '../hooks/useAccion';
import { cambiarContrasenia } from '../services/usuariosService';

export function CambioContrasenia() {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const { enCurso, error, exito, ejecutar } = useAccion();

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (nueva.length < 8 || nueva.length > 72) {
      setErrorLocal('La contraseña nueva debe tener entre 8 y 72 caracteres.');
      return;
    }
    if (nueva !== repetida) {
      setErrorLocal('Las contraseñas nuevas no coinciden.');
      return;
    }
    setErrorLocal(null);
    const cambiada = await ejecutar(() => cambiarContrasenia(actual, nueva).then(() => true), 'Tu contraseña se actualizó.');
    if (cambiada) {
      setActual('');
      setNueva('');
      setRepetida('');
    }
  }

  return (
    <main className="pagina pagina-angosta">
      <h1>Cambiar contraseña</h1>
      <form onSubmit={(e) => void enviar(e)} className="formulario">
        <div className="campo">
          <label htmlFor="contrasenia-actual">Contraseña actual</label>
          <input id="contrasenia-actual" type="password" autoComplete="current-password" required value={actual} onChange={(e) => setActual(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="contrasenia-nueva">Contraseña nueva</label>
          <input id="contrasenia-nueva" type="password" autoComplete="new-password" required value={nueva} onChange={(e) => setNueva(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="contrasenia-repetida">Repetir contraseña nueva</label>
          <input id="contrasenia-repetida" type="password" autoComplete="new-password" required value={repetida} onChange={(e) => setRepetida(e.target.value)} />
        </div>
        {errorLocal ?? error ? <Alerta tipo="error">{errorLocal ?? error}</Alerta> : null}
        {exito ? <Alerta tipo="exito">{exito}</Alerta> : null}
        <button type="submit" className="boton" disabled={enCurso}>
          {enCurso ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
      </form>
    </main>
  );
}
