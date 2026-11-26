import type { ItemLista } from '../types';

export type ItemResumenAnual = ItemLista & {
  vistaEn?: number | null;
  generos?: string[];
  duracionMin?: number | null;
  directores?: string[];
};

export interface ResumenAnual {
  anio: number;
  totalObras: number;
  peliculas: number;
  series: number;
  horas: number;
  peliculasSinDuracion: number;
  obrasSinDatos: number;
  obrasFechaPendiente: number;
  generoTop: { nombre: string; obras: number } | null;
  directorTop: { nombre: string; obras: number } | null;
  obrasPorMes: number[];
  mesTop: number | null;
  destacada: ItemResumenAnual | null;
}

export function aniosDisponibles(
  _items: ItemResumenAnual[],
  _anioActual: number,
  _zonaHoraria: string,
): number[] {
  throw new Error('Pendiente de implementar según docs/specs/01-mi-anio-en-cine.md');
}

export function resumenAnual(
  _items: ItemResumenAnual[],
  _anio: number,
  _zonaHoraria: string,
): ResumenAnual {
  throw new Error('Pendiente de implementar según docs/specs/01-mi-anio-en-cine.md');
}
