// Arranque de la app y bucle por fotograma (PLAN §7.1 y §7.3).
import * as THREE from 'three';
import { PASO_MAXIMO } from './linea-tiempo/reloj';

const renderizador = new THREE.WebGLRenderer({ antialias: true });
renderizador.setPixelRatio(devicePixelRatio);
renderizador.setSize(innerWidth, innerHeight);
document.body.style.margin = '0';
document.body.appendChild(renderizador.domElement);

const escena = new THREE.Scene();
escena.background = new THREE.Color('#0b1a33'); // fondo azul oscuro (RNF-06)
const camara = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camara.position.z = 4;

// shortcut: cubo de prueba de T-30; lo reemplaza el visor de T-31.
const cubo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
escena.add(cubo);

let anterior = performance.now();
renderizador.setAnimationLoop((ahora) => {
  const paso = Math.min((ahora - anterior) / 1000, PASO_MAXIMO);
  anterior = ahora;
  cubo.rotation.x += paso;
  cubo.rotation.y += paso * 0.7;
  renderizador.render(escena, camara);
});

addEventListener('resize', () => {
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  renderizador.setSize(innerWidth, innerHeight);
});
