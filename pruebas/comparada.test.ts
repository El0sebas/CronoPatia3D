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
  comparada.ponerVista(ESTADO_INICIAL.capas, new Set(), false, false);
  comparada.actualizar(0.016, 1);
  const sana = comparada.escena.getObjectByName('a') as THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  expect(parte.material.color.getHexString()).toBe('ffffff');
  expect(sana.material.color.getHexString()).toBe('000000');
  expect(sana.geometry).toBe(parte.geometry); // la copia no duplica geometrías
  enfermo.visible = false;
  comparada.actualizar(0.016, 1);
  expect(sana.parent!.visible).toBe(false);
});

test('"Sano" se ve igual que "Enfermo": piel semitransparente sobre lo resaltado, la misma zona resaltada y el cuerpo tenue de cerca', () => {
  const piel = Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()), { name: 'piel' });
  piel.userData = { capa: 'piel', contexto: true };
  const pulmon = Object.assign(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()), { name: 'pulmon' });
  pulmon.userData.capa = 'organos';
  const enfermo = new THREE.Group().add(piel, pulmon);
  const comparada = new VistaComparada({ efectos: [], sonidos: [] } as unknown as Enfermedad, new Map<IdNivel, THREE.Object3D>([['cuerpo', enfermo]]), new Map());
  comparada.ponerVista(ESTADO_INICIAL.capas, new Set(['pulmon']), true, false);
  comparada.actualizar(0.016, 0.2); // cámara cerca del órgano
  const pielSana = comparada.escena.getObjectByName('piel') as THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  expect(comparada.contorno.map((o) => o.name)).toEqual(['pulmon']);
  expect(pielSana.material.opacity).toBeLessThan(0.3);
  expect(pielSana.material.transparent).toBe(true);
  expect(piel.material.opacity).toBe(1); // el lado enfermo no cambia por la copia
});
