import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Narracion } from '../src/datos/tipos';
import { Reproductor, type AudioNarracion, type FinNarracion } from '../src/narrador/reproductor';
import datos from './ejemplo/enfermedades/ejemplo.json';

const n1 = datos.narraciones[0] as Narracion; // dura 5 s

/** Audio simulado: guarda sus oyentes y deja disparar "ended" o "error" a mano. */
class AudioFalso implements AudioNarracion {
  currentTime = 0;
  volume = 1;
  playbackRate = 1;
  sonando = false;
  oyentes: Record<string, (() => void)[]> = { ended: [], error: [] };
  constructor(public src: string, private bloqueado = false) {}
  play() { this.sonando = !this.bloqueado; return this.bloqueado ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve(); }
  pause() { this.sonando = false; }
  addEventListener(t: 'ended' | 'error', f: () => void) { this.oyentes[t].push(f); }
  removeEventListener(t: 'ended' | 'error', f: () => void) { this.oyentes[t] = this.oyentes[t].filter((x) => x !== f); }
  disparar(t: 'ended' | 'error') { for (const f of [...this.oyentes[t]]) f(); }
}

describe('reproductor de narración (T-27)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const preparar = (bloqueado = false) => {
    const audios: AudioFalso[] = [];
    const r = new Reproductor('/audio/ejemplo/', (src) => { const a = new AudioFalso(src, bloqueado); audios.push(a); return a; });
    r.precargar([n1]);
    const fines: FinNarracion[] = [];
    return { r, audios, fines, avisar: (f: FinNarracion) => fines.push(f) };
  };

  test('precarga el audio con la ruta de la narración y avisa cuando termina', () => {
    const { r, audios, fines, avisar } = preparar();
    expect(audios[0].src).toBe('/audio/ejemplo/n1.mp3');
    r.reproducir(n1, avisar);
    expect(audios[0].sonando).toBe(true);
    audios[0].disparar('ended');
    expect(fines).toEqual(['terminada']);
  });

  test('CP-14: un audio que no termina se corta 5 s después de su duración', () => {
    const { r, audios, fines, avisar } = preparar();
    r.reproducir(n1, avisar);
    vi.advanceTimersByTime(9_999);
    expect(fines).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(fines).toEqual(['cortada']);
    expect(audios[0].sonando).toBe(false);
  });

  test('si el navegador bloquea el audio o falla, avisa "fallo" para que sigan subtítulos y reloj', async () => {
    const bloqueado = preparar(true);
    bloqueado.r.reproducir(n1, bloqueado.avisar);
    await vi.waitFor(() => expect(bloqueado.fines).toEqual(['fallo']));
    const roto = preparar();
    roto.r.reproducir(n1, roto.avisar);
    roto.audios[0].disparar('error');
    expect(roto.fines).toEqual(['fallo']);
  });

  test('al detener no avisa nada después, y la pausa congela el corte', () => {
    const { r, audios, fines, avisar } = preparar();
    r.reproducir(n1, avisar);
    r.detener();
    audios[0].disparar('ended');
    vi.advanceTimersByTime(20_000);
    expect(fines).toEqual([]);
    r.reproducir(n1, avisar);
    r.pausar();
    vi.advanceTimersByTime(20_000);
    expect(fines).toEqual([]);
    r.reanudar();
    vi.advanceTimersByTime(10_000);
    expect(fines).toEqual(['cortada']);
  });

  test('la velocidad de la voz llega al audio y el corte espera según esa velocidad', () => {
    const { r, audios, fines, avisar } = preparar();
    r.ponerRapidez(0.75);
    r.reproducir(n1, avisar);
    expect(audios[0].playbackRate).toBe(0.75);
    // 5 s de audio a 0,75× tardan 6,67 s; el corte llega 5 s después.
    vi.advanceTimersByTime(11_600);
    expect(fines).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(fines).toEqual(['cortada']);
    r.reproducir(n1, avisar);
    r.ponerRapidez(1.5);
    expect(audios[0].playbackRate).toBe(1.5);
  });
});
