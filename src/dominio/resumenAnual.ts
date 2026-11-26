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

interface CuentaNombre {
  nombre: string;
  obras: number;
  calificaciones: number[];
}

interface FechaLocal {
  anio: number;
  mes: number;
}

function partesFecha(timestamp: number, zonaHoraria: string): FechaLocal | null {
  if (!Number.isFinite(timestamp)) return null;
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: zonaHoraria,
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date(timestamp));
  const anio = Number(partes.find((parte) => parte.type === 'year')?.value);
  const mes = Number(partes.find((parte) => parte.type === 'month')?.value);
  return Number.isInteger(anio) && mes >= 1 && mes <= 12 ? { anio, mes } : null;
}

function fechaDe(item: ItemResumenAnual, zonaHoraria: string): FechaLocal | null {
  return typeof item.vistaEn === 'number' ? partesFecha(item.vistaEn, zonaHoraria) : null;
}

function valorNombre(value: string): string {
  return value.trim().normalize('NFC');
}

function claveNombre(value: string): string {
  return valorNombre(value).toLocaleLowerCase('es');
}

function nombresUnicos(values: string[] | undefined): string[] {
  const encontrados = new Map<string, string>();
  for (const value of values ?? []) {
    if (typeof value !== 'string') continue;
    const nombre = valorNombre(value);
    const key = claveNombre(nombre);
    if (nombre && !encontrados.has(key)) encontrados.set(key, nombre);
  }
  return [...encontrados.values()];
}

function calificacionValida(value: number | null): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 5;
}

function duracionValida(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 1000;
}

export function necesitaMetadatosAnuales(item: ItemResumenAnual): boolean {
  if (nombresUnicos(item.generos).length === 0) return true;
  if (item.tipo === 'tv') return false;
  return !duracionValida(item.duracionMin) || nombresUnicos(item.directores).length === 0;
}

function agregarConteo(
  counts: Map<string, CuentaNombre>,
  names: string[],
  calificacion: number | null,
): void {
  for (const nombre of names) {
    const key = claveNombre(nombre);
    const existente = counts.get(key);
    const cuenta = existente ?? { nombre, obras: 0, calificaciones: [] };
    cuenta.obras += 1;
    if (calificacionValida(calificacion)) cuenta.calificaciones.push(calificacion);
    counts.set(key, cuenta);
  }
}

function promedio(cuenta: CuentaNombre): number | null {
  if (cuenta.calificaciones.length === 0) return null;
  return cuenta.calificaciones.reduce((suma, valor) => suma + valor, 0) / cuenta.calificaciones.length;
}

function mejorConteo(counts: Map<string, CuentaNombre>): { nombre: string; obras: number } | null {
  const ranked = [...counts.values()].sort((a, b) => {
    if (a.obras !== b.obras) return b.obras - a.obras;
    const averageA = promedio(a);
    const averageB = promedio(b);
    if (averageA === null && averageB !== null) return 1;
    if (averageA !== null && averageB === null) return -1;
    if (averageA !== null && averageB !== null && averageA !== averageB) return averageB - averageA;
    return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
  });
  const best = ranked[0];
  return best ? { nombre: best.nombre, obras: best.obras } : null;
}

export function aniosDisponibles(
  items: ItemResumenAnual[],
  anioActual: number,
  zonaHoraria: string,
): number[] {
  const years = new Set<number>([anioActual]);
  for (const item of items) {
    if (item.estado !== 'vista') continue;
    const date = fechaDe(item, zonaHoraria);
    if (date) years.add(date.anio);
  }
  return [...years].sort((a, b) => b - a);
}

export function obrasEnAnio(
  items: ItemResumenAnual[],
  anio: number,
  zonaHoraria: string,
): ItemResumenAnual[] {
  const vistas = new Map<string, ItemResumenAnual>();
  for (const item of items) {
    if (item.estado !== 'vista') continue;
    const fecha = fechaDe(item, zonaHoraria);
    if (fecha?.anio === anio && !vistas.has(item.id)) vistas.set(item.id, item);
  }
  return [...vistas.values()];
}

export function resumenAnual(
  items: ItemResumenAnual[],
  anio: number,
  zonaHoraria: string,
): ResumenAnual {
  const obrasPorMes = Array.from({ length: 12 }, () => 0);
  const selected = new Map<string, { obra: ItemResumenAnual; fecha: FechaLocal }>();
  let obrasFechaPendiente = 0;

  for (const obra of items) {
    if (obra.estado !== 'vista') continue;
    const fecha = fechaDe(obra, zonaHoraria);
    if (!fecha) {
      obrasFechaPendiente += 1;
      continue;
    }
    if (fecha.anio === anio && !selected.has(obra.id)) selected.set(obra.id, { obra, fecha });
  }

  const anual = [...selected.values()];
  const generoCounts = new Map<string, CuentaNombre>();
  const directorCounts = new Map<string, CuentaNombre>();
  let peliculas = 0;
  let series = 0;
  let totalMinutos = 0;
  let peliculasSinDuracion = 0;
  let obrasSinDatos = 0;
  let destacada: ItemResumenAnual | null = null;

  for (const { obra, fecha } of anual) {
    obrasPorMes[fecha.mes - 1] += 1;
    if (obra.tipo === 'movie') {
      peliculas += 1;
      if (duracionValida(obra.duracionMin)) totalMinutos += obra.duracionMin;
      else peliculasSinDuracion += 1;
      agregarConteo(directorCounts, nombresUnicos(obra.directores), obra.calificacionPersonal);
    } else {
      series += 1;
    }
    agregarConteo(generoCounts, nombresUnicos(obra.generos), obra.calificacionPersonal);
    if (necesitaMetadatosAnuales(obra)) obrasSinDatos += 1;

    if (calificacionValida(obra.calificacionPersonal)) {
      const featuredDate = destacada?.vistaEn;
      if (
        !destacada ||
        !calificacionValida(destacada.calificacionPersonal) ||
        obra.calificacionPersonal > destacada.calificacionPersonal ||
        (obra.calificacionPersonal === destacada.calificacionPersonal &&
          (typeof featuredDate !== 'number' || (obra.vistaEn ?? 0) > featuredDate))
      ) {
        destacada = obra;
      }
    }
  }

  let mesTop: number | null = null;
  for (let index = 0; index < obrasPorMes.length; index += 1) {
    if (obrasPorMes[index] > 0 && (mesTop === null || obrasPorMes[index] >= obrasPorMes[mesTop])) {
      mesTop = index;
    }
  }

  return {
    anio,
    totalObras: anual.length,
    peliculas,
    series,
    horas: Math.round(totalMinutos / 6) / 10,
    peliculasSinDuracion,
    obrasSinDatos,
    obrasFechaPendiente,
    generoTop: mejorConteo(generoCounts),
    directorTop: mejorConteo(directorCounts),
    obrasPorMes,
    mesTop,
    destacada,
  };
}
