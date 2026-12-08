import type { EnfermedadCargada } from './cargador';
import type { CampoMedico, Cita, Fuente } from './tipos';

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

export type Version = 'desarrollo' | 'presentacion';

/** T-15: cada dato médico tiene su cita, cada cita su fuente y, en presentación, todas verificadas (RN-02, RF-11). */
export function revisarCitas({ enfermedad, estructuras, glosario }: EnfermedadCargada, version: Version): ProblemaDatos[] {
  const problemas: ProblemaDatos[] = [];
  const revisar = (elemento: string, citas: Cita[], campos: CampoMedico[], fuentes: Fuente[]) => {
    const ids = new Set(fuentes.map((f) => f.id));
    for (const campo of campos) {
      if (!citas.some((c) => c.campo === campo)) problemas.push({ elemento, regla: 'cita', detalle: `falta una cita para ${campo}` });
    }
    for (const [i, c] of citas.entries()) {
      if (!ids.has(c.fuente)) problemas.push({ elemento, regla: 'cita', detalle: `la cita ${i + 1} usa la fuente ${c.fuente}, que no existe` });
      if (version === 'presentacion' && !c.verificada) problemas.push({ elemento, regla: 'cita sin verificar', detalle: `la cita ${i + 1} (${c.campo}) no está verificada` });
    }
  };
  const CAMPOS_ETAPA: CampoMedico[] = ['descripcion', 'tiempos', 'rango', 'sintomas', 'nivelSintomas', 'condicional'];
  revisar('Diagnóstico', enfermedad.diagnostico.citas, ['diagnostico'], enfermedad.fuentes);
  for (const e of enfermedad.etapas) revisar(`Etapa ${e.id}`, e.citas, CAMPOS_ETAPA, enfermedad.fuentes);
  for (const p of enfermedad.preguntas) revisar(`Pregunta ${p.id}`, p.citas, ['correcta', 'explicacion'], enfermedad.fuentes);
  for (const e of estructuras.estructuras) revisar(`Estructura ${e.id}`, e.citas, ['descripcion'], estructuras.fuentes);
  for (const t of glosario.terminos) revisar(`Término ${t.id}`, t.citas, ['definicion'], glosario.fuentes);
  return problemas;
}
