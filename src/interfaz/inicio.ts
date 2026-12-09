import type { EntradaIndice } from '../datos/tipos';
import { el } from './dom';
import { conIcono, icono } from './iconos';

/** Una enfermedad del menú y de dónde salen sus datos (`datos`) y sus imágenes, modelos y audios (`raiz`). */
export interface Opcion {
  entrada: EntradaIndice;
  datos: string;
  raiz: string;
}

export interface OpcionesInicio {
  entradas: Opcion[];
  modoPreguntas: boolean;
  alCambiarModoPreguntas: (activo: boolean) => void;
  alElegir: (opcion: Opcion) => void;
  alCreditos: () => void;
}

/** Pantalla de inicio: aviso educativo, tarjetas, "Modo preguntas" y "Créditos" (RF-01, spec §10). */
export function pantallaInicio(o: OpcionesInicio): HTMLElement {
  const tarjetas = o.entradas.map((opcion) => {
    const { entrada, raiz } = opcion;
    const imagen = el('img', { src: raiz + entrada.imagen, alt: '' });
    imagen.onerror = () => imagen.remove(); // sin imagen, la tarjeta sigue con su texto
    const boton = el(
      'button',
      { className: 'tarjeta', type: 'button' },
      el('span', { className: 'marco-imagen' }, imagen),
      el('strong', {}, entrada.nombre),
      el('span', { className: 'resumen' }, entrada.resumen),
      el('span', { className: 'ir' }, ...conIcono('reproducir', 'Explorar')),
    );
    boton.onclick = () => o.alElegir(opcion);
    return el('li', {}, boton);
  });
  const casilla = el('input', { type: 'checkbox', id: 'modo-preguntas', checked: o.modoPreguntas });
  casilla.onchange = () => o.alCambiarModoPreguntas(casilla.checked);
  const creditos = el('button', { type: 'button', className: 'secundario' }, ...conIcono('libro', 'Créditos y fuentes'));
  creditos.onclick = o.alCreditos;
  return el(
    'main',
    { className: 'inicio' },
    el(
      'header',
      { className: 'portada' },
      el('h1', {}, 'CronoPatía ', el('span', { className: 'insignia-3d' }, '3D')),
      el('p', { className: 'lema' }, '¿Qué pasa dentro del cuerpo cuando una enfermedad avanza? Viaja por dentro y míralo pasar, año tras año.'),
      el(
        'ol',
        { className: 'como-funciona', 'aria-label': 'Cómo funciona' },
        el('li', {}, icono('lupa'), el('span', {}, el('b', {}, 'Elige'), ' una enfermedad')),
        el('li', {}, icono('reproducir'), el('span', {}, el('b', {}, 'Dale play'), ' y mira el cuerpo por dentro')),
        el('li', {}, icono('estrella'), el('span', {}, el('b', {}, 'Aprende'), ' qué siente la persona en cada etapa')),
      ),
    ),
    el('h2', { className: 'titulo-tarjetas' }, 'Elige tu viaje'),
    tarjetas.length
      ? el('ul', { className: 'tarjetas', 'aria-label': 'Enfermedades' }, ...tarjetas)
      : el('p', { className: 'vacio' }, 'Todavía no hay enfermedades disponibles.'),
    el(
      'div',
      { className: 'opciones' },
      el('label', { for: 'modo-preguntas' }, casilla, ' Modo preguntas: antes de cada etapa, adivina qué va a pasar'),
      creditos,
    ),
  );
}
