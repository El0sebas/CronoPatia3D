import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Efecto } from '../src/datos/tipos';
import { EfectosAnimacion, hercios } from '../src/escena/animaciones';

// Clip de 1 s que lleva la posición x de "b" de 0 a 1.
const clip = (nombre: string) => new THREE.AnimationClip(nombre, 1, [new THREE.NumberKeyframeTrack('b.position[x]', [0, 1], [0, 1])]);

function preparar(efecto: Efecto) {
  const b = new THREE.Object3D();
  b.name = 'b';
  const raiz = new THREE.Group().add(b);
  return { b, anim: new EfectosAnimacion(raiz, [clip('latir'), clip('crecer')], [efecto]) };
}

test('la frecuencia sale de un número en Hz o de un ritmo por minuto', () => {
  expect(hercios(2, {})).toBe(2);
  expect(hercios('latido.ritmo', { 'latido.ritmo': 120 })).toBe(2);
  expect(hercios('zumbido.tono', { 'zumbido.tono': 80 })).toBe(80);
});

test('un clip no cíclico avanza con la etapa (T-37)', () => {
  const { b, anim } = preparar({ clave: 'c', nodo: 'b', tipo: 'animacion', parametros: { clip: 'crecer' } });
  anim.actualizar({ c: 0.25 }, {}, 0.1);
  expect(b.position.x).toBeCloseTo(0.25);
  anim.actualizar({ c: 0.75 }, {}, 0.1);
  expect(b.position.x).toBeCloseTo(0.75);
  anim.actualizar({ c: 1 }, {}, 0.1); // al final se queda al final
  expect(b.position.x).toBeCloseTo(1);
});

test('un clip cíclico se repite al ritmo del sonido, con el tiempo real', () => {
  const { b, anim } = preparar({ clave: 'l', nodo: 'b', tipo: 'animacion', inicial: 1, ciclico: true, frecuencia: 'latido.ritmo', parametros: { clip: 'latir' } });
  const sonoro = { 'latido.ritmo': 60 }; // 1 latido por segundo
  anim.actualizar({}, sonoro, 0.3);
  expect(b.position.x).toBeCloseTo(0.3);
  anim.actualizar({}, sonoro, 0.9); // da la vuelta
  expect(b.position.x).toBeCloseTo(0.2);
  expect(anim.fases.get('latido.ritmo')).toBeCloseTo(0.2);
  anim.actualizar({}, { 'latido.ritmo': 120 }, 0.1); // al doble de ritmo avanza el doble
  expect(b.position.x).toBeCloseTo(0.4);
});

test('la escala de un efecto se suma al movimiento del clip en la misma parte', async () => {
  const { EfectosSimples } = await import('../src/escena/efectos');
  const b = new THREE.Object3D();
  b.name = 'b';
  const raiz = new THREE.Group().add(b);
  const pulso = new THREE.AnimationClip('latir', 1, [new THREE.VectorKeyframeTrack('b.scale', [0, 1], [1, 1, 1, 2, 2, 2])]);
  const latido: Efecto = { clave: 'l', nodo: 'b', tipo: 'animacion', inicial: 1, ciclico: true, frecuencia: 1, parametros: { clip: 'latir' } };
  const agrandar: Efecto = { clave: 'g', nodo: 'b', tipo: 'escala', parametros: { max: 1.5 } };
  const anim = new EfectosAnimacion(raiz, [pulso], [latido]);
  const simples = new EfectosSimples(raiz, [agrandar]);
  for (let i = 0; i < 3; i++) {
    anim.actualizar({}, {}, i ? 0 : 0.5); // escala del clip: 1,5
    simples.aplicar({ g: 1 }); // × 1,5, sin acumularse entre fotogramas
  }
  expect(b.scale.x).toBeCloseTo(2.25);
  anim.actualizar({}, {}, 0.25); // el clip avanza a 1,75
  simples.aplicar({ g: 0 });
  expect(b.scale.x).toBeCloseTo(1.75);
});

test('con sonido, el ciclo usa la fase del latido que se oye (ritmo compartido, T-47)', () => {
  const { b, anim } = preparar({ clave: 'l', nodo: 'b', tipo: 'animacion', inicial: 1, ciclico: true, frecuencia: 'latido.ritmo', parametros: { clip: 'latir' } });
  anim.actualizar({}, { 'latido.ritmo': 60 }, 0.3, { 'latido.ritmo': 0.7 });
  expect(b.position.x).toBeCloseTo(0.7);
  anim.actualizar({}, { 'latido.ritmo': 60 }, 0.1); // si el sonido falta, sigue desde ahí con su propio reloj
  expect(b.position.x).toBeCloseTo(0.8);
});
