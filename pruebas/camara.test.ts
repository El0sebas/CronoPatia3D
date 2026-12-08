import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Encuadre, Enfermedad, IdNivel } from '../src/datos/tipos';
import { Camarografo, DURACION_VIAJE, nivelDisponible, nivelSuperior } from '../src/escena/camara';

const grupo = () => new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
const material = (g: THREE.Object3D) => (g.children[0] as THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>).material;

function preparar(sinMovimiento = false) {
  const camara = new THREE.PerspectiveCamera();
  const controles = { target: new THREE.Vector3(), enabled: true };
  const grupos = new Map<IdNivel, THREE.Object3D>([['cuerpo', grupo()], ['organo', grupo()], ['tejido', grupo()]]);
  const encuadres = new Map<IdNivel, Encuadre>([
    ['cuerpo', { posicion: [0, 0, 10], objetivo: [0, 0, 0] }],
    ['organo', { posicion: [0, 1, 3], objetivo: [0, 1, 0] }],
    ['tejido', { posicion: [0, 1, 1], objetivo: [0, 1, 0.5] }],
  ]);
  camara.position.set(0, 0, 10);
  return { camara, controles, grupos, c: new Camarografo(camara, controles, grupos, encuadres, () => sinMovimiento) };
}

test('el viaje llega al encuadre en ≤ 1,5 s fundiendo un modelo en el otro (CP-02, CA-08)', () => {
  const { camara, controles, grupos, c } = preparar();
  expect(DURACION_VIAJE).toBeLessThanOrEqual(1.5);
  c.ir('organo');
  expect(controles.enabled).toBe(false);
  c.actualizar(DURACION_VIAJE / 2);
  expect(material(grupos.get('cuerpo')!).opacity).toBeCloseTo(0.5);
  expect(material(grupos.get('organo')!).opacity).toBeCloseTo(0.5);
  c.actualizar(DURACION_VIAJE / 2);
  expect(camara.position.toArray()).toEqual([0, 1, 3]);
  expect(controles.target.toArray()).toEqual([0, 1, 0]);
  expect([grupos.get('cuerpo')!.visible, grupos.get('organo')!.visible, controles.enabled, c.viajando]).toEqual([false, true, true, false]);
  c.volver();
  c.actualizar(DURACION_VIAJE);
  expect(c.nivel).toBe('cuerpo');
  c.ir('tejido');
  c.actualizar(DURACION_VIAJE);
  c['encuadres'].delete('organo'); // enfermedad sin nivel "órgano": "Volver" sube directo al cuerpo
  c.volver();
  expect(c.nivel).toBe('cuerpo');
});

test('sin animación si el sistema pide reducir movimiento', () => {
  const { camara, c } = preparar(true);
  c.ir('tejido');
  expect(camara.position.toArray()).toEqual([0, 1, 1]);
});

test('"Volver" sube un nivel; si la etapa no tiene el nivel actual, se sube al más cercano disponible (RF-02)', () => {
  expect([nivelSuperior('tejido'), nivelSuperior('organo'), nivelSuperior('cuerpo')]).toEqual(['organo', 'cuerpo', null]);
  const enfermedad = { niveles: [{ id: 'cuerpo', etapas: ['e1', 'e2'] }, { id: 'organo', etapas: ['e2'] }, { id: 'tejido', etapas: ['e1'] }] } as Enfermedad;
  expect(nivelDisponible(enfermedad, 'organo', 'e2')).toBe('organo');
  expect(nivelDisponible(enfermedad, 'organo', 'e1')).toBe('cuerpo');
  expect(nivelDisponible(enfermedad, 'cuerpo', 'e3')).toBe('cuerpo');
  const todas = { niveles: [{ id: 'cuerpo', etapas: [] as string[] }, { id: 'tejido', etapas: ['e2'] }] } as Enfermedad;
  expect(nivelDisponible(todas, 'tejido', 'e1')).toBe('cuerpo');
});
