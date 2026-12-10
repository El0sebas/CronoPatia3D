import type { Etapa } from '../datos/tipos';
import { el } from './dom';
import { icono, iconoDeSintoma } from './iconos';
import { TEXTO_NIVEL } from './medidor';
import { EscenaDia, type Historia, type Personaje } from './vida-diaria';

/**
 * «Así se siente» (RF-19): al empezar cada etapa, una tarjeta sobre el 3D con la historia animada «En su día a
 * día» (vida-diaria.ts) y lo que nota la persona (los síntomas citados de la etapa, con un icono cada uno).
 * Con narrador, se prepara al cambiar de etapa y aparece cuando empieza su historia (antes habla la narración y
 * el 3D queda despejado). Se queda mientras dura la historia y se va poco después, o con «Cerrar» (que también
 * corta su voz). Una vez cerrada no vuelve a abrirse en esa etapa.
 */
export function tarjetaSintomas(alCerrar: () => void = () => {}) {
  const lista = el('ul', {});
  const titulo = el('p', { className: 'sintomas-titulo' });
  const cerrar = el('button', { type: 'button', className: 'cerrar-sintomas', 'aria-label': 'Cerrar «Así se siente»' }, icono('cerrar'));
  const escena = el('div', { className: 'marco-escena' });
  const elemento = el('aside', { className: 'asi-se-siente', 'aria-label': 'Así se siente', hidden: true }, cerrar, titulo, escena, lista);
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  let dia: EscenaDia | null = null;
  let abierta = false; // ya se abrió en esta etapa
  const abrir = () => {
    if (abierta) return;
    abierta = true;
    clearTimeout(temporizador);
    elemento.hidden = false;
    requestAnimationFrame(() => elemento.classList.add('visible'));
    if (!dia) temporizador = setTimeout(ocultar, 14000);
  };
  const ocultar = () => {
    clearTimeout(temporizador);
    elemento.classList.remove('visible');
    temporizador = setTimeout(() => (elemento.hidden = true), 400);
  };
  cerrar.onclick = () => {
    ocultar();
    alCerrar();
  };
  return {
    elemento,
    /** Prepara la tarjeta de la etapa; `ya`: abrirla ahora (sin narrador) o esperar a `abrir()`. */
    mostrar(etapa: Etapa, historia: { personaje: Personaje; historia: Historia } | null, ya = true) {
      clearTimeout(temporizador);
      abierta = false;
      elemento.classList.remove('visible');
      elemento.hidden = true;
      const nada = etapa.sintomas.length === 0;
      titulo.replaceChildren(
        icono(nada ? 'sonrisa' : 'corazon'),
        el('span', {}, historia ? `Así se siente ${historia.personaje.nombre}` : 'Así se siente'),
        nada ? '' : el('span', { className: 'pastilla-nivel' }, TEXTO_NIVEL[etapa.nivelSintomas]),
      );
      lista.replaceChildren(
        ...(nada
          ? [el('li', {}, icono('sonrisa', 'icono animado'), el('span', {}, 'Por ahora no nota nada.'))]
          : etapa.sintomas.slice(0, 2).map((s, i) =>
              el('li', { style: `--retraso:${i * 120}ms` }, icono(iconoDeSintoma(s), 'icono animado'), el('span', {}, s)),
            )),
      );
      dia = historia ? new EscenaDia(historia.personaje, historia.historia) : null;
      escena.replaceChildren(...(dia ? [dia.elemento] : []));
      escena.hidden = !dia;
      elemento.className = `asi-se-siente nivel-${etapa.nivelSintomas}`;
      if (ya) abrir();
    },
    abrir,
    /** Cada fotograma: mueve la escena al segundo `t` de la historia. */
    dibujar(paso: number, t: number) {
      if (!elemento.hidden) dia?.dibujar(paso, t);
    },
    /** Cierra la tarjeta dentro de `segundos`. */
    mantener(segundos: number) {
      clearTimeout(temporizador);
      temporizador = setTimeout(ocultar, segundos * 1000);
    },
    get visible() {
      return !elemento.hidden && elemento.classList.contains('visible');
    },
    ocultar,
  };
}
