# Auditoría inicial del Proyecto 3

**Fecha:** 2026-11-25
**Punto auditado:** commit `69de8cb` (`p3-final`) y árbol de trabajo local de `epica-mi-anio`.
**Referencias funcionales:** descripción del Proyecto 3 compartida en esta conversación (RF1–RF10), `README.md` y `docs/VERIFICACION.md`. No existe un archivo `SPEC.md` ni una especificación numerada RF1–RF10 dentro del repositorio; se registra como hallazgo y la descripción del proyecto sirve de referencia provisional.

Esta auditoría separa el estado de la versión Proyecto 3 de los requisitos nuevos de la épica. No se le atribuye al proyecto base la ausencia de funciones que todavía pertenecen a Mi año en cine. El archivo `.env` existe en el equipo, está excluido por `.gitignore` y no fue leído; `git ls-files` no lo incluye.

## Hallazgos

| ID | Hallazgo | Evidencia (archivo y función) | Gravedad | Decisión |
|---|---|---|---|---|
| A-01 | Falta una especificación local con RF1–RF10 trazables; la documentación mezcla instrucciones iniciales, implementación y notas históricas. | `README.md` (secciones por pasos); `docs/VERIFICACION.md` (“Pendiente para entregar” junto a resultados completados). | Media | Corregir ahora en documentación: esta auditoría fija la base provisional; el PRD nuevo será la referencia vigente de la épica. No reconstruir una SPEC antigua sin validar su contenido. |
| A-02 | No hay guía persistente para agentes ni `CLAUDE.md`, skill de commits o hook de formato. | No existen `AGENTS.md`, `CLAUDE.md`, `.claude/skills/commit/` ni `.githooks/`. | Media | Corregir ahora como parte del Hito 1; declarar cómo instalar y verificar el hook. |
| A-03 | `npm test` solo ejecuta una prueba CommonJS de caché/modelo; no hay Vitest ni un sensor explícito de reglas de negocio del Proyecto 3 en Vitest. | `package.json` (`test`); `tests/cache.test.cjs`; `src/services/listaModel.ts` (`validarEdicion`). | Media | Corregir ahora: agregar Vitest y una prueba para impedir calificar una obra que no esté en estado `vista`, conservando las verificaciones existentes. |
| A-04 | Las reglas de Firestore aceptan únicamente el esquema actual y rechazan cualquier campo extra. La migración de cuatro campos para la épica requiere compatibilidad con documentos antiguos. | `firestore.rules` (`esItemValido` usa `hasOnly(campos)`); `tests/firestore.rules.test.cjs` cubre campos no permitidos. | Alta para la épica | Corregir en la épica, después de PRD, criterios, spec y pruebas: admitir `vistaEn`, `generos`, `duracionMin` y `directores` como campos opcionales con valores por defecto al validar; mantener cerrados los campos desconocidos. |
| A-05 | El modelo tipado y el normalizador actual no guardan fecha de visionado ni género, duración o directores; la ficha TMDB actual no expone esos metadatos en `ItemLista`. | `src/types/index.ts` (`ItemLista`); `src/services/listaModel.ts` (`crearEntrada`, `leerEntrada`); `src/services/tmdbService.ts` (`normalizarDetalle`). | Alta para la épica | Corregir en la épica guiada por su spec y por tests previos al dominio. |
| A-06 | La lógica del resumen anual todavía no existe; por ello no hay funciones puras deterministas para selector de años, desempates ni agregados mensuales. | No existen `src/dominio/` ni sus pruebas. `src/context/CarteleraContext.tsx` contiene el estado/orquestación de la lista. | Alta para la épica | Corregir en el Hito 3. Mantener cálculos en dominio puro, recibir el año actual como argumento y no leer Firebase ni el reloj desde ese módulo. |
| A-07 | El árbol de trabajo contiene una actualización visual de Aero sin spec/brief/brand board y con colores hexadecimales distribuidos en componentes y pantallas. No forma parte del commit etiquetado como Proyecto 3. | `git status` al iniciar la épica; `App.tsx`, `src/screens/`, `src/components/`, `src/theme.ts`. | Media | Mantenerla sin commit hasta que el brief y el brand board del estudiante definan qué se conserva; después alinear DESIGN.md y `src/tema/` antes de pasar pantallas a tokens. |
| A-08 | `README.md` y `docs/VERIFICACION.md` conservan afirmaciones históricas de pruebas pendientes y al mismo tiempo registran resultados completados, lo que puede confundir a quien prepare la demo. | `README.md` (por ejemplo, secciones de RF3 y reglas); `docs/VERIFICACION.md` (“Pendiente para entregar” frente a resultados confirmados). | Baja | Conservar la historia útil y reconciliar el resumen vigente al preparar la documentación final. |
| A-09 | Las pruebas de reglas locales existentes ya cubren aislamiento, datos permitidos/no permitidos y reglas de calificación, pero no hay sensor Vitest ni una matriz central que vincule cada criterio futuro con su verificación. | `tests/firestore.rules.test.cjs`; `docs/pruebas-reglas.json`; ausencia de `docs/prd/`, `docs/backlog/` y `docs/specs/`. | Media | Conservar las pruebas existentes y crear el vínculo criterio → verificación en backlog y spec antes del código de la épica. |

## Estado de RF1–RF10 del Proyecto 3

| Requisito | Evaluación inicial y evidencia | Decisión |
|---|---|---|
| RF1 Auth y persistencia | Implementado en `src/services/authService.ts`, `src/context/CarteleraContext.tsx` y `src/screens/Login.tsx`; `README.md` y `docs/VERIFICACION.md` registran confirmación manual del usuario en iPhone. | Aceptar como base, conservar. |
| RF2 Búsqueda TMDB | Servicio tipado y pantalla con carga, error, vacío, año y póster: `src/services/tmdbService.ts`, `src/screens/Buscar.tsx`. | Aceptar como base, conservar. |
| RF3 Detalle | `src/services/tmdbService.ts` y `src/screens/DetalleTmdb.tsx` incluyen sinopsis, calificación, elenco y alternativas para datos ausentes. La documentación tiene registros históricos contradictorios sobre la comprobación manual. | Riesgo documental bajo; aclarar en `docs/VERIFICACION.md` al cierre. |
| RF4 Agregar sin duplicados | `src/services/listaService.ts` (`agregar`) usa transacción y el ID `tipo_tmdbId`; `firestore.rules` valida el ID y estado inicial. | Aceptar como base, conservar. |
| RF5 Lista por estado y tipo | `src/services/listaModel.ts` (`filtrarLista`) y `src/screens/MiLista.tsx`. | Aceptar como base, conservar. |
| RF6 Edición y calificación | `src/services/listaModel.ts` (`validarEdicion`), `src/services/listaService.ts` (`actualizar`) y regla Firestore restringen calificación a `vista`. | Aceptar como base; usar como sensor inicial de Vitest. |
| RF7 Borrado confirmado | `src/screens/EditarEntrada.tsx` (`confirmarBorrado`) presenta confirmación; `src/services/listaService.ts` ejecuta el borrado. | Aceptar como base, conservar. |
| RF8 Caché/offline | `src/services/cacheService.ts`, `src/context/CarteleraContext.tsx` y pruebas existentes implementan copia por usuario y aviso sin conexión. | Aceptar como base; D13 del resumen anual requiere reglas adicionales. |
| RF9 Acerca/créditos | `src/screens/Acerca.tsx`, `src/components/TmdbLogo.tsx` y `assets/TMDB.md` contienen marca, logo y atribución. | Aceptar como base, conservar. |
| RF10 TypeScript/capas/secretos | `tsconfig.json` activa `strict`; no se hallaron usos de `any` en `src/`, `tests/` ni `App.tsx`; pantallas consumen servicios; `.env` está ignorado y no está versionado. | Aceptar como base; evitar leer o compartir `.env`. |

## Cierre de la auditoría inicial

La base funcional del Proyecto 3 está disponible para extender. El principal riesgo técnico para esta épica está en migrar el esquema y las reglas sin invalidar documentos existentes; el principal riesgo de proceso es avanzar con código antes del PRD, backlog, brand board y spec. La implementación de Mi año en cine queda fuera de esta auditoría inicial y debe seguir los hitos en orden.