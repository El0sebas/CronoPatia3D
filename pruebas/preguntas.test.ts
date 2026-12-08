import { expect, test } from 'vitest';
import type { Pregunta } from '../src/datos/tipos';
import { etapaDelPanel, PreguntaAbierta } from '../src/narrador/preguntas';
import datos from './ejemplo/enfermedades/ejemplo.json';

const p1 = datos.preguntas[0] as Pregunta; // la correcta es la 0

test('responder marca la correcta y da la explicación; solo cuenta la primera respuesta (T-29)', () => {
  let cerrada = 0;
  const abierta = new PreguntaAbierta(p1, () => cerrada++);
  expect(abierta.responder(2)).toMatchObject({ acierto: false, correcta: 0, explicacion: p1.explicacion });
  expect(abierta.responder(0).acierto).toBe(false); // ya respondió
  abierta.cerrar();
  abierta.cerrar();
  expect(cerrada).toBe(1);
});

test('omitir (o Esc, o apagar el modo) cierra sin responder', () => {
  let cerrada = false;
  const abierta = new PreguntaAbierta(p1, () => { cerrada = true; });
  abierta.cerrar();
  expect([cerrada, abierta.respuesta]).toEqual([true, null]);
});

test('mientras hay una pregunta, el panel muestra la etapa anterior', () => {
  expect(etapaDelPanel(1, true)).toBe(0);
  expect(etapaDelPanel(1, false)).toBe(1);
  expect(etapaDelPanel(0, true)).toBe(0);
});
