import { describe, expect, test } from 'vitest';
import type { Enfermedad } from '../src/datos/tipos';
import { estadoEn, estadoInicial, etapaEn, ubicarEtapas } from '../src/linea-tiempo/etapas';
import { aGlobal, construirLinea, SEGUNDOS } from '../src/linea-tiempo/fases';
import datos from './ejemplo/enfermedades/ejemplo.json';

const enfermedad = datos as unknown as Enfermedad;
const linea = construirLinea(enfermedad.fases);
const ubicadas = ubicarEtapas(enfermedad, linea);
const ANIO = SEGUNDOS.anio;

describe('etapa actual e interpolación (T-23)', () => {
  test('el estado sano usa el inicial de cada efecto y los parámetros de cada sonido', () => {
    const { visual, sonoro } = estadoInicial(enfermedad);
    expect(visual).toEqual({ crecer: 0, aparecer: 0, lesion: 0, agrandar: 0, latido: 1, sangre: 1, girar: 0 });
    expect(sonoro['latido.ritmo']).toBe(70);
  });

  test('encuentra la etapa y su fracción; el final cae en la última', () => {
    expect(etapaEn(ubicadas, 30 * ANIO)).toMatchObject({ indice: 1, fraccion: 0.5 });
    expect(etapaEn(ubicadas, 20 * ANIO).indice).toBe(1); // [inicio, fin)
    expect(etapaEn(ubicadas, linea[1].fin)).toMatchObject({ indice: 2, fraccion: 1 });
  });

  test('CA-10: a mitad de etapa cada valor es el promedio entre el anterior y el suyo (± 1 %)', () => {
    const { visual, sonoro } = estadoEn(ubicadas, 30 * ANIO); // mitad de e2
    expect(visual.crecer).toBeCloseTo(0.3, 2); // de 0 a 0,6
    expect(visual.lesion).toBeCloseTo(0.25, 2);
    expect(sonoro['flujo.intensidad']).toBeCloseTo(0.45, 2); // de 0,5 a 0,4
    const aguda = estadoEn(ubicadas, aGlobal(linea, 'aguda', 3)); // mitad de e3
    expect(aguda.sonoro['latido.ritmo']).toBeCloseTo(100, 1); // de 70 a 130
    expect(aguda.visual.sangre).toBeCloseTo(0.65, 2); // de 1 a 0,3
  });

  test('una clave ausente conserva su valor', () => {
    expect(estadoEn(ubicadas, 10 * ANIO).sonoro['latido.ritmo']).toBe(70);
    expect(estadoEn(ubicadas, 10 * ANIO).visual.latido).toBe(1);
  });
});
