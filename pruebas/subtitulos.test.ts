import { expect, test } from 'vitest';
import type { Narracion } from '../src/datos/tipos';
import { crearTemporizador, subtituloEn } from '../src/narrador/subtitulos';
import datos from './ejemplo/enfermedades/ejemplo.json';

const n1 = datos.narraciones[0] as Narracion; // 0–2,5 s y 2,75–5 s

test('cada segmento aparece en su tiempo; en el silencio se mantiene el anterior (T-28)', () => {
  expect(subtituloEn(n1, 0)?.desde).toBe(0);
  expect(subtituloEn(n1, 2.6)?.desde).toBe(0); // silencio de 0,25 s entre segmentos
  expect(subtituloEn(n1, 2.75)?.texto).toBe('Dura de 10 a 20 años.'); // se lee el texto; la voz dice "diez a veinte"
  expect(subtituloEn(n1, 5)).toBeNull();
});

test('con el narrador apagado, un temporizador da los mismos tiempos (RN-09, CP-06)', () => {
  let ahora = 100;
  const temporizador = crearTemporizador(() => ahora);
  ahora = 102.9;
  expect(subtituloEn(n1, temporizador.segundos())?.desde).toBe(2.75);
  temporizador.reiniciar();
  expect(temporizador.segundos()).toBe(0);
});
