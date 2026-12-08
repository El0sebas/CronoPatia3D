import type { CatalogoEstructuras, Enfermedad, EntradaIndice, Glosario } from './tipos';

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
}

async function leerOFallar<T>(leer: Leer, ruta: string): Promise<T> {
  try {
    return (await leer(ruta)) as T;
  } catch (error) {
    throw new ErrorDeCarga(`No se pudo cargar la enfermedad: ${ruta} (${(error as Error).message})`);
  }
}

/** `base` es la carpeta de datos con barra final, p. ej. "/datos/". */
export function cargarIndice(base: string, leer: Leer = leerConFetch): Promise<EntradaIndice[]> {
  return leerOFallar(leer, base + 'indice.json');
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
  return {
    enfermedad: enfermedad as Enfermedad,
    estructuras: estructuras as CatalogoEstructuras,
    glosario: glosario as Glosario,
  };
}
