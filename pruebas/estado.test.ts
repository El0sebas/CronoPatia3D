import { expect, test } from 'vitest';
import { crearEstado } from '../src/estado';

test('un cambio avisa a los suscritos con el estado nuevo y el cambio (T-19)', () => {
  const almacen = crearEstado();
  const avisos: unknown[] = [];
  const cancelar = almacen.suscribir((estado, cambio) => avisos.push([estado.nivel, cambio]));
  almacen.cambiar({ nivel: 'organo' });
  expect(almacen.leer().nivel).toBe('organo');
  expect(avisos).toEqual([['organo', { nivel: 'organo' }]]);
  cancelar();
  almacen.cambiar({ nivel: 'tejido' });
  expect(avisos).toHaveLength(1);
});

test('nadie puede cambiar el estado por fuera de cambiar (T-19)', () => {
  const almacen = crearEstado();
  expect(() => {
    (almacen.leer() as { nivel: string }).nivel = 'tejido';
  }).toThrow(TypeError);
  expect(almacen.leer().nivel).toBe('cuerpo');
});
