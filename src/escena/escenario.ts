import * as THREE from 'three';

/**
 * Ambiente del escenario (RNF-06): luces de color que acompañan a la cámara, un fondo lavanda claro con
 * degradado y un resplandor detrás del tema, y partículas que flotan lejos, como polvo en un haz de luz.
 * Todo sigue a la cámara y se escala con la distancia al objetivo, así se ve igual en el cuerpo entero
 * que a un centímetro de una arteria.
 */

const VERTICE_FONDO = /* glsl */ `
  varying vec3 vDireccion;
  void main() {
    vDireccion = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const FRAGMENTO_FONDO = /* glsl */ `
  uniform vec3 abajo; uniform vec3 arriba; uniform vec3 resplandor;
  varying vec3 vDireccion;
  void main() {
    vec3 color = mix(abajo, arriba, smoothstep(-0.7, 0.9, vDireccion.y));
    float centro = pow(max(-vDireccion.z, 0.0), 5.0); // detrás de lo que mira la cámara
    color += resplandor * centro;
    gl_FragColor = vec4(color, 1.0);
  }`;

function luzDirigida(color: string, intensidad: number, desde: THREE.Vector3, rig: THREE.Object3D) {
  const luz = new THREE.DirectionalLight(color, intensidad);
  luz.position.copy(desde);
  const blanco = new THREE.Object3D();
  blanco.position.set(0, 0, -1);
  rig.add(luz, blanco);
  luz.target = blanco;
  return luz;
}

/** Luces en el espacio de la cámara: principal cálida arriba a la izquierda, relleno frío y contraluz cian. */
export function crearLuces() {
  const rig = new THREE.Group();
  rig.name = 'luces';
  luzDirigida('#fff4ea', 2.4, new THREE.Vector3(-1, 1.2, 0.8), rig);
  luzDirigida('#dcd6ff', 0.9, new THREE.Vector3(1.2, -0.3, 0.6), rig);
  luzDirigida('#ffffff', 2.0, new THREE.Vector3(0.4, 0.9, -2.2), rig); // desde detrás: perfila los bordes
  luzDirigida('#ffb1bd', 0.8, new THREE.Vector3(-0.9, -0.6, -1.6), rig); // un toque coral por debajo
  rig.add(new THREE.HemisphereLight('#f4f2ff', '#c9b8e8', 0.9));
  return rig;
}

function textura(): THREE.Texture {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 64;
  const ctx = lienzo.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(lienzo);
}

export class Escenario {
  readonly grupo = new THREE.Group();
  private fondo: THREE.Mesh;
  private polvo: THREE.Points;
  private quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.grupo.name = 'escenario';
    this.fondo = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 16),
      new THREE.ShaderMaterial({
        vertexShader: VERTICE_FONDO,
        fragmentShader: FRAGMENTO_FONDO,
        uniforms: {
          abajo: { value: new THREE.Color('#c7cdfa') },
          arriba: { value: new THREE.Color('#f6f4ff') },
          resplandor: { value: new THREE.Color('#ffffff') },
        },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    );
    this.fondo.renderOrder = -10;
    this.fondo.frustumCulled = false;

    const n = 260;
    const posiciones = new Float32Array(n * 3);
    const colores = new Float32Array(n * 3);
    const tonos = [new THREE.Color('#ff5d73'), new THREE.Color('#7c5cff'), new THREE.Color('#2ec4a6')];
    for (let i = 0; i < n; i++) {
      const z = -(1.4 + Math.random() * 4); // siempre más lejos que el objetivo (que está a 1)
      posiciones.set([(Math.random() - 0.5) * 2.6 * -z, (Math.random() - 0.5) * 1.6 * -z, z], i * 3);
      tonos[i % 3].toArray(colores, i * 3);
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    geometria.setAttribute('color', new THREE.BufferAttribute(colores, 3));
    this.polvo = new THREE.Points(
      geometria,
      new THREE.PointsMaterial({
        size: 5, sizeAttenuation: false, map: textura(), vertexColors: true, transparent: true, opacity: 0.35,
        depthWrite: false, blending: THREE.NormalBlending, fog: false,
      }),
    );
    this.polvo.frustumCulled = false;
    this.grupo.add(this.fondo, this.polvo);
  }

  /** Sigue a la cámara; `distancia` es la que hay al objetivo, `lejos` el plano lejano de la cámara. */
  actualizar(camara: THREE.Camera, distancia: number, lejos: number, segundos: number) {
    this.grupo.position.copy(camara.position);
    this.grupo.quaternion.copy(camara.quaternion);
    this.fondo.scale.setScalar(lejos * 0.8);
    this.polvo.scale.setScalar(distancia);
    if (!this.quieto) this.polvo.rotation.z = Math.sin(segundos * 0.05) * 0.15;
  }
}
