import { expect, test } from 'vitest';
import { accionDeTecla } from '../src/interfaz/teclado';

test('cada tecla del mapa de spec §10 tiene su acción', () => {
  const mapa: [string, string][] = [
    [' ', 'reproducirOPausar'], ['Home', 'reiniciar'], ['PageUp', 'etapaAnterior'], ['PageDown', 'etapaSiguiente'],
    ['[', 'velocidadMenor'], [']', 'velocidadMayor'], ['1', 'nivel1'], ['2', 'nivel2'], ['3', 'nivel3'], ['Escape', 'volver'],
    ['+', 'acercar'], ['-', 'alejar'], ['n', 'narrador'], ['s', 'saltar'], ['r', 'repetir'], ['h', 'resaltado'],
    ['a', 'silenciarAmbiente'], ['q', 'calidad'], ['v', 'comparada'], ['p', 'preguntas'], ['f', 'pantallaCompleta'],
  ];
  for (const [key, accion] of mapa) expect(accionDeTecla({ key }, 'otro'), key).toBe(accion);
  expect(accionDeTecla({ key: 'N' }, 'otro')).toBe('narrador'); // con mayúsculas también
});

test('las flechas giran solo con foco en el 3D; en el cursor y en los controles son suyas', () => {
  expect(accionDeTecla({ key: 'ArrowLeft' }, 'vista')).toBe('girarIzquierda');
  expect(accionDeTecla({ key: 'ArrowUp' }, 'vista')).toBe('girarArriba');
  for (const foco of ['cursor', 'control', 'otro'] as const) expect(accionDeTecla({ key: 'ArrowRight' }, foco)).toBeNull();
});

test('Espacio activa el botón enfocado; Ctrl, Alt, Cmd y los campos de texto quedan al navegador', () => {
  expect(accionDeTecla({ key: ' ' }, 'control')).toBeNull();
  expect(accionDeTecla({ key: ' ' }, 'vista')).toBe('reproducirOPausar');
  expect(accionDeTecla({ key: ' ' }, 'cursor')).toBe('reproducirOPausar');
  expect(accionDeTecla({ key: 'r', ctrlKey: true }, 'otro')).toBeNull();
  expect(accionDeTecla({ key: 'f', metaKey: true }, 'otro')).toBeNull();
  expect(accionDeTecla({ key: 'n' }, 'texto')).toBeNull();
  expect(accionDeTecla({ key: 'x' }, 'otro')).toBeNull();
});
