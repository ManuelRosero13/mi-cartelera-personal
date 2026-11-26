import { describe, expect, it } from 'vitest';
import { colores, espacios, radios, tamanos } from '../../src/tema';

describe('tokens del sistema Orbital HUD para Mi Cartelera', () => {
  it('coinciden con la paleta aprobada del brand board', () => {
    expect(colores).toMatchObject({
      superficie: '#070B0E',
      superficieBaja: '#0D141C',
      tarjeta: '#151C24',
      entrada: '#1D2631',
      primario: '#00FF66',
      textoPrimario: '#FFFFFF',
      textoSecundario: '#8A99A8',
      advertencia: '#F59E0B',
      peligro: '#FF4444',
      tmdbCyan: '#00B3E5',
      tmdbTeal: '#3CBEC9',
      tmdbGreen: '#90CEA1',
    });
  });

  it('mantienen las escalas de espacio, forma y controles táctiles', () => {
    expect(Object.values(espacios)).toEqual([4, 8, 12, 16, 24, 32]);
    expect(radios).toMatchObject({ control: 6, tarjeta: 10, panel: 14 });
    expect(tamanos).toMatchObject({ toqueMinimo: 44, botonPrimario: 48, campo: 48, cuerpo: 16 });
  });
});
