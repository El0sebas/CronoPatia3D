import * as THREE from 'three';
import type { Capa } from '../datos/tipos';

/** De fuera hacia dentro: una capa tapa a las que están después. */
const ORDEN: Capa[] = ['piel', 'musculos', 'esqueleto', 'organos', 'vasos'];
export const OPACIDAD_TAPA = 0.3;

/** La opacidad final combina la de la capa y la del efecto `opacidad` (T-36). */
export function actualizarOpacidad(material: THREE.Material) {
  material.opacity = (material.userData.opacidadCapa ?? 1) * (material.userData.opacidadEfecto ?? 1);
  material.transparent = material.opacity < 1;
  material.depthWrite = !material.transparent;
}

export const materiales = (o: THREE.Object3D): THREE.Material[] =>
  o instanceof THREE.Mesh ? ([o.material].flat() as THREE.Material[]) : [];

/** Muestra u oculta cada capa; las capas sobre una estructura resaltada quedan semitransparentes (RF-03, CP-11). */
export function aplicarCapas(raiz: THREE.Object3D, visibles: Record<Capa, boolean>, resaltadas: ReadonlySet<string>) {
  let masProfunda = -1;
  raiz.traverse((o) => {
    if (resaltadas.has(o.name) && o.userData.capa) masProfunda = Math.max(masProfunda, ORDEN.indexOf(o.userData.capa));
  });
  raiz.traverse((o) => {
    const capa = o.userData.capa as Capa | undefined;
    if (!capa) return;
    o.visible = visibles[capa];
    for (const m of materiales(o)) {
      m.userData.opacidadCapa = ORDEN.indexOf(capa) < masProfunda ? OPACIDAD_TAPA : 1;
      actualizarOpacidad(m);
    }
  });
}
