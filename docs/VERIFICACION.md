# Verificación y evidencias

Esta matriz separa las verificaciones automatizadas de las pruebas manuales. Los resultados manuales provienen de lo observado por el estudiante en Expo Go; las pruebas no realizadas quedan pendientes.

## Estado de la entrega

- El estudiante confirmó en iPhone autenticación y persistencia de sesión, búsqueda, detalle, agregado, edición, filtros, eliminación, caché sin conexión y separación entre dos cuentas.
- El estudiante confirmó que **Mi año** carga y que el resumen se actualiza después de guardar cambios en Mi lista.
- La captura del selector muestra únicamente **2026**. Según D4, esto es correcto si no hay obras vistas con fecha de otro año: solo aparecen los años con obras vistas y el actual. Se añadió un mensaje aclaratorio. Aún falta comprobar el cambio entre dos años cuando la cuenta tenga obras fechadas en ambos.
- Las reglas actuales se publicaron en Firebase después de detectar que la versión publicada anterior rechazaba el campo nuevo `vistaEn`.

## Matriz manual

| Área                                                | Acción realizada                                        | Resultado observado                                                             | Estado                                              |
| --------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------- |
| Proyecto 3: sesión, catálogo y ficha                | Prueba manual en iPhone                                 | El estudiante confirmó que funcionan                                            | Confirmado por el estudiante                        |
| Proyecto 3: lista, edición, filtros y borrado       | Prueba manual en iPhone                                 | El estudiante confirmó que funcionan                                            | Confirmado por el estudiante                        |
| Proyecto 3: caché offline y aislamiento por cuenta  | Prueba manual en iPhone con dos perfiles                | El estudiante confirmó que funcionan                                            | Confirmado por el estudiante                        |
| Mi año: carga del resumen                           | Abrir la pestaña en Expo Go                             | El estudiante confirmó que funciona                                             | Confirmado por el estudiante                        |
| Mi año: actualización tras editar                   | Marcar una obra como vista, guardar y volver al resumen | Tras la corrección, el estudiante confirmó que el resumen se actualiza          | Confirmado por el estudiante                        |
| Selector: años múltiples                            | Intentar elegir otro año en la cuenta actual            | Solo aparece 2026; no hay un segundo año con obras vistas para seleccionar      | Pendiente de una cuenta/dato histórico con otro año |
| Mi año: vacío, error, metadatos parciales y offline | Recorrido en iPhone                                     | No consta una confirmación manual completa de estos estados                     | Pendiente de completar y registrar                  |
| Acerca de: logo y atribución en iPhone              | Revisión visual                                         | El código y la atribución existen; falta registrar la comprobación visual final | Pendiente                                           |

Para comprobar el selector, usa una cuenta de demostración que tenga una obra vista con fecha de un año distinto al actual y otra del actual. El selector no ofrece años sin obras vistas, salvo el actual, de acuerdo con D4.

## Verificación automatizada

Comandos locales del proyecto:

```sh
npm test
npm run typecheck
npm run test:rules
```

`npm test` incluye pruebas unitarias, lógica de la épica, sensor de colores y caché. `npm run test:rules` ejecuta el emulador local de Firestore y requiere Java 21 o superior.

El informe `docs/pruebas-reglas.json` registra **30 pruebas correctas y 0 fallidas** contra `demo-mi-cartelera-reglas`, sin conexión a producción. El archivo contiene el SHA-256 de las reglas probadas. La publicación real de reglas se verificó por separado en Firebase Console; el emulador no sustituye esa publicación.

## Capturas reales guardadas

| Archivo                             | Evidencia                                 |
| ----------------------------------- | ----------------------------------------- |
| `auth-users.png`                    | Dos cuentas en Authentication.            |
| `firestore-mi-lista.png`            | Tres documentos de `mi_lista`.            |
| `reglas-propietario-permitido.png`  | Lectura propia permitida en el simulador. |
| `reglas-acceso-ajeno-denegado.png`  | Lectura ajena denegada.                   |
| `reglas-sin-sesion-denegado.png`    | Lectura sin autenticación denegada.       |
| `reglas-borrado-ajeno-denegado.png` | Borrado ajeno denegado.                   |

Las capturas del simulador conservan las rutas tal como se veían; donde la interfaz las truncó, no se inventó la parte oculta.

## Antes de entregar

- Completar la prueba de selector con datos de dos años distintos y anotar el resultado real.
- Completar y anotar los estados anual vacío, error, metadatos parciales y offline.
- Confirmar visualmente Acerca de en iPhone.
- Revisar que `.env` siga ignorado y ausente del repositorio remoto; no incluir secretos en capturas.
- Revisar los commits locales y subirlos a la rama `epica-mi-anio` cuando el estudiante lo autorice.
- Si el repositorio fuera privado, agregar al docente como colaborador.
- La exportación de producción con Hermes no se considera verificada; la ejecución usada para la demo es Expo Go.
