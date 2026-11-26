# Guion de presentación — Mi Cartelera Personal

Duración total: **5 minutos**. Practica con Expo Go abierto y una cuenta de demostración. No muestres contraseñas ni `.env`.

## Preparación

- Ejecuta `npm run dev` y abre la app en el iPhone.
- Deja en la cuenta de demo obras suficientes para mostrar una vista anual, filtros y duplicados.
- Para cambiar a otro año, prepara una obra vista en un año anterior; el selector muestra los años con obras vistas y el actual.
- Ten abierta la página `docs/diseno/brand-board.html`, el historial de Git y Firebase Console.
- Mantén al menos tres documentos en la lista. Si demuestras borrar, usa una cuarta obra prescindible.
- Ten preparadas las capturas de `docs/` y el informe `docs/pruebas-reglas.json`.

## 1. Brand board — 45 segundos

Muestra el brand board y explica una elección visual del diseño Orbital Hangar: contraste carbón/verde, etiquetas técnicas o tarjetas tipo HUD. Menciona que el logo TMDB conserva su atribución y tiene menor prominencia que la marca de la app.

## 2. Especificación e historial — 45 segundos

Muestra el historial en la rama `epica-mi-anio`. Señala que el PRD/spec y los criterios preceden a las pruebas y a la implementación. Explica cómo una decisión de producto se convirtió en criterio y verificación.

## 3. Vista y resumen — 1 minuto

En Mi lista, cambia una obra a **Vista**, pon una calificación y guarda. Abre **Mi año** y muestra el total y las métricas actualizadas. Si el resumen ya está abierto detrás de Editar, vuelve a la pestaña y confirma que refrescó tras guardar.

Explica que el año se asigna desde `vistaEn` usando la zona horaria local, y que cada obra cuenta una sola vez.

## 4. Selector y estado vacío — 30 segundos

Selecciona un año disponible distinto del actual y muestra el resumen. Luego vuelve al año actual si no tiene obras vistas para enseñar el mensaje vacío y el botón **Ir a Mi lista**.

El selector presenta los años con obras vistas más el año actual. Si la cuenta solo tiene obras de un año, prepara previamente el perfil de demostración con una entrada histórica.

## 5. Sensor de calidad — 1 minuto

Ejecuta `npm test` y `npm run typecheck`. Explica cómo un fallo intencional en una regla del dominio o un color hexadecimal fuera de `src/tema/` lo detectaría la suite/sensor. Si haces una alteración temporal para mostrarlo, reviértela enseguida y vuelve a ejecutar la verificación.

## 6. Decisión del cliente — 1 minuto

Elige una decisión de D1–D13 y recorre su trazabilidad: decisión en `docs/prd/EPICA-MI-ANIO.md`, criterio en `docs/backlog/EPICA-MI-ANIO.md`, prueba en `tests/` y lógica correspondiente en `src/dominio/` o `src/services/`.

## Preguntas que debes poder responder

- ¿Dónde se hacen las llamadas a Firebase y TMDB? En `src/services/`.
- ¿Cómo se protege la lista? La ruta incluye el UID y Firestore compara ese UID con el usuario autenticado.
- ¿Cómo se evita duplicar una obra? Con el ID `tipo_tmdbId` y una transacción.
- ¿Qué pasa sin internet? La lista se lee desde AsyncStorage con un aviso; las mutaciones y la actualización TMDB requieren conexión.
- ¿Por qué se usa `serverTimestamp`? Para que la hora la determine Firestore y no el reloj del cliente.
- ¿Qué puede verse de la configuración Expo? Las variables `EXPO_PUBLIC_` están dentro del paquete móvil; `.env` no debe estar en Git, pero tampoco oculta esos valores del dispositivo.
- ¿Qué aportó la IA y qué decisiones tomó el estudiante? Usa `docs/IA.md` para responder con ejemplos concretos.

La ejecución verificada para esta entrega es Expo Go. No presentes la exportación de producción como verificada.
