import { describe, expect, test } from 'vitest';
import type { EnfermedadCargada } from '../src/datos/cargador';
import { revisarCampos, revisarCitas, revisarLimites, revisarReferencias, revisarTiempos } from '../src/datos/validar';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';
import estructuras from './ejemplo/estructuras.json';
import glosario from './ejemplo/glosario.json';

/** Copia nueva del ejemplo en cada prueba, para romperla sin afectar a las demás. */
const ejemplo = (): EnfermedadCargada => structuredClone({ enfermedad, estructuras, glosario }) as unknown as EnfermedadCargada;

describe('validador: campos obligatorios (T-13)', () => {
  test('el ejemplo completo no tiene problemas', () => {
    expect(revisarCampos(ejemplo())).toEqual([]);
  });

  test('un campo faltante dice el elemento y el campo', () => {
    const datos = ejemplo();
    delete (datos.enfermedad.etapas[1] as Partial<(typeof datos.enfermedad.etapas)[1]>).descripcion;
    delete (datos.estructuras.estructuras[0] as Partial<(typeof datos.estructuras.estructuras)[0]>).capa;
    delete (datos.enfermedad.etapas[0].citas[2] as Partial<(typeof datos.enfermedad.etapas)[0]['citas'][2]>).fragmento;
    expect(revisarCampos(datos)).toEqual([
      { elemento: 'Etapa e1, cita 3', regla: 'campo obligatorio', detalle: 'falta el campo fragmento' },
      { elemento: 'Etapa e2', regla: 'campo obligatorio', detalle: 'falta el campo descripcion' },
      { elemento: 'Estructura nodo_a', regla: 'campo obligatorio', detalle: 'falta el campo capa' },
    ]);
  });

  test('una lista principal que falta se informa en la enfermedad', () => {
    const datos = ejemplo();
    delete (datos.enfermedad as Partial<typeof datos.enfermedad>).fases;
    expect(revisarCampos(datos)).toContainEqual({ elemento: 'Enfermedad ejemplo', regla: 'campo obligatorio', detalle: 'falta el campo fases' });
  });
});

describe('validador: reglas de tiempo (T-14)', () => {
  const detalles = (datos: EnfermedadCargada) => revisarTiempos(datos).map((p) => `${p.elemento}: ${p.detalle}`);

  test('el ejemplo no tiene problemas de tiempo', () => {
    expect(revisarTiempos(ejemplo())).toEqual([]);
  });

  test('detecta hueco y solape entre etapas', () => {
    const conHueco = ejemplo();
    conHueco.enfermedad.etapas[1].inicio = 25;
    expect(detalles(conHueco)).toContain('Etapa e2: hueco: empieza en 25 y la anterior termina en 20');
    const conSolape = ejemplo();
    conSolape.enfermedad.etapas[1].inicio = 15;
    expect(detalles(conSolape)).toContain('Etapa e2: solape: empieza en 15 y la anterior termina en 20');
  });

  test('detecta etapas y momentos fuera de su fase, y huecos al final', () => {
    const datos = ejemplo();
    datos.enfermedad.etapas[1].fin = 50;
    datos.enfermedad.narraciones[0].momento = 99;
    expect(detalles(datos)).toEqual(expect.arrayContaining([
      'Etapa e2: termina en 50, fuera de su fase (dura 40)',
      'Narración n1: el momento 99 está fuera de su fase (0 a 40)',
    ]));
    const corta = ejemplo();
    corta.enfermedad.etapas[1].fin = 30;
    expect(detalles(corta)).toContain('Fase cronica: hueco al final: las etapas terminan en 30 y la fase dura 40');
  });

  test('detecta fases sin velocidades y unidades inválidas', () => {
    const datos = ejemplo();
    datos.enfermedad.fases[0].velocidades = [];
    (datos.enfermedad.fases[1] as { unidad: string }).unidad = 'años';
    expect(detalles(datos)).toEqual(expect.arrayContaining(['Fase cronica: no tiene velocidades', 'Fase aguda: unidad inválida: años']));
  });

  test('detecta etapas fuera del orden de las fases', () => {
    const datos = ejemplo();
    datos.enfermedad.etapas = [datos.enfermedad.etapas[2], datos.enfermedad.etapas[0], datos.enfermedad.etapas[1]];
    expect(detalles(datos)).toContain('Etapa e1: está fuera del orden de las fases');
  });
});

describe('validador: citas y versiones (T-15)', () => {
  test('en desarrollo el ejemplo sin verificar se acepta', () => {
    expect(revisarCitas(ejemplo(), 'desarrollo')).toEqual([]);
  });

  test('en la versión publicada cada cita sin verificar se rechaza', () => {
    const problemas = revisarCitas(ejemplo(), 'publicada');
    expect(problemas).toHaveLength(24); // 18 en etapas, 2 en la pregunta, 1 en el diagnóstico, 2 en estructuras y 1 en el glosario
    expect(problemas.every((p) => p.regla === 'cita sin verificar')).toBe(true);
  });

  test('en la versión publicada, un término sin verificar que su panel no usa no impide cargarla', () => {
    const datos = ejemplo();
    const todas = [datos.enfermedad.diagnostico.citas, ...datos.enfermedad.etapas.map((e) => e.citas), ...datos.enfermedad.preguntas.map((p) => p.citas),
      ...datos.estructuras.estructuras.map((e) => e.citas), ...datos.glosario.terminos.map((t) => t.citas)].flat();
    for (const c of todas) c.verificada = true;
    const nuevo = { ...structuredClone(datos.glosario.terminos[0]), id: 'otro', termino: 'palabra de otra enfermedad', variantes: [] };
    nuevo.citas = nuevo.citas.map((c) => ({ ...c, verificada: false }));
    datos.glosario.terminos.push(nuevo);
    expect(revisarCitas(datos, 'publicada')).toEqual([]);
    datos.enfermedad.etapas[0].descripcion += ' Aquí aparece la palabra de otra enfermedad.';
    expect(revisarCitas(datos, 'publicada').map((p) => p.elemento)).toEqual(['Término otro']);
  });

  test('con todo verificado, la versión publicada lo acepta', () => {
    const datos = ejemplo();
    const todas = [datos.enfermedad.diagnostico.citas, ...datos.enfermedad.etapas.map((e) => e.citas), ...datos.enfermedad.preguntas.map((p) => p.citas),
      ...datos.estructuras.estructuras.map((e) => e.citas), ...datos.glosario.terminos.map((t) => t.citas)].flat();
    for (const c of todas) c.verificada = true;
    expect(revisarCitas(datos, 'publicada')).toEqual([]);
  });

  test('una bienvenida sin cita se rechaza', () => {
    const datos = ejemplo();
    datos.enfermedad.presentacion = { queEs: 'Qué es.', citas: [] };
    expect(revisarCitas(datos, 'desarrollo')).toEqual([{ elemento: 'Bienvenida', regla: 'cita', detalle: 'falta una cita para presentacion' }]);
  });

  test('un síntoma sin cita y una fuente inexistente se rechazan', () => {
    const datos = ejemplo();
    datos.enfermedad.etapas[1].citas = datos.enfermedad.etapas[1].citas.filter((c) => c.campo !== 'sintomas');
    datos.glosario.terminos[0].citas[0].fuente = 'no-existe';
    expect(revisarCitas(datos, 'desarrollo')).toEqual([
      { elemento: 'Etapa e2', regla: 'cita', detalle: 'falta una cita para sintomas' },
      { elemento: 'Término lesion', regla: 'cita', detalle: 'la cita 1 usa la fuente no-existe, que no existe' },
    ]);
  });
});

describe('validador: referencias y rangos (T-16)', () => {
  const detalles = (datos: EnfermedadCargada) => revisarReferencias(datos).map((p) => `${p.elemento}: ${p.detalle}`);

  test('el ejemplo no tiene referencias rotas', () => {
    expect(revisarReferencias(ejemplo())).toEqual([]);
  });

  test('detecta referencias a cosas que no existen', () => {
    const d = ejemplo();
    d.enfermedad.etapas[1].estructuras = ['no_existe'];
    d.enfermedad.etapas[1].estadoVisual = { fantasma: 0.5 };
    d.enfermedad.eventosSonoros[0].sonido = 'trueno';
    d.enfermedad.preguntas[0].correcta = 3;
    d.enfermedad.niveles[1].ambiente = ['silbido'];
    d.enfermedad.efectos[4].frecuencia = 'latido.velocidad';
    expect(detalles(d)).toEqual(expect.arrayContaining([
      'Etapa e2: la estructura no_existe no está en el catálogo',
      'Etapa e2: la clave visual fantasma no es ningún efecto',
      'Evento sonoro 1: el sonido trueno no existe',
      'Pregunta p1: la opción correcta 3 no existe',
      'Nivel tejido: el sonido silbido no existe',
      'Efecto latido: el sonido latido no tiene el parámetro velocidad',
    ]));
  });

  test('detecta valores fuera de rango', () => {
    const d = ejemplo();
    d.enfermedad.etapas[2].estadoVisual.crecer = 1.4;
    d.enfermedad.etapas[2].estadoSonoro['latido.ritmo'] = 250;
    d.enfermedad.sonidos[2].parametros.ritmo = 3;
    expect(detalles(d)).toEqual(expect.arrayContaining([
      'Etapa e3: crecer = 1.4 está fuera de 0–1',
      'Etapa e3: latido.ritmo = 250 está fuera de 40–180',
      'Sonido respiracion: ritmo = 3 está fuera de 8–40',
    ]));
  });

  test('detecta un encuadre en un nivel no disponible en esa etapa', () => {
    const d = ejemplo();
    d.enfermedad.narraciones[0].camara = { nivel: 'tejido', posicion: [0, 0, 3], objetivo: [0, 0, 0] };
    expect(detalles(d)).toContain('Narración n1: su encuadre usa el nivel tejido, que no está disponible en la etapa e1');
  });
});

describe('validador: límites de contenido (T-17)', () => {
  const detalles = (datos: EnfermedadCargada) => revisarLimites(datos).map((p) => `${p.elemento}: ${p.detalle}`);
  const texto = (n: number) => Array.from({ length: n }, () => 'palabra').join(' ');

  test('el ejemplo respeta los límites', () => {
    expect(revisarLimites(ejemplo())).toEqual([]);
  });

  test('detecta textos demasiado largos', () => {
    const d = ejemplo();
    d.enfermedad.etapas[0].descripcion = texto(66);
    d.enfermedad.preguntas[0].explicacion = texto(31);
    d.glosario.terminos[0].definicion = texto(26);
    d.estructuras.estructuras[0].descripcion = texto(31);
    expect(detalles(d)).toEqual([
      'Etapa e1: la descripción tiene 66 palabras (máximo 65)',
      'Estructura nodo_a: la descripción tiene 31 palabras (máximo 30)',
      'Término lesion: la definición tiene 26 palabras (máximo 25)',
      'Pregunta p1: la explicación tiene 31 palabras (máximo 30)',
    ]);
  });

  test('detecta reglas de preguntas, narraciones y diagnóstico', () => {
    const d = ejemplo();
    d.enfermedad.preguntas.push({ ...d.enfermedad.preguntas[0], id: 'p2', opciones: ['solo una'], correcta: 0 });
    d.enfermedad.preguntas.push({ ...d.enfermedad.preguntas[0], id: 'p3', etapa: 'e1' });
    d.enfermedad.narraciones[0].subtitulos[1] = { desde: 2, hasta: 31, texto: 'larga' };
    d.enfermedad.diagnostico.hasta = d.enfermedad.diagnostico.desde;
    expect(detalles(d)).toEqual(expect.arrayContaining([
      'Pregunta p2: tiene 1 opciones (deben ser 2 o 3)',
      'Pregunta p3: la primera etapa no puede tener pregunta',
      'Etapa e2: tiene 2 preguntas (máximo una)',
      'Narración n1: el subtítulo 2 está fuera de orden o se solapa',
      'Narración n1: dura 31 s (máximo 30)',
      'Diagnóstico: debe ser un rango, no un momento exacto (RN-14)',
    ]));
  });

  test('la bienvenida respeta sus límites y su voz dura ≤ 30 s', () => {
    const d = ejemplo();
    d.enfermedad.presentacion = { queEs: texto(46), paraImaginar: texto(31), subtitulos: [{ desde: 0, hasta: 31, texto: 'hola' }], citas: [] };
    expect(detalles(d)).toEqual([
      'Bienvenida: «qué es» tiene 46 palabras (máximo 45)',
      'Bienvenida: «para imaginarla» tiene 31 palabras (máximo 30)',
      'Bienvenida: dura 31 s (máximo 30)',
    ]);
  });
});
