import type { ItemLista, Obra } from '../types';
function validarListaTextos(valor: unknown, nombre: string): string[] {
  if (!Array.isArray(valor) || valor.length > 10 || valor.some((elemento) => typeof elemento !== 'string' || elemento.trim().length === 0)) throw new Error(`Los ${nombre} de una entrada no son válidos.`);
  return valor.map((elemento: string) => elemento.trim());
}
function leerMilisegundos(valor: unknown): number | undefined {
  if (typeof valor !== 'object' || valor === null || !('toMillis' in valor) || typeof valor.toMillis !== 'function') return undefined;
  const milliseconds = valor.toMillis();
  return typeof milliseconds === 'number' && Number.isFinite(milliseconds) ? milliseconds : undefined;
}
export function crearEntrada(obra: Obra): ItemLista {
  if (!Number.isInteger(obra.tmdbId) || obra.tmdbId <= 0 || !['movie', 'tv'].includes(obra.tipo)) throw new Error('La obra no es válida.');
  if (!obra.titulo.trim() || obra.titulo.length > 200) throw new Error('El título debe tener entre 1 y 200 caracteres.');
  if (obra.anio !== '' && !/^[0-9]{4}$/.test(obra.anio)) throw new Error('El año de la obra no es válido.');
  if (obra.posterPath !== null && obra.posterPath.length > 500) throw new Error('La ruta del póster no es válida.');
  // Copiar únicamente los campos que admite Firestore; no incluir sinopsis/elenco.
  const generos = obra.generos === undefined ? [] : validarListaTextos(obra.generos, 'géneros');
  const directores = obra.tipo === 'movie' && obra.directores !== undefined ? validarListaTextos(obra.directores, 'directores') : [];
  const duracionMin = obra.tipo === 'movie' && typeof obra.duracionMin === 'number' && Number.isInteger(obra.duracionMin) && obra.duracionMin > 0 && obra.duracionMin <= 1000 ? obra.duracionMin : null;
  return { id: `${obra.tipo}_${obra.tmdbId}`, tmdbId: obra.tmdbId, tipo: obra.tipo, titulo: obra.titulo, anio: obra.anio, posterPath: obra.posterPath, estado: 'por_ver', calificacionPersonal: null, comentario: '', vistaEn: null, generos, duracionMin, directores };
}
export function leerEntrada(id: string, valor: unknown): ItemLista {
  if (typeof valor !== 'object' || valor === null) throw new Error('Una entrada guardada no es válida.');
  const d = valor as Record<string, unknown>;
  if (typeof d.tmdbId !== 'number' || (d.tipo !== 'movie' && d.tipo !== 'tv') || typeof d.titulo !== 'string' || typeof d.anio !== 'string' || (d.posterPath !== null && typeof d.posterPath !== 'string') || !['por_ver','viendo','vista'].includes(String(d.estado)) || typeof d.comentario !== 'string' || d.comentario.length > 500 || !(d.calificacionPersonal === null || (d.estado === 'vista' && typeof d.calificacionPersonal === 'number' && d.calificacionPersonal >= 1 && d.calificacionPersonal <= 5))) throw new Error('Una entrada guardada no es válida.');
  const obra = { tmdbId: d.tmdbId, tipo: d.tipo, titulo: d.titulo, anio: d.anio, posterPath: d.posterPath } as Obra;
  const base = crearEntrada(obra);
  if (base.id !== id) throw new Error('El identificador de una entrada no es válido.');
  const entrada: ItemLista = { ...base, estado: d.estado as ItemLista['estado'], comentario: d.comentario, calificacionPersonal: d.calificacionPersonal as number | null };
  if ('vistaEn' in d) {
    if (d.vistaEn === null) entrada.vistaEn = null;
    else {
      const fecha = leerMilisegundos(d.vistaEn);
      if (fecha !== undefined) entrada.vistaEn = fecha;
    }
  } else delete entrada.vistaEn;
  if ('generos' in d) entrada.generos = validarListaTextos(d.generos, 'géneros');
  else delete entrada.generos;
  if ('directores' in d) entrada.directores = validarListaTextos(d.directores, 'directores');
  else delete entrada.directores;
  if ('duracionMin' in d) {
    if (d.duracionMin !== null && (typeof d.duracionMin !== 'number' || !Number.isInteger(d.duracionMin) || d.duracionMin <= 0 || d.duracionMin > 1000)) throw new Error('La duración de una entrada no es válida.');
    entrada.duracionMin = d.duracionMin as number | null;
  } else delete entrada.duracionMin;
  const actualizadoEn = leerMilisegundos(d.actualizadoEn);
  if (actualizadoEn !== undefined) entrada.actualizadoEn = actualizadoEn;
  return entrada;
}
export function mensajeLista(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    if (error.code === 'permission-denied') return 'No tienes permiso para acceder a esta lista. Comprueba las reglas publicadas en Firebase.';
    if (error.code === 'unavailable') return 'No se pudo conectar con Firestore. Revisa tu conexión.';
    if (error.code === 'unauthenticated') return 'Tu sesión ha caducado. Vuelve a iniciar sesión.';
    return 'No se pudo completar la operación en Firestore. Inténtalo de nuevo.';
  }
  return error instanceof Error ? error.message : 'No se pudo completar la operación.';
}

export function validarEdicion(datos: import('../types').EdicionEntrada): import('../types').EdicionEntrada {
  if (!['por_ver', 'viendo', 'vista'].includes(datos.estado)) throw new Error('Selecciona un estado válido.');
  if (typeof datos.comentario !== 'string' || datos.comentario.length > 500) throw new Error('El comentario admite hasta 500 caracteres.');
  if (datos.calificacionPersonal !== null && (datos.estado !== 'vista' || !Number.isFinite(datos.calificacionPersonal) || datos.calificacionPersonal < 1 || datos.calificacionPersonal > 5)) throw new Error('Solo puedes calificar de 1 a 5 una obra vista.');
  return { estado: datos.estado, calificacionPersonal: datos.calificacionPersonal, comentario: datos.comentario };
}
export function filtrarLista(items: ItemLista[], estado: ItemLista['estado'] | 'todos', tipo: Obra['tipo'] | 'todos'): ItemLista[] {
  return items.filter(item => (estado === 'todos' || item.estado === estado) && (tipo === 'todos' || item.tipo === tipo));
}
