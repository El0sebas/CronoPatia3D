import type { Narracion, Subtitulo } from '../datos/tipos';

/** Segmento que se muestra a los `segundos` del audio; entre segmentos se mantiene el anterior. */
export function subtituloEn(narracion: Narracion, segundos: number): Subtitulo | null {
  let actual: Subtitulo | null = null;
  for (const s of narracion.subtitulos) if (s.desde <= segundos) actual = s;
  const fin = narracion.subtitulos[narracion.subtitulos.length - 1]?.hasta ?? 0;
  return segundos < fin ? actual : null;
}

/** Con el narrador apagado no hay audio: el tiempo de los subtítulos lo lleva un reloj real (RN-09). */
export function crearTemporizador(ahora: () => number = () => performance.now() / 1000) {
  let inicio = ahora();
  return {
    reiniciar: () => { inicio = ahora(); },
    segundos: () => ahora() - inicio,
  };
}
