export const colores = {
  superficie: '#070B0E',
  superficieBaja: '#0D141C',
  tarjeta: '#151C24',
  entrada: '#1D2631',
  borde: '#263240',
  primario: '#00FF66',
  primarioContenedor: '#003814',
  textoSobrePrimario: '#00290E',
  textoPrimario: '#FFFFFF',
  textoSecundario: '#8A99A8',
  textoContenedorPrimario: '#70FF9B',
  exito: '#00FF66',
  fondoExito: '#00240D',
  advertencia: '#F59E0B',
  fondoAdvertencia: '#332002',
  peligro: '#FF4444',
  fondoPeligro: '#330808',
  deshabilitado: '#A4B0BD',
  tmdbCyan: '#00B3E5',
  tmdbTeal: '#3CBEC9',
  tmdbGreen: '#90CEA1',
} as const;

export const espacios = {
  minimo: 4,
  pequeno: 8,
  compacto: 12,
  medio: 16,
  seccion: 24,
  amplio: 32,
} as const;

export const radios = {
  control: 6,
  tarjeta: 10,
  panel: 14,
  capsula: 999,
} as const;

export const tamanos = {
  pantallaBase: 390,
  toqueMinimo: 44,
  botonPrimario: 48,
  campo: 48,
  cuerpo: 16,
  etiqueta: 14,
  tituloObra: 20,
  tituloPantalla: 22,
  dato: 18,
} as const;

export const tipografia = {
  interfaz: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
  tecnica: 'ui-monospace, SFMono-Regular, Consolas, monospace',
  transformacionEtiqueta: 'uppercase',
} as const;

export const tema = { colores, espacios, radios, tamanos, tipografia } as const;
