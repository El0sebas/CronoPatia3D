import type { Leer } from '../src/datos/cargador';

// Todos los JSON que las pruebas pueden leer, declarados de antemano (Vite exige rutas conocidas).
const archivos = import.meta.glob(['../public/datos/**/*.json', './ejemplo/**/*.json'], { import: 'default' });

/** Lee como en la app, pero desde el disco; `ruta` es relativa a la raíz del proyecto. */
export const leerJson: Leer = async (ruta) => {
  const cargar = archivos[ruta.startsWith('pruebas/') ? `./${ruta.slice('pruebas/'.length)}` : `../${ruta}`];
  if (!cargar) throw new Error(`no existe ${ruta}`);
  return cargar();
};

/** Rutas (desde la raíz del proyecto) de los JSON que empiezan por `prefijo`, p. ej. "public/datos/enfermedades/". */
export const rutasJson = (prefijo: string) =>
  Object.keys(archivos).map((k) => (k.startsWith('../') ? k.slice(3) : `pruebas/${k.slice(2)}`)).filter((r) => r.startsWith(prefijo));
