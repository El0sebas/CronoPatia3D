import * as THREE from 'three';
import type { Efecto } from '../datos/tipos';
import type { Valores } from '../linea-tiempo/etapas';
import { actualizarOpacidad, materiales } from './capas';

/** Todas las partes con ese nombre: un mismo GLB puede estar en varios niveles. */
export function indexarNodos(raiz: THREE.Object3D) {
  const nodos = new Map<string, THREE.Object3D[]>();
  raiz.traverse((o) => nodos.set(o.name, [...(nodos.get(o.name) ?? []), o]));
  return nodos;
}

const mallas = (nodo: THREE.Object3D) => {
  const lista: THREE.Mesh[] = [];
  nodo.traverse((o) => o instanceof THREE.Mesh && lista.push(o));
  return lista;
};

/** Deformación, opacidad, color y escala según el valor de cada efecto, de 0 (sano) a 1 (spec §8). */
export class EfectosSimples {
  private nodos: Map<string, THREE.Object3D[]>;

  constructor(raiz: THREE.Object3D, private efectos: Efecto[]) {
    this.nodos = indexarNodos(raiz);
    // Guarda lo original para poder volver al estado sano.
    for (const nodo of [...this.nodos.values()].flat()) {
      nodo.userData.escalaBase ??= nodo.scale.clone();
      for (const m of materiales(nodo)) if ('color' in m) m.userData.colorBase ??= (m.color as THREE.Color).clone();
    }
  }

  aplicar(valores: Valores) {
    for (const efecto of this.efectos) {
      const v = valores[efecto.clave] ?? efecto.inicial ?? 0;
      for (const nodo of this.nodos.get(efecto.nodo) ?? []) aplicarUno(efecto, nodo, v);
    }
  }
}

function aplicarUno(efecto: Efecto, nodo: THREE.Object3D, v: number) {
  const p = efecto.parametros ?? {};
  switch (efecto.tipo) {
    case 'morph':
      for (const m of mallas(nodo)) {
        const i = m.morphTargetDictionary?.[String(p.morph)];
        if (i !== undefined) m.morphTargetInfluences![i] = v;
      }
      break;
    case 'opacidad':
      for (const m of mallas(nodo).flatMap(materiales)) {
        m.userData.opacidadEfecto = v;
        actualizarOpacidad(m);
      }
      break;
    case 'color':
      for (const m of mallas(nodo).flatMap(materiales)) {
        if (m.userData.colorBase) (m as THREE.MeshStandardMaterial).color.copy(m.userData.colorBase).lerp(new THREE.Color(String(p.color)), v);
      }
      break;
    case 'escala': {
      const u = nodo.userData;
      const factor = Math.max(1 + (Number(p.max) - 1) * v, 1e-4);
      // Si un clip mueve la parte (T-37), la escala se suma a la del clip. El mezclador solo reescribe
      // cuando el clip cambia: si no la tocó, se quita el factor anterior para no acumularlo.
      if (!u.animado) nodo.scale.copy(u.escalaBase);
      else if (u.escalaEscrita?.equals(nodo.scale)) nodo.scale.divideScalar(u.factorEscala);
      nodo.scale.multiplyScalar(factor);
      u.factorEscala = factor;
      u.escalaEscrita = nodo.scale.clone();
      break;
    }
  }
}
