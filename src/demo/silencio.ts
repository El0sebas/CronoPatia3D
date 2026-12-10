// Modo demostración (`?demo`): herramienta para grabar el video de presentación; no es parte de la experiencia.
// Silencia la app para poner después la voz de quien presenta: los audios suenan sin volumen (el narrador sigue
// llevando el reloj y los subtítulos) y el contexto de sonido del ambiente no arranca. Con `?demo&sonido` suena todo.

export const DEMO = new URLSearchParams(location.search).has('demo');

export function silenciarParaDemo() {
  if (!DEMO || new URLSearchParams(location.search).has('sonido')) return;
  const reproducir = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    this.muted = true;
    return reproducir.call(this);
  };
  if (typeof AudioContext !== 'undefined') AudioContext.prototype.resume = () => Promise.resolve();
}
