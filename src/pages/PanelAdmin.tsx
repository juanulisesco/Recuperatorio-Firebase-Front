import { Outlet } from 'react-router-dom';

export function PanelAdmin() {
  return (
    <main className="pagina">
      <h1>Panel de administración</h1>
      <Outlet />
    </main>
  );
}
