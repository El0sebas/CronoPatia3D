import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const COLOR_FONDO = '#0b1a33'; // azul oscuro (RNF-06)

/** Renderizador, escena con la luz de entorno común y cámara con OrbitControls (RF-02, RNF-06). */
export class Visor {
  readonly renderizador: THREE.WebGLRenderer;
  readonly escena = new THREE.Scene();
  readonly camara = new THREE.PerspectiveCamera(45, 1, 0.01, 100);
  readonly controles: OrbitControls;

  constructor(contenedor: HTMLElement) {
    this.renderizador = new THREE.WebGLRenderer({ antialias: true });
    this.renderizador.setPixelRatio(devicePixelRatio);
    this.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    contenedor.appendChild(this.renderizador.domElement);

    this.escena.background = new THREE.Color(COLOR_FONDO);
    const entorno = new THREE.PMREMGenerator(this.renderizador);
    this.escena.environment = entorno.fromScene(new RoomEnvironment()).texture;
    entorno.dispose();

    this.camara.position.set(0, 0, 4);
    this.controles = new OrbitControls(this.camara, this.renderizador.domElement);
    this.controles.enableDamping = true; // movimiento suave con ratón y panel táctil

    const ajustar = () => {
      const { clientWidth: ancho, clientHeight: alto } = contenedor;
      this.camara.aspect = ancho / alto;
      this.camara.updateProjectionMatrix();
      this.renderizador.setSize(ancho, alto);
    };
    new ResizeObserver(ajustar).observe(contenedor);
    ajustar();
  }

  dibujar() {
    this.controles.update();
    this.renderizador.render(this.escena, this.camara);
  }
}
