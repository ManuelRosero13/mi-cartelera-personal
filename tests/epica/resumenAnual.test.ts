import { describe, expect, it } from 'vitest';
import type { ItemLista, TipoMedio } from '../../src/types';
import { aniosDisponibles, resumenAnual } from '../../src/dominio/resumenAnual';

type ItemAnual = ItemLista & {
  vistaEn?: number | null;
  generos?: string[];
  duracionMin?: number | null;
  directores?: string[];
};

interface OpcionesItem {
  id?: string;
  tipo?: TipoMedio;
  fecha?: string | null;
  calificacion?: number | null;
  generos?: string[];
  duracion?: number | null;
  directores?: string[];
  estado?: ItemLista['estado'];
}

let siguienteId = 0;

function item(opciones: OpcionesItem = {}): ItemAnual {
  const tipo = opciones.tipo ?? 'movie';
  return {
    id: opciones.id ?? `movie_auto_${++siguienteId}`,
    tmdbId: 1,
    tipo,
    titulo: 'Obra de ejemplo',
    anio: '2020',
    posterPath: null,
    estado: opciones.estado ?? 'vista',
    calificacionPersonal: opciones.calificacion === undefined ? 4 : opciones.calificacion,
    comentario: '',
    vistaEn: opciones.fecha ? Date.parse(opciones.fecha) : null,
    generos: opciones.generos ?? ['Drama'],
    duracionMin: tipo === 'movie' ? (opciones.duracion === undefined ? 100 : opciones.duracion) : null,
    directores: tipo === 'movie' ? (opciones.directores ?? ['Directora Ejemplo']) : [],
  };
}

describe('aniosDisponibles', () => {
  it('incluye el año actual, ordena descendente y elimina años repetidos', () => {
    const items = [
      item({ id: 'a', fecha: '2024-05-01T12:00:00Z' }),
      item({ id: 'b', fecha: '2024-10-01T12:00:00Z' }),
      item({ id: 'c', fecha: '2022-01-01T12:00:00Z' }),
      item({ id: 'd', fecha: null }),
    ];

    expect(aniosDisponibles(items, 2026, 'America/Guayaquil')).toEqual([2026, 2024, 2022]);
  });

  it('clasifica una misma fecha según la zona horaria explícita', () => {
    const obra = item({ fecha: '2026-01-01T00:30:00Z' });

    expect(aniosDisponibles([obra], 2026, 'America/Guayaquil')).toEqual([2026, 2025]);
    expect(aniosDisponibles([obra], 2026, 'Asia/Tokyo')).toEqual([2026]);
  });
});

describe('resumenAnual', () => {
  it('clasifica por calendario local y cuenta una obra una sola vez', () => {
    const obra = item({ id: 'movie_1', fecha: '2026-01-01T00:30:00Z' });
    const resumen = resumenAnual([obra, obra], 2025, 'America/Guayaquil');

    expect(resumen.totalObras).toBe(1);
    expect(resumen.obrasPorMes[11]).toBe(1);
    expect(resumen.anio).toBe(2025);
  });

  it('separa películas y series, redondea las horas y cuenta películas sin duración', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-04-03T12:00:00Z', duracion: 95 }),
      item({ id: 'movie_2', fecha: '2026-04-04T12:00:00Z', duracion: null }),
      item({ id: 'tv_3', tipo: 'tv', fecha: '2026-04-05T12:00:00Z', duracion: 900 }),
    ], 2026, 'America/Guayaquil');

    expect(resumen).toMatchObject({ totalObras: 3, peliculas: 2, series: 1, horas: 1.6, peliculasSinDuracion: 1 });
  });

  it('cuenta metadatos incompletos y aprovecha los que sí están', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-04-03T12:00:00Z', generos: ['Drama'], duracion: null, directores: ['Nolan'] }),
      item({ id: 'movie_2', fecha: '2026-04-04T12:00:00Z', generos: [], duracion: 120, directores: ['Nolan'] }),
    ], 2026, 'America/Guayaquil');

    expect(resumen).toMatchObject({ totalObras: 2, obrasSinDatos: 2, peliculasSinDuracion: 1 });
    expect(resumen.directorTop).toEqual({ nombre: 'Nolan', obras: 2 });
    expect(resumen.generoTop).toEqual({ nombre: 'Drama', obras: 1 });
  });

  it('muestra aparte las obras vistas que no tienen fecha utilizable', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: null }),
      item({ id: 'movie_2', fecha: '2026-06-01T12:00:00Z' }),
    ], 2026, 'America/Guayaquil');

    expect(resumen).toMatchObject({ totalObras: 1, obrasFechaPendiente: 1 });
  });

  it('excluye otros estados y deja sin director o destacada cuando no hay datos suficientes', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-01-01T12:00:00Z', directores: [], calificacion: null }),
      item({ id: 'movie_2', fecha: '2026-02-01T12:00:00Z', estado: 'viendo' }),
    ], 2026, 'America/Guayaquil');

    expect(resumen.totalObras).toBe(1);
    expect(resumen.directorTop).toBeNull();
    expect(resumen.destacada).toBeNull();
  });

  it('suma una vez por género y desempata por promedio, sin calificaciones y alfabéticamente', () => {
    const promedio = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-01-01T12:00:00Z', generos: ['Drama'], calificacion: 5 }),
      item({ id: 'movie_2', fecha: '2026-02-01T12:00:00Z', generos: ['Drama'], calificacion: 1 }),
      item({ id: 'movie_3', fecha: '2026-03-01T12:00:00Z', generos: ['Comedia'], calificacion: 4 }),
      item({ id: 'movie_4', fecha: '2026-04-01T12:00:00Z', generos: ['Comedia'], calificacion: 5 }),
    ], 2026, 'America/Guayaquil');
    const sinCalificarPierde = resumenAnual([
      item({ id: 'movie_5', fecha: '2026-01-01T12:00:00Z', generos: ['Aventura'], calificacion: null }),
      item({ id: 'movie_6', fecha: '2026-02-01T12:00:00Z', generos: ['Ciencia ficción'], calificacion: 1 }),
    ], 2026, 'America/Guayaquil');
    const alfabetico = resumenAnual([
      item({ id: 'movie_7', fecha: '2026-01-01T12:00:00Z', generos: ['Drama'], calificacion: 5 }),
      item({ id: 'movie_8', fecha: '2026-02-01T12:00:00Z', generos: ['Acción'], calificacion: 5 }),
    ], 2026, 'America/Guayaquil');

    expect(promedio.generoTop?.nombre).toBe('Comedia');
    expect(sinCalificarPierde.generoTop?.nombre).toBe('Ciencia ficción');
    expect(alfabetico.generoTop?.nombre).toBe('Acción');
  });

  it('cuenta directores únicos solo para películas y aplica el desempate', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-01-01T12:00:00Z', directores: ['Nolan', 'Nolan'], calificacion: 4 }),
      item({ id: 'movie_2', fecha: '2026-02-01T12:00:00Z', directores: ['Greta Gerwig'], calificacion: 5 }),
      item({ id: 'tv_3', tipo: 'tv', fecha: '2026-03-01T12:00:00Z', directores: ['Nolan'] }),
    ], 2026, 'America/Guayaquil');

    expect(resumen.directorTop).toEqual({ nombre: 'Greta Gerwig', obras: 1 });
  });

  it('devuelve los doce meses y elige el más reciente cuando hay empate', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-01-05T12:00:00Z' }),
      item({ id: 'movie_2', fecha: '2026-12-05T12:00:00Z' }),
    ], 2026, 'America/Guayaquil');

    expect(resumen.obrasPorMes).toHaveLength(12);
    expect(resumen.obrasPorMes[0]).toBe(1);
    expect(resumen.obrasPorMes[11]).toBe(1);
    expect(resumen.mesTop).toBe(11);
  });

  it('destaca la calificación mayor y usa la fecha más reciente para desempatar', () => {
    const resumen = resumenAnual([
      item({ id: 'movie_1', fecha: '2026-01-01T12:00:00Z', calificacion: 5 }),
      item({ id: 'movie_2', fecha: '2026-02-01T12:00:00Z', calificacion: 5 }),
      item({ id: 'movie_3', fecha: '2026-03-01T12:00:00Z', calificacion: 4 }),
    ], 2026, 'America/Guayaquil');

    expect(resumen.destacada?.id).toBe('movie_2');
  });

  it('devuelve métricas vacías y sin obra destacada para un año vacío', () => {
    const resumen = resumenAnual([], 2026, 'America/Guayaquil');

    expect(resumen).toMatchObject({ totalObras: 0, peliculas: 0, series: 0, horas: 0, obrasSinDatos: 0, obrasFechaPendiente: 0, generoTop: null, directorTop: null, mesTop: null, destacada: null });
    expect(resumen.obrasPorMes).toEqual(Array(12).fill(0));
  });
});
