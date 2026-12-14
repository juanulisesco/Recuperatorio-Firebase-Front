# Recuperatorio-Firebase-Front

Frontend de Ulicut (reserva de turnos para una peluquería): React 18 + TypeScript + Vite + React Router.

## Requisitos

- Node.js 20.19+ o 22+ (probado con Node 24 LTS).
- El backend corriendo en `http://localhost:8080` (ver el `README.md` del repositorio principal).

## Ejecución local

```bash
npm install
npm run dev        # http://localhost:5173
```

La URL de la API se lee de `/config.js` (`public/config.js` en desarrollo: `http://localhost:8080/api`).
En producción ese archivo lo genera el contenedor a partir de la variable `API_URL`, por lo que la
misma compilación sirve para cualquier entorno. El backend solo acepta pedidos del origen
`http://localhost:5173` en desarrollo (`ULICUT_CORS_ORIGENES`).

## Comandos

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas (Vitest + React Testing Library) |
| `npm run build` | Verifica los tipos y genera `dist/` |

## Pantallas por tipo de cuenta

- **Cliente**: reservar un turno (peluquero, día, horario, servicio), historial con cancelación.
- **Peluquero**: agenda de turnos ocupados por día.
- **Administrador**: turnos (filtros, cancelación y reserva en nombre de un cliente), horarios
  excepcionales (alta, modificación y baja), usuarios y alta de peluqueros.
- Todos: cambiar contraseña y cerrar sesión.

## Estructura

```text
src/
├── pages/        # una pantalla por ruta
├── components/   # piezas reutilizables (grilla de horarios, tablas, formularios)
├── hooks/        # useAutenticacion, useCarga, useAccion
├── services/     # acceso a la API (un archivo por recurso) y configuración
├── context/      # sesión del usuario
├── types/        # tipos de la API
└── utilidades/   # fechas y errores
tests/            # Vitest + React Testing Library
```

Usuarios de desarrollo (solo local): `admin@ulicut.local`, `peluquero@ulicut.local` y
`cliente@ulicut.local`.