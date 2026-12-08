import type { Fase, Unidad, Velocidad } from '../datos/tipos';

/** Segundos simulados de cada unidad (mes = 30,44 días; año = 365,25 días; PLAN §6). */
export const SEGUNDOS: Record<Unidad, number> = {
  segundo: 1,
  minuto: 60,
  hora: 3600,
  dia: 86400,
  semana: 7 * 86400,
  mes: 30.44 * 86400,
  anio: 365.25 * 86400,
};

/** Una fase ubicada en el tiempo global, en segundos simulados. */
export interface Tramo {
  fase: Fase;
  orden: number;
  inicio: number;
  fin: number;
}

export type Linea = Tramo[];

export const aSegundos = (valor: number, unidad: Unidad) => valor * SEGUNDOS[unidad];

/** Segundos simulados por segundo real. */
export const velocidadEnSegundos = (v: Velocidad) => aSegundos(v.valor, v.unidad);

export function construirLinea(fases: Fase[]): Linea {
  let inicio = 0;
  return fases.map((fase, orden) => {
    const fin = inicio + aSegundos(fase.duracion, fase.unidad);
    const tramo = { fase, orden, inicio, fin };
    inicio = fin;
    return tramo;
  });
}

/** Tiempo global de un momento escrito en la unidad de su fase. */
export function aGlobal(linea: Linea, faseId: string, valor: number): number {
  const tramo = linea.find((t) => t.fase.id === faseId);
  if (!tramo) throw new Error(`La fase ${faseId} no existe`);
  return tramo.inicio + aSegundos(valor, tramo.fase.unidad);
}

/** Tramo del tiempo `t`: cada fase es [inicio, fin); el final de la última fase cae en ella. */
export function tramoEn(linea: Linea, t: number): Tramo {
  return linea.find((tr) => t < tr.fin) ?? linea[linea.length - 1];
}

/** Tiempo desde el inicio de su fase, en la unidad de la fase ("Fase crónica · 23 años"). */
export function enUnidadDeFase(linea: Linea, t: number): { tramo: Tramo; valor: number } {
  const tramo = tramoEn(linea, t);
  return { tramo, valor: (t - tramo.inicio) / SEGUNDOS[tramo.fase.unidad] };
}

/** Posición en el cursor (0–1): cada fase ocupa un tramo del mismo ancho (spec §8). */
export function aCursor(linea: Linea, t: number): number {
  const tramo = tramoEn(linea, t);
  const dentro = (t - tramo.inicio) / (tramo.fin - tramo.inicio);
  return (tramo.orden + Math.min(Math.max(dentro, 0), 1)) / linea.length;
}

export function deCursor(linea: Linea, posicion: number): number {
  const p = Math.min(Math.max(posicion, 0), 1) * linea.length;
  const tramo = linea[Math.min(Math.floor(p), linea.length - 1)];
  return tramo.inicio + (p - tramo.orden) * (tramo.fin - tramo.inicio);
}
