import { describe, expect, it } from 'vitest';
import { normalizarDetalle } from '../../src/services/tmdbService';
import { crearEntrada, leerEntrada } from '../../src/services/listaModel';

describe('metadatos anuales de TMDB', () => {
  it('normaliza géneros, duración y directores de una película', () => {
    const detalle = normalizarDetalle({
      id: 550,
      title: 'Obra de prueba',
      release_date: '2020-01-01',
      poster_path: null,
      overview: 'Sinopsis',
      genres: [{ id: 1, name: 'Drama' }, { id: 2, name: 'Ciencia ficción' }],
      runtime: 124,
      credits: {
        cast: [],
        crew: [
          { id: 7, name: 'Directora Uno', job: 'Director' },
          { id: 8, name: 'Directora Dos', job: 'Director' },
          { id: 9, name: 'Guionista', job: 'Writer' },
        ],
      },
    }, 'movie');

    expect(detalle).toMatchObject({
      tmdbId: 550,
      generos: ['Drama', 'Ciencia ficción'],
      duracionMin: 124,
      directores: ['Directora Uno', 'Directora Dos'],
    });
  });

  it('normaliza series sin duración ni directores de película', () => {
    const detalle = normalizarDetalle({
      id: 1399,
      name: 'Serie de prueba',
      first_air_date: '2011-04-17',
      genres: [{ id: 1, name: 'Drama' }],
      runtime: 55,
      credits: { cast: [], crew: [{ id: 7, name: 'Alguien', job: 'Director' }] },
    }, 'tv');

    expect(detalle).toMatchObject({ generos: ['Drama'], duracionMin: null, directores: [] });
  });

  it('filtra datos inválidos, elimina duplicados y limita cada lista a diez', () => {
    const nombres = Array.from({ length: 12 }, (_, index) => ({ id: index, name: `Género ${index}` }));
    const detalle = normalizarDetalle({
      id: 1,
      title: 'Película',
      genres: [...nombres, { id: 20, name: 'Drama' }, { id: 21, name: 'Drama' }, { id: 22, name: '' }, null],
      runtime: 2000,
      credits: { cast: [], crew: Array.from({ length: 12 }, (_, index) => ({ id: index, name: `Dirección ${index}`, job: 'Director' })) },
    }, 'movie');

    expect(detalle).toMatchObject({ duracionMin: null });
    expect((detalle as unknown as { generos: string[] }).generos).toHaveLength(10);
    expect((detalle as unknown as { directores: string[] }).directores).toHaveLength(10);
  });

  it('crea altas nuevas con fecha nula y los metadatos disponibles', () => {
    const detalle = normalizarDetalle({
      id: 550,
      title: 'Película',
      genres: [{ id: 1, name: 'Drama' }],
      runtime: 100,
      credits: { cast: [], crew: [{ id: 9, name: 'Directora', job: 'Director' }] },
    }, 'movie');
    const entrada = crearEntrada(detalle);

    expect(entrada).toMatchObject({
      id: 'movie_550',
      estado: 'por_ver',
      vistaEn: null,
      generos: ['Drama'],
      duracionMin: 100,
      directores: ['Directora'],
    });
  });

  it('acepta documentos heredados sin campos nuevos y conserva su fecha de actualización', () => {
    const entrada = leerEntrada('movie_550', {
      tmdbId: 550,
      tipo: 'movie',
      titulo: 'Película anterior',
      anio: '2020',
      posterPath: null,
      estado: 'vista',
      calificacionPersonal: null,
      comentario: '',
      actualizadoEn: { toMillis: () => 123456 },
    });

    expect(entrada).not.toHaveProperty('vistaEn');
    expect(entrada).not.toHaveProperty('generos');
    expect(entrada).toMatchObject({ actualizadoEn: 123456 });
  });
});
