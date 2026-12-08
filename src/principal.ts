// Arranque de la app y bucle por fotograma (PLAN §7.1 y §7.3).
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Visor } from './escena/visor';
import { PASO_MAXIMO } from './linea-tiempo/reloj';

document.body.style.margin = '0';
const contenedor = document.createElement('div');
contenedor.style.cssText = 'width:100vw;height:100vh';
document.body.appendChild(contenedor);
const visor = new Visor(contenedor);

// shortcut: en desarrollo muestra el modelo de ejemplo hasta que llegue la integración (T-61).
if (import.meta.env.DEV) {
  new GLTFLoader()
    .setDRACOLoader(new DRACOLoader().setDecoderPath('/decodificadores/'))
    .load('/pruebas/ejemplo/modelo-ejemplo.glb', (gltf) => visor.escena.add(gltf.scene));
}

let anterior = performance.now();
visor.renderizador.setAnimationLoop((ahora) => {
  const paso = Math.min(Math.max((ahora - anterior) / 1000, 0), PASO_MAXIMO);
  anterior = ahora;
  void paso; // lo usan el reloj y los ciclos desde T-36
  visor.dibujar();
});
