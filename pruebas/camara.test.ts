import * as THREE from 'three';
import { expect, test } from 'vitest';
import type { Encuadre, Enfermedad, IdNivel, Narracion } from '../src/datos/tipos';
import { Camarografo, DURACION_VIAJE, DURACION_VIAJE_LEJANO, nivelDisponible, nivelSuperior } from '../src/escena/camara';

const grupo = () => new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
const material = (g: THREE.Object3D) => (g.children[0] as THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>).material;

function preparar() {
  const camara = new THREE.PerspectiveCamera();
  const controles = { target: new THREE.Vector3(), enabled: true };
  const grupos = new Map<IdNivel, THREE.Object3D>([['cuerpo', grupo()], ['organo', grupo()], ['tejido', grupo()]]);
  const encuadres = new Map<IdNivel, Encuadre>([
    ['cuerpo', { posicion: [0, 0, 10], objetivo: [0, 0, 0] }],
    ['organo', { posicion: [0, 1, 3], objetivo: [0, 1, 0] }],
    ['tejido', { posicion: [0, 1, 1], objetivo: [0, 1, 0.5] }],
  ]);
  camara.position.set(0, 0, 10);
  return { camara, controles, grupos, c: new Camarografo(camara, controles, grupos, encuadres) };
}

test('el viaje llega al encuadre en ≤ 1,5 s sin ocultar nada: todos los niveles están en el mismo mundo (CP-02, CA-08)', () => {
  const { camara, controles, grupos, c } = preparar();
  expect(DURACION_VIAJE).toBeLessThanOrEqual(1.5);
  c.ir('organo');
  expect(controles.enabled).toBe(false);
  c.actualizar(DURACION_VIAJE / 2);
  // A mitad de camino la distancia al objetivo es la media geométrica: 10 m → 3 m pasa por √30 m.
  expect(camara.position.distanceTo(controles.target)).toBeCloseTo(Math.sqrt(30), 5);
  expect([material(grupos.get('cuerpo')!).opacity, material(grupos.get('organo')!).opacity]).toEqual([1, 1]);
  c.actualizar(DURACION_VIAJE / 2);
  expect(camara.position.toArray()).toEqual([0, 1, 3]);
  expect(controles.target.toArray()).toEqual([0, 1, 0]);
  expect([grupos.get('cuerpo')!.visible, grupos.get('organo')!.visible, controles.enabled, c.viajando]).toEqual([true, true, true, false]);
  c.volver();
  c.actualizar(DURACION_VIAJE);
  expect(c.nivel).toBe('cuerpo');
  c.ir('tejido');
  c.actualizar(DURACION_VIAJE);
  c['encuadres'].delete('organo'); // enfermedad sin nivel "órgano": "Volver" sube directo al cuerpo
  c.volver();
  expect(c.nivel).toBe('cuerpo');
});

test('el viaje siempre es animado: no salta al destino aunque el sistema pida reducir movimiento', () => {
  const { camara, c } = preparar();
  c.ir('tejido');
  expect([camara.position.toArray(), c.viajando]).toEqual([[0, 0, 10], true]);
});

test('entre dos lugares lejanos la cámara se aleja hasta verlos a ambos y luego se acerca al segundo', () => {
  const { camara, controles, c } = preparar();
  const ojo: Encuadre = { posicion: [0, 1.6, 0.3], objetivo: [0, 1.6, 0] };
  const pie: Encuadre = { posicion: [0, 0.05, 0.3], objetivo: [0, 0.05, 0] };
  c.ir('organo', ojo);
  c.actualizar(DURACION_VIAJE);
  c.ir('organo', pie);
  c.actualizar(DURACION_VIAJE_LEJANO / 2);
  // A mitad de camino ve los dos lugares: 1,4 × 1,55 m de separación.
  expect(camara.position.distanceTo(controles.target)).toBeCloseTo(1.4 * 1.55, 5);
  c.actualizar(DURACION_VIAJE_LEJANO / 2 - 0.01);
  expect(c.viajando).toBe(true);
  c.actualizar(0.01);
  expect([camara.position.toArray(), c.viajando]).toEqual([[0, 0.05, 0.3], false]);
  // Del órgano al tejido (mismo lugar, más cerca) no se aleja: viaje directo de 1,5 s.
  c.ir('organo');
  c.actualizar(DURACION_VIAJE_LEJANO);
  c.ir('tejido');
  c.actualizar(DURACION_VIAJE);
  expect(c.viajando).toBe(false);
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

test('la narración lleva a su nivel y encuadre; si el usuario toca, recupera el control al instante (T-42)', () => {
  const { camara, controles, grupos, c } = preparar();
  const lienzo = new EventTarget() as HTMLElement;
  c.escucharUsuario(lienzo);
  c.irANarracion({ camara: { nivel: 'tejido', posicion: [1, 2, 3], objetivo: [0, 0, 1] } } as Narracion);
  c.actualizar(DURACION_VIAJE / 4);
  lienzo.dispatchEvent(new Event('pointerdown'));
  expect([c.viajando, controles.enabled, c.nivel]).toEqual([false, true, 'tejido']);
  expect([grupos.get('cuerpo')!.visible, grupos.get('tejido')!.visible]).toEqual([true, true]);
  const dondeQuedo = camara.position.toArray();
  c.actualizar(1); // ya no se mueve sola
  expect(camara.position.toArray()).toEqual(dondeQuedo);
  c.irANarracion({} as Narracion); // sin encuadre: se queda donde está
  expect(c.viajando).toBe(false);
});

test('sin interrupción llega al encuadre de la narración y se queda ahí', () => {
  const { camara, c } = preparar();
  c.irANarracion({ camara: { nivel: 'organo', posicion: [1, 2, 3], objetivo: [0, 0, 1] } } as Narracion);
  c.actualizar(DURACION_VIAJE);
  c.actualizar(5);
  expect(camara.position.toArray()).toEqual([1, 2, 3]);
});

test('las flechas giran la cámara alrededor del objetivo y +/− acercan sin cambiar la dirección (spec §10)', () => {
  const { camara, controles, c } = preparar();
  c.girar(Math.PI / 2, 0);
  expect(camara.position.distanceTo(controles.target)).toBeCloseTo(10);
  expect(camara.position.x).toBeCloseTo(-10);
  c.girar(0, 10); // no pasa por el polo
  expect(camara.position.y).toBeLessThan(10);
  expect(camara.position.distanceTo(controles.target)).toBeCloseTo(10);
  const direccion = camara.position.clone().normalize();
  c.acercar(0.5);
  expect(camara.position.length()).toBeCloseTo(5);
  expect(camara.position.clone().normalize().distanceTo(direccion)).toBeCloseTo(0);
  c.ir('organo');
  c.acercar(2); // tomar la cámara con el teclado corta el viaje, como con el ratón
  expect(c.viajando).toBe(false);
});
