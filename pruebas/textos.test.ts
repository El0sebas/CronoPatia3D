import { expect, test } from 'vitest';
import type { Fase } from '../src/datos/tipos';
import { aGlobal, construirLinea } from '../src/linea-tiempo/fases';
import { cantidad, textoCambioEscala, textoTiempo, textoVelocidad } from '../src/interfaz/textos';

test('tiempos y velocidades en español, con singular y un decimal por debajo de 10 (RF-04, RF-05, RN-04)', () => {
  expect(cantidad(23.4, 'anio')).toBe('23 años');
  expect(cantidad(1, 'mes')).toBe('1 mes');
  expect(cantidad(2.46, 'hora')).toBe('2,5 horas');
  expect(cantidad(0, 'dia')).toBe('0 días');
  expect(textoVelocidad({ valor: 1, unidad: 'anio' })).toBe('1 s = 1 año');
  expect(textoCambioEscala({ valor: 1, unidad: 'hora' })).toBe('Cambio de escala: ahora 1 s = 1 hora');
  const fases = [
    { id: 'cronica', nombre: 'Fase crónica', unidad: 'anio', duracion: 40 },
    { id: 'aguda', nombre: 'Fase aguda', unidad: 'hora', duracion: 6 },
  ] as Fase[];
  const linea = construirLinea(fases);
  expect(textoTiempo(linea, aGlobal(linea, 'cronica', 23))).toBe('Fase crónica · 23 años');
  expect(textoTiempo(linea, aGlobal(linea, 'aguda', 1.5))).toBe('Fase aguda · 1,5 horas');
});
