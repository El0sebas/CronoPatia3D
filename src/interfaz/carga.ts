import { el } from './dom';

export const ESPERA_LENTA = 10_000; // ms: "La carga está tardando" (RNF-05, spec §13)

/** Barra de progreso; a los 10 s, "La carga está tardando" con Cancelar (RF-01). */
export function pantallaCarga(nombre: string, alCancelar: () => void) {
  const barra = el('progress', { max: 1, value: 0, 'aria-label': `Cargando ${nombre}` });
  const porcentaje = el('span', { 'aria-hidden': 'true' }, '0 %');
  const cancelar = el('button', { type: 'button' }, 'Cancelar');
  cancelar.onclick = alCancelar;
  const lenta = el('p', { role: 'status', hidden: true }, 'La carga está tardando. ', cancelar);
  const temporizador = setTimeout(() => {
    lenta.hidden = false;
    cancelar.focus();
  }, ESPERA_LENTA);
  const elemento = el('main', { className: 'pantalla-carga' }, el('h1', {}, `Cargando ${nombre}…`), el('div', { className: 'progreso' }, barra, porcentaje), lenta);
  return {
    elemento,
    progreso(fraccion: number) {
      barra.value = fraccion;
      porcentaje.textContent = `${Math.round(fraccion * 100)} %`;
    },
    cerrar: () => clearTimeout(temporizador),
  };
}

/** Error legible de spec §13: qué pasó y, debajo, cada detalle (regla y elemento). */
export function pantallaError(titulo: string, detalles: string[], alVolver: () => void) {
  const volver = el('button', { type: 'button' }, 'Volver al menú');
  volver.onclick = alVolver;
  const elemento = el(
    'main',
    { className: 'pantalla-error', role: 'alert' },
    el('h1', {}, titulo),
    detalles.length ? el('ul', {}, ...detalles.map((d) => el('li', {}, d))) : null,
    volver,
  );
  queueMicrotask(() => volver.focus());
  return elemento;
}
