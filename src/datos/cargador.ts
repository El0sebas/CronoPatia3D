import type { CatalogoEstructuras, Enfermedad, EntradaIndice, Glosario, HistoriasEnfermedad, Recurso } from './tipos';

/** Lee un JSON por su ruta. En la app usa fetch; en las pruebas, el disco. */
export type Leer = (ruta: string) => Promise<unknown>;

export const leerConFetch: Leer = async (ruta) => {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`${ruta} respondió ${respuesta.status}`);
  return respuesta.json();
};

/** Error de carga con el mensaje que muestra la interfaz (spec §13). */
export class ErrorDeCarga extends Error {}

export interface EnfermedadCargada {
  enfermedad: Enfermedad;
  estructuras: CatalogoEstructuras;
  glosario: Glosario;
  /** Historias «En su día a día» (RF-19); null si la enfermedad no tiene: la tarjeta muestra solo los síntomas. */
  historias: HistoriasEnfermedad | null;
}

async function leerOFallar<T>(leer: Leer, ruta: string): Promise<T> {
  try {
    return (await leer(ruta)) as T;
  } catch (error) {
    throw new ErrorDeCarga(`No se pudo cargar la enfermedad: ${ruta} (${(error as Error).message})`);
  }
}

/** `base` es la carpeta de datos con barra final, p. ej. "/datos/"; `ruta`, otro índice de esa misma carpeta. */
export function cargarIndice(base: string, leer: Leer = leerConFetch, ruta = base + 'indice.json'): Promise<EntradaIndice[]> {
  return leerOFallar(leer, ruta);
}

/** Recursos de terceros para la pantalla de créditos (RF-09); uno sin autor, licencia o enlace es un error. */
export async function cargarCreditos(base: string, leer: Leer = leerConFetch): Promise<Recurso[]> {
  let datos: { recursos?: Recurso[] };
  try {
    datos = (await leer(base + 'creditos.json')) as { recursos?: Recurso[] };
  } catch (error) {
    throw new ErrorDeCarga(`No se pudieron cargar los créditos: ${base}creditos.json (${(error as Error).message})`);
  }
  const recursos = datos.recursos ?? [];
  const incompleto = recursos.find((r) => !r.nombre || !r.autor || !r.licencia || !r.enlace);
  if (incompleto) throw new ErrorDeCarga(`Créditos incompletos: "${incompleto.nombre || incompleto.id}" necesita nombre, autor, licencia y enlace`);
  return recursos;
}

export async function cargarEnfermedad(
  base: string,
  entrada: EntradaIndice,
  leer: Leer = leerConFetch,
  alProgreso: (hechos: number, total: number) => void = () => {},
): Promise<EnfermedadCargada> {
  const rutas = [base + entrada.archivo, base + 'estructuras.json', base + 'glosario.json'];
  let hechos = 0;
  const [enfermedad, estructuras, glosario] = await Promise.all(
    rutas.map(async (ruta) => {
      const datos = await leerOFallar<unknown>(leer, ruta);
      alProgreso(++hechos, rutas.length);
      return datos;
    }),
  );
  const historias = await leer(`${base}historias/${entrada.id}.json`).catch(() => null);
  return {
    enfermedad: enfermedad as Enfermedad,
    estructuras: estructuras as CatalogoEstructuras,
    glosario: glosario as Glosario,
    historias: (historias as HistoriasEnfermedad | null) ?? null,
  };
}
