import { describe, expect, test } from 'vitest';
import type { EnfermedadCargada } from '../src/datos/cargador';
import { revisarCampos } from '../src/datos/validar';
import enfermedad from './ejemplo/enfermedades/ejemplo.json';
import estructuras from './ejemplo/estructuras.json';
import glosario from './ejemplo/glosario.json';

/** Copia nueva del ejemplo en cada prueba, para romperla sin afectar a las demás. */
const ejemplo = (): EnfermedadCargada => structuredClone({ enfermedad, estructuras, glosario }) as unknown as EnfermedadCargada;

describe('validador: campos obligatorios (T-13)', () => {
  test('el ejemplo completo no tiene problemas', () => {
    expect(revisarCampos(ejemplo())).toEqual([]);
  });

  test('un campo faltante dice el elemento y el campo', () => {
    const datos = ejemplo();
    delete (datos.enfermedad.etapas[1] as Partial<(typeof datos.enfermedad.etapas)[1]>).descripcion;
    delete (datos.estructuras.estructuras[0] as Partial<(typeof datos.estructuras.estructuras)[0]>).capa;
    delete (datos.enfermedad.etapas[0].citas[2] as Partial<(typeof datos.enfermedad.etapas)[0]['citas'][2]>).fragmento;
    expect(revisarCampos(datos)).toEqual([
      { elemento: 'Etapa e1, cita 3', regla: 'campo obligatorio', detalle: 'falta el campo fragmento' },
      { elemento: 'Etapa e2', regla: 'campo obligatorio', detalle: 'falta el campo descripcion' },
      { elemento: 'Estructura estructura_a', regla: 'campo obligatorio', detalle: 'falta el campo capa' },
    ]);
  });

  test('una lista principal que falta se informa en la enfermedad', () => {
    const datos = ejemplo();
    delete (datos.enfermedad as Partial<typeof datos.enfermedad>).fases;
    expect(revisarCampos(datos)).toContainEqual({ elemento: 'Enfermedad ejemplo', regla: 'campo obligatorio', detalle: 'falta el campo fases' });
  });
});
