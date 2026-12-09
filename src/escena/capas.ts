import * as THREE from 'three';
import type { Capa } from '../datos/tipos';

/** De fuera hacia dentro: una capa tapa a las que están después. */
const ORDEN: Capa[] = ['piel', 'musculos', 'esqueleto', 'organos', 'vasos'];
export const OPACIDAD_TAPA = 0.3;

/** Capas visibles al entrar en un nivel (spec §7, entidad Nivel): las que pide la enfermedad; el resto, ocultas. */
export const capasAlEntrar = (iniciales: readonly Capa[]): Record<Capa, boolean> =>
  Object.fromEntries(ORDEN.map((c) => [c, iniciales.includes(c)])) as Record<Capa, boolean>;

/** La opacidad final combina la de la capa, la del efecto `opacidad` (T-36) y el fundido entre niveles (T-35). */
export function actualizarOpacidad(material: THREE.Material) {
  const u = material.userData;
  material.opacity = (u.opacidadCapa ?? 1) * (u.opacidadEfecto ?? 1) * (u.opacidadNivel ?? 1);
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
