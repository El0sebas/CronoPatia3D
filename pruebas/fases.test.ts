import { describe, expect, test } from 'vitest';
import type { Fase } from '../src/datos/tipos';
import { aCursor, aGlobal, construirLinea, deCursor, enUnidadDeFase, SEGUNDOS } from '../src/linea-tiempo/fases';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';

const linea = construirLinea(enfermedad.fases as Fase[]);
const ANIO = SEGUNDOS.anio;

describe('fases, unidades y cursor (T-20)', () => {
  test('las fases quedan una tras otra en segundos simulados', () => {
    expect(linea.map((t) => [t.fase.id, t.inicio, t.fin])).toEqual([
      ['cronica', 0, 40 * ANIO],
      ['aguda', 40 * ANIO, 40 * ANIO + 6 * 3600],
    ]);
    expect(SEGUNDOS.mes).toBeCloseTo(30.44 * 86400);
  });

  test('cada fase ocupa la mitad del cursor aunque una dure 40 años y la otra 6 horas', () => {
    expect(aCursor(linea, 20 * ANIO)).toBeCloseTo(0.25);
    expect(aCursor(linea, aGlobal(linea, 'aguda', 3))).toBeCloseTo(0.75);
    expect(aCursor(linea, linea[1].fin)).toBe(1);
  });

  test('ida y vuelta entre tiempo y cursor dan el mismo valor', () => {
    for (const t of [0, 7.3 * ANIO, 39.9 * ANIO, aGlobal(linea, 'aguda', 0.5), aGlobal(linea, 'aguda', 5.99)]) {
      expect(deCursor(linea, aCursor(linea, t))).toBeCloseTo(t, 3);
    }
  });

  test('el tiempo se muestra en la unidad de su fase', () => {
    const { tramo, valor } = enUnidadDeFase(linea, aGlobal(linea, 'aguda', 2));
    expect(tramo.fase.id).toBe('aguda');
    expect(valor).toBeCloseTo(2);
    expect(enUnidadDeFase(linea, 23 * ANIO).valor).toBeCloseTo(23);
  });
});
