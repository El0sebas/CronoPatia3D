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
import { crearLuces, Escenario } from './escenario';
import { COLOR_RESALTE } from './resaltado';

export const COLOR_FONDO = '#e6e8ff'; // lavanda clara, el mismo tono del borde del escenario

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
  /** Partes del lado sano con contorno (las mismas estructuras que el lado enfermo). */
  contornoComparada: THREE.Object3D[] = [];
  /** Luces que acompañan a la cámara (una copia para la escena "Sano") y el fondo con su polvo flotante. */
  private luces = crearLuces();
  private lucesSana = crearLuces();
  private escenario = new Escenario();
  private distanciaAjustada = 0;
  private rotulos: HTMLElement[];

  constructor(contenedor: HTMLElement) {
    this.renderizador = new THREE.WebGLRenderer({ antialias: true });
    this.renderizador.setPixelRatio(devicePixelRatio);
    // Neutral comprime suave las luces altas: el escenario claro no se quema.
    this.renderizador.toneMapping = THREE.NeutralToneMapping;
    contenedor.appendChild(this.renderizador.domElement);

    // El fondo real lo pinta el escenario (degradado lavanda); este color solo asoma si el escenario no se dibuja.
    this.escena.background = new THREE.Color(COLOR_FONDO);
    this.crearEntorno();
    this.escena.environmentIntensity = 0.55; // el entorno solo rellena: el carácter lo dan las luces de color
    this.escena.fog = new THREE.FogExp2(COLOR_FONDO, 0);
    this.escena.add(this.luces, this.escenario.grupo);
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
    // Sobre los bordes luminosos y los reflejos (luz > 0,85); el fondo, muy oscuro, no llega a brillar.
    this.brillo = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.18, 0.4, 0.97);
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
      // Junto a la línea que divide las dos mitades, debajo de los niveles: no los tapa nada en ninguna anchura.
      r.style.cssText = `position:absolute;z-index:4;top:76px;left:calc(50% ${i ? '+' : '-'} 10px);transform:translateX(${i ? 0 : -100}%);padding:4px 14px;border-radius:999px;border:2.5px solid #24204a;box-shadow:0 3px 0 #24204a;background:${i ? '#ffe1e6' : '#d4f6ee'};color:#24204a;font:600 18px Fredoka,system-ui,sans-serif;pointer-events:none`;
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
      sana.environmentIntensity = this.escena.environmentIntensity;
      sana.add(this.lucesSana);
    }
    for (const r of this.rotulos) r.hidden = !sana;
    this.ajustar();
  }

  /** Básica: solo el contorno de resaltado. La profundidad de campo es solo para el nivel tejido. */
  ponerCalidad(calidad: Calidad, tejido: boolean) {
    this.oclusion.enabled = this.brillo.enabled = calidad === 'alta';
    this.desenfoque.enabled = calidad === 'alta' && tejido;
  }

  /**
   * Los planos de la cámara, la niebla, la oclusión ambiental y el escenario dependen de la distancia al
   * objetivo: así se ve bien tanto el cuerpo entero (metros) como una arteria (milímetros).
   */
  /** Distancia de la cámara a lo que mira (m). */
  get distancia() {
    return Math.max(this.camara.position.distanceTo(this.controles.target), 1e-5);
  }

  private ajustarEscala() {
    const d = this.distancia;
    if (Math.abs(d - this.distanciaAjustada) > this.distanciaAjustada * 0.03) {
      this.distanciaAjustada = d;
      this.camara.near = THREE.MathUtils.clamp(d * 0.004, 0.00003, 0.05);
      this.camara.far = Math.max(d * 150, 3);
      this.camara.updateProjectionMatrix();
      (this.escena.fog as THREE.FogExp2).density = 0.16 / d;
      this.oclusion.updateGtaoMaterial({ radius: d * 0.06 });
    }
    for (const rig of [this.luces, this.lucesSana]) {
      rig.position.copy(this.camara.position);
      rig.quaternion.copy(this.camara.quaternion);
    }
    this.escenario.actualizar(this.camara, d, this.camara.far, performance.now() / 1000);
  }

  dibujar() {
    this.controles.update();
    this.ajustarEscala();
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
      this.contorno.selectedObjects = escena === this.escena ? resaltadas : this.contornoComparada;
      this.composicion.render();
    }
    this.dibujo.scene = this.contorno.renderScene = this.escena;
    this.contorno.selectedObjects = resaltadas;
    this.renderizador.setScissorTest(false);
    this.renderizador.setViewport(0, 0, ancho, alto);
  }
}
