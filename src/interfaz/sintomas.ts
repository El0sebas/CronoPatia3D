import type { Etapa } from '../datos/tipos';
import { el } from './dom';
import { icono, iconoDeSintoma } from './iconos';
import { TEXTO_NIVEL } from './medidor';

/**
 * «Así se siente»: al empezar cada etapa, una tarjeta animada sobre el 3D con lo que nota la persona
 * (los síntomas citados de la etapa, con un icono cada uno). Se va sola a los 10 s o con «Cerrar».
 */
export function tarjetaSintomas() {
  const lista = el('ul', {});
  const titulo = el('p', { className: 'sintomas-titulo' });
  const cerrar = el('button', { type: 'button', className: 'cerrar-sintomas', 'aria-label': 'Cerrar «Así se siente»' }, icono('cerrar'));
  const elemento = el('aside', { className: 'asi-se-siente', 'aria-label': 'Así se siente', hidden: true }, cerrar, titulo, lista);
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  const ocultar = () => {
    elemento.classList.remove('visible');
    temporizador = setTimeout(() => (elemento.hidden = true), 400);
  };
  cerrar.onclick = ocultar;
  return {
    elemento,
    mostrar(etapa: Etapa) {
      clearTimeout(temporizador);
      const nada = etapa.sintomas.length === 0;
      titulo.replaceChildren(icono(nada ? 'sonrisa' : 'corazon'), el('span', {}, 'Así se siente'), nada ? '' : el('span', { className: 'pastilla-nivel' }, TEXTO_NIVEL[etapa.nivelSintomas]));
      lista.replaceChildren(
        ...(nada
          ? [el('li', {}, icono('sonrisa', 'icono animado'), el('span', {}, 'Por ahora la persona no nota nada.'))]
          : etapa.sintomas.slice(0, 3).map((s, i) =>
              el('li', { style: `--retraso:${i * 120}ms` }, icono(iconoDeSintoma(s), 'icono animado'), el('span', {}, s)),
            )),
      );
      elemento.className = `asi-se-siente nivel-${etapa.nivelSintomas}`;
      elemento.hidden = false;
      requestAnimationFrame(() => elemento.classList.add('visible'));
      temporizador = setTimeout(ocultar, 10000);
    },
  };
}
