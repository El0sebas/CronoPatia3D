import type { EventoSonoro, Sonido } from '../datos/tipos';

/** Si varios eventos sonoros caen en un mismo fotograma, suena solo el más fuerte (RF-10). */
export function masFuerte(eventos: EventoSonoro[], sonidos: Sonido[]): EventoSonoro | null {
  const fuerza = (e: EventoSonoro) => {
    const p = sonidos.find((s) => s.id === e.sonido)?.parametros ?? {};
    return p.intensidad ?? p.volumen ?? 0;
  };
  return eventos.reduce<EventoSonoro | null>((mejor, e) => (mejor && fuerza(mejor) >= fuerza(e) ? mejor : e), null);
}
