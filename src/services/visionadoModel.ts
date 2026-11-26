import type { EstadoVisto } from '../types';

export type AccionFechaVisionado = 'server-timestamp' | 'limpiar' | 'conservar';

export function accionFechaVisionado(
  estadoAnterior: EstadoVisto,
  estadoNuevo: EstadoVisto,
): AccionFechaVisionado {
  if (estadoAnterior === estadoNuevo) return 'conservar';
  if (estadoNuevo === 'vista') return 'server-timestamp';
  if (estadoAnterior === 'vista') return 'limpiar';
  return 'conservar';
}
