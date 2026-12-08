import { expect, test, vi } from 'vitest';
import { activarConGesto, crearMezclador, type Mezclador } from '../src/sonido/mezclador';

test('sin Web Audio no hay mezclador y no se rompe nada (T-44)', () => {
  expect(crearMezclador(() => { throw new Error('sin Web Audio'); })).toBeNull();
  expect(() => activarConGesto(null)).not.toThrow();
});

test('se activa con el primer clic o Enter, una sola vez', () => {
  const reanudar = vi.fn();
  const objetivo = new EventTarget();
  activarConGesto({ reanudar } as unknown as Mezclador, objetivo);
  objetivo.dispatchEvent(Object.assign(new Event('keydown'), { key: 'a' }));
  expect(reanudar).not.toHaveBeenCalled();
  objetivo.dispatchEvent(new Event('pointerdown'));
  objetivo.dispatchEvent(new Event('pointerdown'));
  expect(reanudar).toHaveBeenCalledOnce();
});
