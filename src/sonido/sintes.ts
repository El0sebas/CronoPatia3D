// Los cinco sonidos, sintetizados sin archivos (RF-10, RNF-06, PLAN módulo 5).
import type { TipoSonido } from '../datos/tipos';

export type Parametros = Record<string, number>;
const ADELANTO = 0.25; // s que se programan por delante del reloj de audio
const SUAVE = 0.08; // s: constante de tiempo de los cambios continuos

export interface Sinte {
  /** Su volumen propio; el ambiente lo enciende o apaga por nivel. */
  readonly salida: GainNode;
  poner(p: Parametros, cuando?: number): void;
  /** Programa lo que debe sonar desde `ahora` hasta un poco después. */
  programar(ahora: number): void;
}

const buferes = new WeakMap<BaseAudioContext, AudioBuffer>();
/** Ruido blanco de 2 s, compartido por contexto. */
function ruido(c: BaseAudioContext) {
  let b = buferes.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    buferes.set(c, b);
  }
  return b;
}

function fuenteDeRuido(c: BaseAudioContext) {
  const f = c.createBufferSource();
  f.buffer = ruido(c);
  f.loop = true;
  f.start();
  return f;
}


/** Latido "lub-dub": dos golpes graves por ciclo. Guarda cuándo empezó cada latido para el ritmo compartido (T-47). */
export class Latido implements Sinte {
  readonly salida: GainNode;
  private ritmo = 70;
  private volumen = 0.6;
  private proximo = -1;
  private latidos: { inicio: number; periodo: number }[] = [];

  constructor(private c: BaseAudioContext) {
    this.salida = c.createGain();
  }

  poner(p: Parametros) {
    this.ritmo = p.ritmo ?? this.ritmo;
    this.volumen = p.volumen ?? this.volumen;
  }

  programar(ahora: number) {
    if (this.proximo < ahora) this.proximo = ahora + 0.02;
    while (this.proximo < ahora + ADELANTO) {
      const periodo = 60 / this.ritmo;
      this.golpe(this.proximo, 1);
      this.golpe(this.proximo + Math.min(0.3, periodo * 0.35), 0.6);
      this.latidos.push({ inicio: this.proximo, periodo });
      if (this.latidos.length > 8) this.latidos.shift();
      this.proximo += periodo;
    }
  }

  /** Fase (0–1) del latido que suena en `ahora`; 0 = el golpe "lub". Null si no hay latidos programados. */
  fase(ahora: number): number | null {
    const l = [...this.latidos].reverse().find((x) => x.inicio <= ahora);
    return l ? Math.min((ahora - l.inicio) / l.periodo, 0.999) : null;
  }

  private golpe(t: number, fuerza: number) {
    const o = this.c.createOscillator();
    const g = this.c.createGain();
    o.frequency.setValueAtTime(62, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(this.volumen * fuerza, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g).connect(this.salida);
    o.start(t);
    o.stop(t + 0.2);
  }
}

/** Flujo de sangre: ruido grave filtrado; más intensidad = más caudal y más brillo. */
export class Flujo implements Sinte {
  readonly salida: GainNode;
  private filtro: BiquadFilterNode;
  private nivel: GainNode;
  private intensidad = 0.5;
  private volumen = 0.4;

  constructor(private c: BaseAudioContext) {
    this.salida = c.createGain();
    this.filtro = Object.assign(c.createBiquadFilter(), { type: 'lowpass' as BiquadFilterType });
    this.nivel = c.createGain();
    fuenteDeRuido(c).connect(this.filtro).connect(this.nivel).connect(this.salida);
    this.poner({}, 0);
  }

  poner(p: Parametros, cuando = this.c.currentTime) {
    this.intensidad = p.intensidad ?? this.intensidad;
    this.volumen = p.volumen ?? this.volumen;
    this.filtro.frequency.setTargetAtTime(150 + 650 * this.intensidad, cuando, SUAVE);
    this.nivel.gain.setTargetAtTime(this.volumen * (0.2 + 0.8 * this.intensidad) * 0.6, cuando, SUAVE);
  }

  programar() {}
}

/** Respiración: ruido de banda media que entra y sale a su ritmo por minuto. */
export class Respiracion implements Sinte {
  readonly salida: GainNode;
  private nivel: GainNode;
  private ritmo = 14;
  private volumen = 0.3;
  private proximo = -1;

  constructor(private c: BaseAudioContext) {
    this.salida = c.createGain();
    this.nivel = c.createGain();
    this.nivel.gain.value = 0;
    const banda = Object.assign(c.createBiquadFilter(), { type: 'bandpass' as BiquadFilterType });
    banda.frequency.value = 600;
    banda.Q.value = 0.6;
    fuenteDeRuido(c).connect(banda).connect(this.nivel).connect(this.salida);
  }

  poner(p: Parametros) {
    this.ritmo = p.ritmo ?? this.ritmo;
    this.volumen = p.volumen ?? this.volumen;
  }

  programar(ahora: number) {
    if (this.proximo < ahora) this.proximo = ahora + 0.02;
    while (this.proximo < ahora + ADELANTO) {
      const periodo = 60 / this.ritmo;
      const g = this.nivel.gain;
      const t = this.proximo;
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(this.volumen * 0.5, t + periodo * 0.4); // inspirar
      g.linearRampToValueAtTime(0, t + periodo * 0.9); // espirar
      this.proximo += periodo;
    }
  }
}

/** Zumbido: tono suave (triángulo filtrado) a su frecuencia en Hz. */
export class Zumbido implements Sinte {
  readonly salida: GainNode;
  private oscilador: OscillatorNode;
  private nivel: GainNode;

  constructor(private c: BaseAudioContext) {
    this.salida = c.createGain();
    this.oscilador = Object.assign(c.createOscillator(), { type: 'triangle' as OscillatorType });
    this.nivel = c.createGain();
    const paso = Object.assign(c.createBiquadFilter(), { type: 'lowpass' as BiquadFilterType });
    paso.frequency.value = 700;
    this.oscilador.connect(paso).connect(this.nivel).connect(this.salida);
    this.oscilador.start();
    this.poner({ tono: 80, volumen: 0.2 }, 0);
  }

  poner(p: Parametros, cuando = this.c.currentTime) {
    if (p.tono !== undefined) this.oscilador.frequency.setTargetAtTime(p.tono, cuando, SUAVE);
    if (p.volumen !== undefined) this.nivel.gain.setTargetAtTime(p.volumen * 0.15, cuando, SUAVE);
  }

  programar() {}
}

export const ENTRADA_EFECTO = 0.08; // s: ≥ 50 ms, para no sobresaltar (RNF-06)

/** Impacto: golpe sordo con entrada suave; su pico es la intensidad, en el bus de efectos (−6 dB). */
export function impacto(c: BaseAudioContext, destino: AudioNode, p: Parametros, t = c.currentTime) {
  const pico = Math.min(1, (p.intensidad ?? 0.8) * (p.volumen ?? 1));
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pico, t + ENTRADA_EFECTO);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  const grave = c.createOscillator();
  grave.frequency.setValueAtTime(48, t);
  grave.frequency.exponentialRampToValueAtTime(30, t + 1.2);
  const r = c.createBufferSource();
  r.buffer = ruido(c);
  const paso = Object.assign(c.createBiquadFilter(), { type: 'lowpass' as BiquadFilterType });
  paso.frequency.value = 260;
  const mezcla = c.createGain();
  mezcla.gain.value = 0.5; // grave y ruido juntos no pasan de 1
  grave.connect(mezcla);
  r.connect(paso).connect(mezcla);
  mezcla.connect(g).connect(destino);
  for (const f of [grave, r]) {
    f.start(t);
    f.stop(t + 1.7);
  }
}

/** Sintes de ambiente (continuos); el impacto es un efecto que se dispara. */
export const CONTINUOS: Partial<Record<TipoSonido, new (c: BaseAudioContext) => Sinte>> = { latido: Latido, flujo: Flujo, respiracion: Respiracion, zumbido: Zumbido };
