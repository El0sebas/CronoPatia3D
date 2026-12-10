import * as THREE from 'three';
import type { Capa } from '../datos/tipos';

/**
 * Aspecto de los modelos (RNF-06): materiales físicos que parecen tejido húmedo (barniz y brillo suave),
 * piel translúcida tipo holograma con un borde cian, y pulmones como vidrio rosado para ver el corazón.
 * Los colores salen de cada GLB; aquí solo cambia cómo se ven.
 */

/** Opacidad propia de algunas partes, antes de capas y efectos (la combina `actualizarOpacidad`). */
const OPACIDAD_PROPIA: Partial<Record<Capa, number>> = { piel: 0.22 };
const BORDE: Partial<Record<Capa, [string, number]>> = {
  piel: ['#9b84ff', 0.9],
  esqueleto: ['#c8bcff', 0.2],
  organos: ['#ffb3c1', 0.35],
  vasos: ['#ff6b6b', 0.25],
  musculos: ['#ff9aa2', 0.2],
};
const VIDRIO = /^(pulmon|lobulo)/;
/** Tono de cada órgano del cuerpo, para que no sean todos iguales (el color de la capa queda para lo demás). */
const TINTE: [RegExp, string][] = [
  [/^higado/, '#a8414a'],
  [/^bazo/, '#8e3b5c'],
  [/^rinones/, '#b4505a'],
  [/^estomago/, '#f0a49a'],
  [/^intestinos/, '#f3b39b'],
  [/^vejiga/, '#f5c9a8'],
  [/^venas/, '#4f7fe0'],
  [/^(cerebro|cerebelo)/, '#e9b9c4'],
  [/^ganglios/, '#b9e08a'],
  [/^nervios/, '#f3e3a1'],
  [/^retinas/, '#ff8a7a'],
  [/^pancreas/, '#f2c58f'],
  [/^(traquea|bronquio)/, '#f1d9d4'],
  [/^(tumor|met_)/, '#f2d27a'],
  [/^ulcera/, '#b3261e'],
  [/^(granuloma|miliar|foco_)/, '#f3ead2'],
  [/^lesion_activa/, '#d9c27a'],
  [/^cavidad/, '#3a1418'],
  [/^edema/, '#6fb0ff'],
  [/^derrame/, '#7cc4ff'],
];

/** Agrega al material un brillo en los bordes (efecto Fresnel) que no toca su color emisivo de resaltado. */
export function conBorde(material: THREE.MeshPhysicalMaterial, color: string, intensidad: number) {
  const borde = { value: new THREE.Color(color).multiplyScalar(intensidad) };
  material.userData.borde = borde;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.colorBorde = borde;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 colorBorde;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float fresnelBorde = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.6);
        totalEmissiveRadiance += colorBorde * fresnelBorde;`,
      );
  };
  material.customProgramCacheKey = () => 'borde';
  return material;
}

function fisico(original: THREE.Material, capa: Capa, nombre: string): THREE.MeshPhysicalMaterial {
  const base = original as THREE.MeshStandardMaterial;
  const color = base.color?.clone() ?? new THREE.Color('#e8828f');
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0,
    clearcoat: 0.65, // la película húmeda del tejido
    clearcoatRoughness: 0.22,
    sheen: 0.5,
    sheenColor: color.clone().lerp(new THREE.Color('#ffffff'), 0.5),
    sheenRoughness: 0.45,
    side: original.side,
  });
  m.name = original.name;
  m.userData = { ...original.userData };
  if (capa === 'piel') {
    m.color.set('#ffd6cc');
    m.clearcoat = 1;
    m.roughness = 0.25;
  }
  if (capa === 'esqueleto') {
    m.clearcoat = 0.25;
    m.sheen = 0.2;
  }
  if (capa === 'vasos') {
    m.clearcoat = 0.9;
    m.roughness = 0.32;
  }
  const tinte = TINTE.find(([patron]) => patron.test(nombre));
  if (tinte) {
    m.color.set(tinte[1]);
    m.sheenColor.copy(m.color).lerp(new THREE.Color('#ffffff'), 0.5);
  }
  if (VIDRIO.test(nombre)) {
    m.color.set('#ffc2cf');
    // Los lóbulos sueltos (cáncer de pulmón) dejan ver más: dentro están los bronquios, el tumor y los ganglios.
    m.userData.opacidadPropia = nombre.startsWith('lobulo') ? 0.22 : 0.38;
    m.roughness = 0.2;
  }
  const propia = OPACIDAD_PROPIA[capa];
  if (propia !== undefined) m.userData.opacidadPropia = propia;
  // El líquido de las piernas (insuficiencia cardíaca) se ve por encima de la piel, sin taparla del todo.
  if (nombre.startsWith('edema')) m.userData.opacidadPropia = 0.7;
  // El líquido alrededor del pulmón (derrame pleural) deja ver el pulmón que presiona.
  if (nombre.startsWith('derrame')) m.userData.opacidadPropia = 0.5;
  // En el nivel tejido, lo de debajo del epitelio es translúcido para ver el capilar y el tumor que baja.
  if (nombre.startsWith('estroma')) m.userData.opacidadPropia = 0.42;
  // La pared del capilar de diabetes deja ver la glucosa y la insulina que pasan por dentro.
  if (nombre.startsWith('pared_capilar')) m.userData.opacidadPropia = 0.45;
  const borde = BORDE[capa];
  if (borde) conBorde(m, ...borde);
  return m;
}

/** Cambia los materiales de cada parte con capa por su versión física (se llama tras `materialesPropios`). */
export function vestir(raiz: THREE.Object3D) {
  raiz.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.userData.capa) return;
    const capa = o.userData.capa as Capa;
    o.material = Array.isArray(o.material) ? o.material.map((x) => fisico(x, capa, o.name)) : fisico(o.material, capa, o.name);
    const propia = ([o.material].flat() as THREE.Material[])[0].userData.opacidadPropia;
    if (propia !== undefined) {
      for (const m of [o.material].flat() as THREE.Material[]) {
        m.opacity = propia;
        m.transparent = true;
        m.depthWrite = false;
      }
      o.renderOrder = 2; // lo translúcido se dibuja después de lo opaco
    }
  });
}
