import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import type { Enfermedad, Estructura } from '../src/datos/tipos';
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

test('los datos que nombran partes, deformaciones, clips o caminos que no están en el modelo no se cargan (CP-12)', async () => {
  const { revisarModelos } = await import('../src/escena/modelos');
  const a = malla('nodo_a');
  a.morphTargetDictionary = { crecer: 0 };
  const grupo = new THREE.Group().add(a, Object.assign(new THREE.Object3D(), { name: 'camino_00' }));
  const modelos = { niveles: new Map([['cuerpo', grupo]]), animaciones: new Map([['cuerpo', [new THREE.AnimationClip('latir', 1, [])]]]), fallidos: [] as string[] };
  const enfermedad = {
    estructuras: ['nodo_a', 'nodo_z'],
    efectos: [
      { clave: 'bien', nodo: 'nodo_a', tipo: 'morph', parametros: { morph: 'crecer' } },
      { clave: 'sin_nodo', nodo: 'nodo_x', tipo: 'color' },
      { clave: 'sin_morph', nodo: 'nodo_a', tipo: 'morph', parametros: { morph: 'encoger' } },
      { clave: 'sin_clip', nodo: 'nodo_a', tipo: 'animacion', parametros: { clip: 'girar' } },
      { clave: 'sangre', nodo: 'camino', tipo: 'particulas', parametros: { camino: 'otro' } },
    ],
  } as unknown as Enfermedad;
  expect(revisarModelos(enfermedad, modelos as never).map((p) => p.elemento)).toEqual(['Efecto sin_nodo', 'Efecto sin_morph', 'Efecto sin_clip', 'Efecto sangre', 'Estructura nodo_z']);
  expect(revisarModelos(enfermedad, { ...modelos, fallidos: ['x.glb'] } as never)).toEqual([]);
});
