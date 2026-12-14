import { obtenerConfiguracion } from '../src/services/configuracion';

describe('configuración de la aplicación', () => {
  it('lee la URL de la API desde /config.js y quita la barra final', () => {
    window.__CONFIG__ = { API_URL: 'https://api.ulicut.test/api/', VERSION: 'abc123' };
    expect(obtenerConfiguracion()).toEqual({ API_URL: 'https://api.ulicut.test/api', VERSION: 'abc123' });
  });

  it('falla con un mensaje claro si falta API_URL', () => {
    window.__CONFIG__ = {};
    expect(() => obtenerConfiguracion()).toThrow(/API_URL/);
    window.__CONFIG__ = undefined;
    expect(() => obtenerConfiguracion()).toThrow(/API_URL/);
  });
});
