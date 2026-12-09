import type { Enfermedad, EventoSonoro, Narracion, Pregunta } from '../datos/tipos';
import { aGlobal, type Linea } from '../linea-tiempo/fases';
import type { Pendientes } from '../linea-tiempo/reloj';

export type ElementoPendiente =
  | { tipo: 'pregunta'; momento: number; pregunta: Pregunta }
  | { tipo: 'narracion'; momento: number; narracion: Narracion }
  | { tipo: 'evento'; momento: number; evento: EventoSonoro };

/** En un mismo momento: primero la pregunta, luego las narraciones (spec §9); los eventos no esperan. */
const ORDEN = { pregunta: 0, narracion: 1, evento: 2 } as const;

export interface OpcionesPendientes {
  modoPreguntas: () => boolean;
  narradorActivo: () => boolean;
  /** Se llama cada vez que algo se activa: el narrador lo reproduce, la interfaz abre la pregunta, el sonido suena. */
  alActivar: (elemento: ElementoPendiente) => void;
}

/** Narraciones, preguntas y eventos pendientes del reloj (RN-06 a RN-09). */
export class ListaPendientes implements Pendientes {
  private elementos: ElementoPendiente[];
  private pasados = new Set<ElementoPendiente>();

  constructor(enfermedad: Enfermedad, linea: Linea, private opciones: OpcionesPendientes) {
    const inicioEtapa = new Map(enfermedad.etapas.map((e) => [e.id, aGlobal(linea, e.fase, e.inicio)]));
    this.elementos = [
      ...enfermedad.preguntas.map((pregunta) => ({ tipo: 'pregunta' as const, momento: inicioEtapa.get(pregunta.etapa)!, pregunta })),
      ...enfermedad.narraciones.map((narracion) => ({ tipo: 'narracion' as const, momento: aGlobal(linea, narracion.fase, narracion.momento), narracion })),
      ...enfermedad.eventosSonoros.map((evento) => ({ tipo: 'evento' as const, momento: aGlobal(linea, evento.fase, evento.momento), evento })),
    ].sort((a, b) => a.momento - b.momento || ORDEN[a.tipo] - ORDEN[b.tipo]); // sort estable: conserva el orden del JSON
  }

  private pendientes(t: number) {
    return this.elementos.filter((e) => e.momento >= t && !this.pasados.has(e) && (e.tipo !== 'pregunta' || this.opciones.modoPreguntas()));
  }

  proximo(t: number): number | null {
    return this.pendientes(t)[0]?.momento ?? null;
  }

  activar(t: number): 'narracion' | 'pregunta' | 'seguir' {
    const elemento = this.pendientes(t).find((e) => e.momento === t);
    if (!elemento) return 'seguir';
    this.pasados.add(elemento);
    this.opciones.alActivar(elemento);
    if (elemento.tipo === 'pregunta') return 'pregunta';
    if (elemento.tipo === 'narracion' && this.opciones.narradorActivo()) return 'narracion';
    return 'seguir'; // eventos, y narraciones con el narrador apagado: solo subtítulos (RN-09)
  }

  /**
   * Hay una pregunta en `t` que todavía no se abrió (p. ej. en la pausa por cambio de fase, antes de seguir):
   * el panel aún no debe mostrar la etapa nueva, para no adelantar la respuesta (RF-14, CA-23).
   */
  preguntaEn(t: number): boolean {
    return this.pendientes(t).some((e) => e.tipo === 'pregunta' && e.momento === t);
  }

  /** Tras saltar o reiniciar a `t`: queda pendiente lo que está en `t` o después (RN-06, RN-08). */
  recalcular(t: number) {
    this.pasados = new Set(this.elementos.filter((e) => e.momento < t));
  }

  /** "Repetir": la última narración ya pasada hasta `t`, o null si no hay (botón desactivado). */
  ultimaNarracion(t: number): Narracion | null {
    const pasadas = this.elementos.filter((e) => e.tipo === 'narracion' && e.momento <= t && this.pasados.has(e));
    const ultima = pasadas[pasadas.length - 1];
    return ultima?.tipo === 'narracion' ? ultima.narracion : null;
  }
}
