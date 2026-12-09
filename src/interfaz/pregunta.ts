import type { Fuente } from '../datos/tipos';
import type { PreguntaAbierta } from '../narrador/preguntas';
import { el } from './dom';

/**
 * Ventana de pregunta sobre el 3D (RF-14): retiene el foco; 1/2/3 eligen, Esc omite.
 * Al responder marca la correcta y muestra la explicación con su fuente; "Continuar" sigue.
 */
export function ventanaPregunta(abierta: PreguntaAbierta, fuentes: Fuente[]) {
  const p = abierta.pregunta;
  const opciones = p.opciones.map((texto, i) => {
    const b = el('button', { type: 'button', className: 'opcion' }, `${i + 1}. ${texto}`);
    b.onclick = () => responder(i);
    return b;
  });
  const omitir = el('button', { type: 'button' }, 'Omitir');
  omitir.onclick = () => abierta.cerrar();
  const resultado = el('div', { className: 'resultado', 'aria-live': 'polite' });
  const ventana = el(
    'div',
    { className: 'pregunta', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'enunciado-pregunta' },
    el('h2', { id: 'enunciado-pregunta' }, p.enunciado),
    el('p', { className: 'ayuda' }, 'Elige con el ratón o con las teclas 1, 2 y 3. Esc para omitir.'),
    el('div', { className: 'opciones' }, ...opciones),
    resultado,
    el('div', { className: 'acciones' }, omitir),
  );

  function responder(i: number) {
    if (abierta.respuesta !== null) return;
    const { acierto, correcta, explicacion } = abierta.responder(i);
    for (const [j, b] of opciones.entries()) {
      b.disabled = true;
      if (j === correcta) b.classList.add('correcta');
      else if (j === i) b.classList.add('incorrecta');
    }
    const cita = p.citas.find((c) => c.campo === 'explicacion') ?? p.citas[0];
    const fuente = fuentes.find((f) => f.id === cita?.fuente);
    const continuar = el('button', { type: 'button' }, 'Continuar');
    continuar.onclick = () => abierta.cerrar();
    resultado.replaceChildren(
      el('p', { className: acierto ? 'acierto' : 'fallo' }, acierto ? '¡Correcto! ' : `La respuesta es la ${correcta + 1}. `, explicacion),
      fuente ? el('p', { className: 'fuente-pregunta' }, `Fuente: ${fuente.cita} (${fuente.anio}). `, el('a', { href: fuente.url, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir fuente')) : '',
    );
    omitir.replaceWith(continuar);
    continuar.focus();
  }

  ventana.addEventListener('keydown', (e) => {
    e.stopPropagation(); // mientras está abierta, el teclado es suyo (spec §10)
    const n = Number(e.key);
    if (n >= 1 && n <= opciones.length) responder(n - 1);
    else if (e.key === 'Escape') abierta.cerrar();
    else if (e.key === 'Tab') {
      // Retiene el foco dentro de la ventana.
      const enfocables = [...ventana.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')];
      const i = enfocables.indexOf(document.activeElement as HTMLElement);
      const siguiente = enfocables[(i + (e.shiftKey ? -1 : 1) + enfocables.length) % enfocables.length];
      e.preventDefault();
      siguiente?.focus();
    }
  });
  queueMicrotask(() => opciones[0]?.focus());
  return ventana;
}
