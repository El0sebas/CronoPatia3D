import type { Enfermedad, NivelSintomas } from '../datos/tipos';
import type { EtapaUbicada } from './etapas';
import { aCursor, aGlobal, type Linea } from './fases';

/** Un tramo de la barra de síntomas, en posiciones del cursor (0–1). */
export interface TramoMedidor {
  etapaId: string;
  desde: number;
  hasta: number;
  nivel: NivelSintomas;
  condicional: boolean;
}

/** Datos del medidor de síntomas (RF-12): un tramo por etapa y el rango del diagnóstico típico (RN-14). */
export function datosMedidor(enfermedad: Enfermedad, linea: Linea, ubicadas: EtapaUbicada[]) {
  const tramos: TramoMedidor[] = ubicadas.map((u) => ({
    etapaId: u.etapa.id,
    desde: aCursor(linea, u.inicio),
    // el fin de una fase es el inicio de la siguiente: se toma el final del tramo de su propia fase
    hasta: aCursor(linea, u.fin - 1e-9),
    nivel: u.etapa.nivelSintomas,
    condicional: u.etapa.condicional,
  }));
  const d = enfermedad.diagnostico;
  const diagnostico = { desde: aCursor(linea, aGlobal(linea, d.fase, d.desde)), hasta: aCursor(linea, aGlobal(linea, d.fase, d.hasta)) };
  return { tramos, diagnostico };
}
