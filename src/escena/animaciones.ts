import * as THREE from 'three';
import type { Efecto } from '../datos/tipos';
import type { Valores } from '../linea-tiempo/etapas';

/** Ciclos por segundo de un efecto cíclico: un número en Hz, o un parámetro de sonido ("latido.ritmo" en lpm). */
export function hercios(frecuencia: Efecto['frecuencia'], sonoro: Valores): number {
  if (typeof frecuencia === 'number') return frecuencia;
  if (!frecuencia) return 0;
  const valor = sonoro[frecuencia] ?? 0;
  return frecuencia.endsWith('.ritmo') ? valor / 60 : valor; // latido y respiración van por minuto
}

/**
 * Clips de Blender (spec §8): uno no cíclico avanza con el valor de la etapa (0 = inicio, 1 = final);
 * uno cíclico se repite a su frecuencia con el tiempo real, así sigue durante pausas de narración (CA-10),
 * y su valor es la intensidad (0 lo detiene).
 */
export class EfectosAnimacion {
  private mezclador: THREE.AnimationMixer;
  private acciones: { efecto: Efecto; accion: THREE.AnimationAction }[] = [];
  /** Fase (0–1) de cada ritmo, para que el sonido vaya junto (T-47). */
  readonly fases = new Map<string, number>();

  constructor(raiz: THREE.Object3D, clips: THREE.AnimationClip[], efectos: Efecto[]) {
    this.mezclador = new THREE.AnimationMixer(raiz);
    for (const efecto of efectos) {
      const clip = efecto.tipo === 'animacion' && clips.find((c) => c.name === efecto.parametros?.clip);
      if (!clip) continue;
      // Marca las partes que mueve el clip: el efecto de escala se suma a su movimiento (efectos.ts).
      for (const pista of clip.tracks) {
        const nodo = raiz.getObjectByName(THREE.PropertyBinding.parseTrackName(pista.name).nodeName);
        if (nodo) nodo.userData.animado = true;
      }
      const accion = this.mezclador.clipAction(clip).play();
      accion.paused = true; // el tiempo de cada clip lo pone `actualizar`
      if (!efecto.ciclico) accion.setLoop(THREE.LoopOnce, 1).clampWhenFinished = true; // en 1 se queda al final, no vuelve a 0
      this.acciones.push({ efecto, accion });
    }
  }

  /** `externas`: fases que da el sonido (ritmo compartido, T-47); sin sonido, cada ciclo lleva la suya. */
  actualizar(visual: Valores, sonoro: Valores, pasoReal: number, externas: Record<string, number> = {}) {
    for (const { efecto, accion } of this.acciones) {
      const v = visual[efecto.clave] ?? efecto.inicial ?? 0;
      const duracion = accion.getClip().duration;
      if (efecto.ciclico) {
        const ref = String(efecto.frecuencia);
        const fase = externas[ref] ?? ((((this.fases.get(ref) ?? 0) + pasoReal * hercios(efecto.frecuencia, sonoro)) % 1) + 1) % 1;
        this.fases.set(ref, fase);
        accion.time = fase * duracion;
        accion.setEffectiveWeight(v);
      } else {
        accion.time = v * duracion;
      }
    }
    this.mezclador.update(0);
  }
}
