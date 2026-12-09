import type { Velocidad } from '../datos/tipos';
import { tramoEn, velocidadEnSegundos, type Linea } from './fases';

export type EstadoReloj =
  | 'detenido' | 'reproduciendo' | 'pausaUsuario' | 'pausaNarracion' | 'pausaPregunta' | 'pausaFase' | 'terminado';

/** Lo que el narrador le dice al reloj (spec §9): el próximo momento pendiente y qué hacer al llegar. */
export interface Pendientes {
  /** Primer momento pendiente ≥ t, o null. */
  proximo(t: number): number | null;
  /** Activa lo pendiente en `t` y dice si el reloj espera. */
  activar(t: number): 'narracion' | 'pregunta' | 'seguir';
}

/** Paso real máximo por fotograma: el reloj nunca salta tras una pausa del navegador (spec §9). */
export const PASO_MAXIMO = 0.1;

export class Reloj {
  tiempo = 0;
  estado: EstadoReloj = 'detenido';
  velocidad: Velocidad;
  /** A qué estado vuelve al terminar una espera (narración, pregunta o "repetir"). */
  private volverA: EstadoReloj = 'reproduciendo';
  /** Espera interrumpida por "pausar", que se retoma al reproducir. */
  private esperaPausada: EstadoReloj | null = null;

  constructor(private linea: Linea, private pendientes: Pendientes) {
    this.velocidad = linea[0].fase.velocidadInicial;
  }

  get fin() {
    return this.linea[this.linea.length - 1].fin;
  }

  reproducir() {
    if (this.estado === 'pausaUsuario' && this.esperaPausada) {
      this.estado = this.esperaPausada; // primero se retoma la narración o la pregunta
      this.esperaPausada = null;
    } else if (['detenido', 'pausaUsuario', 'pausaFase'].includes(this.estado)) {
      this.estado = 'reproduciendo';
    }
  }

  pausar() {
    if (this.estado === 'detenido' || this.estado === 'terminado' || this.estado === 'pausaUsuario') return;
    this.esperaPausada = this.estado === 'pausaNarracion' || this.estado === 'pausaPregunta' ? this.estado : null;
    this.estado = 'pausaUsuario';
  }

  /** Fin de la narración, "Continuar", "Omitir" o "Saltar". */
  continuar() {
    if (this.estado === 'pausaNarracion' || this.estado === 'pausaPregunta') this.estado = this.volverA;
    this.volverA = 'reproduciendo';
  }

  /** Lo que el reloj esperaba (la historia «En su día a día») terminó: sigue, o seguirá al reanudar la pausa. */
  soltarEspera() {
    if (this.estado === 'pausaUsuario') {
      if (this.esperaPausada === 'pausaNarracion') this.esperaPausada = null;
    } else this.continuar();
  }

  /** "Repetir": el reloj espera la narración y luego vuelve a donde estaba. */
  esperarNarracion() {
    this.volverA = this.estado === 'pausaNarracion' ? 'reproduciendo' : this.estado;
    this.estado = 'pausaNarracion';
  }

  /** Cursor y etapa anterior o siguiente (spec §9). */
  irA(t: number) {
    const faseAntes = tramoEn(this.linea, this.tiempo).orden;
    this.tiempo = Math.min(Math.max(t, 0), this.fin);
    const tramo = tramoEn(this.linea, this.tiempo);
    if (tramo.orden !== faseAntes) this.velocidad = tramo.fase.velocidadInicial; // al saltar solo cambia la escala (RN-04)
    const seguia = ['reproduciendo', 'pausaNarracion', 'pausaPregunta'].includes(this.estado);
    this.estado = seguia ? 'reproduciendo' : 'pausaUsuario';
    this.esperaPausada = null;
    this.volverA = 'reproduciendo';
  }

  reiniciar() {
    this.tiempo = 0;
    this.estado = 'detenido';
    this.velocidad = this.linea[0].fase.velocidadInicial;
    this.esperaPausada = null;
    this.volverA = 'reproduciendo';
  }

  cambiarVelocidad(v: Velocidad) {
    const fase = tramoEn(this.linea, this.tiempo).fase;
    if (!fase.velocidades.some((x) => x.valor === v.valor && x.unidad === v.unidad)) {
      throw new Error(`La velocidad ${v.valor} ${v.unidad} no está en la fase ${fase.id}`);
    }
    this.velocidad = v;
  }

  /** Avanza con el tiempo real del fotograma; se detiene en pendientes y en el fin de cada fase. */
  avanzar(pasoReal: number) {
    let restante = Math.min(Math.max(pasoReal, 0), PASO_MAXIMO) * velocidadEnSegundos(this.velocidad);
    while (this.estado === 'reproduciendo') {
      const tramo = tramoEn(this.linea, this.tiempo);
      const pendiente = this.pendientes.proximo(this.tiempo) ?? Infinity;
      const objetivo = this.tiempo + restante;
      if (tramo.fin <= Math.min(pendiente, objetivo) && this.tiempo < tramo.fin) {
        // Primero el cambio de fase; lo pendiente justo en el límite se activa al reanudar.
        this.tiempo = tramo.fin;
        if (tramo.orden === this.linea.length - 1) this.estado = 'terminado';
        else {
          this.estado = 'pausaFase';
          this.velocidad = this.linea[tramo.orden + 1].fase.velocidadInicial;
        }
        return;
      }
      if (pendiente <= objetivo) {
        restante = objetivo - pendiente;
        this.tiempo = pendiente;
        const accion = this.pendientes.activar(pendiente);
        if (accion !== 'seguir') {
          this.estado = accion === 'narracion' ? 'pausaNarracion' : 'pausaPregunta';
          this.volverA = 'reproduciendo';
        }
        continue;
      }
      this.tiempo = objetivo;
      if (this.tiempo >= this.fin) this.estado = 'terminado';
      return;
    }
  }
}
