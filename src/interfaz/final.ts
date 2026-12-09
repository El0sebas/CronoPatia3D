import type { Enfermedad } from '../datos/tipos';
import { el } from './dom';
import { icono } from './iconos';

/**
 * Final del viaje (RF-04): en vez de dejar todo quieto, una tarjeta de cierre sobre el 3D con confeti, el camino de
 * etapas que se encienden una a una y los botones del final (el elemento `.final` de la línea de tiempo, que se
 * mueve aquí). El simulador, además, aleja la cámara al cuerpo entero, la hace girar despacio y pone la voz de
 * despedida. Solo usa los nombres de las etapas: no añade datos médicos.
 */
export function tarjetaFinal(enfermedad: Enfermedad, botones: HTMLElement) {
  const confeti = el(
    'div',
    { className: 'confeti', 'aria-hidden': 'true' },
    ...Array.from({ length: 28 }, (_, i) => el('span', { style: `--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.18}s;--r:${(i * 53) % 360}deg` })),
  );
  const camino = el(
    'ol',
    { className: 'camino-final', 'aria-label': 'Etapas que viste' },
    ...enfermedad.etapas.map((e, i) =>
      el('li', { style: `--i:${i}`, className: e.condicional ? 'puede' : '' }, el('span', { className: 'marca' }, icono('estrella')), el('span', {}, e.nombre)),
    ),
  );
  const elemento = el(
    'div',
    { className: 'cierre-viaje', hidden: true },
    confeti,
    el(
      'div',
      { className: 'tarjeta-cierre' },
      el('p', { className: 'trofeo', 'aria-hidden': 'true' }, icono('estrella')),
      el('p', { className: 'resumen-cierre' }, `Recorriste las ${enfermedad.etapas.length} etapas de ${enfermedad.nombre.toLowerCase()}.`),
      camino,
      botones,
    ),
  );
  return {
    elemento,
    mostrar() {
      elemento.hidden = false;
      elemento.classList.remove('activa');
      requestAnimationFrame(() => elemento.classList.add('activa'));
    },
    ocultar() {
      elemento.hidden = true;
      elemento.classList.remove('activa');
    },
  };
}
