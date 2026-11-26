# Spec 01 — Mi año en cine

**Estado:** lista para revisión test-first; cinco puntos abiertos resueltos por el estudiante.  
**Épica:** Mi año en cine.  
**Referencias:** [PRD](../prd/EPICA-MI-ANIO.md), [backlog](../backlog/EPICA-MI-ANIO.md), [auditoría inicial](../AUDITORIA.md), [sistema de diseño](../../DESIGN.md).

## 1. Objetivo y alcance

Agregar una pestaña privada que resuma las películas y series marcadas como vistas durante el año elegido. La pantalla muestra conteos, películas y series, horas de películas, géneros y directores más vistos, actividad mensual y la obra mejor calificada. Incluye selector de año y estados de carga, vacío, error, datos incompletos y sin conexión.

La obra sigue guardándose en `usuarios/{uid}/mi_lista/{itemId}`. Se amplían el modelo y las reglas para incluir fecha de visionado y metadatos de TMDB, manteniendo compatibles las entradas heredadas. Los cálculos se implementan en funciones puras antes de integrar Firebase o UI.

## 2. Fuera de alcance

- Historial de revisiones de una misma obra; cada entrada cuenta una vez.
- Compartir o publicar resúmenes, analítica externa, cambios de autenticación o nueva ruta de Firestore.
- Librerías de gráficas; las barras mensuales se construyen con componentes nativos `View`.
- Migrar el historial o completar TMDB sin conexión.
- Cambiar reglas D1–D13 sin modificar primero el PRD y el criterio correspondiente.

## 3. Capas y responsabilidades

| Capa                                                                | Cambio propuesto                                                     | Responsabilidad                                                                      |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `src/types/index.ts`                                                | Ampliar `ItemLista`, `DetalleObra` y tipos de resultado del resumen  | Contratos TypeScript; campos nuevos pueden faltar en documentos antiguos             |
| `src/dominio/resumenAnual.ts`                                       | Crear `aniosDisponibles` y `resumenAnual`                            | Cálculos puros; sin Firebase, UI, lectura del reloj ni estado global                 |
| `src/services/tmdbService.ts`                                       | Normalizar géneros, duración y dirección                             | Obtener detalle en español usando `append_to_response=credits`                       |
| `src/services/listaService.ts`                                      | Ampliar alta/edición y añadir migración y completado de datos        | Escrituras del propietario con marcas de servidor; actualizar solo campos permitidos |
| `src/services/cacheService.ts` y `src/context/CarteleraContext.tsx` | Reutilizar caché y acciones existentes; añadir estado/progreso anual | Mantener Firestore, estado de contexto y copia AsyncStorage coherentes               |
| `src/screens/Inicio.tsx`                                            | Agregar pestaña `Mi año`                                             | Navegación a la nueva pantalla                                                       |
| `src/screens/MiAnio.tsx` y componentes                              | Crear resumen, selector, tarjetas, barras y estados                  | Presentación; consume contexto/servicios y tokens de `src/tema/`                     |
| `firestore.rules`                                                   | Permitir y validar campos nuevos de forma compatible                 | Conservar aislamiento por UID y validar las reglas de negocio en servidor            |

No se agregan dependencias de interfaz ni de gráficas. Las pantallas no llaman directamente a Firebase o TMDB.

## 4. Modelo de datos

Ruta: `usuarios/{uid}/mi_lista/{itemId}`. `itemId` mantiene la forma `${tipo}_${tmdbId}`.

| Campo         | Tipo Firestore           | Tipo en app                                                      | Regla                                                                    |
| ------------- | ------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `vistaEn`     | timestamp o `null`       | milisegundos UTC o `null`; opcional al leer documentos heredados | Se asigna con hora del servidor al entrar en `vista`; se limpia al salir |
| `generos`     | lista de textos          | `string[]`                                                       | Nombres de TMDB en español; máximo 10                                    |
| `duracionMin` | entero positivo o `null` | `number \| null`                                                 | Solo películas; entre 1 y 1000 cuando está presente                      |
| `directores`  | lista de textos          | `string[]`                                                       | Solo películas; máximo 10; series usan `[]`                              |

Los campos nuevos se escriben en altas nuevas. En lectura, `vistaEn`, `generos`, `duracionMin` y `directores` pueden faltar en documentos previos; no se asume que la ausencia sea equivalente a una migración completada. `ItemLista` conserva suficiente información para detectar campos ausentes. La normalización no modifica datos personales.

En series, `duracionMin` se persiste como `null` y `directores` como `[]`. Si TMDB no entrega metadatos válidos al agregar, se usan valores vacíos compatibles con el esquema y el resumen puede marcarlos como incompletos.

## 5. Servicio TMDB

`obtenerDetalle(tipo, id)` ya consulta el detalle con `append_to_response=credits`; su normalizador se amplía para devolver:

- `generos`: nombres recibidos en español, únicos y limitados a 10.
- `duracionMin`: `runtime` de película como entero positivo; `null` para series o dato ausente.
- `directores`: nombres únicos de `credits.crew` cuyo `job` sea `Director`, limitados a 10; `[]` para series.

La petición conserva `language=es-ES`, la validación de respuestas externas desde `unknown` y el manejo visible de error. La pantalla de detalle pasa estos metadatos al servicio de alta; el servicio no vuelve a consultar TMDB si ya los recibió.

Para obras históricas se usa el mismo normalizador. La finalización se ejecuta una obra a la vez, en orden estable, y publica progreso `procesadas/total`. Un fallo por obra queda aislado, no elimina la obra del total y no detiene el resto de la cola.

## 6. Fecha de visionado y compatibilidad

### Transición (D1)

`listaService.actualizar` compara el estado guardado con el nuevo. Cuando pasa de un estado distinto de `vista` a `vista`, escribe `vistaEn: serverTimestamp()`. Al salir de `vista`, escribe `vistaEn: null`. Una edición que no cambia el estado conserva `vistaEn` sin tocarla. Si vuelve a `vista`, recibe una hora nueva del servidor.

### Migración heredada (D2)

Al abrir el resumen con conexión, consultar entradas `vista` sin el campo `vistaEn`. Si `actualizadoEn` es un timestamp válido, completar `vistaEn` con ese valor una sola vez. Las mutaciones son incrementales y no tocan calificación, comentario, estado ni `agregadoEn`. Sin conexión, no migrar.

Los documentos antiguos sin metadatos nuevos siguen pasando validación durante una actualización. La regla usa valores por defecto al comprobar campos opcionales; conserva `hasAll` para campos base y `hasOnly` para rechazar campos desconocidos.

## 7. Reglas de Firestore

Mantener el chequeo de propietario `request.auth.uid == uid`, lectura/borrado exclusivo del propietario y validación del ID compuesto. `esItemValido` acepta campos heredados ausentes y, si aparecen, valida:

- `vistaEn == null`, o timestamp con `estado == 'vista'`;
- `generos` lista de hasta 10 elementos;
- `duracionMin == null` o entero entre 1 y 1000;
- `directores` lista de hasta 10 elementos.

Las altas nuevas incluyen `vistaEn: null` y los tres campos de metadatos. Las actualizaciones solo pueden cambiar campos personales autorizados, `vistaEn`, metadatos permitidos y `actualizadoEn`; nunca identidad de obra o `agregadoEn`. La condición de transición exige marca de servidor cuando se pasa a `vista` y `null` al salir. La migración y completado de metadatos tampoco pueden modificar campos personales.

La verificación del emulador debe cubrir acceso ajeno, documento heredado, nuevos valores válidos, duración negativa y campos/tipos inválidos, además de D1 y metadatos.

## 8. Dominio puro

Archivo propuesto: `src/dominio/resumenAnual.ts`.

```ts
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
  obrasPorMes: number[]; // 12 posiciones, enero en índice 0
  mesTop: number | null;
  destacada: ItemLista | null;
}

export function aniosDisponibles(
  items: ItemLista[],
  anioActual: number,
  zonaHoraria: string,
): number[];

export function resumenAnual(items: ItemLista[], anio: number, zonaHoraria: string): ResumenAnual;
```

Las funciones reciben explícitamente año actual y zona horaria del dispositivo; no leen el reloj ni la zona del proceso por sí solas. `vistaEn` es una fecha UTC normalizada por el servicio y se clasifica por año/mes calendario local usando la zona recibida.

Reglas deterministas:

1. Solo se consideran obras `vista` con fecha utilizable del año solicitado; cada `itemId` cuenta una vez.
2. El selector incluye los años con obras fechadas y el año actual, de más reciente a más antiguo.
3. Las horas suman minutos de películas / 60 y se redondean a un decimal; series no suman. Se cuenta aparte película sin duración.
4. Cada obra suma una vez por género y película una vez por director único. El desempate es cantidad de obras, promedio de calificación personal sobre las obras calificadas, y nombre alfabético español. Sin calificaciones, el candidato pierde contra uno con promedio.
5. El arreglo mensual siempre tiene 12 valores; si empatan, gana el último mes con el máximo.
6. La obra destacada es la calificación personal más alta; empate por `vistaEn` más reciente. Si no hay calificaciones, es `null`.
7. Los elementos con metadatos incompletos no desaparecen del total. `obrasSinDatos` cuenta cada obra del año a la que le falte algún metadato necesario para su tipo; los metadatos disponibles sí participan en sus métricas. Las entradas vistas sin fecha utilizable se cuentan en `obrasFechaPendiente`, se muestran aparte y se excluyen de los totales anuales.

## 9. Contexto, caché y modo sin conexión

El contexto conserva la lista por usuario y añade estado de carga/progreso del resumen. El servicio escucha la misma subcolección. Las mutaciones exitosas actualizan el contexto y la copia de AsyncStorage con el patrón existente.

Con conexión: mostrar resumen de la lista recibida; ejecutar migración D2 y completar metadatos faltantes del año elegido, una por una, actualizando progreso. Las escrituras tienen límite temporal y los fallos permiten reintento.

Sin conexión: calcular desde la última copia de AsyncStorage y mostrar aviso visible. No solicitar TMDB, no completar metadatos y no migrar fechas. Las entradas heredadas sin `vistaEn` se muestran aparte como fecha pendiente y no entran en el total del año.

## 10. Interfaz y diseño aprobado

Agregar pestaña `Mi año` al navegador inferior de `Inicio.tsx`. La pantalla sigue `DESIGN.md` y tokens de `src/tema/`: carbón profundo, paneles HUD, acento verde fósforo y estados diferenciados por símbolo, texto y color. Mantener posters como contenido, atribución TMDB menos prominente que la marca, texto base mínimo 16 px y áreas táctiles ≥44 px.

La pantalla muestra selector de año, total y desglose, horas, género, director, barras de enero a diciembre, obra destacada, progreso, datos incompletos y cantidad de fechas pendientes. Estados visibles:

- carga: indicador y mensaje;
- vacío: explicación y acción `Ir a Mi lista`;
- error: causa comprensible y reintento;
- incompleto: número de obras sin datos;
- sin conexión: aviso y resumen desde caché;
- sin calificaciones o sin directores: mensaje específico en la tarjeta correspondiente.

## 11. Secuencia test-first y tickets

1. **A2-T1 — pruebas de dominio:** crear primero los casos de `aniosDisponibles` y `resumenAnual`, incluidos `obrasFechaPendiente` y zona horaria explícita; commit `test:` con los fallos esperados antes de implementación.
2. **A2-T1 — dominio:** implementar hasta que los casos puros pasen.
3. **A1-T1 / A2-T2 — modelo y alta:** ampliar tipos, normalización TMDB, alta y transición de fecha.
4. **A4-T1 / A4-T2 — migración y reglas:** compatibilidad heredada, migración idempotente, metadatos y pruebas del emulador.
5. **A2-T3 / A5-T1 — completar datos:** cola secuencial con progreso y fallos por obra.
6. **A3-T1 / A2-T4 / A5-T2 — interfaz:** pestaña, resumen, selector, estados y verificación humana.
7. **Paso 15 — tokens:** crear `src/tema/` con los valores de `DESIGN.md` antes de migrar pantallas existentes y hacer pasar el sensor de colores.

Antes de cada commit de código ejecutar `npm test` y `npx tsc --noEmit`. `npm test` incluye las pruebas del dominio y el sensor visual de colores; `npm run test:design` permite ejecutar ese sensor de forma aislada.

## 12. Criterio → verificación

| Criterio              | Verificación asignada                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CA-A1 / D1            | Vitest: entrar, salir y volver a `vista`; editar comentario/calificación conserva fecha. Emulator: marca servidor.                                           |
| CA-A2 / D3            | Vitest: límites de año local, obra única y zona horaria explícita.                                                                                           |
| CA-A3 / D5            | Vitest con fixtures movie/tv: géneros, runtime, directores y topes de 10; documento Firestore.                                                               |
| CA-A4 / D6            | Test de servicio: cola secuencial, fallo aislado y total conservado; inspección de progreso en iPhone.                                                       |
| CA-A5 / D7            | Vitest: suma, redondeo a un decimal, series y películas sin duración.                                                                                        |
| CA-A6 / D8            | Vitest: cantidad, promedio, sin calificar y desempate alfabético español.                                                                                    |
| CA-A7 / D9            | Vitest: directores únicos de películas y desempates; caso sin director.                                                                                      |
| CA-A8 / D10           | Vitest: 12 meses y empate hacia mes más reciente.                                                                                                            |
| CA-A9 / D11           | Vitest: calificación, empate por fecha y lista sin calificadas.                                                                                              |
| CA-A10 / D12          | iPhone/Expo Go: año vacío y botón `Ir a Mi lista`.                                                                                                           |
| CA-A11 / D4           | Vitest: años ordenados, actual incluido y seleccionado al abrir; revisar en teléfono.                                                                        |
| CA-A12 / D2           | Test de migración idempotente y Firestore emulator; comparación de campos personales.                                                                        |
| CA-A13 / D5–D6        | Test de campos heredados y escritura incremental; fallo TMDB conserva fecha/total.                                                                           |
| CA-A14 / D6           | Test de progreso en orden y fallo intermedio; provocar error de red en teléfono.                                                                             |
| CA-A15 / D13          | iPhone en modo avión: caché visible, aviso y ausencia de migración/solicitudes.                                                                              |
| CA-A16                | Recorrido de carga, error, vacío, incompleto y offline; registrar resultado real en `docs/VERIFICACION.md`.                                                  |
| Resoluciones 1, 3 y 5 | Vitest: fecha pendiente excluida del año y fecha límite reinterpretada con la zona horaria explícita; iPhone offline: fecha pendiente visible.               |
| Resoluciones 2 y 4    | Vitest de agregación/servicio: campos parciales cuentan como incompletos y los presentes se aprovechan; fallo TMDB posterior a migración conserva `vistaEn`. |

## 13. Resoluciones incorporadas del PRD

Las cinco propuestas se aprobaron el 2026-11-26 y ya se registraron en el PRD:

1. Sin fecha válida, la obra se muestra aparte como `fecha pendiente` y no cuenta en años.
2. Una obra del año cuenta como incompleta si le falta cualquier metadato requerido para su tipo; usa los datos válidos que sí recibió.
3. La regla de fecha pendiente se aplica también a la copia offline; no se migran datos sin conexión.
4. Un fallo de TMDB no revierte una fecha migrada con éxito.
5. La clasificación anual usa la zona horaria local actual del teléfono; un cambio de zona puede reclasificar fechas cercanas al límite de año/mes.

No quedan decisiones abiertas de producto que bloqueen las pruebas de dominio. El estudiante revisa esta spec antes de autorizar la implementación.
