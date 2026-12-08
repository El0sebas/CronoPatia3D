import { expect, test } from 'vitest';
import type { Enfermedad, EventoSonoro } from '../src/datos/tipos';
import { masFuerte } from '../src/narrador/eventos';
import datos from './ejemplo/enfermedades/ejemplo.json';

const { sonidos } = datos as unknown as Enfermedad;
const evento = (sonido: string): EventoSonoro => ({ fase: 'aguda', momento: 1, sonido });

test('de varios eventos en un fotograma suena solo el más fuerte (T-26)', () => {
  expect(masFuerte([evento('zumbido'), evento('impacto'), evento('flujo')], sonidos)?.sonido).toBe('impacto'); // 0,8 > 0,5 > 0,2
  expect(masFuerte([evento('flujo')], sonidos)?.sonido).toBe('flujo');
  expect(masFuerte([], sonidos)).toBeNull();
});
