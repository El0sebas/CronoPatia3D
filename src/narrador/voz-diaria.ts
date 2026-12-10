/**
 * Voz de la historia «En su día a día» (RF-19, RN-10). Se comporta como una narración más: empieza cuando no hay
 * narración ni pregunta y el reloj anda, y mientras habla el reloj la espera (el 3D sigue moviéndose). Nunca suena
 * a la vez que una narración. Se corta al cambiar de etapa, con «Saltar», al cerrar la tarjeta o al apagar el
 * narrador; se pausa con el reloj. La animación sigue su `tiempo`, así va al ritmo de la voz.
 */
export interface AudioSimple {
  play(): Promise<void>;
  pause(): void;
  volume: number;
  playbackRate: number;
  duration: number;
  currentTime: number;
  onended: ((ev: Event) => void) | null;
}

export const ESPERA_VOZ_DIARIA = 0.4; // s de respiro entre la narración y la historia (el reloj ya espera)

export type FinVozDiaria = 'fin' | 'corte' | 'fallo';
export interface AvisosVozDiaria {
  alEmpezar(): void;
  alTerminar(motivo: FinVozDiaria): void;
}
export interface CondicionesVozDiaria {
  /** Puede empezar: narrador encendido, sin narración ni pregunta y el reloj andando. */
  libre: boolean;
  /** Puede seguir hablando: narrador encendido y sin narración ni pregunta (el reloj está esperándola). */
  seguir: boolean;
  /** Pausa de la persona: la voz se detiene y sigue al reanudar. */
  pausado: boolean;
}

export class VozDiaria {
  private pendiente: string | null = null;
  private src: string | null = null;
  private libre = 0;
  private actual: AudioSimple | null = null;
  private pausada = false;
  /** El reloj ya la espera (para que una etapa corta no se pase sin contarla) y falta el respiro antes de hablar. */
  private reservada = false;
  private avisos: AvisosVozDiaria | null = null;

  constructor(private crear: (src: string) => AudioSimple = (src) => new Audio(src)) {}

  /** Programa la voz de la etapa nueva (o nada, con null) y corta la que estuviera sonando, sin avisar. */
  programar(src: string | null) {
    this.detener();
    this.pendiente = src;
    this.libre = 0;
  }

  /** Cada fotograma. */
  actualizar(paso: number, c: CondicionesVozDiaria, volumen: number, rapidez: number, avisos: AvisosVozDiaria) {
    this.avisos = avisos;
    const audio = this.actual;
    if (audio) {
      if (!c.seguir) return this.terminar('corte');
      audio.volume = volumen;
      audio.playbackRate = rapidez;
      if (c.pausado !== this.pausada) {
        this.pausada = c.pausado;
        if (c.pausado) audio.pause();
        else void audio.play().catch(() => this.terminar('fallo'));
      }
      return;
    }
    if (this.reservada) {
      if (!c.seguir) return this.terminar('corte');
      if (c.pausado) return;
      this.libre += paso;
      if (this.libre >= ESPERA_VOZ_DIARIA) this.hablar(volumen, rapidez);
      return;
    }
    if (!this.pendiente || !c.libre) return;
    // En cuanto puede, reserva: el reloj se detiene ya en esta etapa y la voz entra tras un respiro.
    this.reservada = true;
    this.libre = 0;
    this.src = this.pendiente;
    this.pendiente = null;
    avisos.alEmpezar();
  }

  private hablar(volumen: number, rapidez: number) {
    this.reservada = false;
    const nuevo = this.crear(this.src!);
    nuevo.volume = volumen;
    nuevo.playbackRate = rapidez;
    nuevo.onended = () => this.actual === nuevo && this.terminar('fin');
    this.actual = nuevo;
    this.pausada = false;
    void nuevo.play().catch(() => this.actual === nuevo && this.terminar('fallo')); // sin archivo o bloqueada
  }

  get hablando() {
    return !!this.actual || this.reservada;
  }

  /** Segundo de la voz (para la animación y los subtítulos). */
  get tiempo() {
    return this.actual?.currentTime ?? 0;
  }

  /** Corta la voz y avisa (el reloj deja de esperarla). */
  terminar(motivo: FinVozDiaria = 'corte') {
    if (!this.hablando) return;
    this.actual?.pause();
    this.actual = null;
    this.reservada = false;
    this.avisos?.alTerminar(motivo);
  }

  /** La persona cerró la tarjeta: si habla, se corta (y avisa); si aún no empezó, ya no empezará. */
  cancelar() {
    this.terminar('corte');
    this.pendiente = null;
  }

  /** Corta la voz sin avisar: empezó una narración (que ya hace esperar al reloj) o se cierra el simulador. */
  detener() {
    this.actual?.pause();
    this.actual = null;
    this.reservada = false;
  }

  /** Salto dentro de la etapa: si estaba hablando, la historia vuelve a empezar cuando el reloj ande. */
  reiniciar() {
    if (!this.hablando) return;
    this.detener();
    this.pendiente = this.src;
    this.libre = 0;
  }
}
