import type { Enfermedad } from '../datos/tipos';
import { el } from './dom';
import { conIcono, icono } from './iconos';

/**
 * Bienvenida al entrar en una enfermedad: qué es (en palabras sencillas, con su fuente), una imagen para
 * entenderla y el camino de etapas que se va a recorrer. Suena la voz de bienvenida si hay audio.
 */
export function pantallaIntro(enfermedad: Enfermedad, raiz: string, volumen: number, alEmpezar: () => void, alCerrar: () => void, rapidez = 1) {
  const p = enfermedad.presentacion;
  const audio = p?.audio ? new Audio(raiz + p.audio) : null;
  if (audio) {
    audio.volume = volumen;
    audio.playbackRate = rapidez;
  }
  const subtitulo = el('p', { className: 'intro-subtitulo', 'aria-live': 'polite' });
  if (audio && p?.subtitulos) {
    audio.ontimeupdate = () => {
      const t = audio.currentTime;
      subtitulo.textContent = p.subtitulos!.find((s) => t >= s.desde && t < s.hasta + 0.25)?.texto ?? '';
    };
    audio.onended = () => (subtitulo.textContent = '');
  }
  const escuchar = el('button', { type: 'button', className: 'secundario', 'aria-label': 'Escuchar la bienvenida' }, ...conIcono('altavoz', 'Escuchar'));
  escuchar.onclick = () => {
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  };
  const empezar = el('button', { type: 'button', className: 'principal grande' }, ...conIcono('reproducir', '¡Empezar el viaje!'));
  empezar.onclick = () => alEmpezar();

  // El camino de etapas: sí es una secuencia, por eso va numerado.
  const camino = el(
    'ol',
    { className: 'camino-etapas', 'aria-label': 'Lo que vas a ver' },
    ...enfermedad.etapas.map((e) =>
      el('li', { className: e.condicional ? 'puede' : '' }, el('span', { className: 'parada' }), el('span', { className: 'nombre-parada' }, e.nombre)),
    ),
  );
  const cita = p?.citas.find((c) => c.campo === 'presentacion');
  const fuente = cita && enfermedad.fuentes.find((f) => f.id === cita.fuente);
  const tarjeta = el(
    'div',
    { className: 'intro-tarjeta' },
    el(
      'div',
      { className: 'intro-columna' },
      el('p', { className: 'intro-saludo' }, icono('estrella'), ' Un viaje por dentro del cuerpo'),
      el('h2', { id: 'titulo-intro' }, enfermedad.nombre),
      el('h3', {}, '¿Qué es?'),
      p ? el('p', { className: 'intro-que-es' }, p.queEs) : '',
      p?.paraImaginar ? el('p', { className: 'intro-imaginar' }, icono('lupa'), el('span', {}, p.paraImaginar)) : '',
      fuente ? el('p', { className: 'intro-fuente' }, icono('libro'), ` Fuente: ${fuente.cita}`) : '',
    ),
    el(
      'div',
      { className: 'intro-columna' },
      el('h3', {}, 'En este viaje vas a ver'),
      camino,
      el('p', { className: 'intro-nota' }, 'Las etapas con borde punteado pueden ocurrir, pero no le pasan a todas las personas.'),
      el('div', { className: 'intro-acciones' }, empezar, audio ? escuchar : ''),
      subtitulo,
    ),
  );
  const elemento = el('div', { className: 'intro', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'titulo-intro' }, tarjeta);
  // Escape cierra la bienvenida sin arrancar (para quien quiere explorar el cuerpo primero).
  elemento.onkeydown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    alCerrar();
  };
  // La voz empieza sola si el navegador lo permite (el clic en la tarjeta del menú cuenta como gesto).
  if (audio) setTimeout(() => void audio.play().catch(() => {}), 450);
  queueMicrotask(() => empezar.focus());
  return Object.assign(elemento, {
    detener() {
      audio?.pause();
    },
    cerrar() {
      audio?.pause();
      elemento.classList.add('saliendo');
      setTimeout(() => elemento.remove(), 350);
    },
  });
}
