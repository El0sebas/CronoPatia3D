import { describe, expect, test, vi } from 'vitest';
import type { Estructura, Etapa, HistoriasEnfermedad } from '../src/datos/tipos';
import { contextoDeParte } from '../src/escena/seleccion';
import { revisarHistorias } from '../src/datos/validar';
import type { EnfermedadCargada } from '../src/datos/cargador';
import {
  NOMBRES_CARA, NOMBRES_CICLO, NOMBRES_FONDO, NOMBRES_VER, POSES, articulaciones, duracionHistoria, fraseEn, historiaDe, horario,
  pasoEn, type Historia,
} from '../src/interfaz/vida-diaria';
import { ESPERA_VOZ_DIARIA, VozDiaria, type AudioSimple, type AvisosVozDiaria } from '../src/narrador/voz-diaria';

const DATOS = import.meta.glob<{ etapas: Etapa[] }>('../public/datos/enfermedades/*.json', { eager: true, import: 'default' });
const AUDIOS = new Set(Object.keys(import.meta.glob('../public/audio/*/dia-*.mp3')));
const enfermedad = (id: string) => DATOS[`../public/datos/enfermedades/${id}.json`];
const existsSync = (ruta: string) => AUDIOS.has(`../${ruta}`);
const HISTORIAS = import.meta.glob<HistoriasEnfermedad>('../public/datos/historias/*.json', { eager: true, import: 'default' });
const historias = (id: string) => HISTORIAS[`../public/datos/historias/${id}.json`];
const enfermedadesConHistorias = () => Object.keys(HISTORIAS).map((r) => r.split('/').pop()!.replace('.json', ''));
const etapasConHistoria = (id: string) => Object.keys(historias(id).etapas);
const IDS = ['aterosclerosis-iam', 'cancer-pulmon', 'diabetes-2', 'tuberculosis'];

describe('historias «En su día a día» (RF-19)', () => {
  test('cada etapa de las cuatro enfermedades tiene su historia, y no hay historias de etapas que no existen', () => {
    expect(enfermedadesConHistorias().sort()).toEqual(IDS);
    for (const id of IDS) expect(etapasConHistoria(id).sort()).toEqual(enfermedad(id).etapas.map((e) => e.id).sort());
  });

  test('el validador rechaza historias de etapas que no existen, sin texto o de más de 30 s', () => {
    const base = { enfermedad: enfermedad('tuberculosis') } as EnfermedadCargada;
    const personaje = historias('tuberculosis').personaje;
    const frase = (texto: string, hasta = 5) => ({ texto, desde: 0, hasta, pasos: [{}] });
    const malas = revisarHistorias({ ...base, historias: { personaje, etapas: { inventada: { fondo: 'parque', frases: [frase('Hola.')] }, contagio: { fondo: 'bus', frases: [frase(''), frase('Larga.', 31)] } } } });
    expect(malas.map((p) => p.regla)).toEqual(['referencia inexistente', 'campo obligatorio', 'límite de contenido']);
    expect(revisarHistorias({ ...base, historias: historias('tuberculosis') })).toEqual([]);
  });

  test('sin archivo de historias, la tarjeta solo muestra los síntomas', () => {
    expect(historiaDe(null, 'cualquiera')).toBeNull();
  });

  test('cada historia tiene su voz, con los tiempos de cada frase en orden y 30 s o menos (RN-10)', () => {
    for (const id of IDS)
      for (const etapa of etapasConHistoria(id)) {
        const { historia } = historiaDe(historias(id), etapa)!;
        expect(existsSync(`public/audio/${id}/dia-${etapa}.mp3`), `${id}/${etapa}`).toBe(true);
        let antes = -1;
        for (const f of historia.frases) {
          expect(f.hasta, `${id}/${etapa}: ${f.texto}`).toBeGreaterThan(f.desde);
          expect(f.desde).toBeGreaterThan(antes);
          antes = f.hasta;
        }
        expect(duracionHistoria(historia)).toBeLessThanOrEqual(30);
      }
  });

  test('todo lo que nombran los pasos existe en el dibujo', () => {
    for (const id of IDS)
      for (const etapa of etapasConHistoria(id)) {
        const { historia } = historiaDe(historias(id), etapa)!;
        expect(NOMBRES_FONDO.has(historia.fondo)).toBe(true);
        for (const paso of historia.frases.flatMap((f) => f.pasos)) {
          const donde = `${id}/${etapa}`;
          expect(POSES[paso.pose ?? 'parado'], `${donde} pose ${paso.pose}`).toBeDefined();
          if (paso.ciclo) expect(NOMBRES_CICLO.has(paso.ciclo), `${donde} ciclo ${paso.ciclo}`).toBe(true);
          if (paso.cara) expect(NOMBRES_CARA.has(paso.cara), `${donde} cara ${paso.cara}`).toBe(true);
          if (paso.fondo) expect(NOMBRES_FONDO.has(paso.fondo), `${donde} fondo ${paso.fondo}`).toBe(true);
          for (const v of paso.ver ?? []) expect(NOMBRES_VER.has(v), `${donde} ver ${v}`).toBe(true);
        }
      }
  });

  test('la animación sigue a la voz: cada frase reparte su tiempo entre sus pasos', () => {
    const h: Historia = {
      fondo: 'parque',
      frases: [
        { texto: 'Uno.', desde: 0, hasta: 1.8, pasos: [{ pose: 'parado' }, { pose: 'feliz', peso: 3 }] },
        { texto: 'Dos.', desde: 2, hasta: 4, pasos: [{ pose: 'sentado' }] },
      ],
    };
    expect(horario(h)).toEqual([{ ini: 0, fin: 2 }, { ini: 2, fin: 4.25 }]);
    expect([pasoEn(h, 0.4).paso.pose, pasoEn(h, 0.6).paso.pose, pasoEn(h, 3).paso.pose]).toEqual(['parado', 'feliz', 'sentado']);
    expect([fraseEn(h, 1.9), fraseEn(h, 2.1), fraseEn(h, 99)]).toEqual([0, 1, 1]);
  });

  test('sin tiempos (aún sin voz) estima el largo de cada frase por su texto', () => {
    const h: Historia = { fondo: 'parque', frases: [{ texto: 'x'.repeat(100), desde: 0, hasta: 0, pasos: [{}] }] };
    expect(horario(h)[0].fin).toBeCloseTo(7);
  });

  test('de pie, los pies tocan el suelo y la cabeza queda arriba de la cadera', () => {
    const j = articulaciones(POSES.parado, 100, 124 - POSES.parado.alto);
    expect(j.pieA[1]).toBeCloseTo(124);
    expect(j.cabeza[1]).toBeLessThan(j.cadera[1] - 30);
  });
});

describe('voz de la historia', () => {
  const falso = () => {
    const creados: (AudioSimple & { sonando: boolean })[] = [];
    let falla = false;
    const voz = new VozDiaria(() => {
      const a = {
        volume: 1, playbackRate: 1, duration: 8, currentTime: 0, onended: null as AudioSimple['onended'], sonando: false,
        play() { this.sonando = true; return falla ? Promise.reject(new Error('sin archivo')) : Promise.resolve(); },
        pause() { this.sonando = false; },
      };
      creados.push(a);
      return a;
    });
    const avisos: AvisosVozDiaria & { log: string[] } = { log: [], alEmpezar() { this.log.push('empieza'); }, alTerminar(m) { this.log.push(m); } };
    return { voz, creados, avisos, fallar: () => (falla = true) };
  };
  const libre = { libre: true, seguir: true, pausado: false };
  /** Reserva (el reloj espera) y, tras el respiro, habla. */
  const arrancar = (voz: VozDiaria, avisos: AvisosVozDiaria) => {
    voz.actualizar(0.016, libre, 1, 1, avisos);
    voz.actualizar(1, { libre: false, seguir: true, pausado: false }, 1, 1, avisos);
  };

  test('en cuanto no hay narración el reloj la espera (una etapa corta no se pasa), y habla tras un respiro', () => {
    const { voz, creados, avisos } = falso();
    voz.programar('dia-tos.mp3');
    voz.actualizar(0.016, { libre: false, seguir: false, pausado: false }, 0.5, 1.25, avisos); // narración
    expect(avisos.log).toEqual([]);
    voz.actualizar(0.016, libre, 0.5, 1.25, avisos);
    expect([avisos.log, creados.length, voz.hablando]).toEqual([['empieza'], 0, true]);
    const espera = { libre: false, seguir: true, pausado: false }; // el reloj ya espera
    voz.actualizar(ESPERA_VOZ_DIARIA / 2, espera, 0.5, 1.25, avisos);
    expect(creados).toHaveLength(0);
    voz.actualizar(ESPERA_VOZ_DIARIA, espera, 0.5, 1.25, avisos);
    expect([creados.length, creados[0].sonando, creados[0].volume, creados[0].playbackRate, avisos.log]).toEqual([1, true, 0.5, 1.25, ['empieza']]);
  });

  test('mientras el reloj la espera sigue hablando; si empieza una pregunta o se apaga el narrador, se corta y avisa', () => {
    const { voz, creados, avisos } = falso();
    voz.programar('a.mp3');
    arrancar(voz, avisos);
    voz.actualizar(1, { libre: false, seguir: true, pausado: false }, 1, 1, avisos); // el reloj está esperando
    expect(creados[0].sonando).toBe(true);
    voz.actualizar(1, { libre: false, seguir: false, pausado: false }, 1, 1, avisos);
    expect([creados[0].sonando, voz.hablando, avisos.log]).toEqual([false, false, ['empieza', 'corte']]);
  });

  test('se pausa con la pausa de la persona, sigue al reanudar y avisa al terminar', () => {
    const { voz, creados, avisos } = falso();
    voz.programar('a.mp3');
    arrancar(voz, avisos);
    voz.actualizar(0, { libre: false, seguir: true, pausado: true }, 1, 1, avisos);
    expect(creados[0].sonando).toBe(false);
    voz.actualizar(0, { libre: false, seguir: true, pausado: false }, 1, 1, avisos);
    expect(creados[0].sonando).toBe(true);
    creados[0].onended?.(new Event('ended'));
    expect([voz.hablando, avisos.log.at(-1)]).toEqual([false, 'fin']);
  });

  test('sin archivo avisa «fallo»; al cambiar de etapa se corta sin avisar; un salto la vuelve a empezar', async () => {
    const a = falso();
    a.fallar();
    a.voz.programar('no.mp3');
    arrancar(a.voz, a.avisos);
    await Promise.resolve();
    expect(a.avisos.log).toEqual(['empieza', 'fallo']);
    const b = falso();
    b.voz.programar('uno.mp3');
    arrancar(b.voz, b.avisos);
    b.voz.reiniciar();
    expect(b.voz.hablando).toBe(false);
    arrancar(b.voz, b.avisos);
    expect(b.creados).toHaveLength(2);
    b.voz.programar('dos.mp3');
    expect([b.voz.hablando, b.avisos.log]).toEqual([false, ['empieza', 'empieza']]);
    b.voz.cancelar(); // cerrar la tarjeta antes de que empiece: ya no habla
    arrancar(b.voz, b.avisos);
    expect(b.creados).toHaveLength(2);
  });
});

test('la tarjeta de una parte cuenta qué le pasa ahora solo con datos de la etapa', () => {
  const etapa = (nombre: string, estructuras: string[]) => ({ id: nombre, nombre, descripcion: 'Lo que pasa.', sintomas: [], nivelSintomas: 'ninguno', estructuras }) as unknown as Etapa;
  const corazon = { id: 'corazon', nombre: 'Corazón', descripcion: 'Bombea sangre.' } as Estructura;
  const placa = etapa('Etapa', ['corazon']);
  const otra = etapa('Otra', []);
  expect(contextoDeParte(corazon, placa, [placa, otra])).toEqual({ afectada: true, ahora: 'Lo que pasa.', etapa: 'Etapa', otras: [] });
  expect(contextoDeParte(corazon, otra, [placa, otra])).toEqual({ afectada: false, ahora: null, etapa: 'Otra', otras: ['Etapa'] });
  vi.restoreAllMocks();
});
