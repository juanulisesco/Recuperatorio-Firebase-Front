const ZONA = 'es-AR';

function aFecha(iso: string): Date {
  return new Date(iso);
}

export function formatearFecha(iso: string): string {
  return aFecha(iso).toLocaleDateString(ZONA, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatearHora(iso: string): string {
  return aFecha(iso).toLocaleTimeString(ZONA, { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatearFechaHora(iso: string): string {
  return `${formatearFecha(iso)} ${formatearHora(iso)}`;
}

export function formatearPrecio(valor: number): string {
  return new Intl.NumberFormat(ZONA, { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(valor);
}

/** yyyy-mm-dd en hora local, formato que usa la API para los días. */
export function aFechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function hoyIso(): string {
  return aFechaIso(new Date());
}

/** Convierte el valor de un campo datetime-local (yyyy-mm-ddThh:mm) al formato de la API. */
export function aFechaHoraApi(valorCampo: string): string {
  return valorCampo.length === 16 ? `${valorCampo}:00` : valorCampo;
}

/** Convierte una fecha-hora de la API al valor de un campo datetime-local. */
export function aValorCampo(iso: string): string {
  return iso.slice(0, 16);
}
