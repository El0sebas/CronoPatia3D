import type { EntradaIndice } from '../datos/tipos';
import { el } from './dom';
import { conIcono } from './iconos';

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
  alPortada?: () => void;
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
  const portada = el('button', { type: 'button', className: 'volver-portada' }, ...conIcono('casa', '¿Qué es CronoPatía?'));
  if (o.alPortada) portada.onclick = o.alPortada;
  return el(
    'main',
    { className: 'inicio' },
    el(
      'header',
      { className: 'cabecera-menu' },
      o.alPortada ? portada : '',
      el('p', { className: 'marca-menu' }, 'CronoPatía ', el('span', { className: 'insignia-3d' }, '3D')),
    ),
    el('h1', {}, 'Elige tu viaje'),
    el('p', { className: 'lema' }, 'Toca una enfermedad para entrar. Cada viaje dura unos minutos y lo puedes pausar cuando quieras.'),
    el(
      'div',
      { className: 'opciones' },
      el('label', { for: 'modo-preguntas' }, casilla, ' Modo preguntas: antes de cada etapa, adivina qué va a pasar'),
    ),
    tarjetas.length
      ? el('ul', { className: 'tarjetas', 'aria-label': 'Enfermedades' }, ...tarjetas)
      : el('p', { className: 'vacio' }, 'Los viajes están en revisión: aparecerán aquí cuando todos sus datos estén verificados.'),
    creditos,
  );
}
