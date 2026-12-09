import { el } from './dom';
import { conIcono } from './iconos';

export interface AccionesNarrador {
  activar(activo: boolean): void;
  saltar(): void;
  repetir(): void;
  volumen(v: number): void;
}

/** Subtítulos (≥ 28 px) y controles del narrador: activar, saltar, repetir y volumen (RF-07, RNF-03). */
export function controlesNarrador(a: AccionesNarrador, inicial: { activo: boolean; volumen: number }) {
  const subtitulo = el('p', { className: 'subtitulo', 'aria-live': 'polite', hidden: true });
  const activar = el('button', { type: 'button', 'aria-pressed': String(inicial.activo), 'aria-label': 'Narrador' }, ...conIcono('altavoz', 'Narrador'));
  activar.onclick = () => a.activar(activar.getAttribute('aria-pressed') !== 'true');
  const saltar = el('button', { type: 'button', disabled: true, 'aria-label': 'Saltar', title: 'Saltar la narración (S)' }, ...conIcono('saltar', 'Saltar', true));
  saltar.onclick = a.saltar;
  const repetir = el('button', { type: 'button', disabled: true, 'aria-label': 'Repetir', title: 'Repetir la narración (R)' }, ...conIcono('repetir', 'Repetir', true));
  repetir.onclick = a.repetir;
  const volumen = el('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(inicial.volumen), 'aria-label': 'Volumen del narrador', title: 'Volumen del narrador' });
  volumen.oninput = () => a.volumen(Number(volumen.value));
  const controles = el('div', { className: 'narrador', role: 'group', 'aria-label': 'Narrador' }, activar, saltar, repetir, volumen);
  const previo = { texto: '' };
  return {
    subtitulo,
    controles,
    actualizar(v: { activo: boolean; texto: string | null; hablando: boolean; hayAnterior: boolean }) {
      activar.setAttribute('aria-pressed', String(v.activo));
      saltar.disabled = !v.hablando;
      repetir.disabled = !v.hayAnterior;
      const texto = v.texto ?? '';
      if (texto !== previo.texto) {
        subtitulo.textContent = previo.texto = texto;
        subtitulo.hidden = !texto;
      }
    },
  };
}
