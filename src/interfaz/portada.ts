import { el } from './dom';
import { conIcono, icono, type NombreIcono } from './iconos';
import type { Opcion } from './inicio';

export interface OpcionesPortada {
  entradas: Opcion[];
  alEmpezar: () => void;
  alElegir: (opcion: Opcion) => void;
  alCreditos: () => void;
}

const SVG = 'http://www.w3.org/2000/svg';
const svg = (marcado: string, clase: string) => {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 240 200');
  s.setAttribute('class', clase);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = marcado;
  return s;
};

// Escena 1: un cuerpo (figura genérica) con el corazón latiendo y una lupa que se acerca.
const CUERPO = `
  <g class="figura">
    <circle cx="120" cy="30" r="17"/>
    <path d="M97 54q23-7 46 0l11 62q-1 6-8 4l-6-30 2 56-4 46q-6 6-12 0l-2-40h-4l-2 40q-6 6-12 0l-4-46 2-56-6 30q-7 2-8-4z"/>
  </g>
  <circle class="latido-punto" cx="127" cy="76" r="6"/>
  <circle class="lupa-demo" cx="127" cy="76" r="20"/>`;
// Escena 3: una arteria por dentro: la placa crece y los glóbulos pasan cada vez más apretados.
const ARTERIA = `
  <path class="pared" d="M10 50h220M10 150h220"/>
  <path class="interior" d="M10 58h220v84H10z"/>
  <path class="placa" d="M70 142c10-34 90-34 100 0z"/>
  <g class="globulos"><circle cx="0" cy="88" r="9"/><circle cx="0" cy="112" r="9"/><circle cx="0" cy="100" r="9"/></g>`;

/** «A, B o C», con los nombres que trae el índice, para no prometer viajes que aún no están publicados. */
function nombres(entradas: Opcion[]): string {
  const n = entradas.map((x) => x.entrada.nombre);
  if (!n.length) return 'La que quieras conocer, de las que estén disponibles.';
  return (n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} o ${n[n.length - 1]}`) + '.';
}

const NIVELES: [string, string][] = [
  ['Cuerpo', 'Primero ves el cuerpo entero.'],
  ['Órgano', 'Luego te acercas al órgano afectado.'],
  ['Tejido', 'Y entras hasta ver qué pasa por dentro.'],
];

/**
 * Visor animado de la portada: recorre cuerpo → órgano → tejido mientras pasan los años en una línea de tiempo.
 * Cada cambio es un zum hacia el lugar: la escena que se va crece hacia su punto de interés (el corazón, luego la
 * arteria) y la siguiente nace de ese mismo punto. Al volver a empezar, el zum va al revés (se aleja).
 * Se puede pausar (WCAG 2.2.2); el zum se mantiene aunque el sistema pida reducir movimiento, sin los latidos.
 */
function visorDemo(imagenOrgano?: string) {
  const escenas = [
    el('div', { className: 'escena-demo e1 activa' }, svg(CUERPO, 'dibujo-cuerpo')),
    el('div', { className: 'escena-demo e2 futura' }, imagenOrgano ? el('img', { src: imagenOrgano, alt: '' }) : svg(CUERPO, 'dibujo-cuerpo')),
    el('div', { className: 'escena-demo e3 futura' }, svg(ARTERIA, 'dibujo-arteria')),
  ];
  const pastillas = NIVELES.map(([n], i) => el('span', { className: i ? '' : 'activa' }, n));
  const pie = el('p', { className: 'pie-demo' }, NIVELES[0][1]);
  const anios = el('span', { className: 'anios-demo' }, 'Año 0');
  const barra = el('span', { className: 'barra-demo' }, el('span', {}));
  const pausa = el('button', { type: 'button', className: 'pausa-demo', 'aria-label': 'Pausar la animación', title: 'Pausar la animación' }, icono('pausar'));
  const elemento = el(
    'div',
    { className: 'visor-demo' },
    el('div', { className: 'pastillas-demo', 'aria-hidden': 'true' }, ...pastillas),
    el(
      'div',
      { className: 'escenario-demo', role: 'img', 'aria-label': 'Animación: la vista se acerca del cuerpo entero al corazón y luego al interior de una arteria, mientras avanzan los años.' },
      ...escenas,
    ),
    el('div', { className: 'tiempo-demo' }, pausa, barra, anios),
    pie,
  );
  let i = 0;
  let anio = 0;
  let pausado = false;
  pausa.onclick = () => {
    pausado = !pausado;
    pausa.replaceChildren(icono(pausado ? 'reproducir' : 'pausar'));
    pausa.setAttribute('aria-label', pausado ? 'Seguir la animación' : 'Pausar la animación');
    pausa.title = pausa.getAttribute('aria-label')!;
    elemento.classList.toggle('en-pausa', pausado);
  };
  const reloj = setInterval(() => {
    if (!elemento.isConnected) return clearInterval(reloj);
    if (pausado) return;
    anio = (anio + 1) % 61;
    anios.textContent = `Año ${anio}`;
    (barra.firstChild as HTMLElement).style.width = `${(anio / 60) * 100}%`;
    const nuevo = Math.min(Math.floor(anio / 20), 2);
    if (nuevo === i) return;
    i = nuevo;
    // Las de antes quedan «atrás» (crecidas hacia su punto), las de después «adelante» (pequeñas en su origen).
    escenas.forEach((e, k) => {
      e.classList.toggle('pasada', k < i);
      e.classList.toggle('activa', k === i);
      e.classList.toggle('futura', k > i);
    });
    pastillas.forEach((p, k) => p.classList.toggle('activa', k === i));
    pie.textContent = NIVELES[i][1];
  }, 160);
  return elemento;
}

const FUNCIONES: [NombreIcono, string, string, string][] = [
  ['altavoz', 'Una voz te lo cuenta', 'En cada momento importante, un narrador explica lo que estás viendo, con subtítulos grandes.', 'uva'],
  ['corazon', '«Así se siente»', 'En cada etapa, una historia animada que cuenta el narrador: cómo cambia el día a día de Andrés, Marta, Luis o Sofía.', 'coral'],
  ['estrella', 'Modo preguntas', '¿Te atreves a adivinar qué pasa después? Antes de cada etapa, una pregunta rápida.', 'sol'],
  ['comparar', 'Sano vs. enfermo', 'Pon lado a lado un órgano sano y uno enfermo para ver la diferencia.', 'menta'],
  ['lupa', 'Toca y aprende', 'Haz clic en una parte del cuerpo para saber qué es y qué le pasa ahora. Las palabras difíciles vienen explicadas.', 'uva'],
  ['libro', 'Con fuentes reales', 'Cada dato sale de una fuente confiable (NIH, CDC, artículos científicos) y la puedes abrir.', 'coral'],
];

/** Portada: explica qué es la app antes del menú de enfermedades. */
export function pantallaPortada(o: OpcionesPortada): HTMLElement {
  const empezar = el('button', { type: 'button', className: 'principal grande' }, ...conIcono('cohete', '¡Empezar el viaje!'));
  empezar.onclick = o.alEmpezar;
  const como = el('a', { className: 'enlace-como', href: '#como-funciona' }, '¿Cómo funciona?');
  como.onclick = (e) => {
    e.preventDefault();
    document.getElementById('como-funciona')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const organo = o.entradas.find((x) => x.entrada.id.startsWith('aterosclerosis')) ?? o.entradas.find((x) => !x.entrada.id.startsWith('ejemplo'));
  const reales = o.entradas.filter((x) => x.entrada.id !== 'ejemplo');
  const mini = reales.map((opcion) => {
    const img = el('img', { src: opcion.raiz + opcion.entrada.imagen, alt: '' });
    img.onerror = () => img.remove();
    const b = el('button', { type: 'button', className: 'mini-tarjeta' }, img, el('span', {}, opcion.entrada.nombre));
    b.onclick = () => o.alElegir(opcion);
    return el('li', {}, b);
  });
  const todas = el('button', { type: 'button', className: 'secundario' }, ...conIcono('siguiente', 'Ver todas con su resumen'));
  todas.onclick = o.alEmpezar;
  const creditos = el('button', { type: 'button', className: 'secundario' }, ...conIcono('libro', 'Créditos y fuentes'));
  creditos.onclick = o.alCreditos;
  const final = el('button', { type: 'button', className: 'principal grande' }, ...conIcono('cohete', '¡Vamos!'));
  final.onclick = o.alEmpezar;

  return el(
    'main',
    { className: 'portada-app' },
    el(
      'header',
      { className: 'heroe' },
      el(
        'div',
        { className: 'heroe-texto' },
        el('h1', {}, 'CronoPatía ', el('span', { className: 'insignia-3d' }, '3D')),
        el('p', { className: 'heroe-titular' }, 'Viaja por dentro del cuerpo y mira cómo avanza una enfermedad, año tras año.'),
        el(
          'p',
          { className: 'heroe-lema' },
          'Lo que en la vida real tarda años o décadas, aquí lo ves en minutos: en 3D y con una voz que te lo va contando.',
        ),
        el('div', { className: 'heroe-acciones' }, empezar, como),
      ),
      visorDemo(organo ? organo.raiz + organo.entrada.imagen : undefined),
    ),
    el(
      'section',
      { className: 'bloque', id: 'como-funciona', 'aria-labelledby': 'titulo-como' },
      el('h2', { id: 'titulo-como' }, 'Así funciona'),
      el(
        'ol',
        { className: 'pasos-portada' },
        el('li', {}, el('span', { className: 'paso-icono' }, icono('lupa')), el('h3', {}, 'Elige una enfermedad'), el('p', {}, nombres(reales))),
        el('li', {}, el('span', { className: 'paso-icono' }, icono('reproducir')), el('h3', {}, 'Dale play'), el('p', {}, 'El tiempo empieza a correr y el cuerpo cambia frente a ti.')),
        el('li', {}, el('span', { className: 'paso-icono' }, icono('estrella')), el('h3', {}, 'Aprende'), el('p', {}, 'Entiende qué pasa por dentro y qué siente la persona en cada etapa.')),
      ),
    ),
    el(
      'section',
      { className: 'bloque zum', 'aria-labelledby': 'titulo-zum' },
      el('h2', { id: 'titulo-zum' }, 'Tres niveles de zum'),
      el('p', { className: 'bloque-lema' }, 'Como una cámara que se acerca sin cortes: del cuerpo entero a las células.'),
      el(
        'ol',
        { className: 'niveles-portada' },
        ...NIVELES.map(([n, t], i) =>
          el('li', {}, el('span', { className: `burbuja-nivel n${i + 1}` }, icono((['persona', 'corazon', 'capas'] as const)[i])), el('h3', {}, n), el('p', {}, t)),
        ),
      ),
    ),
    el(
      'section',
      { className: 'bloque', 'aria-labelledby': 'titulo-funciones' },
      el('h2', { id: 'titulo-funciones' }, 'Mientras viajas'),
      el(
        'ul',
        { className: 'funciones-portada' },
        ...FUNCIONES.map(([ic, t, x, color]) => el('li', { className: `color-${color}` }, el('span', { className: 'funcion-icono' }, icono(ic)), el('h3', {}, t), el('p', {}, x))),
      ),
    ),
    reales.length
      ? el(
          'section',
          { className: 'bloque', 'aria-labelledby': 'titulo-viajes' },
          el('h2', { id: 'titulo-viajes' }, 'Los viajes disponibles'),
          el('ul', { className: 'minis' }, ...mini),
          el('div', { className: 'acciones-viajes' }, todas),
        )
      : '',
    el(
      'section',
      { className: 'cierre' },
      el('h2', {}, '¿Listo para entrar?'),
      el('p', {}, 'Es material educativo: no reemplaza la consulta médica, pero te ayuda a entender lo que pasa dentro del cuerpo.'),
      el('div', { className: 'heroe-acciones' }, final, creditos),
    ),
  );
}
