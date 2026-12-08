import { expect, test } from 'vitest';
import type { Enfermedad } from '../src/datos/tipos';
import { ubicarEtapas } from '../src/linea-tiempo/etapas';
import { construirLinea } from '../src/linea-tiempo/fases';
import { datosMedidor } from '../src/linea-tiempo/medidor';
import datos from './ejemplo/enfermedades/ejemplo.json';

test('el medidor da un tramo por etapa, las condicionales marcadas y el diagnóstico como rango (T-24)', () => {
  const enfermedad = datos as unknown as Enfermedad;
  const linea = construirLinea(enfermedad.fases);
  const { tramos, diagnostico } = datosMedidor(enfermedad, linea, ubicarEtapas(enfermedad, linea));
  expect(tramos.map((t) => [t.etapaId, t.nivel, t.condicional, +t.desde.toFixed(4), +t.hasta.toFixed(4)])).toEqual([
    ['e1', 'ninguno', false, 0, 0.25],
    ['e2', 'leves', false, 0.25, 0.5],
    ['e3', 'graves', true, 0.5, 1],
  ]);
  expect(diagnostico.desde).toBeCloseTo(0.5); // aguda, de 0 a 2 horas de 6
  expect(diagnostico.hasta).toBeCloseTo(0.5 + 0.5 * (2 / 6));
});
