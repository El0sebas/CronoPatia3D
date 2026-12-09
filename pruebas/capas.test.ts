import * as THREE from 'three';
import { expect, test } from 'vitest';
import { ESTADO_INICIAL } from '../src/estado';
import { aplicarCapas, capasAlEntrar, OPACIDAD_TAPA } from '../src/escena/capas';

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
