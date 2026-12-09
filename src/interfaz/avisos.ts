import { el } from './dom';

/**
 * Avisos que siempre se ven (RN-05): "Material educativo…" en el pie, y "Curso típico" junto a él
 * fuera del simulador (dentro, va junto al cursor, spec §10).
 */
export function avisosPermanentes() {
  return el(
    'p',
    { className: 'aviso-educativo', role: 'note' },
    'Material educativo. No reemplaza la consulta médica.',
    el('span', { className: 'curso-tipico-pie' }, ' Curso típico: los tiempos varían entre personas.'),
  );
}

/** Franja de la versión de desarrollo (RF-11, CP-08). Solo se llama en desarrollo: en la compilación de presentación no existe. */
export function franjaDesarrollo() {
  return el(
    'div',
    { className: 'franja-desarrollo', role: 'note' },
    'Contenido sin verificar · versión de desarrollo: las citas aún no las revisó el responsable',
  );
}
