/**
 * Voz de la escena «En su día a día» (y la del final del viaje): suena sola, nunca a la vez que una narración
 * (spec §12). Se programa al cambiar de etapa y espera a que haya 1,2 s seguidos sin narración ni pregunta y con
 * el reloj andando; si empieza una narración, se corta. Cada voz suena una sola vez por visita a la etapa.
 */
export interface AudioSimple {
  play(): Promise<void>;
  pause(): void;
  volume: number;
  playbackRate: number;
  duration: number;
  onended: ((ev: Event) => void) | null;
}

export const ESPERA_VOZ_DIARIA = 1.2; // s sin narración antes de hablar

export class VozDiaria {
  private pendiente: string | null = null;
  private libre = 0;
  private actual: AudioSimple | null = null;

  constructor(private crear: (src: string) => AudioSimple = (src) => new Audio(src)) {}

  /** Programa la voz de la etapa nueva (o nada, con null) y corta la que estuviera sonando. */
  programar(src: string | null) {
    this.detener();
    this.pendiente = src;
    this.libre = 0;
  }

  /**
   * Cada fotograma. `puede`: no hay narración, ni pregunta, ni pausa. Devuelve los segundos que va a durar la voz
   * cuando empieza (para mantener la tarjeta), o null.
   */
  actualizar(paso: number, puede: boolean, volumen: number, rapidez: number, alEmpezar?: (duracion: number) => void) {
    if (!puede) {
      this.libre = 0;
      if (this.actual) this.detener();
      return;
    }
    if (!this.pendiente) return;
    this.libre += paso;
    if (this.libre < ESPERA_VOZ_DIARIA) return;
    const audio = this.crear(this.pendiente);
    this.pendiente = null;
    audio.volume = volumen;
    audio.playbackRate = rapidez;
    audio.onended = () => this.actual === audio && (this.actual = null);
    this.actual = audio;
    void audio.play().then(
      () => alEmpezar?.((Number.isFinite(audio.duration) ? audio.duration : 6) / rapidez),
      () => this.actual === audio && (this.actual = null), // bloqueada o sin archivo: no pasa nada
    );
  }

  get hablando() {
    return !!this.actual;
  }

  detener() {
    this.actual?.pause();
    this.actual = null;
  }
}
