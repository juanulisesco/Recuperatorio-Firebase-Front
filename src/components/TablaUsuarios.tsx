import type { Usuario } from '../types/api';

interface Props {
  usuarios: Usuario[];
}

export function TablaUsuarios({ usuarios }: Props) {
  if (usuarios.length === 0) {
    return <p className="vacio">No hay usuarios registrados.</p>;
  }
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Tipo</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id}>
              <td>
                {usuario.nombre} {usuario.apellido}
              </td>
              <td>{usuario.email}</td>
              <td>{usuario.esPeluquero ? 'Peluquero' : 'Cliente'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
