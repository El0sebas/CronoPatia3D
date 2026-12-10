import { el } from './dom';
import { conIcono } from './iconos';

const CLAVE = 'cronopatia-guia-vista';

interface Partes {
  vista: HTMLElement;
  tiempo: HTMLElement;
  panel: HTMLElement;
  lateral: HTMLElement;
  reproducir: HTMLElement;
}

/** Guía de los controles en cuatro pasos, con un foco de luz sobre cada zona. Se ve sola la primera vez. */
export function iniciarGuia(contenedor: HTMLElement, partes: Partes) {
  const pasos: [HTMLElement, string, string][] = [
    [partes.vista, 'Este es el cuerpo en 3D', 'Arrastra para girarlo, usa la rueda para acercarte y haz clic en una parte para saber qué es y qué le pasa ahora. Arriba eliges cuerpo, órgano o tejido, y con «Comparar con sano» lo ves junto a un cuerpo sano. En la esquina están los ajustes y la pantalla completa.'],
    [partes.reproducir, 'Dale play', 'El tiempo avanza solo: verás pasar años, meses o minutos. La voz te cuenta lo que pasa en cada momento.'],
    [partes.tiempo, 'Tu línea del tiempo', 'Arrastra la barra para ir a cualquier momento. Los colores de abajo dicen cuánto lo nota la persona.'],
    [partes.panel, 'Lo que está pasando', 'Aquí lees cada etapa con calma. Las palabras subrayadas tienen una explicación: pasa el ratón por encima.'],
  ];
  const vista = () => {
    try {
      return localStorage.getItem(CLAVE) === '1';
    } catch {
      return false;
    }
  };
  const marcar = () => {
    try {
      localStorage.setItem(CLAVE, '1');
    } catch {
      /* sin almacenamiento: la guía volverá a salir la próxima vez */
    }
  };
  return {
    vista,
    mostrar() {
      let i = 0;
      const foco = el('div', { className: 'guia-foco' });
      const titulo = el('h2', { id: 'titulo-guia' });
      const texto = el('p', {});
      const cuenta = el('p', { className: 'guia-cuenta' });
      const siguiente = el('button', { type: 'button', className: 'principal' });
      const saltar = el('button', { type: 'button', className: 'secundario' }, 'Saltar la guía');
      const burbuja = el('div', { className: 'guia-burbuja', role: 'dialog', 'aria-labelledby': 'titulo-guia' }, cuenta, titulo, texto, el('div', { className: 'guia-acciones' }, saltar, siguiente));
      const capa = el('div', { className: 'guia' }, foco, burbuja);
      const terminar = () => {
        marcar();
        capa.remove();
        removeEventListener('resize', ubicar);
        partes.reproducir.focus();
      };
      function ubicar() {
        const r = pasos[i][0].getBoundingClientRect();
        Object.assign(foco.style, { left: `${r.left - 6}px`, top: `${r.top - 6}px`, width: `${r.width + 12}px`, height: `${r.height + 12}px` });
        const ancho = Math.min(360, innerWidth - 24);
        const izquierda = Math.min(Math.max(r.left + r.width / 2 - ancho / 2, 12), innerWidth - ancho - 12);
        burbuja.style.width = `${ancho}px`;
        burbuja.style.left = `${izquierda}px`;
        const alto = burbuja.offsetHeight;
        const limite = innerHeight - 50; // el aviso educativo queda siempre visible
        // Debajo de la zona si cabe; si no, encima; si tampoco, dentro de ella, abajo.
        const top = r.bottom + 16 + alto <= limite ? r.bottom + 16 : r.top - 16 - alto >= 8 ? r.top - 16 - alto : Math.max(limite - alto - 16, 8);
        burbuja.style.top = `${top}px`;
      }
      const ir = () => {
        const [, t, x] = pasos[i];
        cuenta.textContent = `Paso ${i + 1} de ${pasos.length}`;
        titulo.textContent = t;
        texto.textContent = x;
        siguiente.replaceChildren(...conIcono(i === pasos.length - 1 ? 'estrella' : 'siguiente', i === pasos.length - 1 ? '¡Entendido!' : 'Siguiente'));
        ubicar();
        siguiente.focus();
      };
      siguiente.onclick = () => (++i < pasos.length ? ir() : terminar());
      saltar.onclick = terminar;
      capa.onkeydown = (e) => e.key === 'Escape' && terminar();
      addEventListener('resize', ubicar);
      contenedor.append(capa);
      ir();
    },
  };
}
