import { useContext } from 'react';
import { ContextoAutenticacion, type ValorAutenticacion } from '../context/ContextoAutenticacion';

export function useAutenticacion(): ValorAutenticacion {
  const valor = useContext(ContextoAutenticacion);
  if (!valor) {
    throw new Error('useAutenticacion debe usarse dentro de AutenticacionProvider.');
  }
  return valor;
}
