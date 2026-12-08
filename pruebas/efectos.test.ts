import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Efecto } from '../src/datos/tipos';
import { EfectosSimples } from '../src/escena/efectos';

const efectos: Efecto[] = [
  { clave: 'crecer', nodo: 'a', tipo: 'morph', parametros: { morph: 'crecer' } },
  { clave: 'aparecer', nodo: 'b', tipo: 'opacidad' },
  { clave: 'lesion', nodo: 'a', tipo: 'color', parametros: { color: '#ffffff' } },
  { clave: 'agrandar', nodo: 'b', tipo: 'escala', parametros: { max: 1.5 } },
];

function escena() {
  const geo = new THREE.BoxGeometry();
  geo.morphAttributes.position = [geo.attributes.position.clone()];
  const a = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#000000' }));
  a.name = 'a';
  a.updateMorphTargets();
  a.morphTargetDictionary = { crecer: 0 };
  const b = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  b.name = 'b';
  return { raiz: new THREE.Group().add(a, b), a, b };
}

test('cada efecto sigue a su valor, y en 0 la parte vuelve a su estado sano (T-36)', () => {
  const { raiz, a, b } = escena();
  const e = new EfectosSimples(raiz, efectos);
  e.aplicar({ crecer: 0.6, aparecer: 0.5, lesion: 0.5, agrandar: 1 });
  expect(a.morphTargetInfluences![0]).toBe(0.6);
  expect([b.material.opacity, b.material.transparent]).toEqual([0.5, true]);
  expect(a.material.color.r).toBeCloseTo(0.5);
  expect(b.scale.x).toBeCloseTo(1.5);
  e.aplicar({ crecer: 0, aparecer: 1, lesion: 0, agrandar: 0 });
  expect([a.morphTargetInfluences![0], b.material.opacity, a.material.color.r, b.scale.x]).toEqual([0, 1, 0, 1]);
});

test('sin valor, el efecto usa su inicial (0 por defecto)', () => {
  const { raiz, b } = escena();
  new EfectosSimples(raiz, efectos).aplicar({});
  expect(b.material.opacity).toBe(0);
});
