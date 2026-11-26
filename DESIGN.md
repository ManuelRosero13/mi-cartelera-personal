# Sistema de diseño — Mi Cartelera Personal

**Estado:** decisiones adaptadas del sistema Orbital Hangar HUD y aprobadas en el brand board.  
**Dirección:** bitácora cinematográfica con estética HUD CRT de fósforo verde.

## 1. Identidad visual

La interfaz se siente cinematográfica, precisa y envolvente. Usa fondos carbón mates, paneles modulares de alto contraste y acentos de fósforo para señalar acciones y datos. Los pósteres forman parte del contenido de las tarjetas; los fondos decorativos no llevan fotografías. La marca de Mi Cartelera Personal mantiene prioridad sobre la atribución y logo de TMDB.

## 2. Tokens de color

Los valores de color, espaciado y tamaño viven en `src/tema/`. Las pantallas y componentes deben consumir esos tokens; no deben declarar colores hexadecimales directamente.

| Token | Valor | Uso |
| --- | --- | --- |
| `surface` | `#070B0E` | Fondo principal |
| `surfaceLow` | `#0D141C` | Módulos secundarios y fondo de tarjetas densas |
| `surfaceCard` | `#151C24` | Tarjetas elevadas y paneles |
| `surfaceInput` | `#1D2631` | Campos, selectores y controles |
| `surfaceEdge` | `#263240` | Bordes técnicos y separadores |
| `primary` | `#00FF66` | Acción principal, datos y telemetría activa |
| `primaryContainer` | `#003814` | Fondo atenuado de elementos activos |
| `onPrimary` | `#00290E` | Texto e iconos en botones primarios |
| `onPrimaryContainer` | `#70FF9B` | Texto en contenedores activos |
| `textPrimary` | `#FFFFFF` | Títulos, contenido y valores clave |
| `textSecondary` | `#8A99A8` | Etiquetas, leyendas y metadatos |
| `success` / `successBackground` | `#00FF66` / `#00240D` | Estado completado o en línea |
| `warning` / `warningBackground` | `#F59E0B` / `#332002` | Datos incompletos o atención |
| `danger` / `dangerBackground` | `#FF4444` / `#330808` | Errores y acciones que requieren atención |
| `disabled` | `#A4B0BD` | Controles deshabilitados con lectura suficiente |
| `tmdbCyan` | `#00B3E5` | Color de marca del logo oficial de TMDB |
| `tmdbTeal` | `#3CBEC9` | Color de marca del logo oficial de TMDB |
| `tmdbGreen` | `#90CEA1` | Color de marca del logo oficial de TMDB |

Contrastes verificados para el tablero: blanco sobre `surface` 19,75:1; secundario sobre `surfaceLow` 6,35:1; `primary` sobre `surface` 14,57:1; `onPrimary` sobre `primary` 11,71:1; `onPrimaryContainer` sobre `primaryContainer` 10,45:1; advertencia sobre su fondo 7,25:1; error sobre su fondo 5,23:1; deshabilitado sobre tarjeta 7,78:1. El texto debe mantener al menos 4,5:1 frente a su fondo.

## 3. Tipografía

- Familia de interfaz: fuente del sistema (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, sans-serif).
- Fechas, códigos y cifras de resumen: familia monoespaciada del sistema.
- Encabezado de pantalla: 22 px, negrita, mayúsculas.
- Nombre de obra: 20 px, negrita, título normal.
- Etiquetas de sección y estado: 14 px, negrita, mayúsculas.
- Texto base: mínimo 16 px.
- Datos destacados: 16–18 px, negrita y monoespaciados cuando expresen cifras.

## 4. Espacio, forma y área táctil

- Escala de espacio: 4, 8, 12, 16, 24 y 32 px.
- Radios: 6 px para controles técnicos, 10 px para tarjetas, 14 px para paneles y cápsula para badges cuando aporte claridad.
- Separación entre tarjetas: 16 px; entre secciones: 24 px; márgenes laterales móviles: 16–20 px.
- Área táctil mínima: 44 px. Botón principal: 48–52 px. Campos y selectores: al menos 48 px.
- Prioriza acciones frecuentes en la zona media e inferior del teléfono.

## 5. Componentes

### Botones

El botón primario usa `primary` como fondo y `onPrimary` para texto e iconos; altura de 48–52 px y etiqueta breve de acción. El secundario usa superficie elevada y borde visible. El estado deshabilitado conserva contraste y comunica su condición con texto o símbolo.

### Tarjeta de obra

Incluye póster, título, año, tipo y controles pertinentes. El póster es una imagen de contenido con reemplazo cuando falta. El estado se muestra con color, símbolo y texto. Las estrellas expresan la calificación personal sin ser el único indicador de valor.

### Selectores e inputs

Fondo `surfaceInput`, borde distinguible, texto de 16 px o mayor y altura mínima de 48 px. Las opciones activas se diferencian por relleno, borde, símbolo o texto además del color.

### Resumen anual

- Selector de año con control táctil mínimo de 44 px.
- Tarjetas de dato para total de obras, películas, series, horas, género y director.
- Barras mensuales nativas; cada barra conserva etiqueta del mes y valor entendible por tecnologías de asistencia.
- Tarjeta de obra destacada con póster, título y calificación.
- Estados de carga, vacío, error, datos incompletos y sin conexión, cada uno con símbolo y texto explícito.

## 6. Reglas de accesibilidad y uso

1. No usar color como único medio para comunicar estado: combinar símbolo y texto legible.
2. Mantener contraste de texto de al menos 4,5:1 y cuerpo de 16 px como mínimo.
3. Las tarjetas pueden mostrar pósteres de TMDB; no usar fotografías como fondo decorativo detrás de texto.
4. Mostrar errores, falta de conexión y datos incompletos con mensajes útiles y una acción de recuperación cuando corresponda.
5. Conservar la atribución obligatoria de TMDB: “This product uses the TMDB API but is not endorsed or certified by TMDB”.
6. El sensor de colores debe detectar cualquier hexadecimal en `App.tsx`, `src/screens/` y `src/components/`. La fuente de verdad de colores será `src/tema/`.

## 7. Aplicación

Antes de editar pantallas o componentes, leer este documento y usar los tokens de `src/tema/`. Si los tokens aún no existen, trabajar en documentación o servicios que no dependan del diseño. El brand board aprobado es la referencia visual para resolver detalles que no están definidos aquí.
