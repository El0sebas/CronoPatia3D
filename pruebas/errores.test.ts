import { expect, test } from 'vitest';
import type { Enfermedad } from '../src/datos/tipos';
import { nivelesNoDisponibles } from '../src/escena/errores';

test('un modelo que no carga deja sin vista solo a los niveles que lo usan (CP-13)', () => {
  const enfermedad = { niveles: [{ id: 'cuerpo', modelos: ['cuerpo-piel.glb'] }, { id: 'organo', modelos: ['corazon.glb', 'arterias.glb'] }, { id: 'tejido', modelos: ['placa.glb'] }] } as Enfermedad;
  expect([...nivelesNoDisponibles(enfermedad, ['arterias.glb'])]).toEqual([['organo', ['arterias.glb']]]);
  expect(nivelesNoDisponibles(enfermedad, []).size).toBe(0);
});
