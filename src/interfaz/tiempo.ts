import type { Velocidad } from '../datos/tipos';
import { aCursor, tramoEn, type Linea } from '../linea-tiempo/fases';
import type { EstadoReloj } from '../linea-tiempo/reloj';
import { el } from './dom';
import { conIcono, type NombreIcono } from './iconos';
import { nombreUnidad, textoCambioEscala, textoTiempo, textoVelocidad } from './textos';

export interface AccionesTiempo {
  reproducirOPausar(): void;
  reiniciar(): void;
  etapaAnterior(): void;
  etapaSiguiente(): void;
  irACursor(posicion: number): void;
  cambiarVelocidad(v: Velocidad): void;
  volverAlMenu(): void;
}

export interface VistaTiempo {
  estado: EstadoReloj;
  tiempo: number;
  velocidad: Velocidad;
}

const mismaVelocidad = (a: Velocidad, b: Velocidad) => a.valor === b.valor && a.unidad === b.unidad;

/** Reproducir, pausar, reiniciar, etapas, cursor por tramos y velocidad (RF-04, RF-05, RN-04). */
/** `extra` va en la fila de botones, antes de "Curso típico" (los controles del narrador). */
export function controlesTiempo(linea: Linea, a: AccionesTiempo, extra?: HTMLElement) {
  const boton = (texto: string, accion: () => void, etiqueta = texto, imagen?: NombreIcono, soloIcono = false) => {
    const b = el('button', { type: 'button', 'aria-label': etiqueta }, ...(imagen ? conIcono(imagen, texto, soloIcono) : [texto]));
    if (soloIcono) b.title = texto; // el nombre aparece al pasar el ratón
    b.onclick = accion;
    return b;
  };
  const reproducir = boton('Reproducir', a.reproducirOPausar, 'Reproducir', 'reproducir');
  reproducir.classList.add('principal');
  const reloj = el('span', { className: 'reloj-texto' });
  const velocidad = el('select', { 'aria-label': 'Velocidad' });
  velocidad.onchange = () => a.cambiarVelocidad(JSON.parse(velocidad.value) as Velocidad);

  // Cada fase ocupa un tramo del mismo ancho, rotulado con su unidad (spec §8).
  const cursor = el('input', { type: 'range', min: '0', max: '1', step: '0.0001', value: '0', 'aria-label': 'Momento de la enfermedad', 'data-cursor-tiempo': '' });
  let arrastrando = false;
  cursor.onpointerdown = () => (arrastrando = true);
  cursor.onpointerup = () => (arrastrando = false);
  cursor.oninput = () => a.irACursor(Number(cursor.value));
  cursor.onkeydown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); // 1 % del tramo por pulsación (spec §10)
    const paso = 0.01 / linea.length;
    a.irACursor(Math.min(Math.max(Number(cursor.value) + (e.key === 'ArrowRight' ? paso : -paso), 0), 1));
  };
  const rotulos = el(
    'div',
    { className: 'tramos', 'aria-hidden': 'true' },
    ...linea.map((t) => el('span', {}, `${t.fase.nombre} (${nombreUnidad(t.fase.unidad)})`)),
  );
  const medidor = el('div', { className: 'ranura-medidor' });
  const avisoEscala = el('p', { className: 'aviso-escala', role: 'status', hidden: true });
  const final = el(
    'div',
    { className: 'final', role: 'status', hidden: true },
    el('strong', {}, '¡Llegaste al final del viaje!'),
    ' ',
    boton('Ver otra vez', a.reiniciar, 'Ver otra vez', 'reiniciar'),
    boton('Elegir otra enfermedad', a.volverAlMenu, 'Elegir otra enfermedad', 'casa'),
  );
  const elemento = el(
    'section',
    { className: 'tiempo', 'aria-label': 'Línea de tiempo' },
    el(
      'div',
      { className: 'botones' },
      boton('Desde el principio', a.reiniciar, 'Reiniciar', 'reiniciar', true),
      boton('Etapa anterior', a.etapaAnterior, 'Etapa anterior', 'anterior', true),
      reproducir,
      boton('Etapa siguiente', a.etapaSiguiente, 'Etapa siguiente', 'siguiente', true),
      reloj,
      el('label', { className: 'velocidad' }, 'Velocidad ', velocidad),
      extra,
    ),
    el('div', { className: 'cursor' }, el('span', { className: 'curso-tipico' }, 'Curso típico: los tiempos varían entre personas'), rotulos, cursor, medidor),
    avisoEscala,
    final,
  );

  let faseMostrada = -1;
  const previo = { reloj: '', boton: '', aviso: '', final: false, velocidad: '' };
  return {
    elemento,
    cursor,
    /** Donde el medidor de síntomas (T-51) se dibuja, bajo el cursor. */
    medidor,
    actualizar(v: VistaTiempo) {
      const tramo = tramoEn(linea, v.tiempo);
      if (tramo.orden !== faseMostrada) {
        faseMostrada = tramo.orden;
        velocidad.replaceChildren(...tramo.fase.velocidades.map((x) => el('option', { value: JSON.stringify(x) }, textoVelocidad(x))));
      }
      const elegida = JSON.stringify(tramo.fase.velocidades.find((x) => mismaVelocidad(x, v.velocidad)) ?? v.velocidad);
      if (elegida !== previo.velocidad) velocidad.value = previo.velocidad = elegida;
      const texto = textoTiempo(linea, v.tiempo);
      if (texto !== previo.reloj) reloj.textContent = previo.reloj = texto;
      const reproduciendo = !['detenido', 'pausaUsuario', 'pausaFase', 'terminado'].includes(v.estado);
      const textoBoton = reproduciendo ? 'Pausar' : 'Reproducir';
      if (textoBoton !== previo.boton) {
        reproducir.replaceChildren(...conIcono(reproduciendo ? 'pausar' : 'reproducir', (previo.boton = textoBoton)));
        reproducir.setAttribute('aria-label', textoBoton);
      }
      const aviso = v.estado === 'pausaFase' ? textoCambioEscala(v.velocidad) : '';
      if (aviso !== previo.aviso) {
        avisoEscala.textContent = previo.aviso = aviso;
        avisoEscala.hidden = !aviso;
      }
      const terminado = v.estado === 'terminado';
      if (terminado !== previo.final) final.hidden = !(previo.final = terminado);
      if (!arrastrando) cursor.value = String(aCursor(linea, v.tiempo));
    },
  };
}
