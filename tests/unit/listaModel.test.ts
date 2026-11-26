import { describe, expect, it } from 'vitest';
import { validarEdicion } from '../../src/services/listaModel';

describe('regla del Proyecto 3: solo calificar obras vistas', () => {
  it('acepta la calificación cuando el estado es vista', () => {
    expect(
      validarEdicion({
        estado: 'vista',
        calificacionPersonal: 5,
        comentario: 'La volvería a ver',
      }),
    ).toEqual({
      estado: 'vista',
      calificacionPersonal: 5,
      comentario: 'La volvería a ver',
    });
  });

  it.each(['por_ver', 'viendo'] as const)(
    'rechaza una calificación cuando el estado es %s',
    (estado) => {
      expect(() =>
        validarEdicion({
          estado,
          calificacionPersonal: 4,
          comentario: '',
        }),
      ).toThrow('Solo puedes calificar de 1 a 5 una obra vista.');
    },
  );
});
