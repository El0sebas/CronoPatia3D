import * as THREE from 'three';
import type { Estructura } from '../datos/tipos';
import { materiales } from './capas';

const visible = (o: THREE.Object3D | null): boolean => !o || (o.visible && visible(o.parent));
/** Una capa que tapa algo resaltado, o una parte oculta por un efecto, no atrapa el clic. */
const tapa = (o: THREE.Object3D) => materiales(o).some((m) => (m.userData.opacidadCapa ?? 1) < 1 || m.opacity === 0);

/** Estructura del catálogo bajo el punto (coordenadas de -1 a 1), o null (RF-03). */
export function estructuraEn(camara: THREE.Camera, raiz: THREE.Object3D, punto: THREE.Vector2, catalogo: Map<string, Estructura>) {
  const rayo = new THREE.Raycaster();
  rayo.setFromCamera(punto, camara);
  for (const { object } of rayo.intersectObject(raiz)) {
    if (!visible(object) || tapa(object)) continue;
    for (let o: THREE.Object3D | null = object; o; o = o.parent) {
      const estructura = catalogo.get(o.name);
      if (estructura) return estructura;
    }
  }
  return null;
}

/** Un clic (no un arrastre de cámara) sobre una estructura muestra su nombre y descripción junto al cursor. */
export function activarSeleccion(lienzo: HTMLElement, camara: THREE.Camera, raiz: () => THREE.Object3D, catalogo: () => Map<string, Estructura>) {
  const etiqueta = document.createElement('div');
  etiqueta.setAttribute('role', 'status');
  etiqueta.style.cssText =
    'position:fixed;display:none;max-width:280px;padding:8px 12px;border-radius:8px;background:#ffffff;color:#24204a;font:600 16px/1.4 Nunito,system-ui,sans-serif;pointer-events:none;border:2.5px solid #24204a;box-shadow:0 3px 0 #24204a';
  document.body.appendChild(etiqueta);
  let inicio = { x: 0, y: 0 };
  lienzo.addEventListener('pointerdown', (e) => (inicio = { x: e.clientX, y: e.clientY }));
  lienzo.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 5) return;
    const caja = lienzo.getBoundingClientRect();
    const punto = new THREE.Vector2(((e.clientX - caja.left) / caja.width) * 2 - 1, -((e.clientY - caja.top) / caja.height) * 2 + 1);
    const estructura = estructuraEn(camara, raiz(), punto, catalogo());
    etiqueta.style.display = estructura ? 'block' : 'none';
    if (!estructura) return;
    etiqueta.replaceChildren(Object.assign(document.createElement('strong'), { textContent: estructura.nombre }), document.createElement('br'), estructura.descripcion);
    etiqueta.style.left = `${Math.min(e.clientX + 12, innerWidth - 300)}px`;
    etiqueta.style.top = `${e.clientY + 12}px`;
  });
  return etiqueta;
}
