// Arranque de la app (PLAN §7.1). El bucle por fotograma (PLAN §7.3) lo corre el simulador de la enfermedad
// cargada, que existe solo mientras se usa: al volver al menú o cambiar de enfermedad se destruye con todo lo suyo.
import { cargarTodo, ErrorDeValidacion, type Cargado } from './carga';
import { cargarCreditos, cargarIndice } from './datos/cargador';
import { crearEstado } from './estado';
import './interfaz/estilos.css';
import { avisosPermanentes, franjaDesarrollo } from './interfaz/avisos';
import { el } from './interfaz/dom';
import { pantallaCarga, pantallaError } from './interfaz/carga';
import { pantallaCreditos } from './interfaz/creditos';
import { pantallaInicio, type Opcion } from './interfaz/inicio';
import { pantallaPortada } from './interfaz/portada';
import { Simulador } from './simulador';
import { activarConGesto, crearMezclador } from './sonido/mezclador';
import { DEMO, silenciarParaDemo } from './demo/silencio';

// Modo demostración (`?demo`), para grabar el video de presentación: silencia la app y hace sola el recorrido.
silenciarParaDemo();
if (DEMO) void import('./demo/recorrido').then((m) => m.iniciarDemo());

const estado = crearEstado();
const mezclador = crearMezclador();
activarConGesto(mezclador);

/**
 * Datos publicados. En desarrollo, también la enfermedad de ejemplo ficticia y las enfermedades en preparación:
 * sus datos ya están en public/datos/, pero entran al índice publicado solo con las citas verificadas (PLAN §7.4).
 */
const FUENTES: { datos: string; raiz: string; indice?: string }[] = [
  { datos: '/datos/', raiz: '/' },
  ...(import.meta.env.DEV
    ? [{ datos: '/pruebas/ejemplo/', raiz: '/pruebas/ejemplo/' }, { datos: '/datos/', raiz: '/', indice: '/pruebas/en-preparacion.json' }]
    : []),
];

const app = el('div', { id: 'app' });
document.body.append(app, avisosPermanentes());
// import.meta.env.DEV es una constante: en la compilación publicada la franja ni siquiera se incluye.
if (import.meta.env.DEV) document.body.prepend(franjaDesarrollo());

let simulador: Simulador | null = null;

const leerEntradas = async () =>
  (
    await Promise.all(
      FUENTES.map((f) =>
        cargarIndice(f.datos, undefined, f.indice).then((lista) => lista.map((entrada): Opcion => ({ entrada, datos: f.datos, raiz: f.raiz })), () => []),
      ),
    )
  ).flat();

/** Portada: qué es la app. Toda visita empieza aquí, aunque la dirección termine en «#enfermedades». */
async function mostrarPortada() {
  simulador?.destruir();
  simulador = null;
  estado.cambiar({ enfermedadId: null });
  if (location.hash) history.replaceState(null, '', location.pathname);
  app.replaceChildren(
    pantallaPortada({
      entradas: await leerEntradas(),
      alEmpezar: () => void mostrarInicio(),
      alElegir: (opcion) => void elegir(opcion),
      alCreditos: () => void mostrarCreditos(),
    }),
  );
  scrollTo(0, 0);
}

async function mostrarInicio() {
  simulador?.destruir();
  simulador = null;
  estado.cambiar({ enfermedadId: null });
  if (location.hash !== '#enfermedades') history.replaceState(null, '', '#enfermedades');
  const entradas = await leerEntradas();
  app.replaceChildren(
    pantallaInicio({
      alPortada: () => void mostrarPortada(),
      entradas,
      modoPreguntas: estado.leer().modoPreguntas,
      alCambiarModoPreguntas: (modoPreguntas) => estado.cambiar({ modoPreguntas }),
      alElegir: (opcion) => void elegir(opcion),
      alCreditos: () => void mostrarCreditos(),
    }),
  );
  scrollTo(0, 0);
}

async function mostrarCreditos() {
  try {
    app.replaceChildren(pantallaCreditos(await cargarCreditos('/datos/'), () => void mostrarInicio()));
  } catch (error) {
    app.replaceChildren(pantallaError((error as Error).message, [], () => void mostrarInicio()));
  }
}

/** Cada elección cancela la anterior (RF-01): solo la última puede mostrarse. */
let eleccion = 0;

async function elegir(opcion: Opcion) {
  simulador?.destruir();
  simulador = null;
  const mia = ++eleccion;
  const cancelada = () => mia !== eleccion;
  const carga = pantallaCarga(opcion.entrada.nombre, () => {
    eleccion++;
    void (location.hash === '#enfermedades' ? mostrarInicio() : mostrarPortada());
  });
  app.replaceChildren(carga.elemento);
  try {
    const cargado = await cargarTodo(opcion, carga.progreso, cancelada);
    if (cargado && !cancelada()) mostrarSimulador(cargado);
  } catch (error) {
    if (cancelada()) return;
    const detalles = error instanceof ErrorDeValidacion ? error.problemas.map((p) => `${p.elemento} — ${p.regla}: ${p.detalle}`) : [];
    const titulo = error instanceof ErrorDeValidacion ? 'No se pudo cargar la enfermedad: sus datos no cumplen las reglas' : (error as Error).message;
    app.replaceChildren(pantallaError(titulo, detalles, () => void mostrarInicio()));
  } finally {
    carga.cerrar();
  }
}

function mostrarSimulador(cargado: Cargado) {
  estado.cambiar({ enfermedadId: cargado.datos.enfermedad.id });
  simulador = new Simulador(cargado, estado, mezclador, () => void mostrarInicio());
  app.replaceChildren(simulador.elemento);
}

// Quien abre el sitio siempre aterriza en la portada que explica la app (pedido del responsable).
void mostrarPortada();
