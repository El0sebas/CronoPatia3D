import { el } from './dom';

/**
 * Región `aria-live` (RNF-03): un lector de pantalla anuncia la etapa nueva y las preguntas.
 * Los subtítulos tienen su propia región (narrador.ts). Es invisible: lo que dice ya está en pantalla.
 */
export function crearAnunciador() {
  const elemento = el('div', { className: 'oculto-visual', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
  let pendiente = 0;
  return {
    elemento,
    anunciar(texto: string) {
      // Se vacía antes, para que un texto repetido (reiniciar y volver a la misma etapa) se anuncie otra vez.
      elemento.textContent = '';
      clearTimeout(pendiente);
      pendiente = window.setTimeout(() => (elemento.textContent = texto), 100);
    },
  };
}
