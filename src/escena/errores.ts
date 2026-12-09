import type { Enfermedad, IdNivel } from '../datos/tipos';

/** Niveles con algún modelo que no cargó, y cuáles (spec §13, CP-13). */
export function nivelesNoDisponibles(enfermedad: Enfermedad, fallidos: string[]) {
  const mapa = new Map<IdNivel, string[]>();
  for (const n of enfermedad.niveles) {
    const suyos = n.modelos.filter((m) => fallidos.includes(m));
    if (suyos.length) mapa.set(n.id, suyos);
  }
  return mapa;
}

export function hayWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

function aviso(contenedor: HTMLElement, estilo: string) {
  const div = document.createElement('div');
  div.setAttribute('role', 'alert');
  div.hidden = true;
  div.style.cssText = `position:absolute;left:50%;transform:translateX(-50%);padding:16px 24px;border-radius:10px;background:#ffffff;color:#24204a;font:18px/1.4 Nunito,system-ui,sans-serif;text-align:center;border:2.5px solid #24204a;box-shadow:0 4px 0 #24204a;${estilo}`;
  contenedor.appendChild(div);
  return div;
}

/** Mensaje en la escena cuando el navegador no tiene WebGL 2. */
export function avisarSinWebGL(contenedor: HTMLElement) {
  const div = aviso(contenedor, 'top:40%');
  div.textContent = 'Este navegador no puede mostrar la vista 3D (no tiene WebGL 2). Usa Chrome, Edge o Firefox actualizados.';
  div.hidden = false;
}

/** "Vista no disponible" en el nivel cuyo modelo no cargó, con el nombre del archivo; lo demás sigue. */
export function crearAvisoDeVista(contenedor: HTMLElement) {
  const div = aviso(contenedor, 'top:40%');
  return (modelos: string[] | undefined) => {
    div.hidden = !modelos;
    if (modelos) div.textContent = `Vista no disponible: no se pudo cargar ${modelos.join(', ')}`;
  };
}

/** Si el navegador pierde el contexto de WebGL, ofrece "Recargar vista" (spec §13). */
export function vigilarContexto(lienzo: HTMLCanvasElement, recargar: () => void) {
  const div = aviso(lienzo.parentElement!, 'top:40%');
  div.append('Se perdió la vista 3D. ');
  const boton = Object.assign(document.createElement('button'), { textContent: 'Recargar vista' });
  boton.style.cssText = 'font:inherit;padding:6px 14px;margin-left:8px;cursor:pointer';
  boton.onclick = recargar;
  div.append(boton);
  lienzo.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); // permite recuperarlo
    div.hidden = false;
  });
  lienzo.addEventListener('webglcontextrestored', () => (div.hidden = true));
}
