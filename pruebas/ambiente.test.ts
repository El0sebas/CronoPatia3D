import { expect, test } from 'vitest';
import { parametrosDe } from '../src/sonido/ambiente';

test('cada sonido toma sus parámetros del estado sonoro (T-46)', () => {
  const sonoro = { 'latido.ritmo': 130, 'latido.volumen': 0.6, 'flujo.intensidad': 0.1, 'latido2.ritmo': 50 };
  expect(parametrosDe('latido', sonoro)).toEqual({ ritmo: 130, volumen: 0.6 });
  expect(parametrosDe('flujo', sonoro)).toEqual({ intensidad: 0.1 });
  expect(parametrosDe('zumbido', sonoro)).toEqual({});
});
