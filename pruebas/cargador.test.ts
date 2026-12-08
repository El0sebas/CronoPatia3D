import { describe, expect, test } from 'vitest';
import { cargarEnfermedad, cargarIndice, ErrorDeCarga, type Leer } from '../src/datos/cargador';

// Vitest resuelve los JSON con import(); así no hacen falta los tipos de Node.
const leerDisco: Leer = async (ruta) => (await import(`../${ruta}`)).default;
const BASE = 'pruebas/ejemplo/';

describe('cargador (T-12)', () => {
  test('lee el índice y la enfermedad de ejemplo con sus catálogos', async () => {
    const indice = await cargarIndice(BASE, leerDisco);
    const progreso: string[] = [];
    const cargada = await cargarEnfermedad(BASE, indice[0], leerDisco, (h, t) => progreso.push(`${h}/${t}`));
    expect(cargada.enfermedad.id).toBe('ejemplo');
    expect(cargada.estructuras.estructuras).toHaveLength(2);
    expect(cargada.glosario.terminos[0].termino).toBe('lesión');
    expect(progreso).toEqual(['1/3', '2/3', '3/3']);
  });

  test('un archivo que falta da "No se pudo cargar la enfermedad" con la ruta', async () => {
    const entrada = { id: 'x', nombre: 'x', resumen: '', imagen: '', archivo: 'enfermedades/no-existe.json' };
    const error = await cargarEnfermedad(BASE, entrada, leerDisco).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorDeCarga);
    expect(error.message).toMatch(/^No se pudo cargar la enfermedad: pruebas\/ejemplo\/enfermedades\/no-existe\.json/);
  });

  test('un JSON mal escrito da el mismo mensaje con el detalle', async () => {
    const leerRoto: Leer = async () => JSON.parse('{ esto no es json');
    const error = await cargarIndice(BASE, leerRoto).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorDeCarga);
    expect(error.message).toContain('pruebas/ejemplo/indice.json');
  });
});
