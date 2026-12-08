import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import type { Estructura } from '../src/datos/tipos';
import { asignarCapas, liberar } from '../src/escena/modelos';

const malla = (nombre: string) => Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ map: new THREE.Texture() })), { name: nombre });
const catalogo = [{ id: 'arteria', capa: 'vasos' }] as Estructura[];

test('la capa sale del archivo en el cuerpo y del catálogo en los órganos; los hijos la heredan (T-32)', () => {
  const piel = malla('cualquiera');
  asignarCapas(piel, 'modelos/x/cuerpo-piel.glb', catalogo);
  expect(piel.userData.capa).toBe('piel');
  const organo = new THREE.Group();
  const arteria = malla('arteria');
  const rama = malla('rama');
  arteria.add(rama);
  organo.add(arteria);
  asignarCapas(organo, 'modelos/x/organo.glb', catalogo);
  expect([organo.userData.capa, arteria.userData.capa, rama.userData.capa]).toEqual([undefined, 'vasos', 'vasos']);
});

test('liberar quita el modelo de la escena y libera geometrías, materiales y texturas', () => {
  const escena = new THREE.Scene();
  const m = malla('a');
  escena.add(m);
  const espias = [vi.spyOn(m.geometry, 'dispose'), vi.spyOn(m.material, 'dispose'), vi.spyOn(m.material.map!, 'dispose')];
  liberar(m);
  expect(escena.children).toHaveLength(0);
  for (const espia of espias) expect(espia).toHaveBeenCalledOnce();
});
