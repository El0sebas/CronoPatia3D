/** Crea un elemento con propiedades, atributos (`aria-*`, `data-*`, `role`) e hijos. */
export function el<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  props: Partial<HTMLElementTagNameMap[K]> & Record<string, unknown> = {},
  ...hijos: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(props)) {
    if (/^(aria-|data-|role$|for$)/.test(k)) e.setAttribute(k, String(v));
    else (e as unknown as Record<string, unknown>)[k] = v;
  }
  for (const h of hijos) if (h || h === '') e.append(h);
  return e;
}
