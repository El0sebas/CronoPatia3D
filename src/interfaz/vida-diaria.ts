import type { Etapa } from '../datos/tipos';

/**
 * «En su día a día»: una escena animada pequeña (SVG y CSS, sin librerías) de una persona en un momento
 * cotidiano que ilustra el síntoma principal de la etapa, con una voz que lo lee. El texto es el síntoma tal
 * como está en el JSON (verificado); la entrada «En su día a día:» no añade datos. Las etapas sin síntomas
 * muestran a la persona haciendo su vida normal, que es lo que dice su nivel de síntomas.
 *
 * La regla del síntoma principal es la misma de herramientas/voces/generar-vida-diaria.py.
 */
export type Escena =
  | 'normal' | 'pecho' | 'aire' | 'tos' | 'fiebre' | 'sed' | 'vista' | 'pies' | 'peso' | 'cansancio' | 'cabeza' | 'espalda' | 'animo' | 'dolor';

export const NADA = 'Por ahora, la persona hace su vida normal y no nota nada.';

/** El primer síntoma que describe algo que se nota (no «Al principio, ningún síntoma»). */
export function sintomaPrincipal(etapa: Etapa): string | null {
  return etapa.sintomas.find((s) => !s.startsWith('Al principio') && !s.startsWith('Síntomas según')) ?? null;
}

/** Lo que dice la voz (y el pie de la escena). */
export function textoVidaDiaria(etapa: Etapa): string {
  const s = sintomaPrincipal(etapa);
  if (etapa.nivelSintomas === 'ninguno' || !s) return NADA;
  return `En su día a día: ${s[0].toLowerCase() + s.slice(1)}.`;
}

const REGLAS: [RegExp, Escena][] = [
  [/pecho|latido|opresi/i, 'pecho'],
  [/falta de aire/i, 'aire'],
  [/\btos\b/i, 'tos'],
  [/fiebre|sudor/i, 'fiebre'],
  [/\bsed\b|orinar/i, 'sed'],
  [/visi[oó]n/i, 'vista'],
  [/pies|hormigueo|ampolla|llaga|piernas/i, 'pies'],
  [/peso/i, 'peso'],
  [/cansancio|debilidad/i, 'cansancio'],
  [/cabeza/i, 'cabeza'],
  [/hueso|espalda|cadera/i, 'espalda'],
  [/preocupaci|depresi/i, 'animo'],
];

export function escenaDe(etapa: Etapa): Escena {
  const s = sintomaPrincipal(etapa);
  if (etapa.nivelSintomas === 'ninguno' || !s) return 'normal';
  return REGLAS.find(([r]) => r.test(s))?.[1] ?? 'dolor';
}

/**
 * Persona de frente a la derecha, con la cadera en (0, 0). Las piernas giran desde la cadera, los brazos desde el
 * hombro (grupo .giro) y el tronco con brazos y cabeza (.superior) se inclina desde la cadera. Las animaciones van
 * en grupos sin atributo transform, para no pisar la posición. `mano` es lo que lleva en la mano delantera.
 */
const persona = (mano = '') => `
  <g class="pierna p2"><path d="M0 0v30"/></g>
  <g class="superior">
    <g transform="translate(0 -26)"><g class="giro b2"><path d="M0 0v23"/></g></g>
    <path class="tronco" d="M-9-31h18a3 3 0 0 1 3 3v27h-24v-27a3 3 0 0 1 3-3z"/>
    <g transform="translate(1 -43)"><g class="cabeza"><circle r="11"/><circle class="ojo" cx="5" cy="-2" r="1.7"/><path class="boca" d="M3 4q3 2 6-1"/></g></g>
    <g transform="translate(0 -26)"><g class="giro b1"><path d="M0 0v23"/>${mano}</g></g>
  </g>
  <g class="pierna p1"><path d="M0 0v30"/></g>`;

const MANO: Partial<Record<Escena, string>> = {
  sed: '<g class="vaso" transform="translate(-5 20)"><path d="M0 0h10l-1.5 14h-7z"/><path class="agua" d="M1 5h8l-1 8h-6z"/></g>',
  vista: '<g class="libro" transform="translate(-4 20) rotate(90)"><rect x="0" y="-22" width="16" height="22" rx="2"/><path class="letras" d="M4-19v16M8-19v16M12-19v10"/></g>',
};

const SUELO = '<path class="suelo" d="M0 118h200"/>';

/** Accesorios de cada escena (en coordenadas del dibujo de 200 × 130). */
const ACCESORIOS: Record<Escena, string> = {
  normal: '<g class="sol"><circle cx="170" cy="22" r="10"/><path d="M170 4v6M170 34v6M152 22h6M182 22h6M157 9l4 4M179 31l4 4M183 9l-4 4M161 31l-4 4"/></g>',
  pecho: '<g class="lineas-carrera"><path d="M20 70h18M14 84h22M24 98h14"/></g><circle class="pulso" cx="108" cy="66" r="7"/>',
  aire: '<path class="escalera" d="M110 118v-12h20v-12h20v-12h20v-12h30"/><g class="soplo"><circle cx="122" cy="44" r="4"/><circle cx="131" cy="40" r="3"/><circle cx="138" cy="36" r="2"/></g>',
  tos: '<g class="soplo"><circle cx="122" cy="40" r="4"/><circle cx="131" cy="36" r="5"/><circle cx="141" cy="32" r="4"/></g>',
  fiebre: '<rect class="cama" x="40" y="96" width="125" height="14" rx="4"/><rect class="almohada" x="44" y="86" width="26" height="12" rx="5"/><g class="termometro"><rect x="166" y="30" width="8" height="40" rx="4"/><rect class="mercurio" x="168" y="44" width="4" height="24" rx="2"/></g><g class="gotas"><path d="M74 70q3 5 0 7q-3-2 0-7z"/><path d="M84 64q3 5 0 7q-3-2 0-7z"/></g><circle class="luna" cx="24" cy="22" r="9"/>',
  sed: '<path class="gota-icono" d="M160 26q8 12 0 16q-8-4 0-16z"/>',
  vista: '<text class="duda" x="140" y="34">?</text>',
  pies: '<g class="chispas"><path d="M96 120l-6-8 6-2-6-8M112 120l6-8-6-2 6-8"/></g>',
  peso: '<rect class="bascula" x="80" y="112" width="40" height="8" rx="3"/><g class="numeros"><text x="146" y="40">72</text><text x="146" y="40">69</text><text x="146" y="40">66</text></g><text class="kg" x="146" y="54">kg</text>',
  cansancio: '<g class="bateria"><rect x="150" y="20" width="30" height="16" rx="3"/><rect x="180" y="25" width="3" height="6"/><rect class="carga" x="152" y="22" width="26" height="12" rx="2"/></g>',
  cabeza: '<g class="remolino"><path d="M92 18a10 6 0 1 1 20 0"/><path d="M96 12a6 4 0 1 1 12 0"/></g>',
  espalda: '<path class="zigzag" d="M86 78l-6 4 6 4-6 4"/>',
  animo: '<rect class="banco" x="70" y="100" width="60" height="8" rx="3"/><g class="nube"><path d="M78 30a10 10 0 0 1 18-6a12 12 0 0 1 22 4a8 8 0 0 1 0 16h-38a8 8 0 0 1-2-14z"/><path class="lluvia" d="M86 52v8M98 54v8M110 52v8"/></g>',
  dolor: '<g class="chispas"><path d="M118 62l8-4M120 72l9 0M118 82l8 4"/></g>',
};

/** La escena animada para la tarjeta «Así se siente». */
export function escenaVidaDiaria(escena: Escena): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 200 130');
  svg.setAttribute('class', `escena-dia escena-${escena}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `${SUELO}${ACCESORIOS[escena]}<g transform="translate(96 86)"><g class="mueve">${persona(MANO[escena])}</g></g>`;
  return svg;
}
