import { necesitaMetadatosAnuales, obrasEnAnio, resumenAnual, type ItemResumenAnual } from '../dominio/resumenAnual';
import { obtenerDetalle } from './tmdbService';
import { guardarMetadatosAnuales, migrarFechasAntiguas, obtenerListaConfirmada } from './listaService';

export interface ProgresoMetadatos { procesadas: number; total: number }
export interface ResultadoMetadatos extends ProgresoMetadatos { fallidas: number }
export interface ResultadoPreparacionAnual {
  items: ItemResumenAnual[];
  sinConexion: boolean;
  migradas: number;
  fechasPendientes: number;
  metadatos: ResultadoMetadatos;
}

export async function completarMetadatosAnuales(
  uid: string,
  obras: ItemResumenAnual[],
  informarProgreso?: (progreso: ProgresoMetadatos) => void,
): Promise<ResultadoMetadatos> {
  const objetivo = obras.filter((obra) => obra.estado === 'vista' && necesitaMetadatosAnuales(obra));
  let procesadas = 0;
  let fallidas = 0;
  informarProgreso?.({ procesadas, total: objetivo.length });

  for (const obra of objetivo) {
    try {
      const detalle = await obtenerDetalle(obra.tipo, obra.tmdbId);
      await guardarMetadatosAnuales(uid, obra.id, {
        generos: detalle.generos,
        duracionMin: detalle.duracionMin,
        directores: detalle.directores,
      });
    } catch {
      fallidas += 1;
    }
    procesadas += 1;
    informarProgreso?.({ procesadas, total: objetivo.length });
  }
  return { procesadas, total: objetivo.length, fallidas };
}

export async function prepararResumenAnual(
  uid: string,
  anio: number,
  zonaHoraria: string,
  informarProgreso?: (progreso: ProgresoMetadatos) => void,
): Promise<ResultadoPreparacionAnual> {
  const migracion = await migrarFechasAntiguas(uid);
  const listaMigrada = await obtenerListaConfirmada(uid);
  const obrasDelAnio = obrasEnAnio(listaMigrada, anio, zonaHoraria);
  const metadatos = await completarMetadatosAnuales(uid, obrasDelAnio, informarProgreso);
  const items = await obtenerListaConfirmada(uid);
  const fechasPendientes = resumenAnual(items, anio, zonaHoraria).obrasFechaPendiente;
  return { items, sinConexion: false, migradas: migracion.migradas, fechasPendientes, metadatos };
}
