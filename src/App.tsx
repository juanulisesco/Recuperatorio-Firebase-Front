import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { BarraNavegacion } from './components/BarraNavegacion';
import { RutaProtegida } from './components/RutaProtegida';
import { useAutenticacion } from './hooks/useAutenticacion';
import { AccesoDenegado } from './pages/AccesoDenegado';
import { AdminHorariosExcepcionales } from './pages/AdminHorariosExcepcionales';
import { AdminTurnos } from './pages/AdminTurnos';
import { AdminUsuarios } from './pages/AdminUsuarios';
import { AgendaPeluquero } from './pages/AgendaPeluquero';
import { CambioContrasenia } from './pages/CambioContrasenia';
import { HistorialTurnos } from './pages/HistorialTurnos';
import { InicioSesion } from './pages/InicioSesion';
import { NoEncontrada } from './pages/NoEncontrada';
import { PanelAdmin } from './pages/PanelAdmin';
import { Registro } from './pages/Registro';
import { ReservaTurno } from './pages/ReservaTurno';
import type { Rol } from './types/api';

const INICIO_POR_ROL: Record<Rol, string> = {
  CLIENTE: '/reservar',
  PELUQUERO: '/agenda',
  ADMIN: '/admin/turnos',
};

function Inicio() {
  const { rol } = useAutenticacion();
  return <Navigate to={rol ? INICIO_POR_ROL[rol] : '/inicio-sesion'} replace />;
}

function Diseno() {
  return (
    <>
      <BarraNavegacion />
      <Outlet />
    </>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Diseno />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/inicio-sesion" element={<InicioSesion />} />
        <Route path="/registro" element={<Registro />} />

        <Route element={<RutaProtegida roles={['CLIENTE']} />}>
          <Route path="/reservar" element={<ReservaTurno />} />
          <Route path="/mis-turnos" element={<HistorialTurnos />} />
        </Route>

        <Route element={<RutaProtegida roles={['PELUQUERO']} />}>
          <Route path="/agenda" element={<AgendaPeluquero />} />
        </Route>

        <Route element={<RutaProtegida roles={['ADMIN']} />}>
          <Route path="/admin" element={<PanelAdmin />}>
            <Route index element={<Navigate to="turnos" replace />} />
            <Route path="turnos" element={<AdminTurnos />} />
            <Route path="horarios-excepcionales" element={<AdminHorariosExcepcionales />} />
            <Route path="usuarios" element={<AdminUsuarios />} />
          </Route>
        </Route>

        <Route element={<RutaProtegida />}>
          <Route path="/cambiar-contrasenia" element={<CambioContrasenia />} />
        </Route>

        <Route path="/acceso-denegado" element={<AccesoDenegado />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
