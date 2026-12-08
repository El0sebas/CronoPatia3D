import { describe, expect, test } from 'vitest';
import type { Fase } from '../src/datos/tipos';
import { aGlobal, construirLinea, SEGUNDOS } from '../src/linea-tiempo/fases';
import { Reloj, type Pendientes } from '../src/linea-tiempo/reloj';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';

const fases = enfermedad.fases as Fase[];
const sinPendientes: Pendientes = { proximo: () => null, activar: () => 'seguir' };
const FOTOGRAMA = 1 / 60;

/** Segundos reales que tarda en recorrer la primera fase, a 60 fotogramas por segundo. */
function segundosHastaPausa(reloj: Reloj) {
  let fotogramas = 0;
  reloj.reproducir();
  while (reloj.estado === 'reproduciendo' && fotogramas < 100000) { reloj.avanzar(FOTOGRAMA); fotogramas++; }
  return fotogramas * FOTOGRAMA;
}

describe('velocidades y cambio de fase (T-22)', () => {
  test('CA-02: a 1 año/s una fase de 55 años dura 55 s ± 2 %', () => {
    const fase55: Fase = { ...fases[0], duracion: 55 };
    const reloj = new Reloj(construirLinea([fase55, fases[1]]), sinPendientes);
    expect(segundosHastaPausa(reloj)).toBeGreaterThan(55 * 0.98);
    expect(segundosHastaPausa(new Reloj(construirLinea([fase55, fases[1]]), sinPendientes))).toBeLessThan(55 * 1.02);
  });

  test('CP-03: a 5 años/s avanza cinco veces más rápido', () => {
    const lento = new Reloj(construirLinea(fases), sinPendientes);
    const rapido = new Reloj(construirLinea(fases), sinPendientes);
    rapido.cambiarVelocidad({ valor: 5, unidad: 'anio' });
    expect(segundosHastaPausa(lento) / segundosHastaPausa(rapido)).toBeCloseTo(5, 1);
  });

  test('CP-09: al reproducir hasta el fin de la fase se detiene en el límite y usa la velocidad inicial de la siguiente', () => {
    const linea = construirLinea(fases);
    const reloj = new Reloj(linea, sinPendientes);
    segundosHastaPausa(reloj);
    expect([reloj.estado, reloj.tiempo]).toEqual(['pausaFase', 40 * SEGUNDOS.anio]);
    expect(reloj.velocidad).toEqual({ valor: 1, unidad: 'minuto' });
    reloj.reproducir();
    reloj.avanzar(0.1);
    expect(reloj.tiempo).toBeCloseTo(40 * SEGUNDOS.anio + 6);
  });

  test('al saltar a otra fase no se detiene, pero cambia la escala (RN-04)', () => {
    const linea = construirLinea(fases);
    const reloj = new Reloj(linea, sinPendientes);
    reloj.reproducir();
    reloj.irA(aGlobal(linea, 'aguda', 1));
    expect(reloj.estado).toBe('reproduciendo');
    expect(reloj.velocidad).toEqual({ valor: 1, unidad: 'minuto' });
  });

  test('lo pendiente justo en el límite se activa después del cambio de fase', () => {
    const linea = construirLinea(fases);
    let activado = false;
    const p: Pendientes = { proximo: (t) => (!activado && t <= linea[1].inicio ? linea[1].inicio : null), activar: () => { activado = true; return 'narracion'; } };
    const reloj = new Reloj(linea, p);
    segundosHastaPausa(reloj);
    expect([reloj.estado, activado]).toEqual(['pausaFase', false]);
    reloj.reproducir();
    reloj.avanzar(FOTOGRAMA);
    expect([reloj.estado, activado]).toEqual(['pausaNarracion', true]);
  });

  test('solo acepta velocidades de la fase actual', () => {
    const reloj = new Reloj(construirLinea(fases), sinPendientes);
    expect(() => reloj.cambiarVelocidad({ valor: 1, unidad: 'hora' })).toThrow('no está en la fase cronica');
  });
});
