import { leerJson as leer, rutasJson } from './leer-json';
import { describe, expect, test } from 'vitest';
import { cargarEnfermedad, cargarIndice, type EnfermedadCargada } from '../src/datos/cargador';
import { validarCatalogos, validarEnfermedad } from '../src/datos/validar';
import type { CatalogoEstructuras, Enfermedad, Glosario } from '../src/datos/tipos';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';
import estructuras from './ejemplo/estructuras.json';
import glosario from './ejemplo/glosario.json';

// Comando de validación de la ruta de nuevas enfermedades (spec §16): npm test -- datos-reales
describe('datos reales (T-18)', () => {
  test('cada enfermedad del índice pasa el validador en modo publicación', async () => {
    const indice = await cargarIndice('public/datos/', leer);
    for (const entrada of indice) {
      const datos = await cargarEnfermedad('public/datos/', entrada, leer);
      expect(validarEnfermedad(datos, 'publicada'), entrada.id).toEqual([]);
    }
  });

  test('cada enfermedad de public/datos/enfermedades pasa el validador en desarrollo, esté o no en el índice', async () => {
    const estructuras = (await leer('public/datos/estructuras.json')) as CatalogoEstructuras;
    const glosario = ((await leer('public/datos/glosario.json').catch(() => null)) ?? { fuentes: [], terminos: [] }) as Glosario;
    const rutas = rutasJson('public/datos/enfermedades/');
    expect(rutas.length).toBeGreaterThan(0);
    for (const ruta of rutas) {
      const enfermedad = (await leer(ruta)) as Enfermedad;
      const historias = (await leer(`public/datos/historias/${enfermedad.id}.json`).catch(() => null)) as EnfermedadCargada['historias'];
      expect(validarEnfermedad({ enfermedad, estructuras, glosario, historias }, 'desarrollo'), ruta).toEqual([]);
    }
  });

  test('los catálogos comunes de la app pasan el validador en desarrollo (campos, ids, citas y límites)', async () => {
    const estructuras = (await leer('public/datos/estructuras.json')) as CatalogoEstructuras;
    const glosario = ((await leer('public/datos/glosario.json').catch(() => null)) ?? { fuentes: [], terminos: [] }) as Glosario;
    expect(validarCatalogos(estructuras, glosario, 'desarrollo')).toEqual([]);
  });

  test('la revisión de catálogos rechaza una estructura sin cita o con id con tilde', () => {
    const roto = structuredClone(estructuras) as unknown as CatalogoEstructuras;
    roto.estructuras[0].citas = [];
    roto.estructuras[1].id = 'nodo_ñ';
    const problemas = validarCatalogos(roto, glosario as unknown as Glosario, 'desarrollo');
    expect(problemas.map((p) => p.detalle)).toEqual(expect.arrayContaining(['falta una cita para descripcion', 'solo minúsculas, números, _ y -, sin tildes ni ñ']));
  });

  test('el validador completo acepta el ejemplo en desarrollo y rechaza una copia rota', () => {
    const ejemplo = () => structuredClone({ enfermedad, estructuras, glosario }) as unknown as EnfermedadCargada;
    expect(validarEnfermedad(ejemplo(), 'desarrollo')).toEqual([]);
    const roto = ejemplo();
    roto.enfermedad.etapas[1].inicio = 25;
    expect(validarEnfermedad(roto, 'desarrollo')).not.toEqual([]);
  });
});
