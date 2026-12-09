import * as THREE from 'three';
import type { Capa, Enfermedad, IdNivel } from '../datos/tipos';
import { estadoInicial } from '../linea-tiempo/etapas';
import { EfectosAnimacion } from './animaciones';
import { aplicarCapas } from './capas';
import { EfectosSimples } from './efectos';
import { vestir } from './apariencia';
import { materialesPropios } from './modelos';
import { Particulas } from './particulas';

interface LadoSano {
  enfermo: THREE.Object3D;
  sano: THREE.Object3D;
  efectos: EfectosSimples;
  animacion: EfectosAnimacion;
  particulas: Particulas;
}

/**
 * El lado "Sano" de la vista comparada (RF-13): una copia de cada nivel que siempre está en el estado
 * inicial, con sus ciclos (latido, flujo) vivos. Crearla justo después de cargar los modelos,
 * antes de aplicar efectos o crear partículas, para copiar las partes en su estado original.
 */
export class VistaComparada {
  readonly escena = new THREE.Scene();
  private lados: LadoSano[] = [];
  private inicial: ReturnType<typeof estadoInicial>;

  constructor(enfermedad: Enfermedad, niveles: Map<IdNivel, THREE.Object3D>, animaciones: Map<IdNivel, THREE.AnimationClip[]>) {
    this.inicial = estadoInicial(enfermedad);
    for (const [id, enfermo] of niveles) {
      const sano = enfermo.clone();
      materialesPropios(sano);
      vestir(sano);
      this.escena.add(sano);
      this.lados.push({
        enfermo,
        sano,
        efectos: new EfectosSimples(sano, enfermedad.efectos),
        animacion: new EfectosAnimacion(sano, animaciones.get(id) ?? [], enfermedad.efectos),
        particulas: new Particulas(sano, enfermedad.efectos),
      });
    }
  }

  /** Sigue al lado enfermo en nivel y capas, nunca en el estado. */
  actualizar(pasoReal: number, capas: Record<Capa, boolean>) {
    const { visual, sonoro } = this.inicial;
    for (const l of this.lados) {
      l.sano.visible = l.enfermo.visible;
      if (!l.sano.visible) continue;
      l.animacion.actualizar(visual, sonoro, pasoReal);
      l.efectos.aplicar(visual);
      l.particulas.actualizar(visual, sonoro, pasoReal);
      aplicarCapas(l.sano, capas, new Set());
    }
  }
}
