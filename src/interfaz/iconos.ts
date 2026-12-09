// Iconos de línea propios (24 × 24, trazo redondeado) para botones y para la tarjeta «Así se siente».
// Son decorativos: el botón ya tiene su texto o su aria-label, así que el SVG va con aria-hidden.

const RUTAS = {
  reproducir: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pausar: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>',
  reiniciar: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
  anterior: '<path d="M18 6v12l-8-6z" fill="currentColor"/><path d="M7 6v12"/>',
  siguiente: '<path d="M6 6v12l8-6z" fill="currentColor"/><path d="M17 6v12"/>',
  casa: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10 19v-5h4v5"/>',
  ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  reducir: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  altavoz: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  saltar: '<path d="M4 6v12l7-6zM12 6v12l7-6z" fill="currentColor"/>',
  repetir: '<path d="M17 4.5 20 7.5l-3 3"/><path d="M20 7.5H9a5 5 0 0 0-5 5"/><path d="M7 19.5 4 16.5l3-3"/><path d="M4 16.5h11a5 5 0 0 0 5-5"/>',
  subir: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>',
  ayuda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.8v.5"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  libro: '<path d="M4 5.5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5V19c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5z"/><path d="M12 7v13.5"/>',
  estrella: '<path d="m12 4 2.3 4.9 5.2.6-3.9 3.6 1.1 5.2L12 15.6l-4.7 2.7 1.1-5.2-3.9-3.6 5.2-.6z" fill="currentColor"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  // Síntomas y efectos («Así se siente»).
  tos: '<path d="M7 15a4 4 0 0 1 1-7.9A5 5 0 0 1 17.6 9 3.5 3.5 0 0 1 17 16H7"/><path d="M8 19h3M14 19h4"/>',
  corazon: '<path d="M12 19.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10z"/>',
  bateria: '<rect x="3.5" y="8" width="15" height="9" rx="2"/><path d="M20.5 11v3"/><rect x="5.5" y="10" width="3.5" height="5" rx=".8" fill="currentColor"/>',
  termometro: '<path d="M10 14.5V5.5a2 2 0 0 1 4 0v9a3.6 3.6 0 1 1-4 0z"/><path d="M12 9v7.5"/>',
  balanza: '<path d="M5 19h14l-2-10H7z"/><path d="M12 9V6M9.5 13.5l2.5-2"/>',
  gota: '<path d="M12 4.5s6 6.4 6 10.3a6 6 0 0 1-12 0c0-3.9 6-10.3 6-10.3z"/>',
  ojo: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>',
  pie: '<path d="M9 20c-2.5 0-3.5-2-3-4.5L7.5 10c.6-2.5 4.5-2.5 5 .5l.6 4c.4 2.6-1.5 5.5-4.1 5.5z"/><circle cx="12.5" cy="5.5" r="1.4"/><circle cx="15.8" cy="7" r="1.2"/><circle cx="17.6" cy="9.7" r="1"/>',
  rayo: '<path d="M13 3 6 13h5l-1 8 7-10h-5z" fill="currentColor"/>',
  cabeza: '<path d="M8 19v-3.5A6.5 6.5 0 1 1 17.5 11l1.5 3h-2v2.5a2 2 0 0 1-2 2h-1.5V19"/>',
  hueso: '<path d="M8 8.5 15.5 16M6.2 9.8a2 2 0 1 1-.6-3.4 2 2 0 1 1 3.4.6M17.8 14.2a2 2 0 1 1 .6 3.4 2 2 0 1 1-3.4-.6"/>',
  pulmones: '<path d="M12 4v7M12 11c-1 0-2 1-2.5 2M12 11c1 0 2 1 2.5 2"/><path d="M9.5 8C6 8 4.5 12 4.5 16c0 2.5 2 3 3.5 2.5s2-1.5 2-3V9.5M14.5 8c3.5 0 5 4 5 8 0 2.5-2 3-3.5 2.5s-2-1.5-2-3V9.5"/>',
  sonrisa: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 13.5a4 4 0 0 0 7 0"/><circle cx="9.3" cy="9.8" r=".7" fill="currentColor"/><circle cx="14.7" cy="9.8" r=".7" fill="currentColor"/>',
  persona: '<circle cx="12" cy="5" r="2.3"/><path d="M8 9.5h8l-1.2 5.5h-1.6l-.6 5.5h-2.2l-.6-5.5H8.2z"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  comparar: '<rect x="3.5" y="5" width="7" height="14" rx="2"/><rect x="13.5" y="5" width="7" height="14" rx="2"/><path d="M12 3v18" stroke-dasharray="2 2"/>',
  cohete: '<path d="M12 3c3 2 4.5 5.5 4 9.5l-2 3h-4l-2-3C7.5 8.5 9 5 12 3z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M8.5 13.5 6 16l2 1M15.5 13.5 18 16l-2 1M10.5 18.5 12 21l1.5-2.5"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  capas: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
} as const;

export type NombreIcono = keyof typeof RUTAS;

export function icono(nombre: NombreIcono, clase = 'icono'): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', clase);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.innerHTML = RUTAS[nombre];
  return svg;
}

/** Contenido de botón: icono y texto (el texto puede ir oculto visualmente si el botón es solo icono). */
export function conIcono(nombre: NombreIcono, texto: string, soloIcono = false): Node[] {
  const t = document.createElement('span');
  t.textContent = texto;
  if (soloIcono) t.className = 'oculto-visual';
  return [icono(nombre), t];
}

/** Icono para un síntoma, por las palabras de su texto (la tarjeta «Así se siente»). */
export function iconoDeSintoma(texto: string): NombreIcono {
  const t = texto.toLowerCase();
  const reglas: [RegExp, NombreIcono][] = [
    [/sangre|esputo|flema/, 'gota'],
    [/tos/, 'tos'],
    [/pecho|tórax|corazón|latido|palpita/, 'corazon'],
    [/aire|respirar|sibilanc/, 'pulmones'],
    [/fiebre|sudor|escalofr/, 'termometro'],
    [/peso/, 'balanza'],
    [/cansancio|fatiga|debilidad|apetito/, 'bateria'],
    [/sed|orinar/, 'gota'],
    [/visión|ojo|vista/, 'ojo'],
    [/pie|llaga|ampolla|herida/, 'pie'],
    [/hormigueo|ardor|entumec/, 'rayo'],
    [/hueso|cadera/, 'hueso'],
    [/cabeza|nervio|preocupa|depresi|ánimo/, 'cabeza'],
    [/dolor|molestia|brazo|espalda|pierna/, 'rayo'],
    [/ninguno|ningún/, 'sonrisa'],
  ];
  return reglas.find(([r]) => r.test(t))?.[1] ?? 'estrella';
}
