import * as THREE from 'three';
import type { Encuadre, Enfermedad, IdNivel, Narracion } from '../datos/tipos';
import { actualizarOpacidad, materiales } from './capas';

const ORDEN: IdNivel[] = ['cuerpo', 'organo', 'tejido'];
export const DURACION_VIAJE = 1.2; // s, dentro del máximo de 1,5 s (CA-08)

/** "Volver" sube un nivel; en el cuerpo no hay a dónde subir. */
export const nivelSuperior = (nivel: IdNivel): IdNivel | null => ORDEN[ORDEN.indexOf(nivel) - 1] ?? null;

/** Si la etapa no tiene el nivel actual, el más cercano que la tenga, buscando primero hacia arriba (RF-02). */
export function nivelDisponible(enfermedad: Enfermedad, actual: IdNivel, etapa: string): IdNivel {
  // Una lista de etapas vacía significa que el nivel está en todas (como en validar.ts).
  const tiene = (id: IdNivel) => enfermedad.niveles.some((n) => n.id === id && (!n.etapas.length || n.etapas.includes(etapa)));
  const i = ORDEN.indexOf(actual);
  const candidatos = [...ORDEN.slice(0, i + 1).reverse(), ...ORDEN.slice(i + 1)];
  return candidatos.find(tiene) ?? actual;
}

const suave = (x: number) => x * x * (3 - 2 * x);

function fundir(grupo: THREE.Object3D, opacidad: number) {
  grupo.visible = opacidad > 0;
  grupo.traverse((o) => {
    for (const m of materiales(o)) {
      m.userData.opacidadNivel = opacidad;
      actualizarOpacidad(m);
    }
  });
}

/** Lleva la cámara al encuadre de cada nivel y funde un modelo en el otro (RF-02, CP-02). */
export class Camarografo {
  nivel: IdNivel = 'cuerpo';
  private viaje: { desde: Encuadre; hacia: Encuadre; anterior: IdNivel; t: number } | null = null;

  constructor(
    private camara: THREE.Camera,
    private controles: { target: THREE.Vector3; enabled: boolean; minDistance?: number; maxDistance?: number },
    private grupos: Map<IdNivel, THREE.Object3D>,
    private encuadres: Map<IdNivel, Encuadre>,
    private sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  ) {
    for (const [id, grupo] of grupos) fundir(grupo, id === this.nivel ? 1 : 0);
  }

  get viajando() {
    return this.viaje !== null;
  }

  /** Viaja al nivel; con `encuadre` usa ese en vez del del nivel (narraciones, T-42). */
  ir(nivel: IdNivel, encuadre = this.encuadres.get(nivel)) {
    if (!encuadre) return;
    const desde = { posicion: this.camara.position.toArray(), objetivo: this.controles.target.toArray() } as Encuadre;
    this.viaje = { desde, hacia: encuadre, anterior: this.nivel, t: 0 };
    this.nivel = nivel;
    this.controles.enabled = false;
    this.actualizar(this.sinMovimiento() ? DURACION_VIAJE : 0);
  }

  /** Sube al nivel de arriba que tenga la enfermedad (puede no tener "órgano"). */
  volver() {
    let arriba = nivelSuperior(this.nivel);
    while (arriba && !this.encuadres.has(arriba)) arriba = nivelSuperior(arriba);
    if (arriba) this.ir(arriba);
  }

  /** Encuadre de una narración (RF-07): su nivel y su encuadre; sin encuadre no se mueve. */
  irANarracion(narracion: Narracion) {
    if (narracion.camara) this.ir(narracion.camara.nivel, narracion.camara);
  }

  /** El usuario toma la cámara: el viaje se corta donde está y el nivel nuevo queda del todo visible. */
  cancelar() {
    const v = this.viaje;
    if (!v) return;
    this.viaje = null;
    if (v.anterior !== this.nivel) {
      fundir(this.grupos.get(v.anterior)!, 0);
      fundir(this.grupos.get(this.nivel)!, 1);
    }
    this.controles.enabled = true;
  }

  /** Flechas con foco en el 3D (spec §10): gira alrededor del objetivo, como al arrastrar. */
  girar(horizontal: number, vertical: number) {
    this.cancelar();
    const desplazamiento = this.camara.position.clone().sub(this.controles.target);
    const esfera = new THREE.Spherical().setFromVector3(desplazamiento);
    esfera.theta -= horizontal;
    // Sin pasar por los polos, donde la cámara daría la vuelta de golpe.
    esfera.phi = THREE.MathUtils.clamp(esfera.phi - vertical, 0.05, Math.PI - 0.05);
    this.camara.position.copy(this.controles.target).add(desplazamiento.setFromSpherical(esfera));
    this.camara.lookAt(this.controles.target);
  }

  /** "+" y "−" (spec §10): factor < 1 acerca y > 1 aleja, dentro de los límites de los controles. */
  acercar(factor: number) {
    this.cancelar();
    const desplazamiento = this.camara.position.clone().sub(this.controles.target);
    const distancia = THREE.MathUtils.clamp(
      desplazamiento.length() * factor,
      this.controles.minDistance ?? 0.01,
      Math.min(this.controles.maxDistance ?? Infinity, 1000),
    );
    this.camara.position.copy(this.controles.target).add(desplazamiento.setLength(distancia));
  }

  /** Arrastrar, girar la rueda o tocar el lienzo durante un viaje devuelve el control al usuario (RF-07). */
  escucharUsuario(lienzo: HTMLElement) {
    for (const evento of ['pointerdown', 'wheel', 'touchstart']) lienzo.addEventListener(evento, () => this.cancelar(), { passive: true });
  }

  /** Avanza el viaje con el tiempo real del fotograma. */
  actualizar(pasoReal: number) {
    const v = this.viaje;
    if (!v) return;
    v.t = Math.min(v.t + pasoReal / DURACION_VIAJE, 1);
    const f = suave(v.t);
    this.camara.position.fromArray(v.desde.posicion).lerp(new THREE.Vector3(...v.hacia.posicion), f);
    this.controles.target.fromArray(v.desde.objetivo).lerp(new THREE.Vector3(...v.hacia.objetivo), f);
    this.camara.lookAt(this.controles.target);
    if (v.anterior !== this.nivel) {
      fundir(this.grupos.get(v.anterior)!, 1 - f);
      fundir(this.grupos.get(this.nivel)!, f);
    }
    if (v.t === 1) {
      this.viaje = null;
      this.controles.enabled = true;
    }
  }
}
