import type { Termino } from '../datos/tipos';

export type Trozo = string | { texto: string; termino: Termino };

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Parte un texto en trozos y marca la primera aparición de cada término o sus variantes (RF-15).
 * `usados` guarda los términos ya marcados en el panel, para no repetirlos en los textos siguientes.
 * Solo palabras completas, sin importar mayúsculas; las formas más largas ganan ("placa de ateroma" antes que "placa").
 */
export function marcarTerminos(texto: string, terminos: Termino[], usados: Set<string>): Trozo[] {
  const porForma = new Map<string, Termino>();
  for (const t of terminos) for (const forma of [t.termino, ...t.variantes]) porForma.set(forma.toLocaleLowerCase('es'), t);
  if (!porForma.size) return [texto];
  const formas = [...porForma.keys()].sort((a, b) => b.length - a.length).map(escapar);
  const patron = new RegExp(`(?<![\\p{L}\\p{N}])(${formas.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const trozos: Trozo[] = [];
  let desde = 0;
  for (const m of texto.matchAll(patron)) {
    const termino = porForma.get(m[0].toLocaleLowerCase('es'))!;
    if (usados.has(termino.id)) continue;
    usados.add(termino.id);
    if (m.index > desde) trozos.push(texto.slice(desde, m.index));
    trozos.push({ texto: m[0], termino });
    desde = m.index + m[0].length;
  }
  if (desde < texto.length) trozos.push(texto.slice(desde));
  return trozos;
}
