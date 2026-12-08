import type { EntradaIndice } from '../datos/tipos';
import { el } from './dom';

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
    const boton = el('button', { className: 'tarjeta', type: 'button' }, imagen, el('strong', {}, entrada.nombre), el('span', {}, entrada.resumen));
    boton.onclick = () => o.alElegir(opcion);
    return el('li', {}, boton);
  });
  const casilla = el('input', { type: 'checkbox', id: 'modo-preguntas', checked: o.modoPreguntas });
  casilla.onchange = () => o.alCambiarModoPreguntas(casilla.checked);
  const creditos = el('button', { type: 'button' }, 'Créditos');
  creditos.onclick = o.alCreditos;
  return el(
    'main',
    { className: 'inicio' },
    el('h1', {}, 'CronoPatía ', el('span', {}, '3D')),
    el('p', { className: 'lema' }, 'Cómo avanza una enfermedad en el cuerpo, a lo largo del tiempo. Elige una para empezar.'),
    tarjetas.length
      ? el('ul', { className: 'tarjetas', 'aria-label': 'Enfermedades' }, ...tarjetas)
      : el('p', { className: 'vacio' }, 'Todavía no hay enfermedades disponibles.'),
    el(
      'div',
      { className: 'opciones' },
      el('label', { for: 'modo-preguntas' }, casilla, ' Modo preguntas: antes de cada etapa, intenta predecir qué pasará'),
      creditos,
    ),
  );
}
