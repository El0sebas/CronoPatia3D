import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Enfermedad, IdNivel } from '../src/datos/tipos';
import { ESTADO_INICIAL } from '../src/estado';
import { VistaComparada } from '../src/escena/comparada';
import { EfectosSimples } from '../src/escena/efectos';

test('"Sano" queda en el estado inicial aunque "Enfermo" cambie, y sigue su nivel (CP-25)', () => {
  const parte = Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: '#000000' })), { name: 'a' });
  parte.userData.capa = 'organos';
  const enfermo = new THREE.Group().add(parte);
  const enfermedad = { efectos: [{ clave: 'lesion', nodo: 'a', tipo: 'color', parametros: { color: '#ffffff' } }], sonidos: [] } as unknown as Enfermedad;
  const comparada = new VistaComparada(enfermedad, new Map<IdNivel, THREE.Object3D>([['cuerpo', enfermo]]), new Map());
  new EfectosSimples(enfermo, enfermedad.efectos).aplicar({ lesion: 1 });
  comparada.actualizar(0.016, ESTADO_INICIAL.capas);
  const sana = comparada.escena.getObjectByName('a') as THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  expect(parte.material.color.getHexString()).toBe('ffffff');
  expect(sana.material.color.getHexString()).toBe('000000');
  expect(sana.geometry).toBe(parte.geometry); // la copia no duplica geometrías
  enfermo.visible = false;
  comparada.actualizar(0.016, ESTADO_INICIAL.capas);
  expect(sana.parent!.visible).toBe(false);
});
