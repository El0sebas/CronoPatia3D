// Elegir y cargar una enfermedad (PLAN §7.2): datos, validación y modelos, con progreso y cancelación.
import { cargarEnfermedad, ErrorDeCarga, leerConFetch, type EnfermedadCargada } from './datos/cargador';
import { validarEnfermedad, type ProblemaDatos } from './datos/validar';
import { cargarModelos, liberar, revisarModelos, type ModelosCargados } from './escena/modelos';
import type { Opcion } from './interfaz/inicio';

export const VERSION = import.meta.env.DEV ? 'desarrollo' : 'presentacion';

/** Datos que no pasan la validación: no se cargan (spec §13). */
export class ErrorDeValidacion extends ErrorDeCarga {
  constructor(readonly problemas: ProblemaDatos[]) {
    super('No se pudo cargar la enfermedad: sus datos no cumplen las reglas');
  }
}

export interface Cargado {
  opcion: Opcion;
  datos: EnfermedadCargada;
  modelos: ModelosCargados;
}

/** Devuelve null si se canceló en el camino; lo que llegó tarde se libera. */
export async function cargarTodo(opcion: Opcion, alProgreso: (fraccion: number) => void, cancelada: () => boolean): Promise<Cargado | null> {
  const datos = await cargarEnfermedad(opcion.datos, opcion.entrada, leerConFetch, (h, t) => alProgreso((0.1 * h) / t));
  const problemas = validarEnfermedad(datos, VERSION);
  if (problemas.length) throw new ErrorDeValidacion(problemas);
  if (cancelada()) return null;
  const modelos = await cargarModelos(datos.enfermedad, opcion.raiz, datos.estructuras.estructuras, (h, t) => alProgreso(0.1 + (0.9 * h) / t));
  const faltan = revisarModelos(datos.enfermedad, modelos);
  if (cancelada() || faltan.length) for (const grupo of modelos.niveles.values()) liberar(grupo);
  if (faltan.length) throw new ErrorDeValidacion(faltan);
  if (cancelada()) return null;
  return { opcion, datos, modelos };
}
