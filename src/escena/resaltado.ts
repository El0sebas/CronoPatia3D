import * as THREE from 'three';
import { materiales } from './capas';

export const COLOR_RESALTE = '#7c5cff'; // uva, igual que el contorno (destaca sobre los rosados)
const INTENSIDAD = 0.35;

/**
 * Las partes de la etapa brillan con color emisivo; devuelve las que llevan contorno (RF-06).
 * Con `activo` en falso, todo vuelve a su emisivo original.
 */
export function resaltar(raiz: THREE.Object3D, ids: ReadonlySet<string>, activo: boolean): THREE.Object3D[] {
  const marcadas: THREE.Object3D[] = [];
  if (activo) raiz.traverse((o) => ids.has(o.name) && marcadas.push(o));
  const brillan = new Set<THREE.Material>();
  for (const parte of marcadas) parte.traverse((o) => materiales(o).forEach((m) => brillan.add(m)));
  raiz.traverse((o) => {
    for (const m of materiales(o)) {
      if (!(m instanceof THREE.MeshStandardMaterial)) continue;
      const base = (m.userData.emisivoBase ??= { color: m.emissive.clone(), intensidad: m.emissiveIntensity });
      if (brillan.has(m)) m.emissive.set(COLOR_RESALTE);
      else m.emissive.copy(base.color);
      m.emissiveIntensity = brillan.has(m) ? INTENSIDAD : base.intensidad;
    }
  });
  return marcadas;
}
