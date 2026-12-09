import { leerJson as leerDisco } from './leer-json';
import { describe, expect, test } from 'vitest';
import { cargarCreditos, cargarEnfermedad, cargarIndice, ErrorDeCarga, type Leer } from '../src/datos/cargador';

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

  test('los créditos de la app tienen cada recurso con autor, licencia y enlace (RF-09); uno incompleto es un error', async () => {
    const recursos = await cargarCreditos('public/datos/', leerDisco);
    expect(recursos.map((r) => r.id)).toEqual(expect.arrayContaining(['z-anatomy', 'bodyparts3d', 'voz-piper', 'three', 'draco']));
    const sinLicencia: Leer = async () => ({ recursos: [{ id: 'x', nombre: 'X', autor: 'A', licencia: '', enlace: 'https://x', cambios: '' }] });
    await expect(cargarCreditos('/datos/', sinLicencia)).rejects.toThrow(/"X" necesita nombre, autor, licencia y enlace/);
  });
});
