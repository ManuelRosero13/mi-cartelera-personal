# Mi Cartelera Personal — instrucciones para agentes

## Producto y estructura

App móvil Expo, React Native y TypeScript. Integra Firebase Auth, Firestore, TMDB y una copia por usuario en AsyncStorage. La rama de la épica es `epica-mi-anio`; el commit base está marcado `p3-final`.

- `src/firebase/`: inicialización de Firebase.
- `src/services/`: adaptadores de Auth, Firestore, TMDB, conexión y caché.
- `src/context/`: sesión, lista y acciones compartidas.
- `src/types/`: contratos TypeScript.
- `src/screens/`: pantallas y navegación de UI.
- `src/components/`: UI reutilizable.
- `src/dominio/`: lógica pura de negocio (se crea para la épica).
- `src/tema/`: tokens de color, espacio y tamaño (se crea luego del DESIGN.md).
- `docs/`: auditoría, PRD, backlog, spec, diseño y verificación.

## Lectura obligatoria antes de editar

Antes de tocar una pantalla o componente, lee `DESIGN.md` y usa exclusivamente tokens de `src/tema/`. Si todavía no existen, detente en esa parte y trabaja en documentación o servicios que no dependan del diseño. Las decisiones del brief, brand board y DESIGN.md pertenecen al estudiante; no los cambies por cuenta propia.

Antes de empezar cualquier cambio, revisa también `docs/AUDITORIA.md` y los documentos del hito activo. No programes una idea sin PRD/criterios/spec aprobados en el repositorio.

## Reglas de implementación

- Nunca abras, leas, imprimas, copies ni pegues `.env` o credenciales. No pidas al usuario que las comparta en el chat. `.env` está ignorado por Git; usa `.env.example` para nombres de variables sin valores.
- Las pantallas no llaman directamente a Firebase. Encapsula acceso a Firebase y TMDB en `src/services/`.
- Evita `any`; conserva TypeScript estricto y valida datos externos desde `unknown`.
- Toda petición visible maneja carga, error y éxito; representa también vacío y sin conexión donde corresponda.
- Controles táctiles de al menos 44 px. Acciones destructivas piden confirmación.
- No agregues librerías para gráficas; las barras mensuales se implementan con `View`.
- Las reglas Firestore mantienen el aislamiento por UID y validan la forma de los datos en servidor.
- No desactives, borres ni omitas sensores para conseguir que pasen.

## Proceso e historial

- Mantén el orden de hitos indicado por la consigna. No avances al siguiente entregable sin la verificación y revisión humana del anterior.
- Documentos antes que implementación: commits `docs:` preceden a commits de código. En dominio, `test:` debe quedar antes que `feat:`.
- Antes de cada commit de código, ejecuta `npm test` y `npx tsc --noEmit`; los dos deben pasar. No afirmes que una verificación manual de teléfono fue hecha por el agente.
- Usa commits en español con prefijos `docs:`, `feat:`, `fix:`, `test:` o `chore:`.
- Las dependencias nativas se instalan con `npx expo install` y deben ser compatibles con Expo Go. Justifica toda dependencia nueva en la spec.
- No publiques ni subas cambios a GitHub sin que el usuario revise el entregable del hito.

## Hook de formato

`.claude/settings.json` activa el hook PostToolUse de Prettier para archivos editados con Claude Code. Antes de usarlo en una copia nueva, instala las dependencias con `npm install`. El hook solo procesa archivos compatibles dentro del repositorio y respetará `.prettierignore`.

## Comandos actuales

- `npm test`: pruebas del modelo/caché y sensores Vitest.
- `npm run test:design`: sensor visual de colores fijos; lista las ubicaciones del Proyecto 3 hasta que se migren a `src/tema/`.
- `npm run test:rules`: suite de reglas con el emulador local de Firestore.
- `npx tsc --noEmit` (también disponible como `npm run typecheck`): comprobación TypeScript.
- `npm run dev`: servidor Expo para revisar en Expo Go.

Lee el `README.md` para la instalación. La consigna completa de la épica proporcionada por el usuario gobierna las decisiones D1–D13.
