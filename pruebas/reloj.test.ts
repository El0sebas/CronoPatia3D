import { describe, expect, test } from 'vitest';
import type { Fase } from '../src/datos/tipos';
import { aGlobal, construirLinea, SEGUNDOS } from '../src/linea-tiempo/fases';
import { Reloj, type Pendientes } from '../src/linea-tiempo/reloj';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';

const linea = construirLinea(enfermedad.fases as Fase[]);
const ANIO = SEGUNDOS.anio;

/** Pendientes de prueba: cada uno se activa una vez, en orden. */
function pendientes(lista: [number, 'narracion' | 'pregunta' | 'seguir'][]): Pendientes & { activados: number[] } {
  const quedan = [...lista];
  const activados: number[] = [];
  return {
    activados,
    proximo: (t) => Math.min(...quedan.filter(([m]) => m >= t).map(([m]) => m), Infinity) as number,
    activar: (t) => {
      const i = quedan.findIndex(([m]) => m === t);
      activados.push(t);
      return quedan.splice(i, 1)[0][1];
    },
  };
}
const nuevo = (lista: [number, 'narracion' | 'pregunta' | 'seguir'][] = []) => {
  const p = pendientes(lista);
  return { reloj: new Reloj(linea, p), p };
};

describe('reloj: estados y eventos de spec §9 (T-21)', () => {
  test('reproducir desde detenido avanza a la velocidad inicial (1 año/s)', () => {
    const { reloj } = nuevo();
    expect(reloj.estado).toBe('detenido');
    reloj.reproducir();
    reloj.avanzar(0.1);
    expect(reloj.estado).toBe('reproduciendo');
    expect(reloj.tiempo).toBeCloseTo(0.1 * ANIO);
  });

  test('el paso por fotograma se limita a 100 ms', () => {
    const { reloj } = nuevo();
    reloj.reproducir();
    reloj.avanzar(5);
    expect(reloj.tiempo).toBeCloseTo(0.1 * ANIO);
  });

  test('pausar y reproducir; ocultar la pestaña también pausa', () => {
    const { reloj } = nuevo();
    reloj.reproducir();
    reloj.pausar();
    expect(reloj.estado).toBe('pausaUsuario');
    reloj.avanzar(0.1);
    expect(reloj.tiempo).toBe(0);
    reloj.reproducir();
    expect(reloj.estado).toBe('reproduciendo');
  });

  test('una narración pendiente fija el reloj en su momento y espera; al terminar sigue', () => {
    const { reloj, p } = nuevo([[0.05 * ANIO, 'narracion']]);
    reloj.reproducir();
    reloj.avanzar(0.1);
    expect([reloj.estado, reloj.tiempo]).toEqual(['pausaNarracion', 0.05 * ANIO]);
    reloj.avanzar(0.1);
    expect(reloj.tiempo).toBe(0.05 * ANIO);
    reloj.continuar();
    expect(reloj.estado).toBe('reproduciendo');
    expect(p.activados).toEqual([0.05 * ANIO]);
  });

  test('una pregunta espera hasta Continuar u Omitir', () => {
    const { reloj } = nuevo([[0, 'pregunta']]);
    reloj.reproducir();
    reloj.avanzar(0.1);
    expect([reloj.estado, reloj.tiempo]).toEqual(['pausaPregunta', 0]);
    reloj.continuar();
    expect(reloj.estado).toBe('reproduciendo');
  });

  test('un evento sonoro no detiene el reloj', () => {
    const { reloj, p } = nuevo([[0.02 * ANIO, 'seguir']]);
    reloj.reproducir();
    reloj.avanzar(0.1);
    expect(reloj.estado).toBe('reproduciendo');
    expect(reloj.tiempo).toBeCloseTo(0.1 * ANIO);
    expect(p.activados).toEqual([0.02 * ANIO]);
  });

  test('pausar durante una narración y reproducir retoma primero la narración', () => {
    const { reloj } = nuevo([[0, 'narracion']]);
    reloj.reproducir();
    reloj.avanzar(0.1);
    reloj.pausar();
    reloj.reproducir();
    expect(reloj.estado).toBe('pausaNarracion');
  });

  test('cursor: si reproducía o esperaba sigue reproduciendo; si no, queda en pausa', () => {
    const a = nuevo([[0, 'narracion']]).reloj;
    a.reproducir();
    a.avanzar(0.1);
    a.irA(10 * ANIO);
    expect([a.estado, a.tiempo]).toEqual(['reproduciendo', 10 * ANIO]);
    const b = nuevo().reloj;
    b.irA(10 * ANIO);
    expect(b.estado).toBe('pausaUsuario');
  });

  test('reiniciar vuelve a cero, detenido y con la velocidad inicial', () => {
    const { reloj } = nuevo();
    reloj.reproducir();
    reloj.cambiarVelocidad({ valor: 5, unidad: 'anio' });
    reloj.avanzar(0.1);
    reloj.reiniciar();
    expect([reloj.estado, reloj.tiempo, reloj.velocidad]).toEqual(['detenido', 0, { valor: 1, unidad: 'anio' }]);
  });

  test('repetir espera la narración y luego vuelve al estado anterior', () => {
    const { reloj } = nuevo();
    reloj.reproducir();
    reloj.pausar();
    reloj.esperarNarracion();
    expect(reloj.estado).toBe('pausaNarracion');
    reloj.continuar();
    expect(reloj.estado).toBe('pausaUsuario');
  });

  test('la historia «En su día a día» hace esperar al reloj; si termina durante la pausa, al reanudar sigue andando', () => {
    const { reloj } = nuevo();
    reloj.reproducir();
    reloj.esperarNarracion();
    reloj.soltarEspera();
    expect(reloj.estado).toBe('reproduciendo');
    reloj.esperarNarracion();
    reloj.pausar();
    reloj.soltarEspera();
    reloj.reproducir();
    expect(reloj.estado).toBe('reproduciendo');
  });

  test('al llegar al final queda terminado', () => {
    const { reloj } = nuevo();
    reloj.irA(aGlobal(linea, 'aguda', 5.9));
    reloj.reproducir();
    for (let i = 0; i < 200; i++) reloj.avanzar(0.1);
    expect([reloj.estado, reloj.tiempo]).toEqual(['terminado', linea[1].fin]);
  });
});
