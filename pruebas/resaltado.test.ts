import * as THREE from 'three';
import { expect, test } from 'vitest';
import { COLOR_RESALTE, resaltar } from '../src/escena/resaltado';

test('las partes de la etapa brillan y se marcan para el contorno; desactivado, todo vuelve a su estado (T-39)', () => {
  const parte = (nombre: string) => Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ emissive: '#110000' })), { name: nombre });
  const arteria = parte('arteria');
  const rama = parte('rama');
  arteria.add(rama);
  const otra = parte('otra');
  const raiz = new THREE.Group().add(arteria, otra);
  const ids = new Set(['arteria']);
  expect(resaltar(raiz, ids, true)).toEqual([arteria]);
  expect(arteria.material.emissive.getHexString()).toBe(COLOR_RESALTE.slice(1));
  expect(rama.material.emissive.getHexString()).toBe(COLOR_RESALTE.slice(1)); // sus partes también
  expect(otra.material.emissive.getHexString()).toBe('110000');
  expect(resaltar(raiz, ids, false)).toEqual([]);
  expect([arteria.material.emissive.getHexString(), arteria.material.emissiveIntensity]).toEqual(['110000', 1]);
});
