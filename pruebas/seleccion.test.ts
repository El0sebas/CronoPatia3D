import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Estructura } from '../src/datos/tipos';
import { estructuraEn } from '../src/escena/seleccion';

const caja = (nombre: string, z: number) => Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()), { name: nombre }).translateZ(z);

test('el clic encuentra la estructura del catálogo más cercana que esté visible y no tape a otra (T-34)', () => {
  const camara = new THREE.PerspectiveCamera();
  camara.position.z = 5;
  camara.updateMatrixWorld();
  const raiz = new THREE.Group();
  const delante = caja('delante', 1);
  const detras = caja('detras', -1);
  const hijo = caja('sin-catalogo', 0);
  detras.add(hijo);
  raiz.add(delante, detras);
  raiz.updateMatrixWorld();
  const catalogo = new Map(['delante', 'detras'].map((id) => [id, { id, nombre: id } as Estructura]));
  const centro = new THREE.Vector2(0, 0);
  expect(estructuraEn(camara, raiz, centro, catalogo)?.id).toBe('delante');
  delante.visible = false;
  expect(estructuraEn(camara, raiz, centro, catalogo)?.id).toBe('detras'); // el hijo sin catálogo da su padre
  delante.visible = true;
  delante.material.userData.opacidadCapa = 0.3;
  expect(estructuraEn(camara, raiz, centro, catalogo)?.id).toBe('detras');
  expect(estructuraEn(camara, raiz, new THREE.Vector2(0.9, 0.9), catalogo)).toBeNull();
});
