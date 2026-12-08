import type { Cita, Etapa, Fuente, Glosario } from '../datos/tipos';
import { el } from './dom';
import { marcarTerminos } from './glosario';
import { PUEDE_OCURRIR, TEXTO_NIVEL } from './medidor';

const CAMPOS: Partial<Record<Cita['campo'], string>> = {
  descripcion: 'descripción', tiempos: 'tiempos', rango: 'rango', sintomas: 'síntomas', nivelSintomas: 'nivel de síntomas', condicional: 'si puede no ocurrir',
};

/** Una fuente: cita completa con año y DOI, y su enlace (CA-06; si el enlace cae, la cita permite buscarla). */
export function textoFuente(f: Fuente, campos: string[] = []) {
  return el(
    'li',
    {},
    `${f.cita} (${f.anio}). `,
    f.doi ? `DOI: ${f.doi}. ` : '',
    el('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir fuente'),
    campos.length ? el('span', { className: 'campos' }, ` · respalda: ${campos.join(', ')}`) : null,
  );
}

/** Panel de la etapa (RF-08) con el glosario (RF-15). */
export function crearPanel(contenedor: HTMLElement, glosario: Glosario, fuentes: Fuente[]) {
  let id = 0;
  const conTerminos = (texto: string, usados: Set<string>) =>
    marcarTerminos(texto, glosario.terminos, usados).map((trozo) => {
      if (typeof trozo === 'string') return trozo;
      const t = trozo.termino;
      const fuente = [...glosario.fuentes, ...fuentes].find((f) => f.id === t.citas[0]?.fuente);
      const definicion = el('span', { role: 'tooltip', id: `definicion-${++id}`, className: 'definicion' }, t.definicion, fuente ? el('small', {}, ` Fuente: ${fuente.cita} (${fuente.anio}).`) : null);
      return el('span', { className: 'termino', tabIndex: 0, 'aria-describedby': definicion.id }, trozo.texto, definicion);
    });

  return {
    mostrar(etapa: Etapa) {
      const usados = new Set<string>();
      const porFuente = new Map<string, string[]>();
      for (const c of etapa.citas) porFuente.set(c.fuente, [...new Set([...(porFuente.get(c.fuente) ?? []), CAMPOS[c.campo] ?? c.campo])]);
      contenedor.replaceChildren(
        el('h2', {}, etapa.nombre),
        ...(etapa.condicional ? [el('p', { className: 'puede-ocurrir' }, PUEDE_OCURRIR)] : []),
        el('p', {}, ...conTerminos(etapa.descripcion, usados)),
        el(
          'dl',
          {},
          el('dt', {}, 'Rango típico'),
          el('dd', {}, ...conTerminos(etapa.rango, usados)),
          el('dt', {}, 'Síntomas'),
          el('dd', {}, TEXTO_NIVEL[etapa.nivelSintomas]),
          ...etapa.sintomas.map((s) => el('dd', { className: 'sintoma' }, ...conTerminos(s, usados))),
        ),
        el('h3', {}, 'Fuentes'),
        el('ol', { className: 'fuentes' }, ...[...porFuente].map(([fid, campos]) => fuentes.find((f) => f.id === fid)).filter((f): f is Fuente => !!f).map((f) => textoFuente(f, porFuente.get(f.id)))),
      );
    },
  };
}
