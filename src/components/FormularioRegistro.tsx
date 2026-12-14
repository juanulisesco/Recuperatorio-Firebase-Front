import { useState, type FormEvent } from 'react';
import type { SolicitudRegistro } from '../types/api';
import { Alerta } from './Alerta';

interface Props {
  textoBoton: string;
  enCurso: boolean;
  error: string | null;
  onEnviar: (datos: SolicitudRegistro) => void;
}

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FormularioRegistro({ textoBoton, enCurso, error, onEnviar }: Props) {
  const [datos, setDatos] = useState<SolicitudRegistro>({ nombre: '', apellido: '', email: '', contrasenia: '' });
  const [errores, setErrores] = useState<Partial<Record<keyof SolicitudRegistro, string>>>({});

  function validar(): boolean {
    const nuevos: Partial<Record<keyof SolicitudRegistro, string>> = {};
    if (!datos.nombre.trim()) nuevos.nombre = 'Ingresá el nombre.';
    if (!datos.apellido.trim()) nuevos.apellido = 'Ingresá el apellido.';
    if (!PATRON_EMAIL.test(datos.email.trim())) nuevos.email = 'Ingresá un email válido.';
    if (datos.contrasenia.length < 8 || datos.contrasenia.length > 72) {
      nuevos.contrasenia = 'La contraseña debe tener entre 8 y 72 caracteres.';
    }
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (validar()) {
      onEnviar({ ...datos, nombre: datos.nombre.trim(), apellido: datos.apellido.trim(), email: datos.email.trim() });
    }
  }

  const campo = (clave: keyof SolicitudRegistro, etiqueta: string, tipo = 'text', autocompletar?: string) => (
    <div className="campo">
      <label htmlFor={`registro-${clave}`}>{etiqueta}</label>
      <input
        id={`registro-${clave}`}
        type={tipo}
        value={datos[clave]}
        autoComplete={autocompletar}
        aria-invalid={errores[clave] ? true : undefined}
        aria-describedby={errores[clave] ? `registro-${clave}-error` : undefined}
        onChange={(e) => setDatos({ ...datos, [clave]: e.target.value })}
      />
      {errores[clave] ? (
        <span id={`registro-${clave}-error`} className="error-campo">
          {errores[clave]}
        </span>
      ) : null}
    </div>
  );

  return (
    <form onSubmit={enviar} noValidate className="formulario">
      {campo('nombre', 'Nombre', 'text', 'given-name')}
      {campo('apellido', 'Apellido', 'text', 'family-name')}
      {campo('email', 'Email', 'email', 'email')}
      {campo('contrasenia', 'Contraseña', 'password', 'new-password')}
      {error ? <Alerta tipo="error">{error}</Alerta> : null}
      <button type="submit" className="boton" disabled={enCurso}>
        {enCurso ? 'Enviando…' : textoBoton}
      </button>
    </form>
  );
}
