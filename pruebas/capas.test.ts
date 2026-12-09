import * as THREE from 'three';
import { expect, test } from 'vitest';
import { ESTADO_INICIAL } from '../src/estado';
import { animarCapas, aplicarCapas, apartarContexto, capasAlEntrar, materialesDeContexto, OPACIDAD_TAPA, opacidadDeContexto } from '../src/escena/capas';

const parte = (nombre: string, capa: string) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  m.name = nombre;
  m.userData.capa = capa;
  return m;
};

test('cada capa se muestra u oculta; la piel sobre una estructura resaltada queda semitransparente (CP-11)', () => {
  const raiz = new THREE.Group();
  const [piel, musculo, corazon, arteria] = [parte('piel', 'piel'), parte('musculo', 'musculos'), parte('corazon', 'organos'), parte('arteria', 'vasos')];
  raiz.add(piel, musculo, corazon, arteria);
  aplicarCapas(raiz, ESTADO_INICIAL.capas, new Set(['corazon']));
  expect([piel.visible, musculo.visible, corazon.visible]).toEqual([true, false, true]);
  expect(piel.material.opacity).toBe(OPACIDAD_TAPA);
  expect(piel.material.transparent).toBe(true);
  expect([corazon.material.opacity, arteria.material.opacity]).toEqual([1, 1]);
  aplicarCapas(raiz, ESTADO_INICIAL.capas, new Set());
  expect([piel.material.opacity, piel.material.transparent]).toEqual([1, false]);
});

test('al entrar en un nivel se ven solo sus capas iniciales (spec §7)', () => {
  expect(capasAlEntrar(['piel', 'organos'])).toEqual({ piel: true, musculos: false, esqueleto: false, organos: true, vasos: false });
  expect(Object.values(capasAlEntrar([])).some(Boolean)).toBe(false);
});

test('las capas de fuera son las únicas que tapan: el corazón no se vuelve translúcido sobre una arteria resaltada', () => {
  const raiz = new THREE.Group();
  const [piel, corazon, arteria] = [parte('piel', 'piel'), parte('corazon', 'organos'), parte('arteria', 'vasos')];
  raiz.add(piel, corazon, arteria);
  aplicarCapas(raiz, ESTADO_INICIAL.capas, new Set(['arteria']));
  expect([piel.material.opacity, corazon.material.opacity]).toEqual([OPACIDAD_TAPA, 1]);
});

test('con fundido suave, una capa desaparece poco a poco y al final deja de dibujarse', () => {
  const raiz = new THREE.Group();
  const piel = parte('piel', 'piel');
  raiz.add(piel);
  aplicarCapas(raiz, { ...ESTADO_INICIAL.capas, piel: true }, new Set());
  aplicarCapas(raiz, { ...ESTADO_INICIAL.capas, piel: false }, new Set(), true);
  expect(piel.visible).toBe(true);
  animarCapas(raiz, 0.3);
  expect(piel.material.opacity).toBeCloseTo(0.5);
  animarCapas(raiz, 0.5);
  expect([piel.material.opacity, piel.visible]).toEqual([0, false]);
  aplicarCapas(raiz, { ...ESTADO_INICIAL.capas, piel: true }, new Set(), true);
  expect(piel.visible).toBe(true);
  animarCapas(raiz, 1);
  expect(piel.material.opacity).toBe(1);
});

test('el cuerpo se ve entero de lejos y como silueta tenue al acercarse a un órgano o a un tejido', () => {
  expect(opacidadDeContexto(2.6)).toBe(1);
  expect(opacidadDeContexto(0.5)).toBeCloseTo(0.3);
  expect(opacidadDeContexto(0.01)).toBeCloseTo(0.12);
  expect(opacidadDeContexto(0.25)).toBeGreaterThan(opacidadDeContexto(0.03));
});

test('solo se atenúan las partes marcadas como contexto, y su opacidad se combina con la de su capa', () => {
  const raiz = new THREE.Group();
  const [piel, corazon] = [parte('piel', 'piel'), parte('corazon', 'organos')];
  piel.userData.contexto = true;
  raiz.add(piel, corazon);
  aplicarCapas(raiz, ESTADO_INICIAL.capas, new Set(['corazon']));
  const lista = materialesDeContexto(raiz);
  expect(lista).toEqual([piel.material]);
  apartarContexto(lista, 0.5);
  expect(piel.material.opacity).toBeCloseTo(OPACIDAD_TAPA * 0.3);
  expect(corazon.material.opacity).toBe(1);
  apartarContexto(lista, 3);
  expect(piel.material.opacity).toBeCloseTo(OPACIDAD_TAPA);
});
