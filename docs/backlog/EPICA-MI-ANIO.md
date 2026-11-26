# Backlog — Épica Mi año en cine

**Estado:** criterios refinados para revisión. Cada criterio identifica una comprobación automatizada o una acción reproducible en Expo Go.

## Épica

Como usuario de Mi Cartelera, quiero consultar un resumen del año en el que vi películas y series, para entender mi actividad y recordar mis obras favoritas.

**Definition of Done de la épica:** PRD y spec vigentes; pruebas unitarias del dominio pasan; reglas Firestore y modelo admiten documentos antiguos y nuevos; las cinco historias cumplen sus criterios; estados de pantalla y accesibilidad están verificados en iPhone; sin claves en Git; README, bitácora de IA, verificación manual y auditoría final actualizados.

## HU-A.1 — Recordar cuándo vi cada obra

**Como** usuario, **quiero** que la app recuerde cuándo una obra pasó a vista, **para** que aparezca en el año correcto.

### Criterios de aceptación

**CA-A1 / D1 — transición de estado**

- **DADO** que una obra no está en estado `vista` y tiene una fecha anterior o nula
- **CUANDO** la marco como `vista` y guardo el cambio
- **ENTONCES** `vistaEn` se guarda con la hora del servidor
- **Y** si luego la cambio a otro estado, `vistaEn` queda en `null`
- **Y** si vuelve a `vista`, se guarda la fecha nueva
- **Y** editar comentario o calificación no cambia la fecha existente

**Verificación:** test de dominio/modelo para transiciones; lectura del documento Firestore tras los cambios en el teléfono.

### Tickets

- **A1-T1 — Fecha de visionado:** detectar transición; escribir `serverTimestamp` o `null`; dejar intacta la fecha en ediciones que no cambian estado. **DoD:** transiciones cubiertas por test y reglas.

## HU-A.2 — Ver mi resumen del año

**Como** usuario, **quiero** ver un resumen de mis obras vistas, **para** reconocer mis hábitos de cine y series.

### Criterios de aceptación

**CA-A2 / D3 — año local y conteo único**

- **DADO** un conjunto de obras con `vistaEn` y un año de consulta
- **CUANDO** calculo el resumen
- **ENTONCES** cada obra aparece una sola vez en el año calendario local de `vistaEn`
- **Y** no se vuelve a contar por visionados repetidos

**Verificación:** test puro con fechas cercanas al cambio de año y zona local inyectada/configurada en el caso; comprobar que el resumen no duplica IDs.

**CA-A3 / D5 — metadatos al agregar**

- **DADO** que una obra nueva tiene género, duración y créditos disponibles en TMDB
- **CUANDO** se agrega a Mi lista
- **ENTONCES** se guardan hasta 10 géneros en español, duración en minutos para una película, y hasta 10 directores de película
- **Y** una serie se guarda con `duracionMin: null` y `directores: []`

**Verificación:** test del servicio/modelo con fixtures de película y serie y lectura del documento en Firestore.

**CA-A4 / D6 — completar datos antiguos en orden**

- **DADO** un año con obras vistas que carecen de metadatos TMDB
- **CUANDO** abro el resumen con conexión
- **ENTONCES** se consultan una por una, se muestra el progreso y se guardan los metadatos encontrados
- **Y** una consulta fallida no quita esa obra del total
- **Y** se informa cuántas obras quedaron sin datos

**Verificación:** test del servicio con éxitos y un fallo simulado; revisión del progreso y aviso en el teléfono.

**CA-A5 / D7 — horas y películas sin duración**

- **DADO** películas vistas con duraciones y series vistas
- **CUANDO** se calcula el resumen
- **ENTONCES** las películas aportan minutos convertidos a horas y redondeados a un decimal
- **Y** las series no aportan horas
- **Y** se indica cuántas películas vistas no tenían duración

**Verificación:** test puro con minutos que redondean hacia arriba/abajo, películas sin duración y series.

**CA-A6 / D8 — género principal y desempates**

- **DADO** géneros asociados a las obras del año
- **CUANDO** varios géneros empatan en número de obras
- **ENTONCES** gana el de mayor promedio de calificaciones personales de las obras calificadas
- **Y** un género sin calificaciones pierde ante uno con promedio
- **Y** si persiste el empate, gana el nombre que va primero alfabéticamente

**Verificación:** tests puros por cantidad, promedio, grupo sin calificar y desempate alfabético.

**CA-A7 / D9 — director principal**

- **DADO** películas vistas con varios directores y sus calificaciones personales
- **CUANDO** se calcula el director más visto
- **ENTONCES** cada director suma una vez por película y se aplican los desempates de D8
- **Y** si no hay directores disponibles, se informa que faltan datos suficientes

**Verificación:** tests puros para conteo, empate por promedio, desempate alfabético y ningún director.

**CA-A8 / D10 — actividad mensual**

- **DADO** las obras vistas en un año
- **CUANDO** se calcula la actividad mensual
- **ENTONCES** se entregan doce valores, incluso meses en cero
- **Y** si empatan los meses, el mes más reciente es el más activo

**Verificación:** test puro para longitud, posiciones de enero/diciembre y empate.

**CA-A9 / D11 — obra destacada**

- **DADO** obras vistas con calificación personal
- **CUANDO** hay una mayor calificación, o varias empatadas
- **ENTONCES** gana la mayor calificación y el empate se resuelve por `vistaEn` más reciente
- **Y** si ninguna tiene calificación, la interfaz invita a calificar una obra

**Verificación:** test puro de nota máxima, empate por fecha y sin calificadas; comprobación visual del mensaje.

**CA-A10 / D12 — año vacío**

- **DADO** un año sin obras vistas
- **CUANDO** selecciono ese año
- **ENTONCES** aparece un estado vacío que explica la situación y un botón “Ir a Mi lista”

**Verificación:** navegación manual en Expo Go hacia Mi lista.

### Tickets

- **A2-T1 — Dominio del resumen:** implementar `aniosDisponibles` y `resumenAnual` puros después de tests. **DoD:** criterios D3, D7–D11 cubiertos por Vitest; año actual recibido como parámetro.
- **A2-T2 — Servicio TMDB:** guardar géneros, duración y directores al agregar. **DoD:** películas y series cubiertas con fixtures; límites de 10.
- **A2-T3 — Completar metadatos heredados:** procesar en serie con progreso y fallos por elemento. **DoD:** errores no eliminan conteo; política de reintento especificada.
- **A2-T4 — Resumen visual:** total, desglose película/serie, horas, tarjetas de género/director, barras mensuales y obra destacada. **DoD:** datos accesibles y estados completos según DESIGN.md.

## HU-A.3 — Cambiar de año

**Como** usuario, **quiero** seleccionar otro año disponible, **para** comparar mis resúmenes.

### Criterios de aceptación

**CA-A11 / D4 — años disponibles y selección inicial**

- **DADO** obras con al menos una fecha `vistaEn` y el año actual proporcionado por la app
- **CUANDO** abro Mi año en cine
- **ENTONCES** el selector contiene años con obras vistas y también el año actual, del más reciente al más antiguo
- **Y** comienza seleccionado el año actual, incluso si está vacío

**Verificación:** test puro con años repetidos, lista vacía y año actual no presente; revisar selector en teléfono.

### Tickets

- **A3-T1 — Selector anual:** conectar años disponibles y selección actual. **DoD:** orden y estado inicial cubiertos por test y por revisión en iPhone.

## HU-A.4 — Incluir obras vistas antes de la épica

**Como** usuario, **quiero** incluir en el resumen mis obras que ya estaban marcadas como vistas, **para** conservar mi historial anterior.

### Criterios de aceptación

**CA-A12 / D2 — migración de fechas antigua**

- **DADO** una entrada antigua en estado `vista` sin `vistaEn` y con `actualizadoEn` válido
- **CUANDO** abro Mi año en cine con conexión
- **ENTONCES** la entrada recibe `vistaEn = actualizadoEn` en Firestore una sola vez
- **Y** no se alteran estado, calificación, comentario ni `agregadoEn`

**Verificación:** prueba de migración con datos antiguos y comparación de campos antes/después en emulador; comprobar documento legado en consola.

**CA-A13 / D5–D6 — completar metadatos históricos**

- **DADO** una obra vista antes de la épica, del año elegido, sin campos nuevos
- **CUANDO** se completa desde TMDB con conexión
- **ENTONCES** se escriben géneros, duración y directores válidos sin perder datos personales
- **Y** si TMDB falla, la obra conserva su fecha y sigue contando en el total

**Verificación:** tests de lectura de campos heredados, escritura incremental y error TMDB; comprobación de una entrada en Firestore.

### Tickets

- **A4-T1 — Migración idempotente de `vistaEn`:** actualizar solo fecha ausente y estado `vista`. **DoD:** no volver a mover fechas en una segunda apertura; fallo visible y recuperable.
- **A4-T2 — Compatibilidad de reglas/modelo:** aceptar campos opcionales antiguos y nuevos valores válidos, sin abrir campos desconocidos. **DoD:** tests del emulador para documentos antiguos, válidos e inválidos; aislamiento entre usuarios intacto.

## HU-A.5 — Entender estados incompletos y sin conexión

**Como** usuario, **quiero** distinguir una carga, un error, un año vacío, los datos faltantes y el modo sin conexión, **para** saber qué muestra el resumen y qué puedo hacer.

### Criterios de aceptación

**CA-A14 / D6 — progreso y fallo parcial**

- **DADO** que al menos una obra necesita datos TMDB
- **CUANDO** una consulta termina correctamente o falla
- **ENTONCES** se actualiza el progreso de una en una
- **Y** un fallo no borra los demás resultados y se muestra el total de obras sin datos al terminar

**Verificación:** test del coordinador con orden secuencial y fallo intermedio; probar error de red en el teléfono.

**CA-A15 / D13 — resumen offline desde caché**

- **DADO** que existe una copia local de la lista y el dispositivo no tiene conexión
- **CUANDO** abro el resumen
- **ENTONCES** se calcula con esa copia y aparece un aviso de modo sin conexión
- **Y** no se migran fechas ni se piden datos TMDB

**Verificación:** cargar resumen, activar modo avión y volver a abrir la pestaña; confirmar que el aviso aparece y no se disparan escrituras/consultas.

**CA-A16 / estados de pantalla**

- **DADO** que la lista, TMDB o la red responden cargando, error, vacío o parcialmente
- **CUANDO** se presenta Mi año en cine
- **ENTONCES** cada estado tiene texto comprensible y una acción de recuperación apropiada, sin confundir error con año vacío

**Verificación:** recorrido manual de carga, error, vacío, incompleto y sin conexión siguiendo `docs/VERIFICACION.md`.

### Tickets

- **A5-T1 — Estados del resumen:** mensajes de carga, error, vacío, faltantes y offline. **DoD:** cada estado asociado a un caso de prueba o paso manual.
- **A5-T2 — Verificación humana:** documentar acciones esperadas y resultado obtenido en iPhone. **DoD:** última columna llenada por el estudiante; el agente no inventa resultados.

## Criterios complementarios aprobados

**CA-A17 — Fecha pendiente y zona horaria**

- **DADO** una obra en estado `vista` que no tiene `vistaEn` ni un `actualizadoEn` válido
- **CUANDO** consulto el resumen con conexión o desde la caché sin conexión
- **ENTONCES** se muestra como fecha pendiente y se excluye de los totales de cualquier año
- **Y** una obra con `vistaEn` se asigna al año y mes según la zona horaria local actual del teléfono

**Verificación:** Vitest con obra sin fecha y con marcas cercanas al cambio de año; revisión manual de la etiqueta de fecha pendiente en el teléfono.

**CA-A18 — Metadatos parciales y fallo tras migrar fecha**

- **DADO** una obra del año a la que le faltan metadatos requeridos para su tipo, o cuya consulta TMDB falló
- **CUANDO** se completa el resumen
- **ENTONCES** la obra cuenta como incompleta, conserva su lugar en el total y aporta los metadatos válidos disponibles a sus métricas
- **Y** si `vistaEn` ya se migró antes del fallo TMDB, la fecha permanece guardada

**Verificación:** Vitest del servicio y el agregador con datos parciales y fallo de consulta; comprobar el documento tras una migración exitosa seguida de un fallo TMDB.

**Ticket complementario:** incluir CA-A17 y CA-A18 en los tests-first del dominio/servicios y en `docs/VERIFICACION.md`.

## Cobertura D1–D13

| Decisión | Criterio       |
| -------- | -------------- |
| D1       | CA-A1          |
| D2       | CA-A12         |
| D3       | CA-A2          |
| D4       | CA-A11         |
| D5       | CA-A3          |
| D6       | CA-A4 y CA-A14 |
| D7       | CA-A5          |
| D8       | CA-A6          |
| D9       | CA-A7          |
| D10      | CA-A8          |
| D11      | CA-A9          |
| D12      | CA-A10         |
| D13      | CA-A15         |
