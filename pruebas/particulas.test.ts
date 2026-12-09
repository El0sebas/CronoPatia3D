import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Efecto } from '../src/datos/tipos';
import { Particulas, puntosDelCamino } from '../src/escena/particulas';

const sangre: Efecto = { clave: 'sangre', nodo: 'camino', tipo: 'particulas', inicial: 1, parametros: { camino: 'camino', color: '#c0392b', cantidadMax: 100, velocidad: 'flujo.intensidad' } };

function escena() {
  const raiz = new THREE.Group();
  for (const [i, x] of [3, 0, 1, 2].entries()) raiz.add(Object.assign(new THREE.Object3D(), { name: `camino_0${[3, 0, 1, 2][i]}` }).translateX(x));
  raiz.add(Object.assign(new THREE.Object3D(), { name: 'otro_00' }));
  return raiz;
}

test('el trayecto se arma con los puntos vacíos en orden', () => {
  const raiz = escena();
  expect(puntosDelCamino(raiz.getObjectByName('camino_00')!, 'camino').map((p) => p.x)).toEqual([0, 1, 2, 3]);
});

test('la densidad sigue al estado y la velocidad al sonido (T-38)', () => {
  const raiz = escena();
  const particulas = new Particulas(raiz, [sangre]);
  const { malla } = particulas.sistemas[0];
  expect(malla.parent).toBe(raiz);
  particulas.actualizar({}, { 'flujo.intensidad': 0.5 }, 0);
  expect(malla.count).toBe(100); // inicial 1: todas
  particulas.actualizar({ sangre: 0.25 }, { 'flujo.intensidad': 0.5 }, 0);
  expect(malla.count).toBe(25);
  particulas.actualizar({ sangre: 0 }, {}, 0);
  expect(malla.count).toBe(0);
  particulas.actualizar({ sangre: 1 }, { 'flujo.intensidad': 0.5 }, 0.5); // media vuelta por segundo × 0,5 s
  expect(particulas.sistemas[0].avance).toBeCloseTo(0.25);
  const m = new THREE.Matrix4();
  malla.getMatrixAt(0, m);
  const x = new THREE.Vector3().setFromMatrixPosition(m).x;
  expect(x).toBeGreaterThan(0.5); // la primera partícula avanzó un cuarto del trayecto (≈ 0,75, más su desvío)
  expect(x).toBeLessThan(1);
});

test('el radio es 1/120 del trayecto y "tamano" lo escala', () => {
  const radio = (efecto: Efecto) => {
    const { malla } = new Particulas(escena(), [efecto]).sistemas[0];
    malla.geometry.computeBoundingSphere();
    return malla.geometry.boundingSphere!.radius;
  };
  expect(radio(sangre)).toBeCloseTo(3 / 120, 3);
  expect(radio({ ...sangre, parametros: { ...sangre.parametros, tamano: 0.5 } })).toBeCloseTo(1.5 / 120, 3);
});
