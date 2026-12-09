import { el } from './dom';
import { conIcono } from './iconos';

export interface AccionesNarrador {
  activar(activo: boolean): void;
  saltar(): void;
  repetir(): void;
  volumen(v: number): void;
  velocidad(v: number): void;
}

/** Subtítulos (≥ 28 px) y controles del narrador: activar, saltar, repetir y volumen (RF-07, RNF-03). */
/** Velocidades de la voz que ofrece el botón y los ajustes. */
export const VELOCIDADES_VOZ = [0.75, 1, 1.25, 1.5];
export const textoVelocidadVoz = (v: number) => `${String(v).replace('.', ',')}×`;

export function controlesNarrador(a: AccionesNarrador, inicial: { activo: boolean; volumen: number; velocidad: number }) {
  const subtitulo = el('p', { className: 'subtitulo', 'aria-live': 'polite', hidden: true });
  const activar = el('button', { type: 'button', 'aria-pressed': String(inicial.activo), 'aria-label': 'Narrador' }, ...conIcono('altavoz', 'Narrador'));
  activar.onclick = () => a.activar(activar.getAttribute('aria-pressed') !== 'true');
  const saltar = el('button', { type: 'button', disabled: true, 'aria-label': 'Saltar', title: 'Saltar la narración (S)' }, ...conIcono('saltar', 'Saltar', true));
  saltar.onclick = a.saltar;
  const repetir = el('button', { type: 'button', disabled: true, 'aria-label': 'Repetir', title: 'Repetir la narración (R)' }, ...conIcono('repetir', 'Repetir', true));
  repetir.onclick = a.repetir;
  const volumen = el('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(inicial.volumen), 'aria-label': 'Volumen del narrador', title: 'Volumen del narrador' });
  volumen.oninput = () => a.volumen(Number(volumen.value));
  // Velocidad de la voz: cada clic pasa a la siguiente (0,75× → 1× → 1,25× → 1,5×).
  const velocidad = el('button', { type: 'button', className: 'velocidad-voz' });
  const verVelocidad = (v: number) => {
    velocidad.textContent = textoVelocidadVoz(v);
    velocidad.setAttribute('aria-label', `Velocidad de la voz: ${textoVelocidadVoz(v)}`);
    velocidad.title = `Velocidad de la voz: ${textoVelocidadVoz(v)}. Clic para cambiarla`;
  };
  verVelocidad(inicial.velocidad);
  velocidad.onclick = () => {
    const actual = VELOCIDADES_VOZ.indexOf(Number(velocidad.dataset.valor ?? inicial.velocidad));
    a.velocidad(VELOCIDADES_VOZ[(actual + 1) % VELOCIDADES_VOZ.length]);
  };
  const controles = el('div', { className: 'narrador', role: 'group', 'aria-label': 'Narrador' }, activar, saltar, repetir, velocidad, volumen);
  const previo = { texto: '' };
  return {
    subtitulo,
    controles,
    ponerVelocidad(v: number) {
      velocidad.dataset.valor = String(v);
      verVelocidad(v);
    },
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
