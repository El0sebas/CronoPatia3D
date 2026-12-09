import * as THREE from 'three';
import type { Capa, Enfermedad, IdNivel } from '../datos/tipos';
import { estadoInicial } from '../linea-tiempo/etapas';
import { EfectosAnimacion } from './animaciones';
import { animarCapas, aplicarCapas, apartarContexto, materialesDeContexto } from './capas';
import { EfectosSimples } from './efectos';
import { vestir } from './apariencia';
import { materialesPropios } from './modelos';
import { Particulas } from './particulas';
import { resaltar } from './resaltado';

interface LadoSano {
  enfermo: THREE.Object3D;
  sano: THREE.Object3D;
  efectos: EfectosSimples;
  animacion: EfectosAnimacion;
  particulas: Particulas;
  contexto: THREE.Material[];
}

/**
 * El lado "Sano" de la vista comparada (RF-13): una copia de cada nivel que siempre está en el estado
 * inicial, con sus ciclos (latido, flujo) vivos. Se ve igual que el lado enfermo: las mismas capas, la misma
 * piel semitransparente sobre lo resaltado, el mismo cuerpo tenue al acercarse y la misma zona resaltada,
 * para comparar el deterioro en el mismo lugar. Crearla justo después de cargar los modelos,
 * antes de aplicar efectos o crear partículas, para copiar las partes en su estado original.
 */
export class VistaComparada {
  readonly escena = new THREE.Scene();
  private lados: LadoSano[] = [];
  private inicial: ReturnType<typeof estadoInicial>;
  /** Partes del lado sano con contorno: las mismas estructuras que el lado enfermo. */
  contorno: THREE.Object3D[] = [];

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
        contexto: materialesDeContexto(sano),
      });
    }
  }

  /** Mismas capas y mismo resaltado que el lado enfermo (al cambiar el estado o la etapa). */
  ponerVista(capas: Record<Capa, boolean>, resaltadas: ReadonlySet<string>, resaltado: boolean, suave = true) {
    this.contorno = [];
    for (const l of this.lados) {
      aplicarCapas(l.sano, capas, resaltadas, suave);
      this.contorno.push(...resaltar(l.sano, resaltadas, resaltado));
    }
  }

  /** Sigue al lado enfermo en nivel, fundido de capas y cercanía de la cámara, nunca en el estado. */
  actualizar(pasoCiclos: number, distancia: number, pasoReal = pasoCiclos) {
    const { visual, sonoro } = this.inicial;
    for (const l of this.lados) {
      l.sano.visible = l.enfermo.visible;
      if (!l.sano.visible) continue;
      l.animacion.actualizar(visual, sonoro, pasoCiclos);
      l.efectos.aplicar(visual);
      l.particulas.actualizar(visual, sonoro, pasoCiclos);
      animarCapas(l.sano, pasoReal);
      apartarContexto(l.contexto, distancia);
    }
  }
}
