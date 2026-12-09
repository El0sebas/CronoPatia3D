import * as THREE from 'three';
import type { Efecto } from '../datos/tipos';
import type { Valores } from '../linea-tiempo/etapas';
import { hercios } from './animaciones';

interface Sistema {
  efecto: Efecto;
  curva: THREE.CatmullRomCurve3;
  malla: THREE.InstancedMesh;
  desfases: number[];
  laterales: THREE.Vector3[];
  avance: number;
}

/** Puntos vacíos `<camino>_00`, `<camino>_01`… (glTF no exporta curvas), en el espacio de su padre. */
export function puntosDelCamino(primero: THREE.Object3D, camino: string) {
  return (primero.parent?.children ?? [primero])
    .filter((o) => new RegExp(`^${camino}_\\d+$`).test(o.name))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((o) => o.position.clone());
}

/**
 * Partículas que recorren un trayecto (spec §8): el valor del efecto es la densidad (0–1 de `cantidadMax`)
 * y `velocidad` son vueltas por segundo, un número o un parámetro de sonido como "flujo.intensidad".
 * El radio de cada partícula es 1/120 del largo del trayecto; `tamano` (opcional) lo multiplica, para
 * trayectos largos que se miran de cerca (p. ej. la glucosa por la aorta hasta el pie).
 */
export class Particulas {
  readonly sistemas: Sistema[] = [];

  constructor(raiz: THREE.Object3D, efectos: Efecto[]) {
    for (const efecto of efectos) {
      if (efecto.tipo !== 'particulas') continue;
      const p = efecto.parametros ?? {};
      const camino = String(p.camino);
      const primeros: THREE.Object3D[] = [];
      raiz.traverse((o) => o.name === `${camino}_00` && primeros.push(o));
      for (const primero of primeros) {
        const puntos = puntosDelCamino(primero, camino);
        if (puntos.length < 2) continue;
        const curva = new THREE.CatmullRomCurve3(puntos);
        const radio = (curva.getLength() / 120) * (Number(p.tamano) || 1);
        const maximo = Number(p.cantidadMax);
        const malla = new THREE.InstancedMesh(
          new THREE.SphereGeometry(radio, 8, 6),
          new THREE.MeshStandardMaterial({ color: String(p.color), emissive: String(p.color), emissiveIntensity: 0.3 }),
          maximo,
        );
        malla.name = `particulas:${efecto.clave}`;
        malla.frustumCulled = false; // las instancias se mueven por todo el trayecto
        primero.parent!.add(malla);
        this.sistemas.push({
          efecto,
          curva,
          malla,
          desfases: Array.from({ length: maximo }, (_, i) => i / maximo),
          laterales: Array.from({ length: maximo }, () => new THREE.Vector3().randomDirection().multiplyScalar(radio * 3 * Math.random())),
          avance: 0,
        });
      }
    }
  }

  actualizar(visual: Valores, sonoro: Valores, pasoReal: number) {
    const punto = new THREE.Vector3();
    const matriz = new THREE.Matrix4();
    for (const s of this.sistemas) {
      const p = s.efecto.parametros ?? {};
      const densidad = visual[s.efecto.clave] ?? s.efecto.inicial ?? 0;
      // Repartidas a lo largo del trayecto: con menos densidad se usa una de cada tantas.
      const paso = densidad > 0 ? Math.max(1, Math.round(1 / densidad)) : Infinity;
      s.avance = (((s.avance + pasoReal * hercios(p.velocidad, sonoro)) % 1) + 1) % 1; // siempre en [0, 1)
      let n = 0;
      for (let i = 0; densidad > 0 && i < s.desfases.length; i += paso) {
        s.curva.getPointAt((s.desfases[i] + s.avance) % 1, punto).add(s.laterales[i]);
        s.malla.setMatrixAt(n++, matriz.makeTranslation(punto));
      }
      s.malla.count = n;
      s.malla.instanceMatrix.needsUpdate = true;
    }
  }
}
