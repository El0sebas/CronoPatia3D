import type { Capa } from '../datos/tipos';
import type { AlmacenEstado, Estado } from '../estado';
import { el } from './dom';
import { VELOCIDADES_VOZ, textoVelocidadVoz } from './narrador';

const CAPAS: [Capa, string][] = [
  ['piel', 'Piel'],
  ['musculos', 'Músculos'],
  ['esqueleto', 'Esqueleto'],
  ['organos', 'Órganos'],
  ['vasos', 'Vasos'],
];

/**
 * Controles laterales (RF-03, RF-06, RF-10, RF-13, RF-14, RNF-01): capas, vista comparada, modo preguntas,
 * volumen y silencio del ambiente, calidad y resaltado. Cada control cambia el estado, y se redibuja desde
 * el estado para seguir también a los atajos de teclado.
 */
export function controlesLaterales(estado: AlmacenEstado) {
  const casilla = (id: string, texto: string, alCambiar: (activo: boolean) => void) => {
    const input = el('input', { type: 'checkbox', id });
    input.onchange = () => alCambiar(input.checked);
    return { input, etiqueta: el('label', { for: id, className: 'casilla' }, input, ` ${texto}`) };
  };

  const capas = CAPAS.map(([capa, texto]) => ({
    capa,
    ...casilla(`capa-${capa}`, texto, (activo) => estado.cambiar({ capas: { ...estado.leer().capas, [capa]: activo } })),
  }));
  const comparada = casilla('vista-comparada', 'Sano vs. enfermo (V)', (vistaComparada) => estado.cambiar({ vistaComparada }));
  const preguntas = casilla('modo-preguntas-sim', 'Modo preguntas (P)', (modoPreguntas) => estado.cambiar({ modoPreguntas }));
  const resaltado = casilla('resaltado', 'Resaltar lo afectado (H)', (resaltado) => estado.cambiar({ resaltado }));
  const silencio = casilla('ambiente-silenciado', 'Silenciar (A)', (ambienteSilenciado) => estado.cambiar({ ambienteSilenciado }));

  const volumen = el('input', { type: 'range', min: '0', max: '1', step: '0.05', 'aria-label': 'Volumen del ambiente' });
  volumen.oninput = () => estado.cambiar({ volumenAmbiente: Number(volumen.value) });

  const calidad = el(
    'select',
    { 'aria-label': 'Calidad (Q)' },
    el('option', { value: 'alta' }, 'Alta'),
    el('option', { value: 'basica' }, 'Básica'),
  );
  // Elegir a mano desactiva el cambio automático (RNF-01).
  calidad.onchange = () => estado.cambiar({ calidad: calidad.value as Estado['calidad'], calidadManual: true });
  const notaCalidad = el('p', { className: 'nota' });

  const voz = el('select', { 'aria-label': 'Velocidad de la voz' }, ...VELOCIDADES_VOZ.map((v) => el('option', { value: String(v) }, v === 1 ? '1× (normal)' : textoVelocidadVoz(v))));
  voz.onchange = () => estado.cambiar({ velocidadVoz: Number(voz.value) });

  const grupo = (titulo: string, ...hijos: (Node | string)[]) =>
    el('fieldset', {}, el('legend', {}, titulo), ...hijos);

  const elemento = el(
    'div',
    { className: 'controles-laterales' },
    grupo('Capas', ...capas.map((c) => c.etiqueta)),
    grupo('Vista', comparada.etiqueta, resaltado.etiqueta, preguntas.etiqueta),
    grupo('Voz del narrador', el('label', { className: 'deslizador' }, 'Velocidad ', voz)),
    grupo('Ambiente', el('label', { className: 'deslizador' }, 'Volumen ', volumen), silencio.etiqueta),
    grupo('Calidad', el('label', { className: 'deslizador' }, 'Calidad (Q) ', calidad), notaCalidad),
  );

  const mostrar = (e: Readonly<Estado>) => {
    for (const c of capas) c.input.checked = e.capas[c.capa];
    comparada.input.checked = e.vistaComparada;
    preguntas.input.checked = e.modoPreguntas;
    resaltado.input.checked = e.resaltado;
    silencio.input.checked = e.ambienteSilenciado;
    volumen.value = String(e.volumenAmbiente);
    voz.value = String(e.velocidadVoz);
    volumen.disabled = e.ambienteSilenciado;
    calidad.value = e.vistaComparada ? 'basica' : e.calidad;
    calidad.disabled = e.vistaComparada;
    notaCalidad.textContent = e.vistaComparada
      ? 'Básica mientras la vista comparada está activa.'
      : e.calidadManual
        ? 'Elegida a mano.'
        : e.calidad === 'basica'
          ? 'Bajó sola para mantener la fluidez.'
          : 'Baja sola si la vista va lenta.';
  };
  mostrar(estado.leer());
  const quitar = estado.suscribir((e) => mostrar(e));
  return { elemento, quitar };
}
