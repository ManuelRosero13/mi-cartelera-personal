import type { EstadoVisto } from '../types';

export type AccionFechaVisionado = 'server-timestamp' | 'limpiar' | 'conservar';

export function accionFechaVisionado(
  estadoAnterior: EstadoVisto,
  estadoNuevo: EstadoVisto,
): AccionFechaVisionado {
  throw new Error(`Pendiente de implementar la transición ${estadoAnterior} → ${estadoNuevo}.`);
}
