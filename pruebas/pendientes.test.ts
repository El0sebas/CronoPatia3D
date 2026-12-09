import { describe, expect, test } from 'vitest';
import type { Enfermedad } from '../src/datos/tipos';
import { aGlobal, construirLinea, SEGUNDOS } from '../src/linea-tiempo/fases';
import { Reloj } from '../src/linea-tiempo/reloj';
import { ListaPendientes, type ElementoPendiente } from '../src/narrador/pendientes';
import datos from './ejemplo/enfermedades/ejemplo.json';

const base = () => structuredClone(datos) as unknown as Enfermedad;
const ANIO = SEGUNDOS.anio;
const nombre = (e: ElementoPendiente) => (e.tipo === 'pregunta' ? e.pregunta.id : e.tipo === 'narracion' ? e.narracion.id : `evento-${e.evento.sonido}`);

/** Recorre toda la enfermedad a la velocidad máxima de cada fase; narraciones y preguntas terminan al instante. */
function recorrer(enfermedad: Enfermedad, { modoPreguntas = false, narradorActivo = true } = {}) {
  const linea = construirLinea(enfermedad.fases);
  const activados: [string, number][] = [];
  let reloj!: Reloj;
  const lista = new ListaPendientes(enfermedad, linea, {
    modoPreguntas: () => modoPreguntas, narradorActivo: () => narradorActivo,
    alActivar: (e) => activados.push([nombre(e), reloj.tiempo]),
  });
  reloj = new Reloj(linea, lista);
  const maxima = () => { const f = linea.find((t) => reloj.tiempo < t.fin)?.fase; if (f) reloj.cambiarVelocidad(f.velocidades[f.velocidades.length - 1]); };
  maxima(); reloj.reproducir();
  for (let i = 0; i < 100000 && reloj.estado !== 'terminado'; i++) {
    if (reloj.estado === 'pausaNarracion' || reloj.estado === 'pausaPregunta') reloj.continuar();
    if (reloj.estado === 'pausaFase') { maxima(); reloj.reproducir(); }
    reloj.avanzar(1 / 60);
  }
  return { activados, linea, lista, reloj };
}

describe('lista de pendientes (T-25)', () => {
  test('CA-04: a la velocidad máxima cada narración suena una vez, en orden y en su momento exacto', () => {
    const enfermedad = base();
    const { activados, linea } = recorrer(enfermedad);
    expect(activados.filter(([n]) => n.startsWith('n'))).toEqual([['n1', 0], ['n2', aGlobal(linea, 'aguda', 0)]]);
  });

  test('CP-10: dos narraciones casi en el mismo momento suenan las dos, en orden', () => {
    const enfermedad = base();
    enfermedad.narraciones.splice(1, 0, { ...enfermedad.narraciones[0], id: 'n1b', momento: 0.0001 });
    expect(recorrer(enfermedad).activados.map(([n]) => n).filter((n) => n.startsWith('n'))).toEqual(['n1', 'n1b', 'n2']);
  });

  test('en el mismo momento: primero la pregunta y luego la narración; sin modo preguntas no aparece', () => {
    const enfermedad = base();
    enfermedad.narraciones.push({ ...enfermedad.narraciones[0], id: 'n-e2', momento: 20 });
    expect(recorrer(enfermedad, { modoPreguntas: true }).activados.map(([n]) => n)).toEqual(['n1', 'p1', 'n-e2', 'n2', 'evento-impacto']);
    expect(recorrer(enfermedad).activados.map(([n]) => n)).not.toContain('p1');
  });

  test('CP-06: con el narrador apagado las narraciones se activan (subtítulos) pero el reloj no espera', () => {
    const { activados, reloj } = recorrer(base(), { narradorActivo: false });
    expect(activados.map(([n]) => n)).toContain('n1');
    expect(reloj.estado).toBe('terminado');
  });

  test('CP-05: al saltar no suena nada intermedio y "repetir" da la última narración anterior', () => {
    const enfermedad = base();
    const linea = construirLinea(enfermedad.fases);
    const activados: string[] = [];
    const lista = new ListaPendientes(enfermedad, linea, { modoPreguntas: () => true, narradorActivo: () => true, alActivar: (e) => activados.push(nombre(e)) });
    const destino = aGlobal(linea, 'aguda', 0.5);
    lista.recalcular(destino);
    expect(lista.proximo(destino)).toBe(aGlobal(linea, 'aguda', 1)); // solo queda el evento posterior
    expect(lista.ultimaNarracion(destino)?.id).toBe('n2');
    expect(activados).toEqual([]);
  });

  test('CP-18: "repetir" en t = 0 sin narraciones anteriores no tiene qué repetir', () => {
    const enfermedad = base();
    const lista = new ListaPendientes(enfermedad, construirLinea(enfermedad.fases), { modoPreguntas: () => false, narradorActivo: () => true, alActivar: () => {} });
    expect(lista.ultimaNarracion(0)).toBeNull();
    expect(lista.proximo(0)).toBe(0);
  });

  test('reiniciar deja todo pendiente otra vez', () => {
    const { lista } = recorrer(base());
    lista.recalcular(0);
    expect(lista.proximo(0)).toBe(0);
    expect(lista.ultimaNarracion(10 * ANIO)).toBeNull();
  });

  test('preguntaEn: la pregunta de una etapa cuenta como pendiente hasta que se abre (el panel no adelanta la respuesta)', () => {
    const enfermedad = base();
    const linea = construirLinea(enfermedad.fases);
    const lista = new ListaPendientes(enfermedad, linea, { modoPreguntas: () => true, narradorActivo: () => true, alActivar: () => {} });
    const inicioE2 = aGlobal(linea, 'cronica', 20);
    expect(lista.preguntaEn(inicioE2)).toBe(true);
    expect(lista.preguntaEn(inicioE2 - 1)).toBe(false);
    expect(lista.activar(inicioE2)).toBe('pregunta');
    expect(lista.preguntaEn(inicioE2)).toBe(false);
    const sinModo = new ListaPendientes(enfermedad, linea, { modoPreguntas: () => false, narradorActivo: () => true, alActivar: () => {} });
    expect(sinModo.preguntaEn(inicioE2)).toBe(false);
  });
});
