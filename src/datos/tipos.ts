// Tipos de los archivos de datos (PROJECT_SPEC §7, PLAN §8). Todo dato médico va con su cita (RN-02).

export type Unidad = 'segundo' | 'minuto' | 'hora' | 'dia' | 'semana' | 'mes' | 'anio';
export type IdNivel = 'cuerpo' | 'organo' | 'tejido';
export type Capa = 'piel' | 'musculos' | 'esqueleto' | 'organos' | 'vasos';
export type NivelSintomas = 'ninguno' | 'leves' | 'evidentes' | 'graves';
export type TipoEfecto = 'morph' | 'opacidad' | 'color' | 'escala' | 'animacion' | 'particulas';
export type TipoSonido = 'latido' | 'flujo' | 'respiracion' | 'impacto' | 'zumbido';
export type TipoFuente = 'guia' | 'oms-ops' | 'cdc-nih' | 'libro' | 'articulo';
export type CampoMedico =
  | 'descripcion' | 'tiempos' | 'rango' | 'sintomas' | 'nivelSintomas' | 'condicional'
  | 'definicion' | 'correcta' | 'explicacion' | 'diagnostico' | 'presentacion';

export type Vector3 = [number, number, number];

export interface Fuente {
  id: string;
  tipo: TipoFuente;
  cita: string;
  anio: number;
  url: string;
  doi?: string;
  /** Fecha de consulta, AAAA-MM-DD. */
  consultada: string;
}

export interface Cita {
  campo: CampoMedico;
  fuente: string;
  /** Página o sección de la fuente. */
  ubicacion: string;
  /** ≤ 50 palabras, en el idioma original. */
  fragmento: string;
  /** Solo si el fragmento no está en español. */
  traduccion?: string;
  /** Solo la marca el responsable (RN-12). */
  verificada: boolean;
}

export interface Velocidad {
  valor: number;
  unidad: Unidad;
}

export interface Fase {
  id: string;
  nombre: string;
  unidad: Unidad;
  /** En la unidad de la fase. */
  duracion: number;
  velocidades: Velocidad[];
  velocidadInicial: Velocidad;
}

export interface Encuadre {
  posicion: Vector3;
  objetivo: Vector3;
}

export interface Nivel {
  id: IdNivel;
  /** Rutas de GLB dentro de public/. */
  modelos: string[];
  camara: Encuadre;
  capasIniciales: Capa[];
  /** Ids de las etapas en que está disponible; vacío = todas. */
  etapas: string[];
  /** Ids de sonidos del ambiente. */
  ambiente: string[];
}

export interface Etapa {
  id: string;
  fase: string;
  /** En la unidad de su fase, desde el inicio de la fase: intervalo [inicio, fin). */
  inicio: number;
  fin: number;
  nombre: string;
  /** ≤ 65 palabras. */
  descripcion: string;
  rango: string;
  sintomas: string[];
  nivelSintomas: NivelSintomas;
  condicional: boolean;
  estructuras: string[];
  /** Valor 0–1 por clave de efecto, al final de la etapa. */
  estadoVisual: Record<string, number>;
  /** Valor por "<sonido>.<parametro>", al final de la etapa. */
  estadoSonoro: Record<string, number>;
  citas: Cita[];
}

export interface Efecto {
  clave: string;
  /** Nombre del nodo en el GLB. */
  nodo: string;
  tipo: TipoEfecto;
  /** Valor en el estado sano; 0 si no se indica. */
  inicial?: number;
  ciclico?: boolean;
  /** Hz, o un parámetro de sonido como "latido.ritmo". */
  frecuencia?: number | string;
  parametros?: Record<string, number | string>;
}

export interface Sonido {
  id: string;
  tipo: TipoSonido;
  /** Valores iniciales: ritmo, intensidad, tono, volumen. */
  parametros: Record<string, number>;
}

export interface EventoSonoro {
  fase: string;
  momento: number;
  sonido: string;
}

export interface Subtitulo {
  /** Segundos desde el inicio del audio. */
  desde: number;
  hasta: number;
  texto: string;
  /** Cómo se pronuncia el texto, si es distinto (ej.: "de diez a treinta años"). */
  voz?: string;
}

export interface Narracion {
  id: string;
  fase: string;
  momento: number;
  audio: string;
  subtitulos: Subtitulo[];
  camara?: Encuadre & { nivel: IdNivel };
}

export interface Pregunta {
  id: string;
  etapa: string;
  enunciado: string;
  /** 2 o 3 opciones. */
  opciones: string[];
  /** Posición de la opción correcta (desde 0). */
  correcta: number;
  /** ≤ 30 palabras. */
  explicacion: string;
  citas: Cita[];
}

export interface Diagnostico {
  fase: string;
  desde: number;
  hasta: number;
  citas: Cita[];
}

export interface Enfermedad {
  id: string;
  nombre: string;
  estructuras: string[];
  diagnostico: Diagnostico;
  niveles: Nivel[];
  efectos: Efecto[];
  sonidos: Sonido[];
  fases: Fase[];
  etapas: Etapa[];
  narraciones: Narracion[];
  preguntas: Pregunta[];
  eventosSonoros: EventoSonoro[];
  fuentes: Fuente[];
  /** Bienvenida al entrar: qué es la enfermedad, en palabras sencillas (≤ 45 palabras, con cita), y su voz. */
  presentacion?: Presentacion;
}

export interface Presentacion {
  queEs: string;
  /** Una imagen cotidiana para entenderla (≤ 30 palabras); explica, no es un dato médico. */
  paraImaginar?: string;
  /** Audio de bienvenida (ruta dentro de public/) y sus subtítulos. */
  audio?: string;
  subtitulos?: Subtitulo[];
  citas: Cita[];
}

export interface EntradaIndice {
  id: string;
  nombre: string;
  /** ≤ 25 palabras. */
  resumen: string;
  imagen: string;
  /** Ruta del JSON de la enfermedad dentro de public/. */
  archivo: string;
}

export interface Estructura {
  /** Nombre del nodo en el GLB, en español y sin tildes. */
  id: string;
  nombreOriginal: string;
  nombre: string;
  capa: Capa;
  /** ≤ 30 palabras. */
  descripcion: string;
  citas: Cita[];
}

export interface Termino {
  id: string;
  termino: string;
  variantes: string[];
  /** ≤ 25 palabras. */
  definicion: string;
  citas: Cita[];
}

export interface CatalogoEstructuras {
  fuentes: Fuente[];
  estructuras: Estructura[];
}

export interface Glosario {
  fuentes: Fuente[];
  terminos: Termino[];
}

export interface Recurso {
  id: string;
  nombre: string;
  autor: string;
  licencia: string;
  enlace: string;
  cambios: string;
}

// ───── Historias «En su día a día» (RF-19): public/datos/historias/<id>.json ─────

/** [hombro, codo] o [cadera, rodilla], en grados. */
export type Angulos = [number, number];

/** Un momento de una frase: pose, movimiento, fondo y objetos que se ven. */
export interface PasoHistoria {
  pose?: string;
  ciclo?: string;
  peso?: number;
  /** Velocidad del fondo (caminar, correr). */
  avance?: number;
  x?: number | [number, number];
  y?: number | [number, number];
  ver?: string[];
  cara?: string;
  fondo?: string;
}

export interface FraseHistoria {
  /** Solo cuenta lo que dice el panel de la etapa (RN-10). */
  texto: string;
  /** Segundos dentro del MP3 (los escribe generar-vida-diaria.py). */
  desde: number;
  hasta: number;
  pasos: PasoHistoria[];
}

export interface Historia {
  fondo: string;
  frases: FraseHistoria[];
}

export interface Personaje {
  nombre: string;
  camisa: string;
  pantalon: string;
  piel: string;
  pelo: string;
  colorPelo: string;
}

/** Las historias de una enfermedad: un personaje y una historia por id de etapa. */
export interface HistoriasEnfermedad {
  personaje: Personaje;
  etapas: Record<string, Historia>;
}
