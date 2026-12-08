import type { Unidad, Velocidad } from '../datos/tipos';
import { enUnidadDeFase, type Linea } from '../linea-tiempo/fases';

const NOMBRES: Record<Unidad, [string, string]> = {
  segundo: ['segundo', 'segundos'],
  minuto: ['minuto', 'minutos'],
  hora: ['hora', 'horas'],
  dia: ['día', 'días'],
  semana: ['semana', 'semanas'],
  mes: ['mes', 'meses'],
  anio: ['año', 'años'],
};

/** "23 años", "2,5 horas", "1 mes": un decimal por debajo de 10. */
export function cantidad(valor: number, unidad: Unidad) {
  const redondeado = valor < 10 ? Math.round(valor * 10) / 10 : Math.round(valor);
  const numero = new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(redondeado);
  return `${numero} ${NOMBRES[unidad][redondeado === 1 ? 0 : 1]}`;
}

export const nombreUnidad = (unidad: Unidad, plural = true) => NOMBRES[unidad][plural ? 1 : 0];

/** "Fase crónica · 23 años" (RF-04). */
export function textoTiempo(linea: Linea, t: number) {
  const { tramo, valor } = enUnidadDeFase(linea, t);
  return `${tramo.fase.nombre} · ${cantidad(valor, tramo.fase.unidad)}`; // el nombre ya dice "Fase …" (plantilla)
}

/** "1 s = 1 año" (RF-05). */
export const textoVelocidad = (v: Velocidad) => `1 s = ${cantidad(v.valor, v.unidad)}`;

/** Aviso al llegar al límite de una fase (RN-04). */
export const textoCambioEscala = (v: Velocidad) => `Cambio de escala: ahora ${textoVelocidad(v)}`;
