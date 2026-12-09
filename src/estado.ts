import type { Capa, IdNivel } from './datos/tipos';

/** Lo que cambia mientras se usa la app (PLAN §4). El tiempo y el reloj los lleva linea-tiempo/. */
export interface Estado {
  enfermedadId: string | null;
  nivel: IdNivel;
  capas: Record<Capa, boolean>;
  narradorActivo: boolean;
  volumenNarrador: number;
  /** Rapidez de la voz del narrador y de la bienvenida (0,75× a 1,5×); el tono no cambia. */
  velocidadVoz: number;
  volumenAmbiente: number;
  ambienteSilenciado: boolean;
  modoPreguntas: boolean;
  vistaComparada: boolean;
  resaltado: boolean;
  calidad: 'alta' | 'basica';
  /** Si el usuario eligió la calidad a mano, se desactiva el cambio automático (RNF-01). */
  calidadManual: boolean;
}

export const ESTADO_INICIAL: Estado = {
  enfermedadId: null,
  nivel: 'cuerpo',
  capas: { piel: true, musculos: false, esqueleto: false, organos: true, vasos: true },
  narradorActivo: true,
  volumenNarrador: 1,
  velocidadVoz: 1,
  volumenAmbiente: 0.6,
  ambienteSilenciado: false,
  modoPreguntas: false,
  vistaComparada: false,
  resaltado: true,
  calidad: 'alta',
  calidadManual: false,
};

export type Suscriptor = (estado: Readonly<Estado>, cambio: Partial<Estado>) => void;

/** El "tablón" central: todos lo leen y lo cambian con `cambiar`; cada cambio avisa a los suscritos. */
export function crearEstado(inicial: Estado = ESTADO_INICIAL) {
  let estado: Readonly<Estado> = Object.freeze(structuredClone(inicial));
  const suscriptores = new Set<Suscriptor>();
  return {
    leer: () => estado,
    cambiar(cambio: Partial<Estado>) {
      estado = Object.freeze({ ...estado, ...cambio });
      for (const avisar of suscriptores) avisar(estado, cambio);
    },
    suscribir(avisar: Suscriptor) {
      suscriptores.add(avisar);
      return () => suscriptores.delete(avisar);
    },
  };
}

export type AlmacenEstado = ReturnType<typeof crearEstado>;
