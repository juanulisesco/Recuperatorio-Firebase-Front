export interface ConfiguracionApp {
  API_URL: string;
  VERSION?: string;
}

declare global {
  interface Window {
    __CONFIG__?: Partial<ConfiguracionApp>;
  }
}

/** Lee la configuración de /config.js (generado por entorno); falla con un mensaje claro si falta la URL de la API. */
export function obtenerConfiguracion(): ConfiguracionApp {
  const configuracion = window.__CONFIG__;
  if (!configuracion?.API_URL) {
    throw new Error('Falta la configuración API_URL (archivo /config.js).');
  }
  return { API_URL: configuracion.API_URL.replace(/\/+$/, ''), VERSION: configuracion.VERSION };
}
