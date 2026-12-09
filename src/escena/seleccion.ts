import * as THREE from 'three';
import type { Estructura, Etapa } from '../datos/tipos';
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

/** Lo que la tarjeta de una parte cuenta de la etapa actual: solo datos de la enfermedad (etapas ya citadas). */
export function contextoDeParte(estructura: Estructura, etapa: Etapa | null, etapas: Etapa[]) {
  const afectada = !!etapa && etapa.estructuras.includes(estructura.id);
  const otras = etapas.filter((e) => e !== etapa && e.estructuras.includes(estructura.id)).map((e) => e.nombre);
  return { afectada, ahora: afectada ? etapa!.descripcion : null, etapa: etapa?.nombre ?? null, otras };
}

/**
 * Un clic (no un arrastre de cámara) sobre una estructura abre una tarjeta junto al cursor: qué es (su descripción
 * del catálogo) y qué le pasa en este momento con la enfermedad (la descripción de la etapa actual, si esa parte
 * cambia en ella; si no, en qué etapas cambia). Se cierra con su botón, con Esc o con otro clic.
 */
export function activarSeleccion(
  lienzo: HTMLElement,
  camara: THREE.Camera,
  raiz: () => THREE.Object3D,
  catalogo: () => Map<string, Estructura>,
  etapaActual: () => Etapa | null = () => null,
  etapas: Etapa[] = [],
) {
  const etiqueta = document.createElement('div');
  etiqueta.className = 'tarjeta-parte';
  etiqueta.setAttribute('role', 'dialog');
  etiqueta.setAttribute('aria-live', 'polite');
  etiqueta.hidden = true;
  const cerrar = () => (etiqueta.hidden = true);
  // Esc cierra la tarjeta (y no hace además «Volver» de nivel), esté donde esté el foco.
  const alEsc = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || etiqueta.hidden) return;
    e.stopPropagation();
    cerrar();
  };
  document.addEventListener('keydown', alEsc, true);
  const quitar = etiqueta.remove.bind(etiqueta);
  etiqueta.remove = () => {
    document.removeEventListener('keydown', alEsc, true);
    quitar();
  };
  let inicio = { x: 0, y: 0 };
  lienzo.addEventListener('pointerdown', (e) => (inicio = { x: e.clientX, y: e.clientY }));
  lienzo.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 5) return;
    const caja = lienzo.getBoundingClientRect();
    const punto = new THREE.Vector2(((e.clientX - caja.left) / caja.width) * 2 - 1, -((e.clientY - caja.top) / caja.height) * 2 + 1);
    const estructura = estructuraEn(camara, raiz(), punto, catalogo());
    if (!estructura) return cerrar();
    // Dentro del contenedor del 3D, para que se vea también en pantalla completa.
    if (etiqueta.parentElement !== lienzo.parentElement) (lienzo.parentElement ?? document.body).appendChild(etiqueta);
    const c = contextoDeParte(estructura, etapaActual(), etapas);
    const nodo = (tag: string, clase: string, texto: string) => Object.assign(document.createElement(tag), { className: clase, textContent: texto });
    const boton = Object.assign(document.createElement('button'), { type: 'button', className: 'cerrar-parte', textContent: '×' });
    boton.setAttribute('aria-label', 'Cerrar');
    boton.onclick = cerrar;
    etiqueta.replaceChildren(
      boton,
      nodo('h3', '', estructura.nombre),
      nodo('p', 'que-es', estructura.descripcion),
      c.afectada
        ? nodo('p', 'ahora afectada', `Ahora, en «${c.etapa}»: ${c.ahora}`)
        : nodo('p', 'ahora', c.otras.length ? `En «${c.etapa}» no es la parte que cambia. Cambia en: ${c.otras.join(', ')}.` : `En este viaje no es una de las partes que cambian.`),
    );
    etiqueta.setAttribute('aria-label', estructura.nombre);
    etiqueta.hidden = false;
    const padre = etiqueta.parentElement!.getBoundingClientRect();
    const x = Math.min(e.clientX - padre.left + 14, padre.width - 330);
    const y = Math.min(e.clientY - padre.top + 14, padre.height - etiqueta.offsetHeight - 10);
    etiqueta.style.left = `${Math.max(x, 8)}px`;
    etiqueta.style.top = `${Math.max(y, 8)}px`;
    boton.focus({ preventScroll: true });
  });
  return etiqueta;
}
