import type { NivelSintomas } from '../datos/tipos';
import type { datosMedidor } from '../linea-tiempo/medidor';
import { el } from './dom';

export const TEXTO_NIVEL: Record<NivelSintomas, string> = {
  ninguno: 'Sin síntomas: la persona no nota nada',
  leves: 'Síntomas leves',
  evidentes: 'Síntomas evidentes',
  graves: 'Síntomas graves',
};
export const PUEDE_OCURRIR = 'Puede ocurrir; no sucede en todas las personas';

/** Barra de síntomas bajo el cursor, con la marca "Diagnóstico típico" sobre su rango (RF-12, RN-11, RN-14). */
export function dibujarMedidor(ranura: HTMLElement, datos: ReturnType<typeof datosMedidor>) {
  const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
  const tramos = datos.tramos.map((t) =>
    el(
      'li',
      {
        className: `tramo-sintomas nivel-${t.nivel}${t.condicional ? ' condicional' : ''}`,
        title: TEXTO_NIVEL[t.nivel] + (t.condicional ? ` · ${PUEDE_OCURRIR}` : ''),
        style: `left:${pct(t.desde)};width:${pct(t.hasta - t.desde)}`,
      },
      el('span', {}, t.nivel === 'ninguno' ? 'Sin síntomas' : TEXTO_NIVEL[t.nivel], t.condicional ? el('em', {}, ' · Puede ocurrir') : null),
    ),
  );
  const d = datos.diagnostico;
  const diagnostico = el(
    'div',
    { className: 'marca-diagnostico', style: `left:${pct(d.desde)};width:${pct(Math.max(d.hasta - d.desde, 0.004))}` },
    el('span', {}, 'Diagnóstico típico (aprox.)'),
  );
  ranura.replaceChildren(el('div', { className: 'medidor' }, diagnostico, el('ul', { 'aria-label': 'Medidor de síntomas' }, ...tramos)));
}
