import type { Enfermedad, Etapa } from '../datos/tipos';
import { aGlobal, type Linea } from './fases';

export type Valores = Record<string, number>;

/** Una etapa en el tiempo global, con su estado visual y sonoro al empezar y al terminar. */
export interface EtapaUbicada {
  etapa: Etapa;
  inicio: number;
  fin: number;
  visualAntes: Valores;
  visualDespues: Valores;
  sonoroAntes: Valores;
  sonoroDespues: Valores;
}

/** Estado sano: el `inicial` de cada efecto (0 si no tiene) y los parámetros de cada sonido (spec §8). */
export function estadoInicial(enfermedad: Enfermedad): { visual: Valores; sonoro: Valores } {
  const visual = Object.fromEntries(enfermedad.efectos.map((e) => [e.clave, e.inicial ?? 0]));
  const sonoro = Object.fromEntries(
    enfermedad.sonidos.flatMap((s) => Object.entries(s.parametros).map(([p, v]) => [`${s.id}.${p}`, v])),
  );
  return { visual, sonoro };
}

/** Cada etapa empieza donde terminó la anterior; una clave ausente conserva su valor. */
export function ubicarEtapas(enfermedad: Enfermedad, linea: Linea): EtapaUbicada[] {
  let { visual, sonoro } = estadoInicial(enfermedad);
  return enfermedad.etapas.map((etapa) => {
    const ubicada = {
      etapa,
      inicio: aGlobal(linea, etapa.fase, etapa.inicio),
      fin: aGlobal(linea, etapa.fase, etapa.fin),
      visualAntes: visual,
      visualDespues: { ...visual, ...etapa.estadoVisual },
      sonoroAntes: sonoro,
      sonoroDespues: { ...sonoro, ...etapa.estadoSonoro },
    };
    visual = ubicada.visualDespues;
    sonoro = ubicada.sonoroDespues;
    return ubicada;
  });
}

/** Etapa del tiempo `t` y cuánto de ella ya pasó (0–1). El final de todo cae en la última etapa. */
export function etapaEn(ubicadas: EtapaUbicada[], t: number): { indice: number; ubicada: EtapaUbicada; fraccion: number } {
  let indice = ubicadas.findIndex((u) => t < u.fin);
  if (indice < 0) indice = ubicadas.length - 1;
  const ubicada = ubicadas[indice];
  const fraccion = Math.min(Math.max((t - ubicada.inicio) / (ubicada.fin - ubicada.inicio), 0), 1);
  return { indice, ubicada, fraccion };
}

const mezclar = (antes: Valores, despues: Valores, f: number): Valores =>
  Object.fromEntries(Object.entries(despues).map(([k, v]) => [k, (antes[k] ?? v) + (v - (antes[k] ?? v)) * f]));

/** Estado visual y sonoro del momento: avanza de forma continua dentro de la etapa (spec §8). */
export function estadoEn(ubicadas: EtapaUbicada[], t: number): { visual: Valores; sonoro: Valores } {
  const { ubicada: u, fraccion } = etapaEn(ubicadas, t);
  return { visual: mezclar(u.visualAntes, u.visualDespues, fraccion), sonoro: mezclar(u.sonoroAntes, u.sonoroDespues, fraccion) };
}
