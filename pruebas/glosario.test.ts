import { expect, test } from 'vitest';
import type { Termino } from '../src/datos/tipos';
import { marcarTerminos } from '../src/interfaz/glosario';

const t = (id: string, termino: string, variantes: string[] = []) => ({ id, termino, variantes }) as unknown as Termino;
const placa = t('placa', 'placa', ['placas']);
const ateroma = t('ateroma', 'placa de ateroma');
const lipido = t('lipido', 'lípido', ['lípidos']);

test('marca solo la primera aparición de cada término en todo el panel (T-53, RF-15)', () => {
  const usados = new Set<string>();
  const uno = marcarTerminos('Las placas crecen. Una placa más.', [placa], usados);
  expect(uno).toEqual(['Las ', { texto: 'placas', termino: placa }, ' crecen. Una placa más.']);
  expect(marcarTerminos('Otra placa en el síntoma.', [placa], usados)).toEqual(['Otra placa en el síntoma.']);
});

test('variantes, mayúsculas y palabras completas; la forma más larga gana', () => {
  expect(marcarTerminos('Lípidos y emplacado. Placa de ateroma.', [placa, ateroma, lipido], new Set())).toEqual([
    { texto: 'Lípidos', termino: lipido },
    ' y emplacado. ',
    { texto: 'Placa de ateroma', termino: ateroma },
    '.',
  ]);
  expect(marcarTerminos('Sin términos.', [], new Set())).toEqual(['Sin términos.']);
});
