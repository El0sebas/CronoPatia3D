import type { Pregunta } from '../datos/tipos';

/** Una pregunta abierta (RF-14): se responde una sola vez, muestra la explicación y luego continúa. */
export class PreguntaAbierta {
  respuesta: number | null = null;
  cerrada = false;

  constructor(readonly pregunta: Pregunta, private alCerrar: () => void) {}

  /** Marca la respuesta; devuelve si acertó, cuál era la correcta y la explicación. */
  responder(opcion: number) {
    if (this.respuesta === null && !this.cerrada) this.respuesta = opcion;
    const { correcta, explicacion } = this.pregunta;
    return { acierto: this.respuesta === correcta, correcta, explicacion };
  }

  /** "Continuar" tras responder; "Omitir", Esc o apagar el modo antes de responder. */
  cerrar() {
    if (this.cerrada) return;
    this.cerrada = true;
    this.alCerrar();
  }
}

/** Mientras hay una pregunta abierta, el panel muestra la etapa anterior para no adelantar la respuesta. */
export const etapaDelPanel = (indiceActual: number, hayPregunta: boolean) => (hayPregunta ? Math.max(indiceActual - 1, 0) : indiceActual);
