import type { Angulos, FraseHistoria, Historia, HistoriasEnfermedad, PasoHistoria, Personaje } from '../datos/tipos';

/**
 * «En su día a día» (RF-19): una historia corta por etapa, con una persona dibujada a la que la enfermedad le
 * cambia la rutina (corre, sube escaleras, tose, tiene sed, no ve bien la letra…). El narrador la lee frase por
 * frase y la animación va al ritmo de esa voz: cada frase tiene sus pasos (pose, movimiento, fondo y objetos).
 *
 * Los textos están en public/datos/historias/<id>.json (se leen con la enfermedad) y solo cuentan lo que dice
 * el panel de la etapa (síntomas y descripción citados, RN-10): lo cotidiano (el parque, el bus, las plantas) es la escena, no un dato médico.
 * El dibujo es SVG propio y se mueve con JavaScript, así que también se ve cuando el sistema pide reducir
 * movimiento: es contenido de la etapa, como los viajes de la cámara, y la tarjeta se puede cerrar.
 */

export type { Historia, Personaje };
type Paso = PasoHistoria;
type Frase = FraseHistoria;

export interface Pose {
  torso: number; // inclinación desde la vertical, positiva hacia adelante
  cabeza: number;
  brazoA: Angulos; // [hombro, codo]; A es el brazo de atrás, B el de adelante
  brazoB: Angulos;
  piernaA: Angulos; // [cadera, rodilla]
  piernaB: Angulos;
  alto: number; // altura de la cadera sobre el suelo
  giro: number; // giro del cuerpo entero (acostado)
}

/** La historia de una etapa y su personaje, o null si no tiene. */
export function historiaDe(datos: HistoriasEnfermedad | null, etapa: string): { personaje: Personaje; historia: Historia } | null {
  const historia = datos?.etapas[etapa];
  return datos && historia ? { personaje: datos.personaje, historia } : null;
}

/** Inicio y fin de cada frase: los del MP3 o, sin ellos, una estimación por largo del texto. */
export function horario(h: Historia): { ini: number; fin: number }[] {
  let t = 0;
  const conTiempo = (f?: Frase) => !!f && f.hasta > f.desde;
  return h.frases.map((f, i) => {
    const ini = conTiempo(f) ? f.desde : t;
    const siguiente = h.frases[i + 1];
    const fin = conTiempo(f) ? (conTiempo(siguiente) ? siguiente.desde : f.hasta + 0.25) : ini + 0.5 + f.texto.length * 0.065;
    t = fin;
    return { ini, fin };
  });
}

export const duracionHistoria = (h: Historia) => (horario(h).at(-1)?.fin ?? 0) + 0.4;

export function fraseEn(h: Historia, t: number): number {
  const tramos = horario(h);
  const i = tramos.findIndex((x) => t < x.fin);
  return i < 0 ? tramos.length - 1 : i;
}

/** El paso que toca en el segundo t, y cuánto lleva de él (0 a 1). */
export function pasoEn(h: Historia, t: number): { paso: Paso; progreso: number; frase: number } {
  const i = fraseEn(h, t);
  const { ini, fin } = horario(h)[i];
  const pasos = h.frases[i].pasos;
  const total = pasos.reduce((s, p) => s + (p.peso ?? 1), 0);
  let r = ((Math.min(Math.max(t, ini), fin) - ini) / (fin - ini)) * total;
  for (const paso of pasos) {
    const peso = paso.peso ?? 1;
    if (r <= peso) return { paso, progreso: Math.min(r / peso, 1), frase: i };
    r -= peso;
  }
  return { paso: pasos[pasos.length - 1], progreso: 1, frase: i };
}

// ───── Poses ─────
const P = (p: Partial<Pose>): Pose => ({ torso: 0, cabeza: 0, brazoA: [-6, 10], brazoB: [6, 10], piernaA: [0, 0], piernaB: [0, 0], alto: 44, giro: 0, ...p });
export const POSES: Record<string, Pose> = {
  parado: P({}),
  feliz: P({ brazoA: [150, 10], brazoB: [160, 15], cabeza: -8 }),
  manoPecho: P({ torso: 10, cabeza: 12, brazoB: [30, 120], brazoA: [12, 20], piernaA: [-7, 0], piernaB: [7, 0] }),
  encorvado: P({ torso: 42, cabeza: -30, brazoA: [-10, 15], brazoB: [-4, 15], piernaA: [-10, 22], piernaB: [12, 22], alto: 40 }),
  sentado: P({ brazoA: [20, 40], brazoB: [26, 40], piernaA: [86, 86], piernaB: [80, 82], alto: 22 }),
  sentadoManoPecho: P({ torso: 12, cabeza: 14, brazoA: [24, 40], brazoB: [30, 120], piernaA: [86, 86], piernaB: [80, 82], alto: 22 }),
  sentadoTriste: P({ torso: 24, cabeza: 30, brazoA: [44, 30], brazoB: [50, 30], piernaA: [86, 86], piernaB: [80, 82], alto: 22 }),
  acostado: P({ giro: -90, brazoA: [4, 6], brazoB: [10, 20], piernaA: [0, 4], piernaB: [4, 8], alto: 27, cabeza: -6 }),
  bebiendo: P({ torso: -4, cabeza: -18, brazoB: [40, 125], brazoA: [-4, 12] }),
  leyendo: P({ torso: 4, cabeza: 16, brazoA: [40, 75], brazoB: [46, 70] }),
  leyendoCerca: P({ torso: 12, cabeza: 6, brazoA: [62, 100], brazoB: [68, 96] }),
  agachado: P({ torso: 48, cabeza: -22, brazoA: [14, 10], brazoB: [24, 10], piernaA: [62, 104], piernaB: [48, 92], alto: 28 }),
  manoEspalda: P({ torso: -10, cabeza: -6, brazoB: [-40, 70], brazoA: [-20, 40], piernaA: [-5, 0], piernaB: [6, 0] }),
  manoCabeza: P({ torso: 6, cabeza: 16, brazoB: [140, 120], brazoA: [6, 12] }),
  toser: P({ torso: 12, cabeza: 14, brazoB: [72, 128], brazoA: [6, 12] }),
  regando: P({ torso: 10, cabeza: 14, brazoB: [62, 10], brazoA: [10, 20] }),
  mirarPie: P({ torso: 26, cabeza: 36, brazoA: [10, 20], brazoB: [20, 20], piernaB: [34, 46], piernaA: [-4, 2], alto: 43 }),
  pasear: P({ brazoB: [40, 10] }),
  caido: P({ giro: -90, brazoA: [14, 24], brazoB: [-18, 34], piernaA: [6, 12], piernaB: [22, 34], alto: 7, cabeza: -10 }),
};

/** Movimiento que se suma a la pose; `pulso` (0 a 1) marca el golpe de tos o la patada. */
export function ciclo(nombre: string | undefined, r: number): { d: Partial<Record<keyof Pose, number>>; a?: Partial<Record<'brazoA' | 'brazoB' | 'piernaA' | 'piernaB', Angulos>>; pulso: number } {
  const s = (f: number, fase = 0) => Math.sin(2 * Math.PI * f * r + fase);
  switch (nombre) {
    case 'caminar':
    case 'lento':
    case 'correr':
    case 'subir': {
      const [f, pierna, rodilla, brazo, codo, torso, rebote] =
        nombre === 'correr' ? [2.5, 34, 75, 38, 75, 14, 3] : nombre === 'lento' ? [1, 13, 16, 8, 0, 9, 0.8] : nombre === 'subir' ? [1.5, 20, 55, 16, 10, 8, 1.5] : [1.7, 24, 32, 20, 8, 3, 1.5];
      const sen = s(f);
      const cos = s(f, Math.PI / 2);
      return {
        d: { torso, alto: -rebote * Math.abs(sen) },
        a: {
          piernaA: [pierna * sen, rodilla * Math.max(0, cos)],
          piernaB: [-pierna * sen, rodilla * Math.max(0, -cos)],
          brazoA: [-brazo * sen, codo],
          brazoB: [brazo * sen, codo],
        },
        pulso: 0,
      };
    }
    case 'toser': {
      const fase = (r % 0.9) / 0.9;
      const pulso = fase < 0.5 ? Math.exp(-fase * 9) : 0;
      return { d: { torso: 20 * pulso, cabeza: 12 * pulso, alto: -2 * pulso }, pulso };
    }
    case 'jadear':
      return { d: { torso: 4 * s(2), cabeza: 4 * s(2, 0.4), alto: 0.8 * s(2) }, pulso: 0 };
    case 'respirar':
      return { d: { torso: 1.5 * s(0.5), cabeza: 2 * s(0.5, 0.6) }, pulso: 0 };
    case 'beber': {
      const fase = (r % 2.4) / 2.4;
      const sorbo = fase < 0.6 ? Math.sin((fase / 0.6) * Math.PI) : 0;
      return { d: { cabeza: -10 * sorbo }, a: { brazoB: [8 * sorbo - 30 * (1 - sorbo), 10 * sorbo - 60 * (1 - sorbo)] }, pulso: sorbo };
    }
    case 'patear': {
      const fase = (r % 1.6) / 1.6;
      const pulso = fase < 0.35 ? Math.sin((fase / 0.35) * Math.PI) : 0;
      return { d: { torso: -6 * pulso }, a: { piernaB: [65 * pulso, 30 * (1 - pulso) * (fase < 0.35 ? 1 : 0)], brazoA: [30 * pulso, 0], brazoB: [-25 * pulso, 0] }, pulso };
    }
    case 'temblar':
      return { d: { torso: 1.6 * s(9), cabeza: 2 * s(9, 1) }, pulso: 0 };
    case 'nada':
      return { d: {}, pulso: 0 };
    case 'mareo':
      return { d: { torso: 7 * s(0.6), cabeza: 10 * s(0.6, 0.8) }, pulso: 0 };
    default:
      return { d: {}, pulso: 0 };
  }
}

// ───── Dibujo ─────
const SUELO = 124;
const CENTRO = 112;
const L = { muslo: 22, pierna: 22, tronco: 28, brazo: 15, antebrazo: 14, cuello: 12 };
const rad = (g: number) => (g * Math.PI) / 180;
type Punto = [number, number];
const mas = (a: Punto, b: Punto): Punto => [a[0] + b[0], a[1] + b[1]];
/** Vector de largo l con ángulo g medido desde abajo (positivo hacia adelante). */
const abajo = (g: number, l: number): Punto => [Math.sin(rad(g)) * l, Math.cos(rad(g)) * l];
/** Vector de largo l a lo largo del tronco inclinado g (hacia el cuello). */
const arriba = (g: number, l: number): Punto => [Math.sin(rad(g)) * l, -Math.cos(rad(g)) * l];
/** Vector de largo l perpendicular al tronco, hacia el pecho (negativo: hacia la espalda). */
const alFrente = (g: number, l: number): Punto => [Math.cos(rad(g)) * l, Math.sin(rad(g)) * l];

/** Posiciones (en el dibujo) de cada articulación para una pose, con la cadera en (x, y). */
export function articulaciones(p: Pose, x: number, y: number) {
  const giro = (q: Punto): Punto => {
    const c = Math.cos(rad(p.giro));
    const s = Math.sin(rad(p.giro));
    return [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c];
  };
  const cuello = arriba(p.torso, L.tronco);
  const hombro = arriba(p.torso, L.tronco - 3);
  const cabeza = mas(cuello, arriba(p.torso + p.cabeza, L.cuello));
  const brazo = ([h, c]: Angulos) => {
    const codo = mas(hombro, abajo(p.torso + h, L.brazo));
    return [codo, mas(codo, abajo(p.torso + h + c, L.antebrazo))] as const;
  };
  const pierna = ([h, r]: Angulos) => {
    const rodilla = abajo(h, L.muslo);
    return [rodilla, mas(rodilla, abajo(h - r, L.pierna))] as const;
  };
  const [codoA, manoA] = brazo(p.brazoA);
  const [codoB, manoB] = brazo(p.brazoB);
  const [rodillaA, pieA] = pierna(p.piernaA);
  const [rodillaB, pieB] = pierna(p.piernaB);
  const local = { cadera: [0, 0] as Punto, cuello, hombro, cabeza, codoA, manoA, codoB, manoB, rodillaA, pieA, rodillaB, pieB };
  const mundo = Object.fromEntries(Object.entries(local).map(([k, v]) => [k, giro(v)])) as Record<keyof typeof local, Punto>;
  const pecho = giro(mas(arriba(p.torso, 18), alFrente(p.torso, 6)));
  const espalda = giro(mas(arriba(p.torso, 14), alFrente(p.torso, -7)));
  const boca = giro(mas(mas(cabeza, alFrente(p.torso + p.cabeza, 8)), arriba(p.torso + p.cabeza, -3)));
  return { ...mundo, pecho, espalda, boca };
}

const FONDOS: Record<string, { quieto: string; mueve: string; cielo?: string }> = {
  parque: {
    quieto: '<g class="sol-fondo"><circle cx="208" cy="24" r="11"/></g>',
    mueve: '<g class="arbol" transform="translate(40 0)"><rect x="-3" y="88" width="6" height="36" rx="2"/><circle cy="80" r="18"/></g><g class="arbol" transform="translate(178 0)"><rect x="-3" y="92" width="6" height="32" rx="2"/><circle cy="86" r="14"/></g><path class="arbusto" d="M100 124q2-12 12-12q4-6 12-3q10-2 12 15z"/>',
  },
  calle: {
    quieto: '<g class="edificios"><rect x="14" y="56" width="34" height="68" rx="3"/><rect x="150" y="40" width="40" height="84" rx="3"/><rect x="192" y="66" width="34" height="58" rx="3"/></g>',
    mueve: '<g class="farol" transform="translate(70 0)"><path d="M0 124V62q0-6 8-6"/><circle cx="10" cy="58" r="4"/></g><g class="farol" transform="translate(196 0)"><path d="M0 124V62q0-6 8-6"/><circle cx="10" cy="58" r="4"/></g>',
  },
  cancha: {
    quieto: '<g class="arco"><path d="M196 124V78h34v46"/><path class="red" d="M200 82h26M200 92h26M200 102h26M200 112h26M206 78v46M214 78v46M222 78v46"/></g>',
    mueve: '<path class="pasto" d="M20 124l3-6 3 6M80 124l3-6 3 6M140 124l3-6 3 6M200 124l3-6 3 6"/>',
  },
  jardin: {
    quieto: '<g class="sol-fondo"><circle cx="24" cy="22" r="10"/></g>',
    mueve: '<path class="cerca" d="M0 96h240M0 108h240M10 124V90l4-5 4 5v34M50 124V90l4-5 4 5v34M90 124V90l4-5 4 5v34M130 124V90l4-5 4 5v34M170 124V90l4-5 4 5v34M210 124V90l4-5 4 5v34"/>',
  },
  casa: {
    quieto: '<g class="ventana"><rect x="22" y="30" width="44" height="40" rx="4"/><path d="M44 30v40M22 50h44"/></g><g class="cuadro"><rect x="96" y="28" width="26" height="20" rx="3"/><path d="M100 44l6-8 5 5 4-4 4 7"/></g>',
    mueve: '',
  },
  noche: {
    quieto: '<g class="luna"><path d="M206 14a11 11 0 1 0 10 16a9 9 0 1 1-10-16z"/></g><g class="estrellas"><path d="M150 18l1.5 3 3 .5-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.5zM180 40l1.2 2.4 2.4.4-1.8 1.6.5 2.4-2.3-1.2-2.3 1.2.5-2.4-1.8-1.6 2.4-.4z"/></g><g class="ventana"><rect x="22" y="30" width="44" height="40" rx="4"/><path d="M44 30v40M22 50h44"/></g>',
    mueve: '',
    cielo: '#dfe2ff',
  },
  bus: {
    quieto: '<g class="bus"><path d="M4 18h232M4 18v106M236 18v106M4 72h232"/><path d="M64 18v54M124 18v54M184 18v54"/></g>',
    mueve: '<g class="arbol" transform="translate(40 -40)"><rect x="-3" y="92" width="6" height="22" rx="2"/><circle cy="88" r="12"/></g><g class="arbol" transform="translate(150 -44)"><rect x="-3" y="96" width="6" height="18" rx="2"/><circle cy="92" r="10"/></g>',
  },
  escuela: {
    quieto: '<g class="pizarra"><rect x="20" y="24" width="80" height="46" rx="4"/><path d="M30 38h30M30 48h46M30 58h22"/></g><g class="pupitre"><rect x="168" y="96" width="46" height="6" rx="2"/><path d="M174 102v22M208 102v22"/></g>',
    mueve: '',
  },
};

/** Objetos en un lugar fijo de la escena. */
const OBJETOS: Record<string, string> = {
  banco: '<g class="banco"><rect x="92" y="102" width="68" height="7" rx="3"/><path d="M98 109v15M154 109v15M94 102V84h64v18"/></g>',
  asiento: '<g class="banco"><rect x="92" y="102" width="56" height="8" rx="3"/><path d="M96 110v14M144 110v14M92 102V78"/></g>',
  cama: '<g class="cama"><rect x="52" y="104" width="138" height="12" rx="4"/><path d="M56 116v8M186 116v8M52 104V86"/><rect class="almohada" x="56" y="96" width="26" height="10" rx="5"/></g>',
  escalera: '<path class="escalera" d="M100 124h12v-6h12v-6h12v-6h12v-6h92V124z"/>',
  mesa: '<g class="mesa"><rect x="150" y="94" width="58" height="6" rx="2"/><path d="M156 100v24M202 100v24"/><path class="jarra" d="M186 94v-14h12v14M198 82q5 2 0 8"/><rect class="agua" x="187" y="84" width="10" height="9"/></g>',
  puertaBano: '<g class="puerta"><rect x="186" y="58" width="36" height="66" rx="3"/><circle cx="214" cy="94" r="2"/><rect class="letrero" x="194" y="66" width="20" height="12" rx="3"/><text x="204" y="75.5">WC</text></g>',
  plantas: '<g class="plantas"><path class="maceta" d="M160 124l-4-16h22l-4 16z"/><path class="hoja" d="M167 108q-12-10-8-24q10 8 8 24zM167 108q10-14 20-12q-6 12-20 12z"/><path class="maceta" d="M196 124l-3-12h17l-3 12z"/><path class="flor" d="M201 112v-16"/><circle class="petalo" cx="201" cy="93" r="5"/></g>',
  pelota: '<g class="pelota"><circle cx="0" cy="0" r="6"/><path d="M-6 0h12M0-6v12"/></g>',
  perro: '<g class="perro"><path class="cuerpo-perro" d="M-14-14h22q6 0 6 6v4h-28z"/><circle class="cabeza-perro" cx="14" cy="-18" r="7"/><path class="oreja" d="M10-24l-3 9"/><path class="pata pa" d="M-10-4v10"/><path class="pata pb" d="M6-4v10"/><path class="cola" d="M-14-12q-8-6-6-14"/><path class="correa" d="M14-18q-30-22-46-18"/></g>',
  termometro: '<g class="termometro"><rect x="204" y="26" width="10" height="46" rx="5"/><circle cx="209" cy="74" r="7"/><rect class="mercurio" x="206.5" y="40" width="5" height="32" rx="2.5"/></g>',
  bascula: '<g class="bascula"><rect x="164" y="104" width="40" height="20" rx="4"/><path class="aguja" d="M184 116l-9-6"/><path d="M174 110a10 10 0 0 1 20 0"/></g>',
  otraPersona: '<g class="otra"><circle cx="196" cy="58" r="9"/><path d="M196 67v35M196 102h-16v22M196 76l-12 6"/><g class="nubes-tos"><circle cx="182" cy="60" r="3"/><circle cx="175" cy="57" r="4"/></g></g>',
  microbios: '<g class="microbios"><circle cx="0" cy="0" r="2.5"/><circle cx="8" cy="-6" r="2"/><circle cx="14" cy="3" r="2.5"/><circle cx="22" cy="-4" r="2"/></g>',
  relojAviso: '<g class="reloj-aviso"><circle cx="204" cy="34" r="14"/><path class="aguja" d="M204 34v-9"/><path d="M204 34h6"/></g>',
};

/** Objetos delante de la persona; salen con el objeto que los nombra. */
const DELANTE: Record<string, { con: string; dibujo: string }> = {
  cobija: { con: 'cama', dibujo: '<path class="cobija" d="M104 108q4-14 22-14h56q6 0 6 6v8z"/>' },
};

/** Objetos que acompañan a una parte del cuerpo. */
const PEGADOS: Record<string, { en: 'manoB' | 'cabeza' | 'pecho' | 'espalda' | 'codoA' | 'cadera' | 'pieB' | 'pies' | 'boca' | 'encima'; dibujo: string }> = {
  vaso: { en: 'manoB', dibujo: '<g class="vaso"><path d="M-4-10h8l-1 12h-6z"/><rect class="agua" x="-3" y="-5" width="6" height="6"/></g>' },
  libro: { en: 'manoB', dibujo: '<g class="libro"><path d="M-12-10l12 3 12-3v16l-12 3-12-3z"/><path d="M0-7v16"/><g class="letras"><path d="M-9-5l6 1.5M-9-1l6 1.5M-9 3l6 1.5M3-3.5l6-1.5M3 .5l6-1.5M3 4.5l6-1.5"/></g></g>' },
  regadera: { en: 'manoB', dibujo: '<g class="regadera"><rect x="-6" y="-2" width="14" height="12" rx="3"/><path d="M8 2l12-6"/><g class="chorro"><path d="M22-2v6M25 0v6M19 0v6"/></g></g>' },
  panuelo: { en: 'manoB', dibujo: '<g class="panuelo"><rect x="-6" y="-12" width="12" height="11" rx="2"/><path d="M-3-8h6M-3-5h4"/></g>' },
  sudor: { en: 'cabeza', dibujo: '<g class="sudor"><path d="M-12-2q3 5 0 7q-3-2 0-7z"/><path d="M12 2q3 5 0 7q-3-2 0-7z"/></g>' },
  gotaSed: { en: 'encima', dibujo: '<g class="gota-sed"><path d="M0-10q7 10 0 14q-7-4 0-14z"/></g>' },
  dolorPecho: { en: 'pecho', dibujo: '<g class="dolor"><path d="M4-8l5-4M6 0h7M4 8l5 4"/><circle r="5"/></g>' },
  dolorBrazo: { en: 'codoA', dibujo: '<g class="dolor"><path d="M-5-7l-4-4M-7 0h-6M-5 7l-4 4"/></g>' },
  dolorEspalda: { en: 'espalda', dibujo: '<g class="dolor"><path d="M-4-8l-5-4M-6 0h-7M-4 8l-5 4"/></g>' },
  dolorCadera: { en: 'cadera', dibujo: '<g class="dolor"><path d="M-6-3l-6-3M-6 4l-6 3"/><circle r="4"/></g>' },
  dolorCabeza: { en: 'cabeza', dibujo: '<g class="dolor"><path d="M-6-13l-3-5M0-14v-6M6-13l3-5"/></g>' },
  hormigueo: { en: 'pies', dibujo: '<g class="hormigueo"><path d="M-16-8l3-6 3 6-6-3h6z"/><path d="M12-12l3-6 3 6-6-3h6z"/><path d="M-3-2l3-6 3 6-6-3h6z"/><path d="M8 2l2-4 2 4-4-2h4z"/></g>' },
  herida: { en: 'pieB', dibujo: '<g class="herida"><circle cx="3" cy="-2" r="2.6"/></g>' },
  corazonRapido: { en: 'pecho', dibujo: '<g class="corazon-rapido"><path d="M0 4l-6-6a3.5 3.5 0 0 1 6-4a3.5 3.5 0 0 1 6 4z"/></g>' },
  corazonOk: { en: 'encima', dibujo: '<g class="corazon-ok"><path d="M0 4l-7-7a4 4 0 0 1 7-5a4 4 0 0 1 7 5z"/></g>' },
  mareo: { en: 'encima', dibujo: '<g class="mareo"><path d="M0 0m-8 0a8 4 0 1 0 16 0a8 4 0 1 0-16 0M-3-1a3 1.5 0 1 0 6 0"/></g>' },
  aire: { en: 'boca', dibujo: '<g class="aire"><path d="M4-3h9M6 1h11M4 5h8"/></g>' },
  tos: { en: 'boca', dibujo: '<g class="tos"><circle cx="8" cy="0" r="3"/><circle cx="15" cy="-3" r="4"/><circle cx="22" cy="1" r="3"/></g>' },
  nube: { en: 'encima', dibujo: '<g class="nube"><path d="M-14 0a7 7 0 0 1 9-7a9 9 0 0 1 16 2a6 6 0 0 1 3 11h-24a6 6 0 0 1-4-6z"/><path class="lluvia" d="M-8 10v6M0 10v6M8 10v6"/></g>' },
  cansancio: { en: 'encima', dibujo: '<g class="cansancio"><rect x="-11" y="-6" width="20" height="11" rx="2.5"/><rect x="9" y="-2.5" width="3" height="4" rx="1"/><rect class="carga" x="-9" y="-4" width="5" height="7" rx="1"/></g>' },
  interrogacion: { en: 'encima', dibujo: '<g class="interrogacion"><text x="0" y="0">?</text></g>' },
  hinchazon: { en: 'pies', dibujo: '<g class="hinchazon"><ellipse cx="-9" cy="-1" rx="7" ry="5"/><ellipse cx="9" cy="-1" rx="7" ry="5"/></g>' },
  corazonParado: { en: 'encima', dibujo: '<g class="corazon-parado"><path d="M0 4l-7-7a4 4 0 0 1 7-5a4 4 0 0 1 7 5z"/><path class="linea-plana" d="M-14 10h28"/></g>' },
  frio: { en: 'pies', dibujo: '<g class="frio"><path d="M-12-10v10M-17-5h10M-15.5-8.5l7 7M-15.5-1.5l7-7"/><path d="M10-10v10M5-5h10M6.5-8.5l7 7M6.5-1.5l7-7"/></g>' },
  zzz: { en: 'encima', dibujo: '<g class="zzz"><text x="-6" y="4">z</text><text x="2" y="-4">z</text><text x="10" y="-13">Z</text></g>' },
  vistaBorrosa: { en: 'cabeza', dibujo: '<g class="vista-borrosa"><circle cx="5" cy="-2" r="5"/><circle cx="5" cy="-2" r="9"/></g>' },
};

/** Lupa con lo que pasa por dentro (la etapa en el 3D, en pequeño). */
const BURBUJAS: Record<string, string> = {
  'arteria-sana': '<circle class="pared" r="13"/><circle class="luz" r="8"/>',
  'arteria-estria': '<circle class="pared" r="13"/><circle class="luz" r="8"/><path class="grasa" d="M-7-4a8 8 0 0 1 6-4" />',
  'arteria-placa': '<circle class="pared" r="13"/><circle class="luz" r="8"/><path class="grasa llena" d="M-8 0a8 8 0 0 1 14-6q-4 6-14 6z"/>',
  'arteria-coagulo': '<circle class="pared" r="13"/><circle class="luz" r="8"/><path class="grasa llena" d="M-8 0a8 8 0 0 1 14-6q-4 6-14 6z"/><circle class="coagulo" cx="1" cy="2" r="6"/>',
  'pulmon-lesion': '<path class="pulmon" d="M-2-12v10q-4-6-10-2q-4 10 0 16q6 2 10-4zM2-12v10q4-6 10-2q4 10 0 16q-6 2-10-4z"/><circle class="celulas" cx="-7" cy="0" r="2.5"/>',
  'pulmon-tumor': '<path class="pulmon" d="M-2-12v10q-4-6-10-2q-4 10 0 16q6 2 10-4zM2-12v10q4-6 10-2q4 10 0 16q-6 2-10-4z"/><circle class="tumor" cx="-7" cy="1" r="4.5"/>',
  'glucosa-poca': '<rect class="vaso-sangre" x="-14" y="-7" width="28" height="14" rx="7"/><g class="glucosa"><circle cx="-6" cy="0" r="2"/><circle cx="5" cy="-2" r="2"/></g>',
  'glucosa-media': '<rect class="vaso-sangre" x="-14" y="-7" width="28" height="14" rx="7"/><g class="glucosa"><circle cx="-8" cy="-2" r="2"/><circle cx="-2" cy="2" r="2"/><circle cx="4" cy="-2" r="2"/><circle cx="9" cy="2" r="2"/></g>',
  'glucosa-alta': '<rect class="vaso-sangre" x="-14" y="-7" width="28" height="14" rx="7"/><g class="glucosa"><circle cx="-9" cy="-2" r="2"/><circle cx="-5" cy="2" r="2"/><circle cx="-1" cy="-2" r="2"/><circle cx="3" cy="2" r="2"/><circle cx="7" cy="-2" r="2"/><circle cx="10" cy="2" r="2"/></g>',
  rinon: '<path class="rinon" d="M2-12q-12-2-12 12q0 14 12 12q4-1 3-6q-4-6 0-12q1-5-3-6z"/><path class="rinon" d="M0 0h6" />',
  'microbios-encerrados': '<circle class="barrera" r="11"/><g class="microbio-dentro"><circle cx="-3" cy="-2" r="2"/><circle cx="3" cy="1" r="2"/><circle cx="-1" cy="4" r="2"/></g>',
  'corazon-dilatado': '<path class="corazon-sano" d="M0 7l-9-9a5 5 0 0 1 9-6a5 5 0 0 1 9 6z"/><path class="corazon-grande" d="M0 11l-13-13a7 7 0 0 1 13-8a7 7 0 0 1 13 8z"/>',
  'corazon-parado': '<path class="corazon-gris" d="M0 8l-10-10a6 6 0 0 1 10-7a6 6 0 0 1 10 7z"/><path class="linea-plana" d="M-16 13h32"/>',
  'pulmon-derrame': '<path class="pulmon" d="M-2-12v10q-4-6-10-2q-4 10 0 16q6 2 10-4zM2-12v10q4-6 10-2q4 10 0 16q-6 2-10-4z"/><path class="liquido" d="M-11.5 6q4 5 9.5 2l.5 3q-6 4-10.5-1.5z"/><circle class="tumor" cx="-7" cy="-1" r="4"/>',
  'pulmon-apagado': '<path class="pulmon-gris" d="M-2-12v10q-4-6-10-2q-4 10 0 16q6 2 10-4zM2-12v10q4-6 10-2q4 10 0 16q-6 2-10-4z"/><path class="linea-plana" d="M-15 15h30"/>',
  'rinon-apagado': '<path class="rinon-gris" d="M2-12q-12-2-12 12q0 14 12 12q4-1 3-6q-4-6 0-12q1-5-3-6z"/><path class="linea-plana" d="M-15 15h30"/>',
  'rinon-toxinas': '<path class="rinon" d="M2-12q-12-2-12 12q0 14 12 12q4-1 3-6q-4-6 0-12q1-5-3-6z"/><g class="toxinas"><circle cx="9" cy="-8" r="2"/><circle cx="12" cy="0" r="2"/><circle cx="9" cy="8" r="2"/></g>',
  'microbios-sueltos': '<g class="microbio-suelto"><circle cx="-8" cy="-6" r="2"/><circle cx="6" cy="-8" r="2"/><circle cx="9" cy="5" r="2"/><circle cx="-6" cy="7" r="2"/><circle cx="0" cy="0" r="2"/></g>',
};

const PELOS: Record<string, string> = {
  corto: 'M-9.5 -1a9.5 9.5 0 0 1 18-5q-8-2-11 2q-3 0-7 3z',
  largo: 'M-9.8 1a9.8 9.8 0 0 1 18.5-7q-9-1-12 3q-1 6-2 16q-4-2-4.5-12z',
  coleta: 'M-9.5 -1a9.5 9.5 0 0 1 18-5q-8-2-11 2q-3 0-7 3zM-10 -2q-7 2-6 10q4-2 6-6z',
  rizado: 'M-10 0q-2-5 2-7q0-4 5-4q3-3 7-1q5 0 6 4q-6-2-10 1q-5-1-10 7z',
};

const CARAS: Record<string, string> = {
  feliz: '<circle class="ojo" cx="4" cy="-2" r="1.4"/><path class="boca" d="M2 3.4q3 2.6 6 0"/><circle class="mejilla" cx="2" cy="2" r="1.8"/>',
  serio: '<circle class="ojo" cx="4" cy="-2" r="1.4"/><path class="boca" d="M3 4.6h4.5"/>',
  dolor: '<path class="ojo-cerrado" d="M2.4-1.6l3.4-1M2.4-2.8l3.4 1.2"/><path class="ceja" d="M2-6l4.5 1.6"/><path class="boca" d="M2.4 5.6q3-2.6 6 0"/>',
  cansado: '<path class="ojo-cerrado" d="M2.4-1.8h3.6"/><path class="boca" d="M3 4.8q2.2-.8 4.4 0"/>',
  inconsciente: '<path class="ojo-cerrado" d="M2.2-1.8h4"/><path class="boca" d="M3 4.8h3.6"/>',
  triste: '<circle class="ojo" cx="4" cy="-1.6" r="1.3"/><path class="ceja" d="M2-5.4l4 -1"/><path class="boca" d="M2.6 5.4q2.6-2.2 5.2 0"/>',
};

/** Todo lo que un paso puede nombrar en `ver` (para comprobar public/datos/historias/). */
export const NOMBRES_VER = new Set([...Object.keys(OBJETOS), ...Object.keys(PEGADOS), ...Object.keys(BURBUJAS).map((b) => `burbuja-${b}`), 'borroso']);
export const NOMBRES_FONDO = new Set(Object.keys(FONDOS));
export const NOMBRES_CICLO = new Set(['nada', 'caminar', 'lento', 'correr', 'subir', 'toser', 'jadear', 'respirar', 'beber', 'patear', 'temblar', 'mareo']);
export const NOMBRES_CARA = new Set(Object.keys(CARAS));

const NS = 'http://www.w3.org/2000/svg';
function svg(tag: string, atributos: Record<string, string> = {}, html = '') {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
}
const linea = (puntos: Punto[]) => 'M' + puntos.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L');

/** Una escena «En su día a día» que se dibuja en cada fotograma con `dibujar(paso, t)`. */
export class EscenaDia {
  readonly elemento: SVGSVGElement;
  private pose: Pose = structuredClone(POSES.parado);
  private x = 0;
  private y = 0;
  private reloj = 0;
  private desplazamiento = 0;
  private fondoActual = '';
  private caraActual = '';
  private primero = true;
  private partes: Record<string, SVGElement> = {};
  private objetos = new Map<string, SVGElement>();
  private opacidad = new Map<string, number>(); // la última escrita: solo se toca el estilo cuando cambia

  constructor(
    readonly personaje: Personaje,
    readonly historia: Historia,
  ) {
    this.elemento = svg('svg', { viewBox: '0 0 240 140', class: 'escena-dia', role: 'img', 'aria-label': `${personaje.nombre} en su día a día` }) as SVGSVGElement;
    this.elemento.style.setProperty('--camisa', personaje.camisa);
    this.elemento.style.setProperty('--pantalon', personaje.pantalon);
    this.elemento.style.setProperty('--piel', personaje.piel);
    this.elemento.style.setProperty('--pelo', personaje.colorPelo);
    const cielo = svg('rect', { class: 'cielo', width: '240', height: '140' });
    const fondo = svg('g', { class: 'fondo' });
    const mueve = svg('g', { class: 'mueve-fondo' });
    const quieto = svg('g', { class: 'quieto-fondo' });
    fondo.append(quieto, mueve);
    const objetos = svg('g', { class: 'objetos' });
    for (const [nombre, dibujo] of Object.entries(OBJETOS)) this.agregar(objetos, nombre, svg('g', {}, dibujo));
    const suelo = svg('path', { class: 'suelo', d: `M0 ${SUELO}H240` });
    const cuerpo = svg('g', { class: 'persona' });
    const trazo = (clase: string) => svg('path', { class: clase });
    this.partes = {
      brazoAfuera: trazo('miembro-fuera'), brazoA: trazo('manga'),
      piernaAfuera: trazo('miembro-fuera'), piernaA: trazo('pantalon'),
      piernaBfuera: trazo('miembro-fuera'), piernaB: trazo('pantalon'),
      zapatoA: trazo('zapato'), zapatoB: trazo('zapato'),
      troncoFuera: trazo('tronco-fuera'), tronco: trazo('tronco'),
      brazoBfuera: trazo('miembro-fuera'), brazoB: trazo('manga'),
      manoA: svg('circle', { class: 'mano', r: '2.8' }), manoB: svg('circle', { class: 'mano', r: '2.8' }),
      cabeza: svg('g', { class: 'cabeza' }, `<circle r="9.5"/><path class="pelo" d="${PELOS[personaje.pelo] ?? PELOS.corto}"/><g class="cara"></g>`),
    };
    const p = this.partes;
    cuerpo.append(p.brazoAfuera, p.brazoA, p.manoA, p.piernaAfuera, p.piernaA, p.zapatoA, p.piernaBfuera, p.piernaB, p.zapatoB, p.troncoFuera, p.tronco, p.cabeza, p.brazoBfuera, p.brazoB, p.manoB);
    const delante = svg('g', { class: 'objetos delante' });
    for (const [nombre, { dibujo }] of Object.entries(DELANTE)) this.agregar(delante, nombre, svg('g', {}, dibujo));
    const pegados = svg('g', { class: 'pegados' });
    for (const [nombre, { dibujo }] of Object.entries(PEGADOS)) this.agregar(pegados, nombre, svg('g', {}, dibujo));
    const burbujas = svg('g', { class: 'burbujas' });
    for (const [nombre, dibujo] of Object.entries(BURBUJAS)) {
      this.agregar(burbujas, `burbuja-${nombre}`, svg('g', { transform: 'translate(30 30)' }, `<circle class="lupa" r="22"/>${dibujo}`));
    }
    this.elemento.append(cielo, fondo, objetos, suelo, cuerpo, delante, pegados, burbujas);
    this.partes.cielo = cielo;
    this.partes.mueve = mueve;
    this.partes.quieto = quieto;
    this.dibujar(0, 0);
  }

  private agregar(padre: SVGElement, nombre: string, g: SVGElement) {
    g.classList.add('objeto', `obj-${nombre}`);
    g.style.opacity = '0';
    g.style.visibility = 'hidden';
    padre.append(g);
    this.objetos.set(nombre, g);
  }

  private ponerFondo(nombre: string) {
    if (nombre === this.fondoActual) return;
    this.fondoActual = nombre;
    const f = FONDOS[nombre] ?? FONDOS.parque;
    this.partes.quieto.innerHTML = f.quieto;
    this.partes.mueve.innerHTML = `<g>${f.mueve}</g><g transform="translate(240 0)">${f.mueve}</g>`;
    this.partes.cielo.setAttribute('fill', f.cielo ?? '#ffffff');
    this.elemento.dataset.fondo = nombre;
  }

  /** `paso`: segundos reales desde el fotograma anterior (mueven los ciclos); `t`: segundo de la historia. */
  dibujar(paso: number, t: number) {
    this.reloj += paso;
    const { paso: p, progreso } = pasoEn(this.historia, t);
    this.ponerFondo(p.fondo ?? this.historia.fondo);
    // Pose de destino: la del paso más su movimiento; la actual la sigue suavemente.
    const base = POSES[p.pose ?? 'parado'] ?? POSES.parado;
    const c = ciclo(p.ciclo, this.reloj);
    const k = 1 - Math.exp(-paso * 7);
    const sigue = (a: number, b: number) => a + (b - a) * k;
    const actual = this.pose;
    for (const clave of ['torso', 'cabeza', 'alto', 'giro'] as const) actual[clave] = sigue(actual[clave], base[clave] + (c.d[clave] ?? 0));
    for (const clave of ['brazoA', 'brazoB', 'piernaA', 'piernaB'] as const) {
      const extra = c.a?.[clave] ?? [0, 0];
      actual[clave] = [sigue(actual[clave][0], base[clave][0] + extra[0]), sigue(actual[clave][1], base[clave][1] + extra[1])];
    }
    const entre = (v: number | [number, number] | undefined) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * progreso : (v ?? 0));
    this.x = sigue(this.x, entre(p.x));
    this.y = sigue(this.y, entre(p.y));
    if (this.primero) {
      // Primer dibujo: sin transición desde «parado».
      this.primero = false;
      Object.assign(this.pose, structuredClone(base));
      this.x = entre(p.x);
      this.y = entre(p.y);
    }
    this.desplazamiento = (this.desplazamiento + paso * (p.avance ?? 0) * 40) % 240;
    this.partes.mueve.setAttribute('transform', `translate(${(-this.desplazamiento).toFixed(1)} 0)`);

    const j = articulaciones(actual, CENTRO + this.x, SUELO - actual.alto - this.y);
    const pr = this.partes;
    const brazoA = linea([j.hombro, j.codoA, j.manoA]);
    const brazoB = linea([j.hombro, j.codoB, j.manoB]);
    const piernaA = linea([j.cadera, j.rodillaA, j.pieA]);
    const piernaB = linea([j.cadera, j.rodillaB, j.pieB]);
    pr.brazoAfuera.setAttribute('d', brazoA);
    pr.brazoA.setAttribute('d', brazoA);
    pr.brazoBfuera.setAttribute('d', brazoB);
    pr.brazoB.setAttribute('d', brazoB);
    pr.piernaAfuera.setAttribute('d', piernaA);
    pr.piernaA.setAttribute('d', piernaA);
    pr.piernaBfuera.setAttribute('d', piernaB);
    pr.piernaB.setAttribute('d', piernaB);
    const adelante = (g: number): Punto => [Math.cos(rad(g)) * 5, Math.sin(rad(g)) * 5];
    pr.zapatoA.setAttribute('d', linea([j.pieA, mas(j.pieA, adelante(actual.giro))]));
    pr.zapatoB.setAttribute('d', linea([j.pieB, mas(j.pieB, adelante(actual.giro))]));
    const caderaBaja = mas(j.cadera, [-Math.sin(rad(actual.torso + actual.giro)) * 2, Math.cos(rad(actual.torso + actual.giro)) * 2]);
    pr.troncoFuera.setAttribute('d', linea([caderaBaja, j.hombro]));
    pr.tronco.setAttribute('d', linea([caderaBaja, j.hombro]));
    pr.manoA.setAttribute('cx', j.manoA[0].toFixed(1));
    pr.manoA.setAttribute('cy', j.manoA[1].toFixed(1));
    pr.manoB.setAttribute('cx', j.manoB[0].toFixed(1));
    pr.manoB.setAttribute('cy', j.manoB[1].toFixed(1));
    pr.cabeza.setAttribute('transform', `translate(${j.cabeza[0].toFixed(1)} ${j.cabeza[1].toFixed(1)}) rotate(${(actual.torso + actual.cabeza + actual.giro).toFixed(1)})`);
    const cara = p.cara ?? 'feliz';
    if (cara !== this.caraActual) {
      this.caraActual = cara;
      pr.cabeza.querySelector('.cara')!.innerHTML = CARAS[cara] ?? CARAS.feliz;
    }

    // Objetos: los del paso aparecen y los demás se van (con un fundido corto).
    const ver = new Set(p.ver ?? []);
    for (const [nombre, g] of this.objetos) {
      const destino = ver.has(nombre) || ver.has(DELANTE[nombre]?.con ?? '-') ? 1 : 0;
      const o = this.opacidad.get(nombre) ?? 0;
      if (o === destino) continue;
      let nueva = paso === 0 ? destino : o + (destino - o) * (1 - Math.exp(-paso * 9));
      if (Math.abs(nueva - destino) < 0.01) nueva = destino;
      this.opacidad.set(nombre, nueva);
      g.style.opacity = nueva.toFixed(3);
      g.style.visibility = nueva < 0.02 ? 'hidden' : 'visible';
    }
    const ubicar = (nombre: string, en: Punto, giro = 0) => this.objetos.get(nombre)?.setAttribute('transform', `translate(${en[0].toFixed(1)} ${en[1].toFixed(1)})${giro ? ` rotate(${giro.toFixed(1)})` : ''}`);
    const encima = mas(j.cabeza, [0, -22]);
    const pies = mas(j.pieA, [(j.pieB[0] - j.pieA[0]) / 2, -4]);
    const lugares: Record<string, Punto> = { manoB: j.manoB, cabeza: j.cabeza, pecho: j.pecho, espalda: j.espalda, codoA: j.codoA, cadera: j.cadera, pieB: j.pieB, pies, boca: j.boca, encima };
    for (const [nombre, { en }] of Object.entries(PEGADOS)) {
      if (!ver.has(nombre)) continue;
      ubicar(nombre, lugares[en], en === 'cabeza' ? actual.torso + actual.cabeza + actual.giro : 0);
    }
    if (ver.has('libro')) ubicar('libro', mas(j.manoB, [-2, -4]), -10 + actual.torso);
    this.objetos.get('libro')?.classList.toggle('borroso', ver.has('borroso'));
    const tos = this.objetos.get('tos');
    if (tos && ver.has('tos')) tos.style.opacity = String(Math.min(1, c.pulso * 1.4));
    // La pelota sale con la patada; el perro camina al lado.
    if (ver.has('pelota')) ubicar('pelota', [CENTRO + 20 + c.pulso * 34, SUELO - 6 - c.pulso * 8], c.pulso * 200);
    if (ver.has('perro')) {
      const perro: Punto = [CENTRO + 62, SUELO - 6 - Math.abs(Math.sin(this.reloj * 10)) * 1.5];
      ubicar('perro', perro);
      const g = this.objetos.get('perro')!;
      const mano: Punto = [j.manoB[0] - perro[0], j.manoB[1] - perro[1]];
      g.querySelector('.correa')?.setAttribute('d', `M14 -20Q${((14 + mano[0]) / 2).toFixed(1)} ${(Math.max(-20, mano[1]) + 10).toFixed(1)} ${mano[0].toFixed(1)} ${mano[1].toFixed(1)}`);
      const patas = g.querySelectorAll<SVGElement>('.pata');
      patas.forEach((pata, i) => pata.setAttribute('transform', `rotate(${(Math.sin(this.reloj * 10 + i * Math.PI) * 22).toFixed(1)} ${i ? 6 : -10} -4)`));
    }
    if (ver.has('microbios')) ubicar('microbios', [178 - ((this.reloj * 18) % 60), 60 + Math.sin(this.reloj * 2) * 4]);
  }
}
