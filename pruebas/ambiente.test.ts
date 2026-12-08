import { expect, test } from 'vitest';
import { parametrosDe } from '../src/sonido/ambiente';

test('cada sonido toma sus parámetros del estado sonoro (T-46)', () => {
  const sonoro = { 'latido.ritmo': 130, 'latido.volumen': 0.6, 'flujo.intensidad': 0.1, 'latido2.ritmo': 50 };
  expect(parametrosDe('latido', sonoro)).toEqual({ ritmo: 130, volumen: 0.6 });
  expect(parametrosDe('flujo', sonoro)).toEqual({ intensidad: 0.1 });
  expect(parametrosDe('zumbido', sonoro)).toEqual({});
});

test('la fase del latido sale del último golpe programado', async () => {
  const { Latido } = await import('../src/sonido/sintes');
  const golpes: number[] = [];
  const nodo = () => ({ connect: (x: unknown) => x, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, start: (t: number) => golpes.push(t), stop() {} });
  const contexto = { createGain: nodo, createOscillator: nodo } as unknown as BaseAudioContext;
  const l = new Latido(contexto);
  l.poner({ ritmo: 60 });
  for (let t = 0; t <= 2; t += 0.05) l.programar(t);
  expect(l.fase(0)).toBeNull(); // antes del primer golpe
  expect(l.fase(1.27)).toBeCloseTo(0.25); // golpes en 0,02, 1,02, 2,02…
  l.poner({ ritmo: 120 }); // el próximo latido ya usa el ritmo nuevo
  for (let t = 2; t <= 3; t += 0.05) l.programar(t);
  expect(l.fase(3.02 + 0.25)).toBeCloseTo(0.5);
});
