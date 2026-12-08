import type { Enfermedad, IdNivel } from '../datos/tipos';
import type { Valores } from '../linea-tiempo/etapas';
import type { Mezclador } from './mezclador';
import { CONTINUOS, impacto, Latido, type Parametros, type Sinte } from './sintes';

const CAMBIO_NIVEL = 0.3; // s de constante de tiempo: en 1,5 s (5 τ) el cambio está completo (CA-18)

/** Parámetros de un sonido dentro del estado sonoro ("latido.ritmo" → { ritmo }). */
export function parametrosDe(id: string, sonoro: Valores): Parametros {
  const prefijo = `${id}.`;
  return Object.fromEntries(Object.entries(sonoro).filter(([k]) => k.startsWith(prefijo)).map(([k, v]) => [k.slice(prefijo.length), v]));
}

/** Ambiente de la enfermedad: cada nivel suena con sus sonidos, que siguen al estado sonoro (RF-10). */
export class Ambiente {
  private sintes = new Map<string, Sinte>();
  private ultimos = new Map<string, string>();

  constructor(private mezclador: Mezclador, private enfermedad: Enfermedad) {
    for (const s of enfermedad.sonidos) {
      const Clase = CONTINUOS[s.tipo];
      if (!Clase) continue;
      const sinte = new Clase(mezclador.contexto);
      sinte.salida.gain.value = 0; // nada suena hasta elegir nivel
      sinte.poner(s.parametros, 0);
      sinte.salida.connect(mezclador.ambiente);
      this.sintes.set(s.id, sinte);
    }
  }

  /** Al cambiar de nivel, sus sonidos entran y los demás salen, sin cortes. */
  ponerNivel(nivel: IdNivel) {
    const suyos = this.enfermedad.niveles.find((n) => n.id === nivel)?.ambiente ?? [];
    const ahora = this.mezclador.contexto.currentTime;
    for (const [id, s] of this.sintes) s.salida.gain.setTargetAtTime(suyos.includes(id) ? 1 : 0, ahora, CAMBIO_NIVEL);
  }

  /** Cada fotograma: los parámetros del momento (solo si cambiaron) y lo que hay que programar. */
  actualizar(sonoro: Valores) {
    const ahora = this.mezclador.contexto.currentTime;
    for (const [id, s] of this.sintes) {
      const p = parametrosDe(id, sonoro);
      const firma = JSON.stringify(p);
      if (this.ultimos.get(id) !== firma) s.poner(p, ahora);
      this.ultimos.set(id, firma);
      s.programar(ahora);
    }
  }

  /** Un evento sonoro: suena en el bus de efectos (el más fuerte lo elige narrador/eventos.ts). */
  efecto(idSonido: string) {
    const s = this.enfermedad.sonidos.find((x) => x.id === idSonido);
    if (s?.tipo === 'impacto') impacto(this.mezclador.contexto, this.mezclador.efectos, s.parametros);
  }

  /**
   * Fase (0–1, 0 = golpe) de cada latido que se oye ahora, por su ritmo ("latido.ritmo"), para que
   * la escena lata junto (T-47, CA-10). Descuenta la latencia de salida: es lo que ya llega a los parlantes.
   */
  fases(): Record<string, number> {
    const c = this.mezclador.contexto as AudioContext;
    const oido = c.currentTime - (c.outputLatency || c.baseLatency || 0);
    const fases: Record<string, number> = {};
    for (const [id, s] of this.sintes) {
      const f = s instanceof Latido ? s.fase(oido) : null;
      if (f !== null) fases[`${id}.ritmo`] = f;
    }
    return fases;
  }

  liberar() {
    for (const s of this.sintes.values()) s.salida.disconnect();
    this.sintes.clear();
  }
}
