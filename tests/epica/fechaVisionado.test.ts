import { describe, expect, it } from 'vitest';
import { accionFechaVisionado } from '../../src/services/visionadoModel';

describe('transición de fecha de visionado', () => {
  it('pone marca de servidor al pasar de otro estado a vista', () => {
    expect(accionFechaVisionado('viendo', 'vista')).toBe('server-timestamp');
    expect(accionFechaVisionado('por_ver', 'vista')).toBe('server-timestamp');
  });

  it('limpia la fecha al dejar vista', () => {
    expect(accionFechaVisionado('vista', 'viendo')).toBe('limpiar');
    expect(accionFechaVisionado('vista', 'por_ver')).toBe('limpiar');
  });

  it('conserva la fecha cuando el estado no cambia', () => {
    expect(accionFechaVisionado('vista', 'vista')).toBe('conservar');
    expect(accionFechaVisionado('viendo', 'viendo')).toBe('conservar');
  });
});
