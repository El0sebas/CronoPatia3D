import type { Enfermedad } from '../datos/tipos';
import { el } from './dom';
import { icono } from './iconos';

/**
 * Final del viaje (RF-04): en vez de dejar todo quieto, una tarjeta de cierre sobre el 3D con el camino de etapas
 * que se encienden una a una y los botones del final (el elemento `.final` de la línea de tiempo, que se mueve
 * aquí). El viaje termina en el peor caso, así que la despedida es tranquila: sin confeti ni trofeo, y recuerda que
 * las etapas con borde punteado no le pasan a todas las personas (RN-11). El simulador, además, aleja la cámara al
 * cuerpo entero, la hace girar despacio y pone la voz de despedida. Solo usa los nombres de las etapas.
 */
export function tarjetaFinal(enfermedad: Enfermedad, botones: HTMLElement) {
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
    el(
      'div',
      { className: 'tarjeta-cierre' },
      el('p', { className: 'trofeo', 'aria-hidden': 'true' }, icono('corazon')),
      el(
        'p',
        { className: 'resumen-cierre' },
        `Recorriste las ${enfermedad.etapas.length} etapas de ${enfermedad.nombre.toLowerCase()}, hasta su peor caso. Las de borde punteado no le pasan a todas las personas.`,
      ),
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
