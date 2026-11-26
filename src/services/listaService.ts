import { collection, doc, getDocsFromServer, getFirestore, onSnapshot, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore';
import { obtenerAuth } from '../firebase/config';
import type { ItemLista, Obra } from '../types';
import { crearEntrada, leerEntrada, validarEdicion } from './listaModel';
import { accionFechaVisionado } from './visionadoModel';
function base(uid: string) {
  const auth = obtenerAuth();
  if (!uid || auth.currentUser?.uid !== uid) throw new Error('Inicia sesión para acceder a tu lista.');
  return getFirestore(auth.app);
}
async function conLimite<T>(operacion: Promise<T>, mensaje: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([operacion, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(mensaje)), 15000);
    })]);
  } finally { if (timer) clearTimeout(timer); }
}
export function observarLista(uid: string, cambio: (items: ItemLista[]) => void, error: (fallo: unknown) => void): () => void {
  const db = base(uid);
  const timer = setTimeout(() => error(new Error('No se pudo confirmar tu lista con el servidor. Revisa tu conexión y pulsa Reintentar.')), 15000);
  const cancelar = onSnapshot(collection(db, 'usuarios', uid, 'mi_lista'), { includeMetadataChanges: true }, snapshot => {
    // No presentar una copia en memoria como una lectura confirmada del servidor.
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
    clearTimeout(timer);
    try { cambio(snapshot.docs.map(item => leerEntrada(item.id, item.data())).sort((a,b) => a.titulo.localeCompare(b.titulo))); }
    catch (fallo: unknown) { error(fallo); }
  }, fallo => { clearTimeout(timer); error(fallo); });
  return () => { clearTimeout(timer); cancelar(); };
}
export async function agregar(uid: string, obra: Obra): Promise<boolean> {
  const db = base(uid);
  const entrada = crearEntrada(obra);
  const { id, ...datos } = entrada;
  const referencia = doc(db, 'usuarios', uid, 'mi_lista', id);
  const limite = Date.now() + 15000;
  const operacion = runTransaction(db, async transaction => {
    if (Date.now() >= limite) throw new Error('Se agotó el tiempo de espera. Actualiza tu lista antes de reintentar.');
    const existente = await transaction.get(referencia);
    if (existente.exists()) return false;
    if (Date.now() >= limite) throw new Error('Se agotó el tiempo de espera. Actualiza tu lista antes de reintentar.');
    transaction.set(referencia, { ...datos, agregadoEn: serverTimestamp(), actualizadoEn: serverTimestamp() });
    return true;
  }, { maxAttempts: 3 });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([operacion, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('No se pudo confirmar el guardado a tiempo. Revisa Mi lista antes de reintentar; la operación podría completarse.')), 15000);
    })]);
  } finally { if (timer) clearTimeout(timer); }
  // El timeout no cancela una operación enviada: el listener reconcilia el resultado.
}

async function modificar(uid: string, id: string, cambios: import('../types').EdicionEntrada | null): Promise<void> {
  if (!/^(movie|tv)_[1-9][0-9]*$/.test(id)) throw new Error('La entrada no es válida.');
  const db = base(uid);
  const referencia = doc(db, 'usuarios', uid, 'mi_lista', id);
  const limite = Date.now() + 15000;
  const operacion = runTransaction(db, async transaction => {
    if (Date.now() >= limite) throw new Error('Se agotó el tiempo de espera. Revisa tu lista antes de reintentar.');
    const actual = await transaction.get(referencia);
    if (!actual.exists()) {
      if (cambios === null) return;
      throw new Error('Esta entrada ya no está en tu lista.');
    }
    if (Date.now() >= limite) throw new Error('Se agotó el tiempo de espera. Revisa tu lista antes de reintentar.');
    if (cambios === null) transaction.delete(referencia);
    else {
      const anterior = leerEntrada(id, actual.data());
      const accionFecha = accionFechaVisionado(anterior.estado, cambios.estado);
      const actualizacion: Record<string, unknown> = { ...cambios, actualizadoEn: serverTimestamp() };
      if (accionFecha === 'server-timestamp') actualizacion.vistaEn = serverTimestamp();
      if (accionFecha === 'limpiar') actualizacion.vistaEn = null;
      transaction.update(referencia, actualizacion);
    }
  }, { maxAttempts: 3 });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([operacion, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('No se pudo confirmar el cambio a tiempo. Revisa Mi lista antes de reintentar; podría completarse.')), 15000);
    })]);
  } finally { if (timer) clearTimeout(timer); }
}
export function actualizar(uid: string, id: string, datos: import('../types').EdicionEntrada): Promise<void> {
  return modificar(uid, id, validarEdicion(datos));
}
export function eliminar(uid: string, id: string): Promise<void> { return modificar(uid, id, null); }

export async function obtenerListaConfirmada(uid: string): Promise<ItemLista[]> {
  const db = base(uid);
  const snapshot = await getDocsFromServer(collection(db, 'usuarios', uid, 'mi_lista'));
  return snapshot.docs
    .map((documento) => leerEntrada(documento.id, documento.data()))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
}

export interface ResultadoMigracionFechas { migradas: number; pendientes: number }

export async function migrarFechasAntiguas(uid: string): Promise<ResultadoMigracionFechas> {
  const db = base(uid);
  const snapshot = await getDocsFromServer(collection(db, 'usuarios', uid, 'mi_lista'));
  let migradas = 0;
  let pendientes = 0;

  for (const documento of snapshot.docs) {
    const datos = documento.data();
    if (datos.estado !== 'vista' || datos.vistaEn instanceof Timestamp) continue;
    if (datos.vistaEn !== null && datos.vistaEn !== undefined) continue;
    if (!(datos.actualizadoEn instanceof Timestamp)) {
      pendientes += 1;
      continue;
    }
    const referencia = documento.ref;
    const migrada = await conLimite(runTransaction(db, async (transaction) => {
      const actual = await transaction.get(referencia);
      if (!actual.exists()) return false;
      const actualDatos = actual.data();
      if (actualDatos.estado !== 'vista' || actualDatos.vistaEn instanceof Timestamp) return false;
      if (actualDatos.vistaEn !== null && actualDatos.vistaEn !== undefined) return false;
      if (!(actualDatos.actualizadoEn instanceof Timestamp)) return false;
      transaction.update(referencia, {
        vistaEn: actualDatos.actualizadoEn,
        actualizadoEn: serverTimestamp(),
      });
      return true;
    }), 'La migración de fechas tardó demasiado. Conéctate e inténtalo de nuevo.');
    if (migrada) migradas += 1;
    else pendientes += 1;
  }
  return { migradas, pendientes };
}

export async function guardarMetadatosAnuales(
  uid: string,
  id: string,
  metadatos: Pick<import('../types').DetalleObra, 'generos' | 'duracionMin' | 'directores'>,
): Promise<void> {
  if (!/^(movie|tv)_[1-9][0-9]*$/.test(id)) throw new Error('La entrada no es válida.');
  if (!Array.isArray(metadatos.generos) || metadatos.generos.length > 10 || metadatos.generos.some((item) => typeof item !== 'string' || !item.trim())) throw new Error('Los géneros recibidos no son válidos.');
  if (!Array.isArray(metadatos.directores) || metadatos.directores.length > 10 || metadatos.directores.some((item) => typeof item !== 'string' || !item.trim())) throw new Error('Los directores recibidos no son válidos.');
  if (metadatos.duracionMin !== null && (!Number.isInteger(metadatos.duracionMin) || metadatos.duracionMin <= 0 || metadatos.duracionMin > 1000)) throw new Error('La duración recibida no es válida.');
  const db = base(uid);
  const referencia = doc(db, 'usuarios', uid, 'mi_lista', id);
  await conLimite(runTransaction(db, async (transaction) => {
    const actual = await transaction.get(referencia);
    if (!actual.exists()) throw new Error('Esta entrada ya no está en tu lista.');
    const actualDatos = leerEntrada(id, actual.data());
    if (actualDatos.estado !== 'vista') throw new Error('Solo se completan metadatos de obras vistas.');
    const generos = metadatos.generos.length > 0 ? metadatos.generos : actualDatos.generos ?? [];
    const directores = metadatos.directores.length > 0 ? metadatos.directores : actualDatos.directores ?? [];
    const duracionMin = metadatos.duracionMin ?? actualDatos.duracionMin ?? null;
    transaction.update(referencia, {
      generos: generos.map((item) => item.trim()),
      duracionMin: id.startsWith('movie_') ? duracionMin : null,
      directores: id.startsWith('movie_') ? directores.map((item) => item.trim()) : [],
      actualizadoEn: serverTimestamp(),
    });
  }), 'No se pudieron guardar los datos de TMDB a tiempo. Revisa tu conexión.');
}

