import * as THREE from 'three';
import type { Encuadre, Enfermedad, IdNivel, Narracion } from '../datos/tipos';

const ORDEN: IdNivel[] = ['cuerpo', 'organo', 'tejido'];
export const DURACION_VIAJE = 1.5; // s, el máximo de CA-08: un viaje que se alcanza a ver
/** Viaje entre dos lugares lejanos (del ojo al pie): se aleja hasta ver los dos y se acerca al segundo. */
export const DURACION_VIAJE_LEJANO = 2.4; // s
/** Distancia para ver dos lugares juntos: 1,4 veces lo que los separa (con un campo de visión de unos 45°). */
const MARGEN_DOS_LUGARES = 1.4;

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

/**
 * Lleva la cámara al encuadre de cada nivel (RF-02, CP-02). Todos los niveles están en el mismo mundo —el
 * corazón dentro del cuerpo y la arteria sobre el corazón—, así que nada se oculta: la cámara se acerca.
 * La distancia al objetivo cambia en escala logarítmica, para pasar de metros a centímetros sin saltos.
 */
export class Camarografo {
  nivel: IdNivel = 'cuerpo';
  /** `subida`: cuánto se aleja a mitad de camino, en escala logarítmica (0 = viaje directo). */
  private viaje: { desde: Encuadre; hacia: Encuadre; t: number; duracion: number; subida: number } | null = null;

  /** Hay un viaje de cámara en curso (la vista muestra un efecto de «zum»). */
  get viajando() {
    return !!this.viaje;
  }

  constructor(
    private camara: THREE.Camera,
    private controles: { target: THREE.Vector3; enabled: boolean; minDistance?: number; maxDistance?: number },
    grupos: Map<IdNivel, THREE.Object3D>,
    private encuadres: Map<IdNivel, Encuadre>,
  ) {
    for (const grupo of grupos.values()) grupo.visible = true;
  }

  /**
   * Viaja al nivel; con `encuadre` usa ese en vez del del nivel (narraciones, T-42). Siempre es animado, aunque el
   * sistema pida reducir movimiento: el viaje muestra a dónde se va dentro del cuerpo (movimiento esencial).
   * Si los dos lugares no caben juntos en el encuadre más abierto de los dos (del ojo al pie), la cámara se aleja
   * hasta verlos a ambos y luego se acerca al segundo, en vez de deslizarse pegada al cuerpo.
   */
  ir(nivel: IdNivel, encuadre = this.encuadres.get(nivel)) {
    if (!encuadre) return;
    const desde = { posicion: this.camara.position.toArray(), objetivo: this.controles.target.toArray() } as Encuadre;
    const distancia = (e: Encuadre) => new THREE.Vector3(...e.posicion).distanceTo(new THREE.Vector3(...e.objetivo)) || 1e-6;
    const separacion = new THREE.Vector3(...desde.objetivo).distanceTo(new THREE.Vector3(...encuadre.objetivo));
    const media = (Math.log(distancia(desde)) + Math.log(distancia(encuadre))) / 2;
    const subida = Math.max(0, Math.log(separacion * MARGEN_DOS_LUGARES || 1e-6) - media);
    const lejano = Math.log(separacion * MARGEN_DOS_LUGARES || 1e-6) > Math.log(Math.max(distancia(desde), distancia(encuadre)));
    this.viaje = { desde, hacia: encuadre, t: 0, duracion: lejano ? DURACION_VIAJE_LEJANO : DURACION_VIAJE, subida: lejano ? subida : 0 };
    this.nivel = nivel;
    this.controles.enabled = false;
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

  /** El usuario toma la cámara: el viaje se corta donde está. */
  cancelar() {
    if (!this.viaje) return;
    this.viaje = null;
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
    v.t = Math.min(v.t + pasoReal / v.duracion, 1);
    if (v.t === 1) {
      this.camara.position.fromArray(v.hacia.posicion);
      this.controles.target.fromArray(v.hacia.objetivo);
      this.camara.lookAt(this.controles.target);
      this.viaje = null;
      this.controles.enabled = true;
      return;
    }
    const f = suave(v.t);
    // En un viaje lejano el objetivo se mueve sobre todo mientras la cámara está lejos (a mitad de camino).
    const g = v.subida ? suave(f) : f;
    const objetivo = new THREE.Vector3().fromArray(v.desde.objetivo).lerp(new THREE.Vector3(...v.hacia.objetivo), g);
    const ida = new THREE.Vector3().fromArray(v.desde.posicion).sub(new THREE.Vector3(...v.desde.objetivo));
    const vuelta = new THREE.Vector3().fromArray(v.hacia.posicion).sub(new THREE.Vector3(...v.hacia.objetivo));
    const distancia = Math.exp(THREE.MathUtils.lerp(Math.log(ida.length() || 1e-6), Math.log(vuelta.length() || 1e-6), f) + v.subida * Math.sin(Math.PI * v.t));
    const direccion = ida.normalize().lerp(vuelta.normalize(), f).normalize();
    this.controles.target.copy(objetivo);
    this.camara.position.copy(objetivo).addScaledVector(direccion, distancia);
    this.camara.lookAt(objetivo);
  }

}
