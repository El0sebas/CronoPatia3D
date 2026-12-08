import { expect, test } from 'vitest';
import { VigilanteFps } from '../src/escena/calidad';

const correr = (v: VigilanteFps, fps: number, segundos: number) => {
  let avisos = 0;
  for (let i = 0; i < fps * segundos; i++) if (v.medir(1 / fps)) avisos++;
  return avisos;
};

test('a los 3 s por debajo de 30 fps avisa una sola vez (CP-20)', () => {
  const v = new VigilanteFps();
  expect(correr(v, 60, 10)).toBe(0);
  expect(correr(v, 20, 2.5)).toBe(0);
  expect(correr(v, 20, 1.5)).toBe(1); // entre 3 y 4 s: se mide por ventanas de medio segundo
  expect(correr(v, 20, 10)).toBe(0); // se queda en básica: no vuelve a avisar
});

test('una ventana rápida reinicia la cuenta', () => {
  const v = new VigilanteFps();
  expect(correr(v, 20, 2)).toBe(0);
  expect(correr(v, 60, 0.5)).toBe(0);
  expect(correr(v, 20, 2.5)).toBe(0); // sin la ventana rápida ya habría avisado
  expect(correr(v, 20, 1.5)).toBe(1);
});
