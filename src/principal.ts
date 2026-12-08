// Arranque de la app (PLAN §7.1). El bucle por fotograma vive en el simulador (T-61).
import { cargarIndice } from './datos/cargador';
import { crearEstado } from './estado';
import './interfaz/estilos.css';
import { el } from './interfaz/dom';
import { pantallaInicio, type Opcion } from './interfaz/inicio';
import { activarConGesto, crearMezclador } from './sonido/mezclador';

const estado = crearEstado();
const mezclador = crearMezclador();
activarConGesto(mezclador);

/** Datos publicados; en desarrollo, también la enfermedad de ejemplo ficticia (pruebas/ejemplo). */
const FUENTES = [{ datos: '/datos/', raiz: '/' }, ...(import.meta.env.DEV ? [{ datos: '/pruebas/ejemplo/', raiz: '/pruebas/ejemplo/' }] : [])];

const app = el('div', { id: 'app' });
document.body.append(app, el('p', { className: 'aviso-educativo', role: 'note' }, 'Material educativo. No reemplaza la consulta médica.'));

async function mostrarInicio() {
  const listas = await Promise.all(
    FUENTES.map((f) => cargarIndice(f.datos).then((lista) => lista.map((entrada): Opcion => ({ entrada, ...f })), () => [])),
  );
  app.replaceChildren(
    pantallaInicio({
      entradas: listas.flat(),
      modoPreguntas: estado.leer().modoPreguntas,
      alCambiarModoPreguntas: (modoPreguntas) => estado.cambiar({ modoPreguntas }),
      alElegir: (opcion) => console.info('elegida', opcion.entrada.id), // la carga llega en T-49
      alCreditos: () => console.info('créditos'), // T-60
    }),
  );
}

void mostrarInicio();
