import type { Narracion } from '../datos/tipos';

/** Lo que el reproductor usa de un `<audio>`; en las pruebas se simula. */
export interface AudioNarracion {
  play(): Promise<void>;
  pause(): void;
  currentTime: number;
  volume: number;
  playbackRate: number;
  addEventListener(tipo: 'ended' | 'error', avisar: () => void): void;
  removeEventListener(tipo: 'ended' | 'error', avisar: () => void): void;
}

export type FinNarracion = 'terminada' | 'cortada' | 'fallo';

/** Margen tras la duración prevista antes de cortar un audio que no termina (spec §13). */
export const MARGEN_CORTE = 5;

export const duracion = (n: Narracion) => n.subtitulos[n.subtitulos.length - 1]?.hasta ?? 0;

const audioDelNavegador = (src: string): AudioNarracion => {
  const audio = new Audio(src);
  audio.preload = 'auto';
  return audio;
};

/** Reproduce una narración a la vez (spec §12: nunca dos a la vez). */
export class Reproductor {
  private audios = new Map<string, AudioNarracion>();
  private actual: { audio: AudioNarracion; limpiar: () => void; terminar: (fin: FinNarracion) => void; duracion: number } | null = null;
  private temporizador: ReturnType<typeof setTimeout> | undefined;
  volumen = 1;
  /** Velocidad de la voz (1 = normal); el navegador mantiene el tono. */
  rapidez = 1;

  constructor(private base: string, private crearAudio: (src: string) => AudioNarracion = audioDelNavegador) {}

  precargar(narraciones: Narracion[]) {
    for (const n of narraciones) this.audios.set(n.id, this.crearAudio(this.base + n.audio));
  }

  reproducir(narracion: Narracion, alTerminar: (fin: FinNarracion) => void) {
    this.detener();
    const audio = this.audios.get(narracion.id) ?? this.crearAudio(this.base + narracion.audio);
    const terminar = (fin: FinNarracion) => {
      if (this.actual?.audio !== audio) return;
      this.detener();
      alTerminar(fin);
    };
    const alAcabar = () => terminar('terminada');
    const alFallar = () => terminar('fallo');
    audio.addEventListener('ended', alAcabar);
    audio.addEventListener('error', alFallar);
    const limpiar = () => {
      audio.removeEventListener('ended', alAcabar);
      audio.removeEventListener('error', alFallar);
    };
    audio.currentTime = 0;
    audio.volume = this.volumen;
    audio.playbackRate = this.rapidez;
    this.actual = { audio, limpiar, terminar, duracion: duracion(narracion) };
    this.programarCorte();
    audio.play().catch(alFallar); // bloqueado por el navegador: siguen los subtítulos y el reloj
  }

  /** Pausa del usuario durante la narración: se detienen el audio y el corte. */
  pausar() {
    clearTimeout(this.temporizador);
    this.actual?.audio.pause();
  }

  reanudar() {
    if (!this.actual) return;
    this.programarCorte();
    this.actual.audio.play().catch(() => this.actual?.terminar('fallo'));
  }

  /** Saltar, cambiar de enfermedad o mover el cursor: se corta sin avisar. */
  detener() {
    clearTimeout(this.temporizador);
    if (!this.actual) return;
    this.actual.limpiar();
    this.actual.audio.pause();
    this.actual = null;
  }

  ponerVolumen(v: number) {
    this.volumen = v;
    if (this.actual) this.actual.audio.volume = v;
  }

  ponerRapidez(r: number) {
    this.rapidez = r;
    if (!this.actual) return;
    this.actual.audio.playbackRate = r;
    this.programarCorte();
  }

  /** Segundos de audio ya reproducidos, para los subtítulos. */
  tiempoActual() {
    return this.actual?.audio.currentTime ?? 0;
  }

  private programarCorte() {
    const actual = this.actual!;
    clearTimeout(this.temporizador);
    // Lo que falta del audio dura menos (o más) según la velocidad de la voz; el margen es fijo.
    const falta = Math.max(actual.duracion - actual.audio.currentTime, 0) / this.rapidez + MARGEN_CORTE;
    this.temporizador = setTimeout(() => actual.terminar('cortada'), falta * 1000);
  }
}
