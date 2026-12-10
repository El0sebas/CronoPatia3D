// Modo demostración (`?demo`): la app hace sola el recorrido completo, en tiempo real, con un puntero dibujado que
// se mueve y hace clic, para grabar la pantalla del video de presentación. No es parte de la experiencia: solo se
// carga con `?demo` (import dinámico en principal.ts). Recorre la portada, los créditos, el menú, aterosclerosis
// completa (guía, partes, glosario, narrador, niveles, línea de tiempo, ajustes, preguntas y peor caso) y cáncer de
// pulmón (tejido, órgano, cuerpo y peor caso). Arranca solo a los pocos segundos de cargar la portada.
import * as THREE from 'three';

type Sim = {
  camara: { girar(h: number, v: number): void; acercar(f: number): void };
  visor: { escena: THREE.Scene; camara: THREE.PerspectiveCamera; renderizador: THREE.WebGLRenderer };
};

const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const sim = () => (window as unknown as { __sim?: Sim }).__sim;
const marcas: { seccion: string; t: number }[] = [];
let t0 = 0;

function seccion(nombre: string) {
  const t = (performance.now() - t0) / 1000;
  marcas.push({ seccion: nombre, t });
  console.info(`[demo] ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} ${nombre}`);
}

// --- Puntero dibujado
const puntero = document.createElement('div');
puntero.innerHTML =
  '<div class="demo-anillo"></div><svg width="30" height="34" viewBox="0 0 30 34"><path d="M3 2 L3 26 L9.5 20.5 L14 31 L18.5 29 L14 18.5 L22.5 18.5 Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>';
const estilo = document.createElement('style');
estilo.textContent = `
  html.demo, html.demo * { cursor: none !important; }
  .demo-puntero { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; will-change: transform; }
  .demo-puntero svg { position: absolute; left: -3px; top: -2px; filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
  .demo-anillo { position: absolute; left: -22px; top: -22px; width: 44px; height: 44px; border-radius: 50%;
    border: 3px solid rgba(255,90,120,.9); background: rgba(255,90,120,.18); opacity: 0; }
  .demo-anillo.pulso { animation: demo-pulso .45s ease-out; }
  @keyframes demo-pulso { from { opacity: 1; transform: scale(.4); } to { opacity: 0; transform: scale(1.3); } }`;
puntero.className = 'demo-puntero';
let px = innerWidth * 0.62;
let py = innerHeight * 0.72;
const ponerPuntero = () => (puntero.style.transform = `translate(${px}px, ${py}px)`);

function animar(ms: number, paso: (u: number) => void) {
  return new Promise<void>((listo) => {
    const inicio = performance.now();
    const cuadro = (ahora: number) => {
      const u = Math.min((ahora - inicio) / ms, 1);
      paso(u);
      if (u < 1) requestAnimationFrame(cuadro);
      else listo();
    };
    requestAnimationFrame(cuadro);
  });
}
const suave = (u: number) => u * u * (3 - 2 * u);

async function moverA(x: number, y: number, ms?: number) {
  const x0 = px;
  const y0 = py;
  const d = Math.hypot(x - x0, y - y0);
  const arco = Math.min(d * 0.08, 40);
  await animar(ms ?? Math.min(380 + d * 0.7, 1100), (u) => {
    const e = suave(u);
    px = x0 + (x - x0) * e;
    py = y0 + (y - y0) * e - Math.sin(Math.PI * u) * arco;
    ponerPuntero();
  });
}

// --- Buscar cosas en la pantalla
const visible = (e: Element) => {
  const c = e.getBoundingClientRect();
  return c.width > 0 && c.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !(e as HTMLElement).closest('[hidden]');
};
function buscar(selector: string, texto?: string): HTMLElement | null {
  for (const e of document.querySelectorAll<HTMLElement>(selector)) if (visible(e) && (!texto || e.textContent?.includes(texto))) return e;
  return null;
}
async function hasta(selector: string, texto?: string, maximo = 10000): Promise<HTMLElement> {
  const fin = performance.now() + maximo;
  for (;;) {
    const e = buscar(selector, texto);
    if (e) return e;
    if (performance.now() > fin) {
      console.warn(`[demo] no apareció ${selector} ${texto ?? ''}`);
      return document.createElement('button'); // un botón suelto: el clic no hace nada y el recorrido sigue
    }
    await esperar(150);
  }
}
const boton = (texto: string) => hasta('button', texto);
const porEtiqueta = (etiqueta: string) => hasta(`[aria-label="${etiqueta}"]`);

async function ir(e: Element, dx = 0, dy = 0, ms?: number) {
  e.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  await esperar(150);
  const c = e.getBoundingClientRect();
  await moverA(c.left + c.width / 2 + dx, c.top + c.height / 2 + dy, ms);
}
async function pulso() {
  const anillo = puntero.firstElementChild as HTMLElement;
  anillo.classList.remove('pulso');
  void anillo.offsetWidth;
  anillo.classList.add('pulso');
  await esperar(140);
}
async function clic(e: HTMLElement | Promise<HTMLElement>, pausa = 500) {
  const el = await e;
  if (!el.isConnected) return;
  await ir(el);
  await esperar(150);
  await pulso();
  el.focus({ preventScroll: true });
  el.click();
  await esperar(pausa);
}
async function elegir(select: Promise<HTMLElement>, valor: (opciones: HTMLOptionElement[]) => HTMLOptionElement | undefined, pausa = 700) {
  const s = (await select) as HTMLSelectElement;
  if (!s.isConnected) return;
  await ir(s);
  await pulso();
  const o = valor([...s.options]);
  if (o) {
    s.value = o.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  }
  await esperar(pausa);
}
async function casilla(id: string, pausa = 1400) {
  await clic(hasta(`label[for="${id}"]`), pausa);
}

// --- El 3D
function lienzo() {
  return sim()!.visor.renderizador.domElement;
}
async function girar(h: number, v: number, ms: number) {
  const c = lienzo().getBoundingClientRect();
  await moverA(c.left + c.width * 0.42, c.top + c.height * 0.5);
  await pulso();
  let antes = 0;
  const x0 = px;
  const y0 = py;
  await animar(ms, (u) => {
    const e = suave(u);
    sim()?.camara.girar((e - antes) * h, (e - antes) * v);
    antes = e;
    px = x0 + e * h * 160;
    py = y0 - e * v * 160;
    ponerPuntero();
  });
}
async function acercar(factor: number, ms: number) {
  let antes = 0;
  await animar(ms, (u) => {
    const e = suave(u);
    sim()?.camara.acercar(Math.pow(factor, e - antes));
    antes = e;
  });
}
/** Dónde se ve una parte en la pantalla (el centro de su caja), si está delante de la cámara. */
export function puntoDe(nombre: string) {
  const s = sim();
  if (!s) return null;
  let objeto: THREE.Object3D | undefined;
  s.visor.escena.traverse((o) => {
    if (!objeto && o.name === nombre && o.visible) objeto = o;
  });
  if (!objeto) return null;
  const centro = new THREE.Box3().setFromObject(objeto).getCenter(new THREE.Vector3()).project(s.visor.camara);
  if (Math.abs(centro.x) > 0.95 || Math.abs(centro.y) > 0.95 || centro.z > 1) return null;
  const c = lienzo().getBoundingClientRect();
  return { x: c.left + ((centro.x + 1) / 2) * c.width, y: c.top + ((1 - centro.y) / 2) * c.height };
}
async function tocarParte(nombre: string, dx = 0, dy = 0) {
  const p = puntoDe(nombre);
  if (!p) return;
  await moverA(p.x + dx, p.y + dy);
  await esperar(150);
  await pulso();
  const datos = { clientX: p.x + dx, clientY: p.y + dy, bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 };
  lienzo().dispatchEvent(new PointerEvent('pointerdown', datos));
  lienzo().dispatchEvent(new PointerEvent('pointerup', datos));
  await esperar(4200);
  const cerrar = buscar('.tarjeta-parte .cerrar-parte');
  if (cerrar) await clic(cerrar, 500);
}
async function nivel(nombre: string, pausa = 3500) {
  await clic(hasta('.niveles button', nombre), pausa);
}
async function desplazarPagina(px: number, ms: number) {
  const inicio = scrollY;
  await animar(ms, (u) => scrollTo(0, inicio + px * suave(u)));
}
async function desplazar(e: HTMLElement, px: number, ms: number) {
  const inicio = e.scrollTop;
  await animar(ms, (u) => (e.scrollTop = inicio + px * suave(u)));
}
/** Reproduce durante `ms` (sigue tras la pausa de un cambio de fase y responde las preguntas) y pausa. */
async function reproducirDurante(ms: number) {
  const reproducir = buscar('button[aria-label="Reproducir"]');
  if (reproducir) await clic(reproducir, 300); // si ya está reproduciendo, sigue
  const fin = performance.now() + ms;
  while (performance.now() < fin && !buscar('.cierre-viaje:not([hidden])')) {
    if (buscar('.pregunta .opcion')) await responderPregunta();
    const seguir = buscar('[aria-label="Reproducir"]');
    if (seguir) await clic(seguir, 300);
    await esperar(300);
  }
  await pausar();
}
/** Pulsa «Etapa siguiente» hasta llegar a una etapa cuyo nombre cumpla `meta`, sin pasar del final. */
async function avanzarHasta(meta: RegExp) {
  for (let i = 0; i < 10 && !meta.test(buscar('.chip-etapa')?.textContent ?? ''); i++) {
    const sig = buscar('button[aria-label="Etapa siguiente"]') as HTMLButtonElement | null;
    if (!sig || sig.disabled || sig.getAttribute('aria-disabled') === 'true') break;
    await clic(sig, 1300);
    await responderPregunta();
  }
}
async function pausar() {
  const b = buscar('[aria-label="Pausar"]');
  if (b) await clic(b, 600);
}
async function responderPregunta() {
  const opcion = buscar('.pregunta .opcion');
  if (!opcion) return;
  await esperar(2200);
  await clic(opcion, 3800);
  const seguir = buscar('.pregunta button', 'Continuar');
  if (seguir) await clic(seguir, 800);
}
/** Sigue reproduciendo (también tras la pausa de cada cambio de fase) hasta la tarjeta del final. */
async function hastaElFinal(maximo = 240000) {
  const fin = performance.now() + maximo;
  while (performance.now() < fin && !buscar('.cierre-viaje:not([hidden])')) {
    if (buscar('.pregunta .opcion')) await responderPregunta();
    const seguir = buscar('[aria-label="Reproducir"]');
    if (seguir && !buscar('.cierre-viaje:not([hidden])')) {
      await esperar(1800);
      if (buscar('[aria-label="Reproducir"]')) await clic(seguir, 300);
    }
    await esperar(300);
  }
}
async function cerrarAvisos() {
  const s = buscar('.cerrar-sintomas');
  if (s) await clic(s, 500);
}

// --- El recorrido
async function recorrido() {
  t0 = performance.now();
  seccion('Portada');
  await esperar(4500);
  const titular = buscar('.heroe-titular');
  if (titular) await ir(titular, 0, 0, 900);
  await esperar(2500);
  await desplazarPagina(innerHeight * 0.9, 2600);
  await esperar(3500);
  await desplazarPagina(innerHeight * 0.9, 2600);
  await esperar(3500);
  await desplazarPagina(innerHeight * 0.9, 2600);
  await esperar(3000);
  await desplazarPagina(document.documentElement.scrollHeight, 3000);
  await esperar(2500);

  seccion('Créditos y fuentes');
  await clic(boton('Créditos y fuentes'), 2500);
  await desplazarPagina(innerHeight * 1.2, 3500);
  await esperar(2000);
  await clic(boton('Volver al menú'), 1500);

  seccion('Menú de enfermedades');
  for (const nombre of ['Aterosclerosis', 'Cáncer de pulmón', 'Diabetes', 'Tuberculosis']) {
    const t = buscar('.tarjeta', nombre);
    if (t) {
      await ir(t);
      await esperar(1300);
    }
  }
  try {
    localStorage.removeItem('cronopatia-guia-vista');
  } catch {
    /* sin almacenamiento */
  }
  await clic(hasta('.tarjeta', 'Aterosclerosis'), 500);

  seccion('Aterosclerosis: carga y bienvenida');
  await hasta('.intro button', '¡Empezar el viaje!', 120000);
  await esperar(6000);
  await clic(boton('¡Empezar el viaje!'), 1800);

  seccion('Guía de los controles');
  for (let i = 0; i < 4; i++) {
    const b = buscar('.guia .principal');
    if (!b) break;
    await esperar(3800);
    await clic(b, 600);
  }

  seccion('Explorar el cuerpo: girar, acercar y tocar una parte');
  await esperar(800);
  await tocarParte('higado');
  await girar(1.6, 0.15, 4200);
  await acercar(0.55, 1800);
  await esperar(1500);
  await acercar(1 / 0.55, 1500);
  await girar(-1.6, -0.15, 2500);

  seccion('Panel de la etapa y glosario');
  const termino = buscar('.panel .termino') ?? buscar('.termino');
  if (termino) {
    await ir(termino);
    termino.focus();
    await esperar(5000);
    termino.blur();
  }
  const panel = buscar('.panel');
  if (panel) {
    await ir(panel, 0, 60);
    await desplazar(panel, 300, 2000);
    await esperar(1500);
    await desplazar(panel, -300, 1200);
  }

  seccion('Comparar con sano');
  await clic(boton('Comparar con sano'), 4500);
  await clic(boton('Comparar con sano'), 1500);

  seccion('Narrador, subtítulos e historias «En su día a día»');
  await reproducirDurante(36000);
  await cerrarAvisos();
  // Sin narrador, la cámara queda donde la deja quien explora (con él, va a donde habla cada narración).
  await clic(hasta('button[aria-label="Narrador"]'), 1000);

  seccion('Niveles: órgano y tejido');
  await nivel('Órgano', 3800);
  await girar(-1.2, 0.1, 3500);
  await tocarParte('arteria_coronaria_izquierda');
  await nivel('Tejido', 4200);
  await girar(0.6, 0.05, 2500);
  await esperar(2000);
  await nivel('Cuerpo', 3000);

  seccion('Línea de tiempo y velocidad');
  await elegir(porEtiqueta('Velocidad'), (o) => o[o.length - 1]);
  await clic(porEtiqueta('Etapa siguiente'), 2200);
  await clic(porEtiqueta('Etapa siguiente'), 2200);
  const cursor = buscar('[aria-label="Momento de la enfermedad"]');
  if (cursor) {
    await ir(cursor);
    await esperar(1500);
  }

  seccion('Ajustes');
  await nivel('Cuerpo', 3000);
  await clic(porEtiqueta('Ajustes'), 1500);
  await casilla('capa-piel');
  await casilla('capa-esqueleto');
  await casilla('capa-esqueleto', 800);
  await casilla('capa-piel', 1000);
  await casilla('resaltado', 2200);
  await casilla('resaltado', 800);
  await elegir(porEtiqueta('Velocidad de la voz'), (o) => o.find((x) => x.value === '1.25'));
  await elegir(porEtiqueta('Velocidad de la voz'), (o) => o.find((x) => x.value === '1'));
  const volumen = (await porEtiqueta('Volumen del ambiente')) as HTMLInputElement;
  await ir(volumen, -40);
  await pulso();
  await moverA(px + 60, py, 900);
  await elegir(porEtiqueta('Calidad (Q)'), (o) => o.find((x) => x.value === 'basica'), 2000);
  await elegir(porEtiqueta('Calidad (Q)'), (o) => o.find((x) => x.value === 'alta'), 1200);
  await casilla('modo-preguntas-sim', 1200);
  await clic(porEtiqueta('Cerrar ajustes'), 1000);

  seccion('Preguntas');
  await clic(porEtiqueta('Etapa siguiente'), 1500);
  await responderPregunta();

  seccion('Peor caso: insuficiencia cardíaca y paro cardíaco');
  await clic(hasta('button[aria-label="Narrador"]'), 800);
  await elegir(porEtiqueta('Velocidad'), (o) => o[Math.floor(o.length / 2)]);
  await avanzarHasta(/Insuficiencia|Paro/);
  const reproducir = buscar('button[aria-label="Reproducir"]');
  if (reproducir) await clic(reproducir, 300);
  await hastaElFinal();

  seccion('Final del viaje');
  await esperar(9000);

  seccion('Cáncer de pulmón: bienvenida');
  await clic(boton('Menú'), 2000);
  await clic(hasta('.tarjeta', 'Cáncer de pulmón'), 500);
  await hasta('.intro button', '¡Empezar el viaje!', 120000);
  await esperar(4000);
  await clic(boton('¡Empezar el viaje!'), 1500);

  seccion('Cáncer: el tejido del bronquio');
  await pausar();
  await clic(hasta('button[aria-label="Narrador"]'), 800);
  await nivel('Tejido', 4500);
  await reproducirDurante(14000);
  await girar(0.5, 0.08, 2500);

  seccion('Cáncer: pulmones, ganglios y metástasis');
  await nivel('Órgano', 3500);
  await tocarParte('lobulo_superior_pulmon_derecho', 40, 30);
  await avanzarHasta(/Ganglios|ganglios/);
  await esperar(1500);
  await avanzarHasta(/Metástasis|metástasis/);
  await esperar(1500);
  await girar(-0.8, 0.05, 3000);
  await nivel('Cuerpo', 3500);

  seccion('Cáncer: peor caso');
  await clic(hasta('button[aria-label="Narrador"]'), 800);
  await avanzarHasta(/avanzado/);
  const r2 = buscar('button[aria-label="Reproducir"]');
  if (r2) await clic(r2, 300);
  await hastaElFinal();
  seccion('Final y regreso a la portada');
  await esperar(7000);
  await clic(boton('Menú'), 2000);
  await clic(boton('¿Qué es CronoPatía?'), 4000);
  seccion('Fin');
  (window as unknown as { __demoMarcas: typeof marcas }).__demoMarcas = marcas;
}

export function iniciarDemo() {
  document.documentElement.classList.add('demo');
  document.head.append(estilo);
  document.documentElement.append(puntero);
  ponerPuntero();
  // Unos segundos para empezar a grabar la pantalla; luego el recorrido sigue solo.
  setTimeout(() => {
    recorrido().catch((e) => console.error(e));
  }, 6000);
}
