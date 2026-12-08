// El simulador de una enfermedad cargada: une escena, línea de tiempo, narrador, sonido e interfaz
// en el bucle por fotograma (PLAN §7.3).
import * as THREE from 'three';
import type { Cargado } from './carga';
import type { EventoSonoro, IdNivel } from './datos/tipos';
import type { AlmacenEstado, Estado } from './estado';
import { EfectosAnimacion } from './escena/animaciones';
import { aplicarCapas } from './escena/capas';
import { Camarografo, nivelDisponible } from './escena/camara';
import { VigilanteFps } from './escena/calidad';
import { VistaComparada } from './escena/comparada';
import { EfectosSimples } from './escena/efectos';
import { crearAvisoDeVista, nivelesNoDisponibles, vigilarContexto } from './escena/errores';
import { liberar } from './escena/modelos';
import { Particulas } from './escena/particulas';
import { resaltar } from './escena/resaltado';
import { activarSeleccion } from './escena/seleccion';
import { Visor } from './escena/visor';
import { el } from './interfaz/dom';
import { dibujarMedidor } from './interfaz/medidor';
import { crearPanel } from './interfaz/panel';
import { controlesTiempo } from './interfaz/tiempo';
import { estadoEn, etapaEn, ubicarEtapas } from './linea-tiempo/etapas';
import { construirLinea, deCursor } from './linea-tiempo/fases';
import { datosMedidor } from './linea-tiempo/medidor';
import { PASO_MAXIMO, Reloj } from './linea-tiempo/reloj';
import { masFuerte } from './narrador/eventos';
import { ListaPendientes, type ElementoPendiente } from './narrador/pendientes';
import { etapaDelPanel } from './narrador/preguntas';
import { Ambiente } from './sonido/ambiente';
import type { Mezclador } from './sonido/mezclador';

const NOMBRES_NIVEL: Record<IdNivel, string> = { cuerpo: 'Cuerpo', organo: 'Órgano', tejido: 'Tejido' };

export class Simulador {
  readonly elemento: HTMLElement;
  private visor: Visor;
  private modelo = new THREE.Group();
  private reloj: Reloj;
  private pendientes: ListaPendientes;
  private ambiente: Ambiente | null;
  private quitar: (() => void)[] = [];
  private eventosDelCuadro: EventoSonoro[] = [];
  /** Hay una pregunta abierta: el panel muestra la etapa anterior para no adelantar la respuesta (RF-14). */
  private preguntaAbierta = false;

  constructor(
    private cargado: Cargado,
    private estado: AlmacenEstado,
    private mezclador: Mezclador | null,
    alVolverAlMenu: () => void,
  ) {
    const { enfermedad, estructuras } = cargado.datos;
    const { niveles, animaciones } = cargado.modelos;
    const linea = construirLinea(enfermedad.fases);
    const ubicadas = ubicarEtapas(enfermedad, linea);

    // Distribución de la pantalla (PLAN §9).
    const vista = el('section', { className: 'vista', 'aria-label': `Vista 3D: ${enfermedad.nombre}` });
    const lateral = el('aside', { className: 'lateral', 'aria-label': 'Opciones de la vista' });
    const panel = el('aside', { className: 'panel', 'aria-label': 'Información de la etapa' });
    this.visor = new Visor(vista);
    for (const grupo of niveles.values()) this.modelo.add(grupo);
    this.visor.escena.add(this.modelo);

    // El lado sano se copia antes de aplicar ningún efecto (comparada.ts).
    const comparada = new VistaComparada(enfermedad, niveles, animaciones);
    const efectos = new EfectosSimples(this.modelo, enfermedad.efectos);
    const ciclos = [...niveles].map(([id, g]) => new EfectosAnimacion(g, animaciones.get(id) ?? [], enfermedad.efectos));
    const particulas = new Particulas(this.modelo, enfermedad.efectos);
    const encuadres = new Map(enfermedad.niveles.map((n) => [n.id, n.camara]));
    const camara = new Camarografo(this.visor.camara, this.visor.controles, niveles, encuadres);
    const inicial = encuadres.get('cuerpo') ?? enfermedad.niveles[0].camara;
    this.visor.camara.position.fromArray(inicial.posicion);
    this.visor.controles.target.fromArray(inicial.objetivo);
    camara.nivel = enfermedad.niveles.find((n) => n.id === 'cuerpo')?.id ?? enfermedad.niveles[0].id;
    camara.escucharUsuario(this.visor.renderizador.domElement);
    const catalogo = new Map(estructuras.estructuras.map((e) => [e.id, e]));
    const etiqueta = activarSeleccion(this.visor.renderizador.domElement, this.visor.camara, () => this.modelo, () => catalogo);
    this.quitar.push(() => etiqueta.remove());
    const sinVista = nivelesNoDisponibles(enfermedad, cargado.modelos.fallidos);
    const avisoDeVista = crearAvisoDeVista(vista);
    vigilarContexto(this.visor.renderizador.domElement, () => this.visor.renderizador.forceContextRestore());

    this.ambiente = mezclador && new Ambiente(mezclador, enfermedad);
    this.pendientes = new ListaPendientes(enfermedad, linea, {
      modoPreguntas: () => this.estado.leer().modoPreguntas,
      narradorActivo: () => this.estado.leer().narradorActivo,
      alActivar: (e) => this.alActivar(e),
    });
    this.reloj = new Reloj(linea, this.pendientes);

    // Botones de nivel y "Volver" (RF-02).
    const botonesNivel = enfermedad.niveles.map((n) => {
      const b = el('button', { type: 'button', 'aria-pressed': 'false' }, NOMBRES_NIVEL[n.id]);
      b.onclick = () => irANivel(n.id);
      return b;
    });
    const volver = el('button', { type: 'button' }, '↑ Volver');
    volver.onclick = () => {
      camara.volver();
      this.estado.cambiar({ nivel: camara.nivel });
    };
    const menu = el('button', { type: 'button', className: 'menu' }, '← Menú');
    menu.onclick = alVolverAlMenu;
    vista.append(menu, el('div', { className: 'niveles', role: 'group', 'aria-label': 'Nivel' }, ...botonesNivel, volver));
    const irANivel = (id: IdNivel) => {
      camara.ir(id);
      this.estado.cambiar({ nivel: id });
    };

    const tiempo = controlesTiempo(linea, {
      reproducirOPausar: () => (['detenido', 'pausaUsuario', 'pausaFase', 'terminado'].includes(this.reloj.estado) ? this.reproducir() : this.pausar()),
      reiniciar: () => {
        this.reloj.reiniciar();
        this.pendientes.recalcular(0);
      },
      etapaAnterior: () => this.saltar(ubicadas[Math.max(etapaEn(ubicadas, this.reloj.tiempo).indice - 1, 0)].inicio),
      etapaSiguiente: () => {
        const i = etapaEn(ubicadas, this.reloj.tiempo).indice;
        if (i + 1 < ubicadas.length) this.saltar(ubicadas[i + 1].inicio);
      },
      irACursor: (p) => this.saltar(deCursor(linea, p)),
      cambiarVelocidad: (v) => this.reloj.cambiarVelocidad(v),
      volverAlMenu: alVolverAlMenu,
    });
    dibujarMedidor(tiempo.medidor, datosMedidor(enfermedad, linea, ubicadas));
    const infoEtapa = crearPanel(panel, cargado.datos.glosario, enfermedad.fuentes);
    let etapaEnPanel = -1;
    this.elemento = el('div', { className: 'simulador' }, lateral, vista, panel, tiempo.elemento);

    // Cambios del estado que tocan la escena o el sonido.
    let etapaMostrada = -1;
    const aplicarVista = (e: Readonly<Estado>) => {
      const etapa = etapaEn(ubicadas, this.reloj.tiempo).ubicada.etapa;
      const resaltadas = new Set(etapa.estructuras);
      aplicarCapas(this.modelo, e.capas, resaltadas);
      this.visor.contorno.selectedObjects = resaltar(this.modelo, resaltadas, e.resaltado);
      this.visor.ponerCalidad(e.vistaComparada ? 'basica' : e.calidad, camara.nivel === 'tejido');
      this.visor.ponerComparada(e.vistaComparada ? comparada.escena : null);
      this.ambiente?.ponerNivel(camara.nivel);
      this.mezclador?.ponerAmbiente(e.volumenAmbiente, e.ambienteSilenciado);
      for (const [i, b] of botonesNivel.entries()) b.setAttribute('aria-pressed', String(enfermedad.niveles[i].id === camara.nivel));
      volver.disabled = camara.nivel === 'cuerpo';
      avisoDeVista(sinVista.get(camara.nivel));
    };
    this.quitar.push(this.estado.suscribir((e) => aplicarVista(e)));
    this.estado.cambiar({ nivel: camara.nivel });

    // Bucle por fotograma (PLAN §7.3).
    const vigilante = new VigilanteFps();
    let anterior = performance.now();
    this.visor.renderizador.setAnimationLoop((ahora) => {
      // 1. Paso real (sin tope para medir los fps; con tope para todo lo demás).
      const real = Math.max((ahora - anterior) / 1000, 0);
      anterior = ahora;
      const paso = Math.min(real, PASO_MAXIMO);
      const e = this.estado.leer();
      const pausaUsuario = this.reloj.estado === 'pausaUsuario';
      // 2. Reloj; los eventos sonoros del cuadro: suena solo el más fuerte (RF-10).
      if (this.reloj.estado === 'reproduciendo') this.reloj.avanzar(paso);
      const efecto = masFuerte(this.eventosDelCuadro, enfermedad.sonidos);
      if (efecto) this.ambiente?.efecto(efecto.sonido);
      this.eventosDelCuadro = [];
      // 3. Etapa e interpolación.
      const { indice, ubicada } = etapaEn(ubicadas, this.reloj.tiempo);
      const { visual, sonoro } = estadoEn(ubicadas, this.reloj.tiempo);
      if (indice !== etapaMostrada) {
        etapaMostrada = indice;
        const nivel = nivelDisponible(enfermedad, camara.nivel, ubicada.etapa.id);
        if (nivel !== camara.nivel) irANivel(nivel);
        else aplicarVista(e);
      }
      // 4. Escena: los ciclos y partículas solo se detienen en la pausa del usuario (spec §9).
      const pasoCiclos = pausaUsuario ? 0 : paso;
      const fases = this.ambiente?.fases() ?? {};
      for (const c of ciclos) c.actualizar(visual, sonoro, pasoCiclos, fases);
      efectos.aplicar(visual);
      particulas.actualizar(visual, sonoro, pasoCiclos);
      camara.actualizar(paso);
      if (e.vistaComparada) comparada.actualizar(pasoCiclos, e.capas);
      this.visor.dibujar();
      // 5. Sonido.
      if (!pausaUsuario) this.ambiente?.actualizar(sonoro);
      // 6. Interfaz.
      const enPanel = etapaDelPanel(indice, this.preguntaAbierta);
      if (enPanel !== etapaEnPanel) infoEtapa.mostrar(ubicadas[(etapaEnPanel = enPanel)].etapa);
      tiempo.actualizar({ estado: this.reloj.estado, tiempo: this.reloj.tiempo, velocidad: this.reloj.velocidad });
      // 7. Calidad: baja sola a básica tras 3 s por debajo de 30 fps, salvo elección manual (RNF-01).
      if (e.calidad === 'alta' && !e.calidadManual && !e.vistaComparada && vigilante.medir(real)) this.estado.cambiar({ calidad: 'basica' });
    });
  }

  private reproducir() {
    this.reloj.reproducir();
    void this.mezclador?.reanudar();
  }

  private pausar() {
    this.reloj.pausar();
    void this.mezclador?.pausar();
  }

  /** Cursor y etapas: lo que queda en el punto o después vuelve a estar pendiente (RN-06, RN-08). */
  private saltar(t: number) {
    this.reloj.irA(t);
    this.pendientes.recalcular(this.reloj.tiempo);
    if (this.reloj.estado !== 'pausaUsuario') void this.mezclador?.reanudar();
  }

  private alActivar(e: ElementoPendiente) {
    if (e.tipo === 'evento') this.eventosDelCuadro.push(e.evento);
    // shortcut: sin narrador ni preguntas todavía, el reloj sigue al instante; llegan en T-54 y T-55.
    else queueMicrotask(() => this.reloj.continuar());
  }

  /** Cancela y libera todo al volver al menú o cambiar de enfermedad (RF-01). */
  destruir() {
    this.visor.renderizador.setAnimationLoop(null);
    for (const q of this.quitar) q();
    for (const g of this.cargado.modelos.niveles.values()) liberar(g);
    this.ambiente?.liberar();
    this.visor.renderizador.dispose();
    this.elemento.remove();
  }
}
