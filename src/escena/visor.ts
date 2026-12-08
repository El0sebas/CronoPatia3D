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
  private dibujo: RenderPass;
  /** Vista comparada (RF-13): a la izquierda esta escena ("Sano"), a la derecha la principal. */
  private comparada: THREE.Scene | null = null;
  private rotulos: HTMLElement[];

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
    this.crearEntorno();
    // La luz de entorno es una textura dibujada en la GPU: se pierde con el contexto y hay que rehacerla.
    this.renderizador.domElement.addEventListener('webglcontextrestored', () => this.crearEntorno());

    this.camara.position.set(0, 0, 4);
    this.controles = new OrbitControls(this.camara, this.renderizador.domElement);
    this.controles.enableDamping = true; // movimiento suave con ratón y panel táctil

    this.composicion = new EffectComposer(this.renderizador);
    this.dibujo = new RenderPass(this.escena, this.camara);
    this.composicion.addPass(this.dibujo);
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

    contenedor.style.position ||= 'relative';
    this.rotulos = ['Sano', 'Enfermo'].map((texto, i) => {
      const r = document.createElement('div');
      r.textContent = texto;
      r.hidden = true;
      r.style.cssText = `position:absolute;top:12px;${i ? 'right' : 'left'}:12px;padding:4px 12px;border-radius:6px;background:#0b1a33cc;color:#fff;font:600 18px system-ui,sans-serif;pointer-events:none`;
      contenedor.appendChild(r);
      return r;
    });
    new ResizeObserver(() => this.ajustar()).observe(contenedor);
    this.ajustar();
    this.ponerCalidad('alta', false);
  }

  private crearEntorno() {
    const entorno = new THREE.PMREMGenerator(this.renderizador);
    this.escena.environment = entorno.fromScene(new RoomEnvironment()).texture;
    if (this.comparada) this.comparada.environment = this.escena.environment;
    entorno.dispose();
  }

  /** Con la vista comparada cada lado ocupa media pantalla, con la misma cámara. */
  private ajustar() {
    const contenedor = this.renderizador.domElement.parentElement!;
    const { clientWidth: ancho, clientHeight: alto } = contenedor;
    const mitad = this.comparada ? ancho / 2 : ancho;
    this.camara.aspect = mitad / alto;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(ancho, alto);
    this.composicion.setSize(mitad, alto);
  }

  /** Activa o quita la vista comparada; quien llama pone la calidad básica mientras esté activa (RF-13). */
  ponerComparada(sana: THREE.Scene | null) {
    this.comparada = sana;
    if (sana) {
      sana.background = this.escena.background;
      sana.environment = this.escena.environment;
    }
    for (const r of this.rotulos) r.hidden = !sana;
    this.ajustar();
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
    if (!this.comparada) return this.composicion.render();
    // Dos dibujos por fotograma, cada uno en su mitad: el último paso va a la pantalla dentro del recorte.
    const { width: ancho, height: alto } = this.renderizador.getSize(new THREE.Vector2());
    const resaltadas = this.contorno.selectedObjects;
    this.renderizador.setScissorTest(true);
    for (const [escena, x] of [[this.comparada, 0], [this.escena, ancho / 2]] as const) {
      this.renderizador.setViewport(x, 0, ancho / 2, alto);
      this.renderizador.setScissor(x, 0, ancho / 2, alto);
      this.dibujo.scene = this.contorno.renderScene = escena;
      this.contorno.selectedObjects = escena === this.escena ? resaltadas : [];
      this.composicion.render();
    }
    this.dibujo.scene = this.contorno.renderScene = this.escena;
    this.contorno.selectedObjects = resaltadas;
    this.renderizador.setScissorTest(false);
    this.renderizador.setViewport(0, 0, ancho, alto);
  }
}
