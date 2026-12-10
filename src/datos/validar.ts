import type { EnfermedadCargada } from './cargador';
import type { CampoMedico, CatalogoEstructuras, Cita, Enfermedad, Fuente, Glosario, Subtitulo } from './tipos';

/** Un problema en los datos: qué elemento, qué regla y el detalle (spec §13). */
export interface ProblemaDatos {
  elemento: string;
  regla: string;
  detalle: string;
}

type Objeto = Record<string, unknown>;

const OBLIGATORIOS: Record<string, string[]> = {
  enfermedad: ['id', 'nombre', 'estructuras', 'diagnostico', 'niveles', 'efectos', 'sonidos', 'fases', 'etapas', 'narraciones', 'preguntas', 'eventosSonoros', 'fuentes'],
  diagnostico: ['fase', 'desde', 'hasta', 'citas'],
  nivel: ['id', 'modelos', 'camara', 'capasIniciales', 'etapas', 'ambiente'],
  efecto: ['clave', 'nodo', 'tipo'],
  sonido: ['id', 'tipo', 'parametros'],
  fase: ['id', 'nombre', 'unidad', 'duracion', 'velocidades', 'velocidadInicial'],
  etapa: ['id', 'fase', 'inicio', 'fin', 'nombre', 'descripcion', 'rango', 'sintomas', 'nivelSintomas', 'condicional', 'estructuras', 'estadoVisual', 'estadoSonoro', 'citas'],
  narracion: ['id', 'fase', 'momento', 'audio', 'subtitulos'],
  subtitulo: ['desde', 'hasta', 'texto'],
  pregunta: ['id', 'etapa', 'enunciado', 'opciones', 'correcta', 'explicacion', 'citas'],
  evento: ['fase', 'momento', 'sonido'],
  fuente: ['id', 'tipo', 'cita', 'anio', 'url', 'consultada'],
  cita: ['campo', 'fuente', 'ubicacion', 'fragmento', 'verificada'],
  estructura: ['id', 'nombreOriginal', 'nombre', 'capa', 'descripcion', 'citas'],
  termino: ['id', 'termino', 'variantes', 'definicion', 'citas'],
};

const lista = (valor: unknown): Objeto[] => (Array.isArray(valor) ? (valor as Objeto[]) : []);

/** T-13: cada elemento tiene sus campos obligatorios. */
export function revisarCampos({ enfermedad, estructuras, glosario }: EnfermedadCargada): ProblemaDatos[] {
  const problemas: ProblemaDatos[] = [];
  const revisar = (tipo: string, nombre: string, objeto: unknown) => {
    const o = (objeto ?? {}) as Objeto;
    for (const campo of OBLIGATORIOS[tipo]) {
      if (o[campo] === undefined) problemas.push({ elemento: nombre, regla: 'campo obligatorio', detalle: `falta el campo ${campo}` });
    }
    for (const [i, cita] of lista(o.citas).entries()) revisar('cita', `${nombre}, cita ${i + 1}`, cita);
  };
  const e = enfermedad as unknown as Objeto;
  revisar('enfermedad', `Enfermedad ${e.id ?? '(sin id)'}`, e);
  if (e.diagnostico) revisar('diagnostico', 'Diagnóstico', e.diagnostico);
  const grupos: [string, string, string][] = [
    ['niveles', 'nivel', 'Nivel'], ['efectos', 'efecto', 'Efecto'], ['sonidos', 'sonido', 'Sonido'], ['fases', 'fase', 'Fase'],
    ['etapas', 'etapa', 'Etapa'], ['narraciones', 'narracion', 'Narración'], ['preguntas', 'pregunta', 'Pregunta'],
    ['eventosSonoros', 'evento', 'Evento sonoro'], ['fuentes', 'fuente', 'Fuente'],
  ];
  for (const [clave, tipo, etiqueta] of grupos) {
    for (const [i, o] of lista(e[clave]).entries()) revisar(tipo, `${etiqueta} ${o.id ?? o.clave ?? i + 1}`, o);
  }
  for (const n of lista(e.narraciones)) {
    for (const [i, s] of lista(n.subtitulos).entries()) revisar('subtitulo', `Narración ${n.id}, subtítulo ${i + 1}`, s);
  }
  for (const o of lista(estructuras?.estructuras)) revisar('estructura', `Estructura ${o.id ?? '(sin id)'}`, o);
  for (const o of lista(glosario?.terminos)) revisar('termino', `Término ${o.id ?? '(sin id)'}`, o);
  for (const o of [...lista(estructuras?.fuentes), ...lista(glosario?.fuentes)]) revisar('fuente', `Fuente ${o.id ?? '(sin id)'}`, o);
  return problemas;
}

const UNIDADES = ['segundo', 'minuto', 'hora', 'dia', 'semana', 'mes', 'anio'];

/** T-14: reglas de tiempo (RN-01, RN-03, spec §8). */
export function revisarTiempos({ enfermedad }: EnfermedadCargada): ProblemaDatos[] {
  const problemas: ProblemaDatos[] = [];
  const mal = (elemento: string, detalle: string) => problemas.push({ elemento, regla: 'tiempo', detalle });
  const fases = new Map(enfermedad.fases.map((f, i) => [f.id, { fase: f, orden: i }]));

  for (const f of enfermedad.fases) {
    if (!UNIDADES.includes(f.unidad)) mal(`Fase ${f.id}`, `unidad inválida: ${f.unidad}`);
    if (!f.velocidades.length) mal(`Fase ${f.id}`, 'no tiene velocidades');
    for (const v of [...f.velocidades, f.velocidadInicial]) {
      if (!UNIDADES.includes(v.unidad)) mal(`Fase ${f.id}`, `unidad de velocidad inválida: ${v.unidad}`);
    }
  }

  // Las etapas van en el orden de las fases y cada fase se cubre de 0 a su duración, sin huecos ni solapes.
  const finDeFase = new Map<string, number>();
  let ordenAnterior = -1;
  for (const e of enfermedad.etapas) {
    const f = fases.get(e.fase);
    if (!f) continue; // la referencia rota la informa T-16
    if (f.orden < ordenAnterior) mal(`Etapa ${e.id}`, 'está fuera del orden de las fases');
    ordenAnterior = f.orden;
    const esperado = finDeFase.get(e.fase) ?? 0;
    if (e.inicio > esperado) mal(`Etapa ${e.id}`, `hueco: empieza en ${e.inicio} y la anterior termina en ${esperado}`);
    if (e.inicio < esperado) mal(`Etapa ${e.id}`, `solape: empieza en ${e.inicio} y la anterior termina en ${esperado}`);
    if (e.fin <= e.inicio) mal(`Etapa ${e.id}`, 'termina antes de empezar');
    if (e.fin > f.fase.duracion) mal(`Etapa ${e.id}`, `termina en ${e.fin}, fuera de su fase (dura ${f.fase.duracion})`);
    finDeFase.set(e.fase, e.fin);
  }
  for (const [id, fin] of finDeFase) {
    const duracion = fases.get(id)!.fase.duracion;
    if (fin < duracion) mal(`Fase ${id}`, `hueco al final: las etapas terminan en ${fin} y la fase dura ${duracion}`);
  }

  const momentos: [string, string, number][] = [
    ...enfermedad.narraciones.map((n): [string, string, number] => [`Narración ${n.id}`, n.fase, n.momento]),
    ...enfermedad.eventosSonoros.map((ev, i): [string, string, number] => [`Evento sonoro ${i + 1}`, ev.fase, ev.momento]),
    ['Diagnóstico', enfermedad.diagnostico.fase, enfermedad.diagnostico.desde],
    ['Diagnóstico', enfermedad.diagnostico.fase, enfermedad.diagnostico.hasta],
  ];
  for (const [elemento, fase, momento] of momentos) {
    const f = fases.get(fase);
    if (f && (momento < 0 || momento > f.fase.duracion)) mal(elemento, `el momento ${momento} está fuera de su fase (0 a ${f.fase.duracion})`);
  }
  if (enfermedad.diagnostico.hasta < enfermedad.diagnostico.desde) mal('Diagnóstico', 'el rango termina antes de empezar');
  return problemas;
}

export type Version = 'desarrollo' | 'publicada';

/** T-15: cada dato médico tiene su cita, cada cita su fuente y, en la versión publicada, todas verificadas (RN-02, RF-11). */
export function revisarCitas({ enfermedad, estructuras, glosario }: EnfermedadCargada, version: Version): ProblemaDatos[] {
  const problemas: ProblemaDatos[] = [];
  const revisar = (elemento: string, citas: Cita[], campos: CampoMedico[], fuentes: Fuente[]) => {
    const ids = new Set(fuentes.map((f) => f.id));
    for (const campo of campos) {
      if (!citas.some((c) => c.campo === campo)) problemas.push({ elemento, regla: 'cita', detalle: `falta una cita para ${campo}` });
    }
    for (const [i, c] of citas.entries()) {
      if (!ids.has(c.fuente)) problemas.push({ elemento, regla: 'cita', detalle: `la cita ${i + 1} usa la fuente ${c.fuente}, que no existe` });
      if (version === 'publicada' && !c.verificada) problemas.push({ elemento, regla: 'cita sin verificar', detalle: `la cita ${i + 1} (${c.campo}) no está verificada` });
    }
  };
  const CAMPOS_ETAPA: CampoMedico[] = ['descripcion', 'tiempos', 'rango', 'sintomas', 'nivelSintomas', 'condicional'];
  revisar('Diagnóstico', enfermedad.diagnostico.citas, ['diagnostico'], enfermedad.fuentes);
  if (enfermedad.presentacion) revisar('Bienvenida', enfermedad.presentacion.citas, ['presentacion'], enfermedad.fuentes);
  for (const e of enfermedad.etapas) revisar(`Etapa ${e.id}`, e.citas, CAMPOS_ETAPA, enfermedad.fuentes);
  for (const p of enfermedad.preguntas) revisar(`Pregunta ${p.id}`, p.citas, ['correcta', 'explicacion'], enfermedad.fuentes);
  for (const e of estructuras.estructuras) revisar(`Estructura ${e.id}`, e.citas, ['descripcion'], estructuras.fuentes);
  for (const t of terminosQueMuestra(glosario.terminos, enfermedad, version)) revisar(`Término ${t.id}`, t.citas, ['definicion'], glosario.fuentes);
  return problemas;
}

/**
 * El glosario es común a todas las enfermedades: en la versión publicada, cada una exige verificados solo los términos
 * que aparecen en su panel (los únicos que muestra, RF-15). Así, un término nuevo de otra enfermedad todavía en
 * preparación no impide cargar las ya publicadas. En desarrollo, y al revisar el catálogo solo, se revisan todos.
 */
function terminosQueMuestra(terminos: Glosario['terminos'], enfermedad: Enfermedad, version: Version) {
  if (version !== 'publicada' || !enfermedad.etapas?.length) return terminos;
  const panel = enfermedad.etapas
    .flatMap((e) => [e.nombre, e.descripcion, ...e.sintomas])
    .join(' ')
    .toLowerCase();
  return terminos.filter((t) => [t.termino, ...(t.variantes ?? [])].some((v) => panel.includes(v.toLowerCase())));
}

/** Rango válido de cada parámetro, por tipo de sonido (plan §8). */
const PARAMETROS_SONIDO: Record<string, Record<string, [number, number]>> = {
  latido: { ritmo: [40, 180], volumen: [0, 1] },
  flujo: { intensidad: [0, 1], volumen: [0, 1] },
  respiracion: { ritmo: [8, 40], volumen: [0, 1] },
  impacto: { intensidad: [0, 1], volumen: [0, 1] },
  zumbido: { tono: [40, 200], volumen: [0, 1] },
};
const TIPOS_EFECTO = ['morph', 'opacidad', 'color', 'escala', 'animacion', 'particulas'];
const NIVELES = ['cuerpo', 'organo', 'tejido'];

/**
 * T-16: referencias y rangos (spec §13). Los nodos, clips y caminos del GLB
 * se revisan al cargar el modelo, en la escena.
 */
export function revisarReferencias({ enfermedad: e, estructuras }: EnfermedadCargada): ProblemaDatos[] {
  const problemas: ProblemaDatos[] = [];
  const mal = (elemento: string, detalle: string) => problemas.push({ elemento, regla: 'referencia o rango', detalle });
  const ids = (xs: { id: string }[]) => new Set(xs.map((x) => x.id));
  const fases = ids(e.fases), etapas = ids(e.etapas), catalogo = ids(estructuras.estructuras);
  const claves = new Set(e.efectos.map((x) => x.clave));
  const sonidos = new Map(e.sonidos.map((s) => [s.id, s.tipo]));
  const niveles = new Map(e.niveles.map((n) => [n.id, n]));

  /** "latido.ritmo" → rango, o un detalle de error. */
  const parametro = (ref: string): [number, number] | string => {
    const [id, param] = ref.split('.');
    const tipo = sonidos.get(id);
    if (!tipo) return `el sonido ${id} no existe`;
    return PARAMETROS_SONIDO[tipo]?.[param] ?? `el sonido ${id} no tiene el parámetro ${param}`;
  };
  const enRango = (elemento: string, nombre: string, valor: number, [min, max]: [number, number]) => {
    if (valor < min || valor > max) mal(elemento, `${nombre} = ${valor} está fuera de ${min}–${max}`);
  };

  for (const id of e.estructuras) if (!catalogo.has(id)) mal(`Enfermedad ${e.id}`, `la estructura ${id} no está en el catálogo`);
  for (const f of e.efectos) {
    if (!TIPOS_EFECTO.includes(f.tipo)) mal(`Efecto ${f.clave}`, `tipo inválido: ${f.tipo}`);
    for (const ref of [f.frecuencia, f.parametros?.velocidad]) {
      if (typeof ref === 'string') { const r = parametro(ref); if (typeof r === 'string') mal(`Efecto ${f.clave}`, r); }
    }
  }
  for (const s of e.sonidos) {
    const rangos = PARAMETROS_SONIDO[s.tipo];
    if (!rangos) { mal(`Sonido ${s.id}`, `tipo inválido: ${s.tipo}`); continue; }
    for (const [param, valor] of Object.entries(s.parametros)) {
      if (rangos[param]) enRango(`Sonido ${s.id}`, param, valor, rangos[param]);
      else mal(`Sonido ${s.id}`, `no tiene el parámetro ${param}`);
    }
  }
  for (const n of e.niveles) {
    if (!NIVELES.includes(n.id)) mal(`Nivel ${n.id}`, 'id inválido');
    for (const id of n.etapas) if (!etapas.has(id)) mal(`Nivel ${n.id}`, `la etapa ${id} no existe`);
    for (const id of n.ambiente) if (!sonidos.has(id)) mal(`Nivel ${n.id}`, `el sonido ${id} no existe`);
  }
  for (const et of e.etapas) {
    const el = `Etapa ${et.id}`;
    if (!fases.has(et.fase)) mal(el, `la fase ${et.fase} no existe`);
    for (const id of et.estructuras) if (!catalogo.has(id)) mal(el, `la estructura ${id} no está en el catálogo`);
    for (const [clave, valor] of Object.entries(et.estadoVisual)) {
      if (!claves.has(clave)) mal(el, `la clave visual ${clave} no es ningún efecto`);
      else enRango(el, clave, valor, [0, 1]);
    }
    for (const [ref, valor] of Object.entries(et.estadoSonoro)) {
      const r = parametro(ref);
      if (typeof r === 'string') mal(el, r); else enRango(el, ref, valor, r);
    }
  }
  for (const n of e.narraciones) {
    if (!fases.has(n.fase)) mal(`Narración ${n.id}`, `la fase ${n.fase} no existe`);
    if (!n.camara) continue;
    const nivel = niveles.get(n.camara.nivel);
    const etapa = e.etapas.find((x) => x.fase === n.fase && x.inicio <= n.momento && n.momento < x.fin);
    if (!nivel) mal(`Narración ${n.id}`, `el nivel ${n.camara.nivel} no existe`);
    else if (etapa && nivel.etapas.length && !nivel.etapas.includes(etapa.id)) {
      mal(`Narración ${n.id}`, `su encuadre usa el nivel ${nivel.id}, que no está disponible en la etapa ${etapa.id}`);
    }
  }
  for (const [i, ev] of e.eventosSonoros.entries()) {
    if (!fases.has(ev.fase)) mal(`Evento sonoro ${i + 1}`, `la fase ${ev.fase} no existe`);
    if (!sonidos.has(ev.sonido)) mal(`Evento sonoro ${i + 1}`, `el sonido ${ev.sonido} no existe`);
  }
  for (const p of e.preguntas) {
    if (!etapas.has(p.etapa)) mal(`Pregunta ${p.id}`, `la etapa ${p.etapa} no existe`);
    if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta >= p.opciones.length) mal(`Pregunta ${p.id}`, `la opción correcta ${p.correcta} no existe`);
  }
  if (!fases.has(e.diagnostico.fase)) mal('Diagnóstico', `la fase ${e.diagnostico.fase} no existe`);
  return problemas;
}

const palabras = (texto: string) => texto.trim().split(/\s+/).filter(Boolean).length;

/** T-17: límites de contenido (RF-03, RF-08, RF-14, RF-15, RN-10, RN-13, RN-14). */
export function revisarLimites({ enfermedad: e, estructuras, glosario }: EnfermedadCargada): ProblemaDatos[] {
  const problemas: ProblemaDatos[] = [];
  const mal = (elemento: string, detalle: string) => problemas.push({ elemento, regla: 'límite de contenido', detalle });
  const maxPalabras = (elemento: string, nombre: string, texto: string, max: number) => {
    const n = palabras(texto);
    if (n > max) mal(elemento, `${nombre} tiene ${n} palabras (máximo ${max})`);
  };

  for (const et of e.etapas) maxPalabras(`Etapa ${et.id}`, 'la descripción', et.descripcion, 65);
  if (e.presentacion) {
    maxPalabras('Bienvenida', '«qué es»', e.presentacion.queEs, 45);
    if (e.presentacion.paraImaginar) maxPalabras('Bienvenida', '«para imaginarla»', e.presentacion.paraImaginar, 30);
  }
  for (const s of estructuras.estructuras) maxPalabras(`Estructura ${s.id}`, 'la descripción', s.descripcion, 30);
  for (const t of glosario.terminos) maxPalabras(`Término ${t.id}`, 'la definición', t.definicion, 25);

  const preguntasPorEtapa = new Map<string, number>();
  for (const p of e.preguntas) {
    maxPalabras(`Pregunta ${p.id}`, 'la explicación', p.explicacion, 30);
    if (p.opciones.length < 2 || p.opciones.length > 3) mal(`Pregunta ${p.id}`, `tiene ${p.opciones.length} opciones (deben ser 2 o 3)`);
    if (p.etapa === e.etapas[0]?.id) mal(`Pregunta ${p.id}`, 'la primera etapa no puede tener pregunta');
    preguntasPorEtapa.set(p.etapa, (preguntasPorEtapa.get(p.etapa) ?? 0) + 1);
  }
  for (const [etapa, n] of preguntasPorEtapa) if (n > 1) mal(`Etapa ${etapa}`, `tiene ${n} preguntas (máximo una)`);

  const voces: [string, Subtitulo[]][] = e.narraciones.map((n) => [`Narración ${n.id}`, n.subtitulos]);
  if (e.presentacion?.subtitulos) voces.push(['Bienvenida', e.presentacion.subtitulos]);
  for (const [elemento, subtitulos] of voces) {
    let anterior = 0;
    for (const [i, s] of subtitulos.entries()) {
      if (s.desde < anterior || s.hasta <= s.desde) mal(elemento, `el subtítulo ${i + 1} está fuera de orden o se solapa`);
      anterior = s.hasta;
    }
    if (anterior > 30) mal(elemento, `dura ${anterior} s (máximo 30)`);
  }
  if (e.diagnostico.hasta <= e.diagnostico.desde) mal('Diagnóstico', 'debe ser un rango, no un momento exacto (RN-14)');
  return problemas;
}

/**
 * Los catálogos comunes por sí solos (spec §16, paso 3): campos, ids sin tildes, citas y límites de estructuras
 * y términos. Así se validan antes de que una enfermedad del índice los use.
 */
export function validarCatalogos(estructuras: CatalogoEstructuras, glosario: Glosario, version: Version): ProblemaDatos[] {
  const vacia = { diagnostico: { citas: [{ campo: 'diagnostico', fuente: '-', ubicacion: '-', fragmento: '-', verificada: true }] }, etapas: [], preguntas: [], fuentes: [] };
  const datos = { enfermedad: vacia, estructuras, glosario } as unknown as EnfermedadCargada;
  const campos = revisarCampos(datos).filter((p) => !p.elemento.startsWith('Enfermedad') && !p.elemento.startsWith('Diagnóstico'));
  if (campos.length) return campos;
  const ids = [...estructuras.estructuras, ...glosario.terminos].map((x) => x.id);
  const malId = ids.filter((id) => !/^[a-z0-9_-]+$/.test(id)).map((id) => ({ elemento: id, regla: 'id', detalle: 'solo minúsculas, números, _ y -, sin tildes ni ñ' }));
  const repetidos = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].map((id) => ({ elemento: id, regla: 'id', detalle: 'id repetido' }));
  const limites = revisarLimites({ ...datos, enfermedad: { ...vacia, narraciones: [], diagnostico: { desde: 0, hasta: 1 } } } as unknown as EnfermedadCargada);
  return [...malId, ...repetidos, ...revisarCitas(datos, version).filter((p) => p.elemento !== 'Diagnóstico'), ...limites];
}

/** Todas las revisiones juntas. Si faltan campos, las demás no se ejecutan para no fallar con datos incompletos. */
/** Historias «En su día a día» (RF-19, RN-10): de etapas que existen, con texto y pasos, y de 30 s o menos. */
export function revisarHistorias({ enfermedad, historias }: EnfermedadCargada): ProblemaDatos[] {
  if (!historias) return [];
  const problemas: ProblemaDatos[] = [];
  const etapas = new Set(enfermedad.etapas.map((e) => e.id));
  if (!historias.personaje?.nombre) problemas.push({ elemento: 'historias', regla: 'campo obligatorio', detalle: 'falta el personaje y su nombre' });
  for (const [id, h] of Object.entries(historias.etapas ?? {})) {
    const elemento = `historia de la etapa ${id}`;
    if (!etapas.has(id)) problemas.push({ elemento, regla: 'referencia inexistente', detalle: `no hay ninguna etapa "${id}"` });
    if (!h.frases?.length) problemas.push({ elemento, regla: 'campo obligatorio', detalle: 'no tiene frases' });
    for (const f of h.frases ?? []) {
      if (!f.texto?.trim() || !f.pasos?.length) problemas.push({ elemento, regla: 'campo obligatorio', detalle: `frase sin texto o sin pasos: "${f.texto ?? ''}"` });
    }
    const fin = h.frases?.at(-1)?.hasta ?? 0;
    if (fin > 30) problemas.push({ elemento, regla: 'límite de contenido', detalle: `la voz dura ${fin.toFixed(1)} s (máximo 30, RN-10)` });
  }
  return problemas;
}

export function validarEnfermedad(datos: EnfermedadCargada, version: Version): ProblemaDatos[] {
  const campos = revisarCampos(datos);
  if (campos.length) return campos;
  return [...revisarTiempos(datos), ...revisarCitas(datos, version), ...revisarReferencias(datos), ...revisarLimites(datos), ...revisarHistorias(datos)];
}
