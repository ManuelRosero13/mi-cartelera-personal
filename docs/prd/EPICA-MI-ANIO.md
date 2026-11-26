# PRD — Épica Mi año en cine

## Estado y alcance

- **Producto:** Mi Cartelera Personal, app móvil Expo con React Native, TypeScript, Firebase Auth, Firestore, TMDB y AsyncStorage.
- **Épica:** agregar una pestaña **Mi año en cine** para consultar las obras vistas durante un año calendario.
- **Usuarios:** personas con una cuenta de Mi Cartelera que organizan su lista privada.
- **Objetivo:** resumir el historial anual sin perder ni volver a contar obras, incluyendo las entradas creadas antes de esta épica.
- **Versión:** borrador para revisión antes de la spec y el código.

## Resultado esperado

Desde una nueva pestaña accesible, una persona puede elegir un año y consultar el total de obras vistas, películas y series, horas de películas, géneros y directores más vistos, actividad mensual y obra mejor calificada. La pantalla informa cuando faltan datos o conexión. Las fechas y metadatos nuevos se guardan en la subcolección privada existente `usuarios/{uid}/mi_lista/{itemId}`.

## Historias incluidas

- **HU-A.1:** registrar cuándo una obra pasa a vista y borrar esa fecha si deja de estar vista.
- **HU-A.2:** ver el resumen de un año.
- **HU-A.3:** cambiar entre años disponibles.
- **HU-A.4:** incluir entradas vistas antes de la épica.
- **HU-A.5:** entender estados vacíos, incompletos, de carga, error y sin conexión.

Los criterios verificables y tickets están en [backlog/EPICA-MI-ANIO.md](../backlog/EPICA-MI-ANIO.md).

## Reglas de negocio acordadas

Estas decisiones son requisitos del cliente y no deben cambiarse en código ni en pruebas sin actualizar este PRD.

| ID  | Decisión                                                                                                                                                                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | `vistaEn` se guarda con `serverTimestamp` al pasar a `vista`. Al salir de `vista` vuelve a `null`; si pasa de nuevo a `vista`, toma la nueva fecha. Editar calificación o comentario no la cambia.                                                          |
| D2  | Al abrir Mi año en cine, las entradas antiguas en `vista` sin `vistaEn` reciben el valor de `actualizadoEn`. La migración ocurre una sola vez y se guarda en Firestore.                                                                                     |
| D3  | El año y mes de una obra corresponden al calendario local del teléfono aplicado a `vistaEn`. Cada obra cuenta una sola vez; no hay revisionados.                                                                                                            |
| D4  | El selector incluye años con al menos una obra vista y el año actual, del más reciente al más antiguo. Inicia en el año actual.                                                                                                                             |
| D5  | Al agregar una obra se guardan `generos` (nombres en español, máximo 10), `duracionMin` (minutos; `null` para series) y `directores` (máximo 10; lista vacía para series).                                                                                  |
| D6  | Al abrir un año se completan, de una en una y con progreso visible, los metadatos TMDB faltantes de sus obras vistas. Una solicitud fallida no elimina la obra del total ni aporta duración, género o director; se indica cuántas obras quedaron sin datos. |
| D7  | Las horas son la suma de minutos de películas dividida para 60 y presentada con un decimal. Series no suman horas. Las películas sin duración se cuentan y se informan.                                                                                     |
| D8  | Cada obra suma uno a cada género. Gana el de mayor cantidad de obras; empate: mayor promedio de calificación personal entre las calificadas; una opción sin calificaciones pierde; persistiendo el empate, orden alfabético.                                |
| D9  | Solo las películas suman a cada director, con el mismo desempate de D8. Si no hay director disponible, se informa que faltan datos suficientes.                                                                                                             |
| D10 | El gráfico mensual incluye los doce meses. El mes con más obras gana; en empate, gana el más reciente.                                                                                                                                                      |
| D11 | La obra destacada tiene la mayor calificación personal; empate: `vistaEn` más reciente. Si no hay obras calificadas, se invita a calificar.                                                                                                                 |
| D12 | Un año sin obras vistas presenta estado vacío y botón para ir a Mi lista.                                                                                                                                                                                   |
| D13 | Sin conexión, el resumen se calcula desde la copia de AsyncStorage y muestra un aviso. No se hacen migraciones ni consultas de metadatos sin conexión.                                                                                                      |

## Datos y compatibilidad

La ruta existente se conserva: `usuarios/{uid}/mi_lista/{itemId}`. Se añaden los campos:

| Campo         | Almacenamiento Firestore   | Modelo TypeScript de la app                                                  | Uso                                                        |
| ------------- | -------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `vistaEn`     | timestamp o `null`         | milisegundos Unix UTC o `null`; los servicios normalizan Firestore Timestamp | Clasificación por año/mes local y empate de obra destacada |
| `generos`     | lista de textos, máximo 10 | `string[]`                                                                   | Agregación del género principal                            |
| `duracionMin` | entero positivo o `null`   | `number \| null`                                                             | Suma de horas para películas                               |
| `directores`  | lista de textos, máximo 10 | `string[]`                                                                   | Agregación del director principal                          |

Los campos pueden faltar en documentos heredados. Las reglas deben leerlos con valores por defecto para no rechazar documentos antiguos durante una actualización; deben seguir rechazando campos desconocidos y valores inválidos.

## Alcance funcional

- Nueva pestaña resumen, selector de año y barras por mes hechas con componentes nativos `View`.
- Funciones puras y deterministas para años disponibles y agregados, sin Firebase, pantallas ni lectura de la hora del sistema.
- Captura del momento de transición a `vista`, limpieza al salir y migración heredada desde `actualizadoEn`.
- Captura de género, duración y directores desde TMDB al agregar; completar datos heredados faltantes con progreso y errores por obra.
- Copia por usuario en AsyncStorage, aviso y comportamiento offline definidos en D13.
- Reglas Firestore actualizadas y pruebas que conserven el aislamiento actual entre cuentas.
- Verificación automática del dominio y verificación humana del flujo en iPhone/Expo Go.

## Fuera de alcance

- Registrar múltiples visionados de la misma obra.
- Compartir el resumen entre cuentas o publicarlo en redes.
- Agregar una API o servicio de analítica externo.
- Incluir las series en las horas de cine.
- Reescribir la autenticación, cambiar la ruta de Firestore o migrar el perfil del usuario.
- Usar una librería de gráficos.

## Calidad y seguridad

- Cálculos de resumen en funciones puras probadas con Vitest; el año actual se pasa como argumento.
- Pantallas sin llamadas directas a Firebase; acceso en `services/`.
- TypeScript estricto, sin `any` injustificados, y estados visibles de carga, error, vacío, sin conexión y datos incompletos.
- Reglas Firestore validan los nuevos campos y conservan el acceso exclusivo por UID.
- Las acciones de transición y migración no sobrescriben los campos personales.
- No leer ni compartir `.env`; las claves públicas de Expo siguen excluidas del repositorio mediante `.env` y `.gitignore`.
- Botones y selector con área táctil de al menos 44 px.

## Puntos abiertos para consultar

1. Si una entrada antigua marcada `vista` no tiene un `actualizadoEn` válido, ¿se debe omitirla y mostrar un aviso o asignar una fecha de respaldo? D2 solo define el caso con `actualizadoEn`.
2. ¿Cuándo se considera una obra “sin datos” para `obrasSinDatos`: cuando falla la petición TMDB completa, o también si la respuesta es correcta pero faltan uno o más metadatos (por ejemplo, duración o director)? D6 distingue el fallo de petición, pero no define respuestas parciales.
3. Sin conexión, una entrada heredada sin `vistaEn` no puede migrarse. ¿Debe omitirse del total hasta conectarse, o mostrarse aparte como pendiente de fecha? D13 prohíbe migrarla offline, pero no determina cómo contarla.
4. Si una migración de fecha sí tiene éxito pero la consulta de TMDB falla, ¿se mantiene la fecha migrada aunque la entrada se marque incompleta? La opción propuesta es conservarla, pero requiere confirmación.
5. ¿Se aceptan cambios manuales de año del dispositivo como criterio para reinterpretar resúmenes anteriores? D3 indica usar la zona local actual; esta consecuencia no está definida.

Estos puntos no bloquean los requisitos explícitos; se consultan antes de fijar el comportamiento definitivo en la spec.

## Aprobación

Este PRD captura D1–D13 de la consigna. El estudiante revisa requisitos, puntos abiertos y backlog antes de autorizar la spec de implementación.
