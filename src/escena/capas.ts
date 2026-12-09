import * as THREE from 'three';
import type { Capa } from '../datos/tipos';

/** De fuera hacia dentro: una capa tapa a las que están después. */
const ORDEN: Capa[] = ['piel', 'musculos', 'esqueleto', 'organos', 'vasos'];
export const OPACIDAD_TAPA = 0.3;

/** Capas visibles al entrar en un nivel (spec §7, entidad Nivel): las que pide la enfermedad; el resto, ocultas. */
export const capasAlEntrar = (iniciales: readonly Capa[]): Record<Capa, boolean> =>
  Object.fromEntries(ORDEN.map((c) => [c, iniciales.includes(c)])) as Record<Capa, boolean>;

/** Las capas de fuera son las que pueden tapar lo de dentro; órganos y vasos están unos junto a otros. */
const EXTERIORES: Capa[] = ['piel', 'musculos', 'esqueleto'];
const FUNDIDO_CAPA = 0.6; // s que tarda una capa en aparecer o desaparecer

/**
 * La opacidad final combina la propia de la parte (piel translúcida, apariencia.ts), la de la capa, la del
 * efecto `opacidad` (T-36), la del fundido entre niveles (T-35), la de aparecer o desaparecer la capa y la
 * del cuerpo cuando la cámara se acerca a un órgano (`apartarContexto`).
 */
export function actualizarOpacidad(material: THREE.Material) {
  const u = material.userData;
  material.opacity =
    (u.opacidadPropia ?? 1) * (u.opacidadCapa ?? 1) * (u.opacidadEfecto ?? 1) * (u.opacidadNivel ?? 1) * (u.opacidadVisible ?? 1) * (u.opacidadCerca ?? 1);
  material.transparent = material.opacity < 1;
  material.depthWrite = !material.transparent;
}

export const materiales = (o: THREE.Object3D): THREE.Material[] =>
  o instanceof THREE.Mesh ? ([o.material].flat() as THREE.Material[]) : [];

/**
 * Muestra u oculta cada capa; las capas de fuera sobre una estructura resaltada quedan semitransparentes
 * (RF-03, CP-11). Con `suave`, la capa aparece o desaparece poco a poco (lo anima `animarCapas`).
 */
export function aplicarCapas(raiz: THREE.Object3D, visibles: Record<Capa, boolean>, resaltadas: ReadonlySet<string>, suave = false) {
  let masProfunda = -1;
  raiz.traverse((o) => {
    if (resaltadas.has(o.name) && o.userData.capa) masProfunda = Math.max(masProfunda, ORDEN.indexOf(o.userData.capa));
  });
  raiz.traverse((o) => {
    const capa = o.userData.capa as Capa | undefined;
    if (!capa) return;
    const tapa = EXTERIORES.includes(capa) && ORDEN.indexOf(capa) < masProfunda;
    o.userData.visibleObjetivo = visibles[capa] ? 1 : 0;
    if (!suave) o.visible = visibles[capa];
    else if (visibles[capa]) o.visible = true; // se ve desde ya, transparente, y va apareciendo
    for (const m of materiales(o)) {
      m.userData.opacidadCapa = tapa ? OPACIDAD_TAPA : 1;
      if (!suave) m.userData.opacidadVisible = 1;
      else m.userData.opacidadVisible ??= visibles[capa] ? 0 : 1;
      actualizarOpacidad(m);
    }
  });
}

/** Avanza el fundido de las capas que aparecen o desaparecen; una capa oculta del todo deja de dibujarse. */
export function animarCapas(raiz: THREE.Object3D, pasoReal: number) {
  const delta = pasoReal / FUNDIDO_CAPA;
  raiz.traverse((o) => {
    const objetivo = o.userData.visibleObjetivo as number | undefined;
    if (objetivo === undefined) return;
    for (const m of materiales(o)) {
      const actual = (m.userData.opacidadVisible as number | undefined) ?? 1;
      if (actual === objetivo) continue;
      m.userData.opacidadVisible = objetivo > actual ? Math.min(actual + delta, 1) : Math.max(actual - delta, 0);
      actualizarOpacidad(m);
    }
    const primero = materiales(o)[0];
    if (primero && objetivo === 0 && primero.userData.opacidadVisible === 0) o.visible = false;
  });
}

/**
 * Cuánto se ve el cuerpo de alrededor según la distancia de la cámara a lo que mira: entero de lejos;
 * de cerca queda como una silueta tenue, para que el órgano o el tejido se vean sin perder dónde están.
 */
export function opacidadDeContexto(distancia: number): number {
  const tramo = (d: number, d0: number, d1: number, v0: number, v1: number) =>
    v0 + (v1 - v0) * THREE.MathUtils.clamp((Math.log(d) - Math.log(d0)) / (Math.log(d1) - Math.log(d0)), 0, 1);
  return distancia >= 0.5 ? tramo(distancia, 0.5, 1.4, 0.3, 1) : tramo(distancia, 0.05, 0.5, 0.12, 0.3);
}

/** Materiales de las partes marcadas como contexto (el nivel cuerpo, modelos.ts); `apartarContexto` los atenúa. */
export function materialesDeContexto(raiz: THREE.Object3D): THREE.Material[] {
  const lista: THREE.Material[] = [];
  raiz.traverse((o) => {
    if (o.userData.contexto) lista.push(...materiales(o));
  });
  return lista;
}

export function apartarContexto(lista: readonly THREE.Material[], distancia: number) {
  const v = opacidadDeContexto(distancia);
  for (const m of lista) {
    if (Math.abs((m.userData.opacidadCerca ?? 1) - v) < 0.002) continue;
    m.userData.opacidadCerca = v;
    actualizarOpacidad(m);
  }
}
