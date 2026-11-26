# Mi Cartelera Personal

App móvil en Expo para buscar películas y series en TMDB, guardarlas en una lista privada y registrar su estado, calificación y comentario. La épica **Mi año en cine** agrega un resumen anual de las obras vistas.

## Tecnologías

- React Native, Expo SDK 58 y TypeScript estricto.
- React Navigation con pestañas y pila; Context API para sesión y lista.
- Firebase Authentication y Cloud Firestore.
- TMDB API para búsqueda, detalles y metadatos de películas y series.
- AsyncStorage como copia local de la lista; NetInfo detecta conexión.

## Pantallas

- **Iniciar sesión / Crear cuenta:** Firebase Auth, validación y mensajes en español.
- **Buscar:** búsqueda de películas y series con resultados, carga, errores y estado sin resultados.
- **Detalle:** póster, sinopsis, calificación TMDB, elenco y acción para agregar a la lista.
- **Mi lista:** filtros por estado y tipo; edición de estado, nota y comentario; eliminación con confirmación.
- **Mi año:** obras vistas por año, conteo de películas y series, horas de cine, géneros, directores, actividad mensual y obra mejor calificada.
- **Acerca de:** información de la app, logo y atribución de TMDB, cuenta y cierre de sesión.

## Instalación y ejecución

1. Instala Node.js y Git, y clona el repositorio.
2. En la carpeta del proyecto, ejecuta `npm install`.
3. Copia `.env.example` a `.env` y completa las variables de Firebase y TMDB.
4. En Firebase, habilita correo y contraseña en Authentication, crea Firestore y publica las reglas de `firestore.rules`.
5. Ejecuta `npm run dev` y abre el QR con Expo Go en el iPhone. Para la conexión local, ambos dispositivos deben estar en la misma red Wi‑Fi.

Si PowerShell bloquea `npm.ps1`, usa `npm.cmd run dev`.

### Variables de entorno

Se requieren `EXPO_PUBLIC_TMDB_TOKEN` y las variables `EXPO_PUBLIC_FIREBASE_*` indicadas en `.env.example`. El archivo `.env` está excluido de Git; nunca lo reemplaces por valores reales en `.env.example`.

Las variables `EXPO_PUBLIC_` se incorporan al paquete móvil y pueden verse en el dispositivo. Guardarlas en `.env` evita subirlas accidentalmente al repositorio, pero no las vuelve secretas dentro de la app. Firestore debe proteger los datos con Authentication y reglas por UID.

## Datos y privacidad

Cada entrada se almacena en `usuarios/{uid}/mi_lista/{itemId}`. El identificador combina tipo e ID de TMDB, por ejemplo `movie_550` o `tv_1396`. Las reglas de Firestore limitan el acceso al usuario autenticado cuyo UID coincide con la ruta.

Una entrada contiene los datos de catálogo, estado (`por_ver`, `viendo`, `vista`), calificación personal, comentario y fechas. La épica añade `vistaEn`, géneros, duración y directores para el resumen anual. Al pasar a “Vista” se guarda una fecha del servidor; el resumen clasifica la fecha en la zona horaria local del teléfono.

La app conserva en AsyncStorage la última lista confirmada por Firestore, separada por cuenta. Sin conexión se puede consultar esa copia con un aviso; los cambios requieren conexión.

## Arquitectura

- `src/firebase/`: configuración e inicialización.
- `src/services/`: adaptadores de Firebase Auth, Firestore, TMDB, conexión y caché.
- `src/context/CarteleraContext.tsx`: sesión, lista y acciones compartidas.
- `src/dominio/resumenAnual.ts`: cálculos puros del resumen y años disponibles.
- `src/types/`: contratos TypeScript.
- `src/screens/` y `src/components/`: pantallas y elementos de interfaz.
- `src/tema/`: tokens del sistema visual Orbital Hangar HUD.
- `docs/`: auditoría, PRD, backlog, especificación, diseño, verificación, demo y bitácora de IA.

Las pantallas consumen servicios y contexto; no llaman directamente a Firebase ni a TMDB. El elenco de TMDB se solicita junto con el detalle mediante `append_to_response=credits`.

## Verificaciones

```sh
npm test
npm run typecheck
npm run test:rules
```

`npm test` ejecuta las pruebas unitarias, los casos de la épica y el sensor de colores. `npm run test:rules` usa el emulador local de Firestore y requiere Java 21 o superior. Esas pruebas no se conectan a la base de producción. La matriz de criterios y resultados manuales está en [docs/VERIFICACION.md](docs/VERIFICACION.md).

## Diseño y atribución

El diseño está descrito en [DESIGN.md](DESIGN.md) y se muestra en [docs/diseno/brand-board.html](docs/diseno/brand-board.html). Los componentes usan los tokens de `src/tema/`. El logo y la atribución de TMDB se conservan en **Acerca de**. Aviso requerido:

> This product uses the TMDB API but is not endorsed or certified by TMDB.

## Proceso y entrega

La especificación de la épica está en [docs/specs/01-mi-anio-en-cine.md](docs/specs/01-mi-anio-en-cine.md); las decisiones de negocio, en [docs/prd/EPICA-MI-ANIO.md](docs/prd/EPICA-MI-ANIO.md). La contribución de IA se registra en [docs/IA.md](docs/IA.md), y el guion para la presentación en [docs/DEMO.md](docs/DEMO.md).

Rama de trabajo: `epica-mi-anio`. La etiqueta `p3-final` señala la base del Proyecto 3. Los cambios nuevos deben revisarse localmente antes de publicarlos en GitHub. No se entrega `.env`, `node_modules`, archivos temporales ni claves reales.
