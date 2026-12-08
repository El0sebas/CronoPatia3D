import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Calidad } from './calidad';
import { COLOR_RESALTE } from './resaltado';

export const COLOR_FONDO = '#0b1a33'; // azul oscuro (RNF-06)

/** Renderizador, escena con la luz de entorno común y cámara con OrbitControls (RF-02, RNF-06). */
export class Visor {
  readonly renderizador: THREE.WebGLRenderer;
  readonly escena = new THREE.Scene();
  readonly camara = new THREE.PerspectiveCamera(45, 1, 0.01, 100);
  readonly controles: OrbitControls;
  readonly composicion: EffectComposer;
  /** Contorno cian de las partes resaltadas (RF-06): poner las partes en `contorno.selectedObjects`. */
  readonly contorno: OutlinePass;
  /** Acabado de la calidad alta (RNF-01): oclusión ambiental, brillo y, en tejido, profundidad de campo. */
  private oclusion: GTAOPass;
  private brillo: UnrealBloomPass;
  private desenfoque: BokehPass;

  constructor(contenedor: HTMLElement) {
    this.renderizador = new THREE.WebGLRenderer({ antialias: true });
    this.renderizador.setPixelRatio(devicePixelRatio);
    // Neutral deja casi igual los tonos oscuros: el fondo sigue siendo el azul de RNF-06 tras la composición.
    this.renderizador.toneMapping = THREE.NeutralToneMapping;
    contenedor.appendChild(this.renderizador.domElement);

    // NeutralToneMapping resta x − 6,25x² (x = canal menor) a los tonos muy oscuros; se suma lo justo
    // para que, tras la composición, el fondo salga exactamente COLOR_FONDO.
    const fondo = new THREE.Color(COLOR_FONDO);
    const menor = Math.min(fondo.r, fondo.g, fondo.b);
    const extra = Math.sqrt(menor / 6.25) - menor;
    this.escena.background = fondo.addScalar(extra);
    const entorno = new THREE.PMREMGenerator(this.renderizador);
    this.escena.environment = entorno.fromScene(new RoomEnvironment()).texture;
    entorno.dispose();

    this.camara.position.set(0, 0, 4);
    this.controles = new OrbitControls(this.camara, this.renderizador.domElement);
    this.controles.enableDamping = true; // movimiento suave con ratón y panel táctil

    this.composicion = new EffectComposer(this.renderizador);
    this.composicion.addPass(new RenderPass(this.escena, this.camara));
    this.oclusion = new GTAOPass(this.escena, this.camara);
    this.desenfoque = new BokehPass(this.escena, this.camara, { aperture: 0.002, maxblur: 0.006 });
    // Suave y solo sobre los reflejos (luz > 1,5): con umbral bajo, el tejido iluminado vela todo el fondo.
    this.brillo = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.15, 0.2, 1.5);
    for (const paso of [this.oclusion, this.desenfoque, this.brillo]) this.composicion.addPass(paso);
    this.contorno = new OutlinePass(new THREE.Vector2(1, 1), this.escena, this.camara);
    this.contorno.visibleEdgeColor.set(COLOR_RESALTE);
    this.contorno.hiddenEdgeColor.set(COLOR_RESALTE).multiplyScalar(0.4);
    this.contorno.edgeStrength = 5;
    this.contorno.edgeThickness = 2;
    this.contorno.edgeGlow = 0.6;
    this.composicion.addPass(this.contorno);
    this.composicion.addPass(new OutputPass()); // mapeo de tonos y sRGB al final de la cadena

    const ajustar = () => {
      const { clientWidth: ancho, clientHeight: alto } = contenedor;
      this.camara.aspect = ancho / alto;
      this.camara.updateProjectionMatrix();
      this.renderizador.setSize(ancho, alto);
      this.composicion.setSize(ancho, alto);
    };
    new ResizeObserver(ajustar).observe(contenedor);
    ajustar();
    this.ponerCalidad('alta', false);
  }

  /** Básica: solo el contorno de resaltado. La profundidad de campo es solo para el nivel tejido. */
  ponerCalidad(calidad: Calidad, tejido: boolean) {
    this.oclusion.enabled = this.brillo.enabled = calidad === 'alta';
    this.desenfoque.enabled = calidad === 'alta' && tejido;
  }

  dibujar() {
    this.controles.update();
    // Enfoca lo que la cámara mira.
    (this.desenfoque.uniforms as Record<string, THREE.IUniform>).focus.value = this.camara.position.distanceTo(this.controles.target);
    this.composicion.render();
  }
}
