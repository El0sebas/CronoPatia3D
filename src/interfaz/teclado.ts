/** Acciones del mapa de teclas (spec §10). */
export type AccionTecla =
  | 'reproducirOPausar'
  | 'reiniciar'
  | 'etapaAnterior'
  | 'etapaSiguiente'
  | 'velocidadMenor'
  | 'velocidadMayor'
  | 'nivel1'
  | 'nivel2'
  | 'nivel3'
  | 'volver'
  | 'girarIzquierda'
  | 'girarDerecha'
  | 'girarArriba'
  | 'girarAbajo'
  | 'acercar'
  | 'alejar'
  | 'narrador'
  | 'saltar'
  | 'repetir'
  | 'resaltado'
  | 'silenciarAmbiente'
  | 'calidad'
  | 'comparada'
  | 'preguntas'
  | 'pantallaCompleta';

/** Dónde está el foco: decide si una tecla es del atajo o del control enfocado. */
export type Foco = 'vista' | 'cursor' | 'control' | 'texto' | 'otro';

interface Pulsacion {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}

const SIEMPRE: Record<string, AccionTecla> = {
  Home: 'reiniciar',
  PageUp: 'etapaAnterior',
  PageDown: 'etapaSiguiente',
  '[': 'velocidadMenor',
  ']': 'velocidadMayor',
  '1': 'nivel1',
  '2': 'nivel2',
  '3': 'nivel3',
  Escape: 'volver',
  '+': 'acercar',
  '=': 'acercar', // la tecla del "+" sin mayúsculas
  '-': 'alejar',
  n: 'narrador',
  s: 'saltar',
  r: 'repetir',
  h: 'resaltado',
  a: 'silenciarAmbiente',
  q: 'calidad',
  v: 'comparada',
  p: 'preguntas',
  f: 'pantallaCompleta',
};

const FLECHAS: Record<string, AccionTecla> = {
  ArrowLeft: 'girarIzquierda',
  ArrowRight: 'girarDerecha',
  ArrowUp: 'girarArriba',
  ArrowDown: 'girarAbajo',
};

/** Traduce una tecla a su acción, o null si la tecla es del navegador o del control enfocado. */
export function accionDeTecla(e: Pulsacion, foco: Foco): AccionTecla | null {
  // Ctrl, Alt y Cmd quedan para los atajos del navegador; en un campo de texto se escribe.
  if (e.ctrlKey || e.altKey || e.metaKey || foco === 'texto') return null;
  // Espacio activa el botón o la casilla enfocada (como en cualquier página); si no, reproduce o pausa.
  if (e.key === ' ') return foco === 'control' ? null : 'reproducirOPausar';
  // Las flechas giran solo con foco en el 3D; en el cursor mueven el 1 % del tramo (tiempo.ts).
  if (e.key in FLECHAS) return foco === 'vista' ? FLECHAS[e.key] : null;
  return SIEMPRE[e.key.length === 1 ? e.key.toLowerCase() : e.key] ?? null;
}

/** Clasifica el elemento enfocado. */
export function focoDe(elemento: Element | null): Foco {
  if (!elemento) return 'otro';
  if (elemento instanceof HTMLCanvasElement) return 'vista';
  if (elemento instanceof HTMLTextAreaElement) return 'texto';
  if (elemento instanceof HTMLInputElement) {
    if (elemento.dataset.cursorTiempo !== undefined) return 'cursor';
    return ['text', 'search', 'number', 'email'].includes(elemento.type) ? 'texto' : 'control';
  }
  if (elemento.closest('button, select, a[href], summary, [role="button"]')) return 'control';
  return 'otro';
}

/** Escucha el teclado en todo el documento y ejecuta la acción de cada tecla; devuelve cómo dejar de escuchar. */
export function activarTeclado(acciones: Partial<Record<AccionTecla, () => void>>, objetivo: Document = document) {
  const alPulsar = (e: KeyboardEvent) => {
    if (e.defaultPrevented || (e.repeat && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-'].includes(e.key))) return;
    const accion = accionDeTecla(e, focoDe(objetivo.activeElement));
    const hacer = accion && acciones[accion];
    if (!hacer) return;
    e.preventDefault();
    hacer();
  };
  objetivo.addEventListener('keydown', alPulsar);
  return () => objetivo.removeEventListener('keydown', alPulsar);
}
