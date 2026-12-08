/** −12 dB: el ambiente mientras habla el narrador (PLAN, módulo 5). */
export const ATENUACION_NARRACION = 10 ** (-12 / 20);
/** El bus de efectos queda 6 dB por debajo del máximo (RNF-06). */
export const TOPE_EFECTOS = 10 ** (-6 / 20);
const SUAVIDAD = 0.25; // s: constante de tiempo de los cambios de volumen, sin saltos

/** Grafo de Web Audio: volumen general → ambiente y efectos (RF-10). */
export class Mezclador {
  readonly general: GainNode;
  readonly ambiente: GainNode;
  readonly efectos: GainNode;
  private volumenAmbiente = 0.6;
  private silenciado = false;
  private hablando = false;

  constructor(readonly contexto: BaseAudioContext) {
    this.general = contexto.createGain();
    this.ambiente = contexto.createGain();
    this.efectos = contexto.createGain();
    this.efectos.gain.value = TOPE_EFECTOS;
    this.ambiente.connect(this.general);
    this.efectos.connect(this.general);
    this.general.connect(contexto.destination);
    this.aplicarAmbiente(true);
  }

  ponerAmbiente(volumen: number, silenciado: boolean) {
    this.volumenAmbiente = volumen;
    this.silenciado = silenciado;
    this.aplicarAmbiente();
  }

  /** Mientras habla el narrador, el ambiente baja 12 dB. */
  narracion(hablando: boolean) {
    this.hablando = hablando;
    this.aplicarAmbiente();
  }

  /** La pausa del usuario detiene todo el sonido; nada más lo detiene (spec §9). */
  pausar() {
    return (this.contexto as AudioContext).suspend?.();
  }

  reanudar() {
    return (this.contexto as AudioContext).resume?.();
  }

  private aplicarAmbiente(ya = false) {
    const valor = this.silenciado ? 0 : this.volumenAmbiente * (this.hablando ? ATENUACION_NARRACION : 1);
    if (ya) this.ambiente.gain.value = valor;
    else this.ambiente.gain.setTargetAtTime(valor, this.contexto.currentTime, SUAVIDAD / 3);
  }
}

/** Sin Web Audio (o si falla al crearse), devuelve null y la app sigue sin sonido (spec §13). */
export function crearMezclador(fabrica: () => BaseAudioContext = () => new AudioContext()): Mezclador | null {
  try {
    return new Mezclador(fabrica());
  } catch {
    return null;
  }
}

/** El navegador solo deja sonar tras un gesto: se activa con el primer clic o Enter. */
export function activarConGesto(mezclador: Mezclador | null, objetivo: EventTarget = globalThis) {
  if (!mezclador) return;
  const activar = (e: Event) => {
    if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Enter') return;
    void mezclador.reanudar();
    objetivo.removeEventListener('pointerdown', activar);
    objetivo.removeEventListener('keydown', activar);
  };
  objetivo.addEventListener('pointerdown', activar);
  objetivo.addEventListener('keydown', activar);
}
