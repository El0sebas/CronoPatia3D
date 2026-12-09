import { describe, expect, test, vi } from 'vitest';
import type { Estructura, Etapa } from '../src/datos/tipos';
import { contextoDeParte } from '../src/escena/seleccion';
import { NADA, escenaDe, sintomaPrincipal, textoVidaDiaria } from '../src/interfaz/vida-diaria';
import { ESPERA_VOZ_DIARIA, VozDiaria, type AudioSimple } from '../src/narrador/voz-diaria';

const etapa = (sintomas: string[], nivelSintomas: Etapa['nivelSintomas'] = 'leves', estructuras: string[] = []) =>
  ({ id: 'e', nombre: 'Etapa', descripcion: 'Lo que pasa.', sintomas, nivelSintomas, estructuras }) as unknown as Etapa;

describe('«En su día a día» (cambios pedidos tras T-76)', () => {
  test('lee el síntoma principal tal cual, sin añadir datos, y salta «Al principio, ningún síntoma»', () => {
    const e = etapa(['Al principio, ningún síntoma', 'Más adelante, visión borrosa o pérdida de visión']);
    expect(sintomaPrincipal(e)).toBe('Más adelante, visión borrosa o pérdida de visión');
    expect(textoVidaDiaria(e)).toBe('En su día a día: más adelante, visión borrosa o pérdida de visión.');
    expect(escenaDe(e)).toBe('vista');
  });

  test('sin síntomas, la persona hace su vida normal', () => {
    expect([textoVidaDiaria(etapa([], 'ninguno')), escenaDe(etapa([], 'ninguno'))]).toEqual([NADA, 'normal']);
  });

  test('cada síntoma real elige una escena con sentido', () => {
    const casos: [string, string][] = [
      ['Dolor, opresión o molestia en el centro o en el lado izquierdo del pecho', 'pecho'],
      ['Tos que no se va o que empeora', 'tos'],
      ['Más sed y más ganas de orinar', 'sed'],
      ['Ardor, hormigueo o entumecimiento en los pies', 'pies'],
      ['Fiebre, cansancio y pérdida de peso', 'fiebre'],
      ['Dolor en los huesos, como en la espalda o las caderas', 'espalda'],
      ['Preocupación por tener otro ataque cardíaco', 'animo'],
    ];
    expect(casos.map(([s]) => escenaDe(etapa([s])))).toEqual(casos.map(([, e]) => e));
  });
});

describe('voz de «En su día a día»', () => {
  const falso = () => {
    const creados: (AudioSimple & { sonando: boolean })[] = [];
    const voz = new VozDiaria(() => {
      const a = { volume: 1, playbackRate: 1, duration: 4, onended: null, sonando: false, play() { this.sonando = true; return Promise.resolve(); }, pause() { this.sonando = false; } };
      creados.push(a);
      return a;
    });
    return { voz, creados };
  };

  test('espera 1,2 s sin narración y suena una sola vez, con el volumen y la velocidad del narrador', () => {
    const { voz, creados } = falso();
    voz.programar('dia-tos.mp3');
    voz.actualizar(ESPERA_VOZ_DIARIA - 0.1, true, 0.5, 1.25);
    expect(creados).toHaveLength(0);
    voz.actualizar(0.2, true, 0.5, 1.25);
    expect([creados.length, creados[0].sonando, creados[0].volume, creados[0].playbackRate]).toEqual([1, true, 0.5, 1.25]);
    voz.actualizar(5, true, 0.5, 1.25);
    expect(creados).toHaveLength(1);
  });

  test('una narración la corta y, mientras hay narración, no empieza', () => {
    const { voz, creados } = falso();
    voz.programar('dia-tos.mp3');
    voz.actualizar(1, true, 1, 1);
    voz.actualizar(1, false, 1, 1); // empieza una narración
    voz.actualizar(1, true, 1, 1);
    expect(creados).toHaveLength(0);
    voz.actualizar(1, true, 1, 1);
    expect(creados[0].sonando).toBe(true);
    voz.actualizar(0.016, false, 1, 1);
    expect([creados[0].sonando, voz.hablando]).toEqual([false, false]);
  });

  test('avisa la duración ajustada a la velocidad para mantener la tarjeta', async () => {
    const { voz } = falso();
    const avisar = vi.fn();
    voz.programar('x.mp3');
    voz.actualizar(2, true, 1, 2, avisar);
    await Promise.resolve();
    expect(avisar).toHaveBeenCalledWith(2);
  });
});

test('la tarjeta de una parte cuenta qué le pasa ahora solo con datos de la etapa', () => {
  const corazon = { id: 'corazon', nombre: 'Corazón', descripcion: 'Bombea sangre.' } as Estructura;
  const placa = etapa([], 'ninguno', ['corazon']);
  const otra = { ...etapa([], 'ninguno', []), nombre: 'Otra' } as Etapa;
  expect(contextoDeParte(corazon, placa, [placa, otra])).toEqual({ afectada: true, ahora: 'Lo que pasa.', etapa: 'Etapa', otras: [] });
  expect(contextoDeParte(corazon, otra, [placa, otra])).toEqual({ afectada: false, ahora: null, etapa: 'Otra', otras: ['Etapa'] });
});
