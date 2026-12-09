import type { Recurso } from '../datos/tipos';
import { el } from './dom';

/** Pantalla de créditos (RF-09, CA-13): cada recurso con su autor, licencia, enlace y lo que se cambió. */
export function pantallaCreditos(recursos: Recurso[], alVolver: () => void) {
  const volver = el('button', { type: 'button' }, '← Volver al menú');
  volver.onclick = alVolver;
  const elemento = el(
    'main',
    { className: 'creditos' },
    el('h1', {}, 'Créditos'),
    el(
      'p',
      { className: 'lema' },
      'CronoPatía 3D usa estos recursos de terceros. Los modelos del nivel tejido, las animaciones, los sonidos y las imágenes de las tarjetas los produce el proyecto.',
    ),
    el(
      'ul',
      { className: 'lista-creditos' },
      ...recursos.map((r) =>
        el(
          'li',
          {},
          el('h2', {}, r.nombre),
          el(
            'dl',
            {},
            el('dt', {}, 'Autor'),
            el('dd', {}, r.autor),
            el('dt', {}, 'Licencia'),
            el('dd', {}, r.licencia),
            el('dt', {}, 'Enlace'),
            el('dd', {}, el('a', { href: r.enlace, target: '_blank', rel: 'noopener noreferrer' }, r.enlace)),
            el('dt', {}, 'Cambios'),
            el('dd', {}, r.cambios),
          ),
        ),
      ),
    ),
    volver,
  );
  queueMicrotask(() => volver.focus());
  return elemento;
}
