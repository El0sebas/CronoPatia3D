import type { EnfermedadCargada } from './cargador';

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
