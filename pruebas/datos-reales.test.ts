import { describe, expect, test } from 'vitest';
import { cargarEnfermedad, cargarIndice, type EnfermedadCargada, type Leer } from '../src/datos/cargador';
import { validarEnfermedad } from '../src/datos/validar';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';
import estructuras from './ejemplo/estructuras.json';
import glosario from './ejemplo/glosario.json';

// Comando de validación de la ruta de nuevas enfermedades (spec §16): npm test -- datos-reales
const leer: Leer = async (ruta) => (await import(`../${ruta}`)).default;

describe('datos reales (T-18)', () => {
  test('cada enfermedad del índice pasa el validador en modo presentación', async () => {
    const indice = await cargarIndice('public/datos/', leer);
    for (const entrada of indice) {
      const datos = await cargarEnfermedad('public/datos/', entrada, leer);
      expect(validarEnfermedad(datos, 'presentacion'), entrada.id).toEqual([]);
    }
  });

  test('el validador completo acepta el ejemplo en desarrollo y rechaza una copia rota', () => {
    const ejemplo = () => structuredClone({ enfermedad, estructuras, glosario }) as unknown as EnfermedadCargada;
    expect(validarEnfermedad(ejemplo(), 'desarrollo')).toEqual([]);
    const roto = ejemplo();
    roto.enfermedad.etapas[1].inicio = 25;
    expect(validarEnfermedad(roto, 'desarrollo')).not.toEqual([]);
  });
});
