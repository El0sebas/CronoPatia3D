// El simulador de una enfermedad cargada: une escena, línea de tiempo, narrador, sonido e interfaz
// en el bucle por fotograma (PLAN §7.3).
import { DEMO } from './demo/silencio';
import * as THREE from 'three';
import type { Cargado } from './carga';
import type { Etapa, EventoSonoro, IdNivel, Narracion, Nivel, Pregunta } from './datos/tipos';

const GIRO = Math.PI / 36; // 5° por pulsación de flecha
const ACERCAMIENTO = 0.9;
import type { AlmacenEstado, Estado } from './estado';
import { EfectosAnimacion } from './escena/animaciones';
import { animarCapas, aplicarCapas, apartarContexto, capasAlEntrar, materialesDeContexto } from './escena/capas';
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
import { crearAnunciador } from './interfaz/anunciador';
import { el } from './interfaz/dom';
import { conIcono, icono } from './interfaz/iconos';
import { iniciarGuia } from './interfaz/guia';
import { pantallaIntro } from './interfaz/intro';
import { tarjetaSintomas } from './interfaz/sintomas';
import { duracionHistoria, fraseEn, historiaDe } from './interfaz/vida-diaria';
import { tarjetaFinal } from './interfaz/final';
import { VozDiaria } from './narrador/voz-diaria';
import { controlesLaterales } from './interfaz/lateral';
import { dibujarMedidor, PUEDE_OCURRIR, TEXTO_NIVEL } from './interfaz/medidor';
import { VELOCIDADES_VOZ, controlesNarrador, textoVelocidadVoz } from './interfaz/narrador';
import { ventanaPregunta } from './interfaz/pregunta';
import { crearPanel } from './interfaz/panel';
import { activarTeclado } from './interfaz/teclado';
import { controlesTiempo, type AccionesTiempo } from './interfaz/tiempo';
import { estadoEn, etapaEn, ubicarEtapas } from './linea-tiempo/etapas';
import { aGlobal, construirLinea, deCursor, tramoEn } from './linea-tiempo/fases';
import { datosMedidor } from './linea-tiempo/medidor';
import { PASO_MAXIMO, Reloj } from './linea-tiempo/reloj';
import { masFuerte } from './narrador/eventos';
import { ListaPendientes, type ElementoPendiente } from './narrador/pendientes';
import { etapaDelPanel, PreguntaAbierta } from './narrador/preguntas';
import { duracion, Reproductor } from './narrador/reproductor';
import { crearTemporizador, subtituloEn } from './narrador/subtitulos';
import { Ambiente } from './sonido/ambiente';
import type { Mezclador } from './sonido/mezclador';

/** Estados del reloj en los que el botón principal dice «Reproducir». */
const DETENIDO = ['detenido', 'pausaUsuario', 'pausaFase', 'terminado'];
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
  private preguntaAbierta: PreguntaAbierta | null = null;
  private alReproducir?: () => void;
  /** Narraciones con encuadre, por su momento global: al saltar, la cámara viaja al lugar de ese momento. */
  private encuadresNarrados: { momento: number; n: Narracion }[] = [];
  private encuadreActual: string | null = null;
  private viajeAlSaltar?: ReturnType<typeof setTimeout>;
  private vista: HTMLElement;
  private anunciador = crearAnunciador();
  private camara: Camarografo;
  private reproductor: Reproductor;
  /** Narración en curso: con audio, o solo subtítulos con un reloj real (narrador apagado o audio que falla, RN-09). */
  private narracion: { n: Narracion; audio: boolean; reloj: ReturnType<typeof crearTemporizador> } | null = null;
  /** Voz de la escena «En su día a día»; nunca a la vez que una narración. */
  private vozDiaria = new VozDiaria();
  /** Historia «En su día a día» de la etapa del panel: segundo que va, si ya se contó y si se quedó sin voz. */
  private dia: ReturnType<typeof historiaDe> = null;
  private tDia = 0;
  private diaContada = false;
  private diaAvisada = false;
  private diaSinVoz = false;
  private vozFinal: HTMLAudioElement | null = null;

  constructor(
    private cargado: Cargado,
    private estado: AlmacenEstado,
    private mezclador: Mezclador | null,
    alVolverAlMenu: () => void,
  ) {
    const { enfermedad, estructuras } = cargado.datos;
    const { niveles, animaciones } = cargado.modelos;
    const linea = construirLinea(enfermedad.fases);
    this.encuadresNarrados = enfermedad.narraciones
      .filter((n) => n.camara)
      .map((n) => ({ momento: aGlobal(linea, n.fase, n.momento), n }))
      .sort((a, b) => a.momento - b.momento);
    const ubicadas = ubicarEtapas(enfermedad, linea);

    // Distribución de la pantalla (PLAN §9).
    const vista = el('section', { className: 'vista', 'aria-label': `Vista 3D: ${enfermedad.nombre}` });
    const lateral = el('aside', { className: 'lateral', 'aria-label': 'Opciones de la vista' });
    const panel = el('aside', { className: 'panel', 'aria-label': 'Información de la etapa' });
    this.vista = vista;
    this.visor = new Visor(vista);
    for (const grupo of niveles.values()) this.modelo.add(grupo);
    this.visor.escena.add(this.modelo);

    // El lado sano se copia antes de aplicar ningún efecto (comparada.ts).
    const comparada = new VistaComparada(enfermedad, niveles, animaciones);
    const efectos = new EfectosSimples(this.modelo, enfermedad.efectos);
    const ciclos = [...niveles].map(([id, g]) => new EfectosAnimacion(g, animaciones.get(id) ?? [], enfermedad.efectos));
    const particulas = new Particulas(this.modelo, enfermedad.efectos);
    const contexto = materialesDeContexto(this.modelo);
    const encuadres = new Map(enfermedad.niveles.map((n) => [n.id, n.camara]));
    const camara = (this.camara = new Camarografo(this.visor.camara, this.visor.controles, niveles, encuadres));
    this.reproductor = new Reproductor(cargado.opcion.raiz);
    this.reproductor.volumen = this.estado.leer().volumenNarrador;
    this.reproductor.rapidez = this.estado.leer().velocidadVoz;
    this.reproductor.precargar(enfermedad.narraciones);
    const inicial = encuadres.get('cuerpo') ?? enfermedad.niveles[0].camara;
    this.visor.camara.position.fromArray(inicial.posicion);
    this.visor.controles.target.fromArray(inicial.objetivo);
    camara.nivel = enfermedad.niveles.find((n) => n.id === 'cuerpo')?.id ?? enfermedad.niveles[0].id;
    this.niveles = new Map(enfermedad.niveles.map((n) => [n.id, n]));
    camara.escucharUsuario(this.visor.renderizador.domElement);
    const catalogo = new Map(estructuras.estructuras.map((e) => [e.id, e]));
    let etapaVisible: Etapa | null = null;
    const etiqueta = activarSeleccion(this.visor.renderizador.domElement, this.visor.camara, () => this.modelo, () => catalogo, () => etapaVisible, enfermedad.etapas);
    this.quitar.push(() => etiqueta.remove());
    // Para las pruebas de calidad, y para el modo demostración (`?demo`), que gira la cámara como al arrastrar.
    if (import.meta.env.DEV || DEMO) (window as unknown as { __sim: Simulador }).__sim = this;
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
      b.onclick = () => irANivel(n.id, true);
      return b;
    });
    const volver = el('button', { type: 'button', 'aria-label': 'Volver' }, ...conIcono('subir', 'Volver'));
    const volverNivel = () => {
      if (volver.disabled) return;
      camara.volver();
      this.ponerNivel(camara.nivel);
    };
    volver.onclick = volverNivel;
    const menu = el('button', { type: 'button', className: 'menu', 'aria-label': 'Menú' }, ...conIcono('casa', 'Menú'));
    menu.onclick = alVolverAlMenu;
    // Pantalla completa del 3D: la vista lleva consigo los subtítulos, las preguntas y la etapa actual.
    const completa = el('button', { type: 'button', className: 'pantalla-completa', 'aria-label': 'Pantalla completa' }, icono('ampliar'));
    const alternarCompleta = () =>
      void (document.fullscreenElement ? document.exitFullscreen() : vista.requestFullscreen()).catch(() => {});
    completa.onclick = alternarCompleta;
    const alCambiarCompleta = () => {
      const dentro = document.fullscreenElement === vista;
      completa.replaceChildren(icono(dentro ? 'reducir' : 'ampliar'));
      completa.setAttribute('aria-label', dentro ? 'Salir de pantalla completa' : 'Pantalla completa');
    };
    document.addEventListener('fullscreenchange', alCambiarCompleta);
    this.quitar.push(() => document.removeEventListener('fullscreenchange', alCambiarCompleta));
    const ayuda = el('button', { type: 'button', className: 'boton-ayuda', 'aria-label': '¿Cómo se usa?', title: '¿Cómo se usa?' }, icono('ayuda'));
    completa.title = 'Pantalla completa (F)';
    // Ajustes (capas, ambiente, calidad…): un cajón que se abre sobre el 3D, para que la vista tenga más espacio.
    const ajustes = el('button', { type: 'button', className: 'boton-ajustes', 'aria-label': 'Ajustes', 'aria-expanded': 'false', title: 'Ajustes' }, icono('ajustes'));
    const cerrarAjustes = el('button', { type: 'button', className: 'cerrar-ajustes', 'aria-label': 'Cerrar ajustes' }, icono('cerrar'));
    const abrirAjustes = (abrir: boolean) => {
      this.elemento.classList.toggle('ajustes-abiertos', abrir);
      lateral.inert = !abrir;
      ajustes.setAttribute('aria-expanded', String(abrir));
      (abrir ? cerrarAjustes : ajustes).focus();
    };
    ajustes.onclick = () => abrirAjustes(!this.elemento.classList.contains('ajustes-abiertos'));
    cerrarAjustes.onclick = () => abrirAjustes(false);
    lateral.onkeydown = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      abrirAjustes(false);
    };
    lateral.inert = true;
    lateral.append(el('div', { className: 'cabecera-ajustes' }, el('h2', {}, 'Ajustes'), cerrarAjustes));
    // «Sano vs. enfermo» a la vista: es de lo más educativo y no debe quedar escondido en los ajustes.
    const comparar = el('button', { type: 'button', className: 'boton-comparar', 'aria-pressed': 'false', title: 'Sano vs. enfermo (V)' }, ...conIcono('comparar', 'Comparar con sano'));
    comparar.onclick = () => this.estado.cambiar({ vistaComparada: !this.estado.leer().vistaComparada });
    const verComparar = (activa: boolean) => {
      comparar.setAttribute('aria-pressed', String(activa));
      vista.classList.toggle('comparando', activa); // los rótulos «Sano» y «Enfermo» ocupan la franja de arriba
    };
    verComparar(this.estado.leer().vistaComparada);
    this.quitar.push(this.estado.suscribir((e) => verComparar(e.vistaComparada)));
    const chipEtapa = el('p', { className: 'chip-etapa', 'aria-hidden': 'true' });
    // Cerrar la tarjeta también corta la voz de su historia (y el reloj deja de esperarla).
    const sintomas = tarjetaSintomas(() => {
      this.vozDiaria.cancelar();
      this.diaContada = true;
    });
    let finalMostrado = false;
    let giroTocado = false;
    this.visor.controles.addEventListener('start', () => {
      giroTocado = finalMostrado; // si el usuario mueve la cámara en el final, el giro se detiene
      this.visor.controles.autoRotate = false;
    });
    // En pantalla completa la línea de tiempo queda fuera: una barra flotante permite retroceder una etapa,
    // pausar o seguir, saltar a la siguiente, cambiar la velocidad de la voz y ver en qué momento va.
    const flotante = el('button', { type: 'button', className: 'principal', 'aria-label': 'Reproducir en pantalla completa', title: 'Reproducir (espacio)' }, icono('reproducir'));
    const anteriorCompleta = el('button', { type: 'button', 'aria-label': 'Etapa anterior en pantalla completa', title: 'Etapa anterior' }, icono('anterior'));
    const siguienteCompleta = el('button', { type: 'button', 'aria-label': 'Etapa siguiente en pantalla completa', title: 'Etapa siguiente' }, icono('siguiente'));
    const vozCompleta = el('button', { type: 'button', className: 'velocidad-voz' });
    const relojCompleta = el('span', { className: 'reloj-completa' });
    const barraCompleta = el('div', { className: 'barra-completa', role: 'group', 'aria-label': 'Controles en pantalla completa' }, anteriorCompleta, flotante, siguienteCompleta, relojCompleta, vozCompleta);
    let flotanteEnPausa = true;
    vista.append(
      barraCompleta,
      menu,
      el('div', { className: 'niveles', role: 'group', 'aria-label': 'Nivel' }, ...botonesNivel, volver),
      el('div', { className: 'esquina' }, ajustes, ayuda, completa),
      comparar,
      chipEtapa,
      sintomas.elemento,
    );
    /**
     * `deEtapa`: el usuario eligió el nivel. Si en la etapa actual una narración ya mostró ese nivel en un lugar
     * propio (el ojo, los pies), la cámara va ahí y no al encuadre general del nivel (el páncreas).
     */
    const irANivel = (id: IdNivel, deEtapa = false) => {
      const inicio = ubicadas[etapaEn(ubicadas, this.reloj.tiempo).indice].inicio;
      const propio = deEtapa
        ? this.encuadresNarrados.filter((x) => x.momento >= inicio - 1e-6 && x.momento <= this.reloj.tiempo + 1e-6 && x.n.camara?.nivel === id).pop()?.n.camara
        : undefined;
      camara.ir(id, propio ?? encuadres.get(id));
      this.ponerNivel(id);
    };

    const tiempoAcciones: AccionesTiempo = {
      reproducirOPausar: () => (DETENIDO.includes(this.reloj.estado) ? this.reproducir() : this.pausar()),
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
    };
    flotante.onclick = tiempoAcciones.reproducirOPausar;
    anteriorCompleta.onclick = tiempoAcciones.etapaAnterior;
    siguienteCompleta.onclick = tiempoAcciones.etapaSiguiente;

    const activarNarrador = (activo: boolean) => {
      if (!activo) this.saltarNarracion();
      this.estado.cambiar({ narradorActivo: activo });
    };
    const repetir = () => {
      const n = this.pendientes.ultimaNarracion(this.reloj.tiempo);
      if (!n) return;
      if (this.estado.leer().narradorActivo) this.reloj.esperarNarracion();
      this.narrar(n);
    };
    const narrador = controlesNarrador(
      {
        activar: activarNarrador,
        saltar: () => this.saltarNarracion(),
        repetir,
        volumen: (v) => {
          this.reproductor.ponerVolumen(v);
          this.estado.cambiar({ volumenNarrador: v });
        },
        velocidad: (v) => this.estado.cambiar({ velocidadVoz: v }),
      },
      { activo: this.estado.leer().narradorActivo, volumen: this.estado.leer().volumenNarrador, velocidad: this.estado.leer().velocidadVoz },
    );
    // La velocidad de la voz se cambia desde el botón del narrador, la barra de pantalla completa o Ajustes.
    const verVozCompleta = (v: number) => {
      vozCompleta.textContent = `Voz ${textoVelocidadVoz(v)}`;
      vozCompleta.setAttribute('aria-label', `Velocidad de la voz: ${textoVelocidadVoz(v)}`);
      vozCompleta.title = 'Velocidad de la voz: clic para cambiarla';
    };
    vozCompleta.onclick = () => {
      const i = VELOCIDADES_VOZ.indexOf(this.estado.leer().velocidadVoz);
      this.estado.cambiar({ velocidadVoz: VELOCIDADES_VOZ[(i + 1) % VELOCIDADES_VOZ.length] });
    };
    verVozCompleta(this.estado.leer().velocidadVoz);
    narrador.ponerVelocidad(this.estado.leer().velocidadVoz);
    this.quitar.push(
      this.estado.suscribir((e, cambio) => {
        if (cambio.velocidadVoz === undefined) return;
        this.reproductor.ponerRapidez(e.velocidadVoz);
        narrador.ponerVelocidad(e.velocidadVoz);
        verVozCompleta(e.velocidadVoz);
      }),
    );
    const tiempo = controlesTiempo(linea, tiempoAcciones, narrador.controles);
    const siguienteTiempo = tiempo.elemento.querySelector<HTMLButtonElement>("button[aria-label='Etapa siguiente']");
    dibujarMedidor(tiempo.medidor, datosMedidor(enfermedad, linea, ubicadas));
    // El final del viaje se muestra sobre el 3D, con los botones del final de la línea de tiempo.
    const cierre = tarjetaFinal(enfermedad, tiempo.elemento.querySelector('.final') as HTMLElement);
    vista.append(cierre.elemento);
    const infoEtapa = crearPanel(panel, cargado.datos.glosario, enfermedad.fuentes);
    let etapaEnPanel = -1;
    vista.append(narrador.subtitulo);
    // Mapa de teclas (spec §10, CA-07). El lienzo recibe el foco para que las flechas giren la cámara.
    const lienzo = this.visor.renderizador.domElement;
    lienzo.tabIndex = 0;
    // "application": el lector de pantalla deja pasar las flechas, que giran la cámara (RNF-03).
    lienzo.setAttribute('role', 'application');
    lienzo.setAttribute('aria-roledescription', 'vista 3D');
    const cambiarVelocidad = (paso: number) => {
      const lista = tramoEn(linea, this.reloj.tiempo).fase.velocidades;
      const v = this.reloj.velocidad;
      const i = lista.findIndex((x) => x.valor === v.valor && x.unidad === v.unidad);
      this.reloj.cambiarVelocidad(lista[Math.min(Math.max(i + paso, 0), lista.length - 1)]);
    };
    const alternar = (clave: 'resaltado' | 'ambienteSilenciado' | 'vistaComparada' | 'modoPreguntas') =>
      this.estado.cambiar({ [clave]: !this.estado.leer()[clave] });
    const nivelN = (i: number) => () => {
      const id = (['cuerpo', 'organo', 'tejido'] as const)[i];
      if (encuadres.has(id)) irANivel(id, true);
    };
    this.quitar.push(
      activarTeclado({
        reproducirOPausar: tiempoAcciones.reproducirOPausar,
        reiniciar: tiempoAcciones.reiniciar,
        etapaAnterior: tiempoAcciones.etapaAnterior,
        etapaSiguiente: tiempoAcciones.etapaSiguiente,
        velocidadMenor: () => cambiarVelocidad(-1),
        velocidadMayor: () => cambiarVelocidad(1),
        nivel1: nivelN(0),
        nivel2: nivelN(1),
        nivel3: nivelN(2),
        volver: volverNivel,
        girarIzquierda: () => camara.girar(-GIRO, 0),
        girarDerecha: () => camara.girar(GIRO, 0),
        girarArriba: () => camara.girar(0, GIRO),
        girarAbajo: () => camara.girar(0, -GIRO),
        acercar: () => camara.acercar(ACERCAMIENTO),
        alejar: () => camara.acercar(1 / ACERCAMIENTO),
        narrador: () => activarNarrador(!this.estado.leer().narradorActivo),
        saltar: () => this.saltarNarracion(),
        repetir,
        resaltado: () => alternar('resaltado'),
        silenciarAmbiente: () => alternar('ambienteSilenciado'),
        calidad: () => {
          const e = this.estado.leer();
          if (!e.vistaComparada) this.estado.cambiar({ calidad: e.calidad === 'alta' ? 'basica' : 'alta', calidadManual: true });
        },
        comparada: () => alternar('vistaComparada'),
        preguntas: () => alternar('modoPreguntas'),
        pantallaCompleta: alternarCompleta,
      }),
    );

    const laterales = controlesLaterales(this.estado);
    lateral.append(laterales.elemento);
    this.quitar.push(laterales.quitar);
    vista.append(lateral); // el cajón de ajustes vive dentro del 3D (también en pantalla completa)
    this.elemento = el('main', { className: 'simulador' }, vista, panel, tiempo.elemento, this.anunciador.elemento);

    // Cambios del estado que tocan la escena o el sonido.
    let etapaMostrada = -1;
    let capasPuestas = false; // la primera vez, las capas se ponen de golpe; después aparecen y desaparecen poco a poco
    const aplicarVista = (e: Readonly<Estado>) => {
      const etapa = etapaEn(ubicadas, this.reloj.tiempo).ubicada.etapa;
      const resaltadas = new Set(etapa.estructuras);
      aplicarCapas(this.modelo, e.capas, resaltadas, capasPuestas);
      capasPuestas = true;
      this.visor.contorno.selectedObjects = resaltar(this.modelo, resaltadas, e.resaltado);
      comparada.ponerVista(e.capas, resaltadas, e.resaltado, capasPuestas);
      this.visor.contornoComparada = comparada.contorno;
      this.visor.ponerCalidad(e.vistaComparada ? 'basica' : e.calidad, camara.nivel === 'tejido');
      this.visor.ponerComparada(e.vistaComparada ? comparada.escena : null);
      this.ambiente?.ponerNivel(camara.nivel);
      this.mezclador?.ponerAmbiente(e.volumenAmbiente, e.ambienteSilenciado);
      for (const [i, b] of botonesNivel.entries()) b.setAttribute('aria-pressed', String(enfermedad.niveles[i].id === camara.nivel));
      volver.disabled = camara.nivel === 'cuerpo';
      lienzo.setAttribute(
        'aria-label',
        `${enfermedad.nombre}, nivel ${NOMBRES_NIVEL[camara.nivel].toLowerCase()}. Flechas para girar; + y − para acercar.`,
      );
      avisoDeVista(sinVista.get(camara.nivel));
    };
    this.quitar.push(
      this.estado.suscribir((e, cambio) => {
        // Apagar el modo con una pregunta abierta equivale a "Omitir" (RF-14).
        if (cambio.modoPreguntas === false) this.preguntaAbierta?.cerrar();
        aplicarVista(e);
      }),
    );
    this.ponerNivel(camara.nivel, true);

    // Bienvenida: qué es la enfermedad y qué se va a ver; después, la guía de los controles (la primera vez).
    const guia = () => iniciarGuia(this.elemento, { vista, tiempo: tiempo.elemento, panel, lateral, reproducir: tiempo.elemento.querySelector('.principal') as HTMLElement });
    ayuda.onclick = () => guia().mostrar();
    // «¡Empezar el viaje!» arranca el reloj; la primera vez, antes, se muestra la guía de los controles.
    const intro = pantallaIntro(enfermedad, cargado.opcion.raiz, this.reproductor.volumen, () => {
      intro.cerrar();
      const g = guia();
      if (!g.vista()) g.mostrar();
      else this.reproducir();
    }, () => {
      intro.cerrar();
      lienzo.focus();
    }, this.reproductor.rapidez);
    this.elemento.append(intro);
    this.alReproducir = () => intro.isConnected && intro.cerrar(); // si alguien da play directo, la bienvenida se va
    this.quitar.push(() => intro.detener());

    // La pestaña oculta pausa como el usuario (spec §9, CP-16): al volver no se saltó nada.
    const alOcultar = () => {
      if (document.hidden) this.pausar();
    };
    document.addEventListener('visibilitychange', alOcultar);
    this.quitar.push(() => document.removeEventListener('visibilitychange', alOcultar));

    // Bucle por fotograma (PLAN §7.3).
    const vigilante = new VigilanteFps();
    const suave: Record<string, number> = {};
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
      // Los cambios de estado se animan (≈ 1 s) aunque se salte de etapa: nada aparece de golpe.
      const k = 1 - Math.exp(-paso * 3.5);
      for (const [clave, v] of Object.entries(visual)) suave[clave] = clave in suave ? suave[clave] + (v - suave[clave]) * k : v;
      efectos.aplicar(suave);
      particulas.actualizar(suave, sonoro, pasoCiclos);
      animarCapas(this.modelo, paso);
      camara.actualizar(paso);
      vista.classList.toggle('viajando', camara.viajando);
      apartarContexto(contexto, this.visor.distancia);
      if (e.vistaComparada) comparada.actualizar(pasoCiclos, this.visor.distancia, paso);
      this.visor.dibujar();
      // 5. Sonido.
      if (!pausaUsuario) this.ambiente?.actualizar(sonoro);
      // 6. Interfaz.
      const enPanel = etapaDelPanel(indice, !!this.preguntaAbierta || this.pendientes.preguntaEn(this.reloj.tiempo));
      if (enPanel !== etapaEnPanel) {
        const etapa = ubicadas[(etapaEnPanel = enPanel)].etapa;
        etapaVisible = etapa;
        etiqueta.hidden = true; // la tarjeta de una parte hablaba de la etapa anterior
        infoEtapa.mostrar(etapa);
        chipEtapa.textContent = etapa.nombre;
        // «En su día a día»: la historia de la etapa, que el narrador lee cuando no hay otra narración.
        this.dia = historiaDe(cargado.datos.historias, etapa.id);
        this.tDia = 0;
        this.diaContada = this.diaAvisada = this.diaSinVoz = false;
        sintomas.mostrar(etapa, this.dia, !this.dia);
        this.vozDiaria.programar(this.dia ? `${cargado.opcion.raiz}audio/${enfermedad.id}/dia-${etapa.id}.mp3` : null);
        this.anunciador.anunciar(`Etapa: ${etapa.nombre}. ${TEXTO_NIVEL[etapa.nivelSintomas]}.${etapa.condicional ? ` ${PUEDE_OCURRIR}.` : ''}`);
      }
      tiempo.actualizar({ estado: this.reloj.estado, tiempo: this.reloj.tiempo, velocidad: this.reloj.velocidad });
      // En la última etapa, «Etapa siguiente» no hace nada: se ve apagado (sin perder el foco).
      const ultima = String(indice === ubicadas.length - 1);
      if (siguienteTiempo && siguienteTiempo.getAttribute('aria-disabled') !== ultima) {
        siguienteTiempo.setAttribute('aria-disabled', ultima);
        siguienteCompleta.setAttribute('aria-disabled', ultima);
      }
      const estadoAhora = this.estado.leer();
      const conIntro = !!this.elemento.querySelector('.intro');
      const seguir = estadoAhora.narradorActivo && !this.narracion && !this.preguntaAbierta && !conIntro;
      this.vozDiaria.actualizar(
        paso,
        { libre: seguir && this.reloj.estado === 'reproduciendo', seguir, pausado: pausaUsuario },
        this.reproductor.volumen,
        this.reproductor.rapidez,
        {
          // Como una narración: el reloj espera la historia y el 3D sigue moviéndose.
          alEmpezar: () => {
            sintomas.abrir();
            this.reloj.esperarNarracion();
            this.mezclador?.narracion(true); // el ambiente baja, como con las narraciones
          },
          alTerminar: (motivo) => {
            this.mezclador?.narracion(false);
            if (motivo === 'fallo') this.diaSinVoz = true;
            else this.diaContada = true;
            this.reloj.soltarEspera();
          },
        },
      );
      // La animación va al ritmo de la voz; sin narrador (o sin audio), a su propio ritmo mientras el reloj anda.
      const dia = this.dia;
      const sinVoz = !estadoAhora.narradorActivo || this.diaSinVoz;
      if (dia) {
        const fin = duracionHistoria(dia.historia);
        // Sin narrador (o sin audio) la historia va a su ritmo, pero también después de los subtítulos de la narración.
        const sinNadaDelante = !this.narracion && !this.preguntaAbierta && !conIntro;
        if (sinVoz && !this.diaContada && sinNadaDelante) sintomas.abrir();
        if (this.vozDiaria.hablando) this.tDia = this.vozDiaria.tiempo;
        else if (this.diaContada) this.tDia = Math.max(this.tDia, fin);
        else if (sinVoz && !pausaUsuario && sinNadaDelante) this.tDia += paso;
        if (!this.diaAvisada && this.tDia >= fin && (this.diaContada || sinVoz)) {
          this.diaAvisada = true;
          sintomas.mantener(3);
          this.vozDiaria.cancelar(); // ya se vio entera sin voz: si se enciende el narrador, no la repite
        }
      }
      sintomas.dibujar(pausaUsuario ? 0 : paso, this.tDia);
      const textoDia =
        dia && sintomas.visible && (this.vozDiaria.hablando || (sinVoz && !this.diaAvisada)) ? dia.historia.frases[fraseEn(dia.historia, this.tDia)].texto : null;
      // Final del viaje: tarjeta de cierre, voz de despedida y la cámara que se aleja y gira despacio.
      const terminado = this.reloj.estado === 'terminado';
      if (terminado !== finalMostrado) {
        finalMostrado = terminado;
        if (terminado) {
          cierre.mostrar();
          etiqueta.hidden = true;
          sintomas.ocultar();
          this.camara.ir('cuerpo');
          this.ponerNivel('cuerpo');
          if (estadoAhora.narradorActivo) {
            this.vozFinal = new Audio(`${cargado.opcion.raiz}audio/${enfermedad.id}/final.mp3`);
            this.vozFinal.volume = this.reproductor.volumen;
            this.vozFinal.playbackRate = this.reproductor.rapidez;
            this.vozFinal.onended = () => this.mezclador?.narracion(false);
            this.mezclador?.narracion(true);
            void this.vozFinal.play().catch(() => this.mezclador?.narracion(false));
          }
        } else {
          cierre.ocultar();
          if (this.vozFinal && !this.vozFinal.paused) this.mezclador?.narracion(false);
          this.vozFinal?.pause();
          this.visor.controles.autoRotate = false;
        }
      }
      // Cuando la cámara llega al cuerpo, gira sola hasta que el usuario la toque.
      if (terminado && !this.camara.viajando && !this.visor.controles.autoRotate && !giroTocado) {
        this.visor.controles.autoRotate = true;
        this.visor.controles.autoRotateSpeed = 1.2;
      }
      if (document.fullscreenElement) relojCompleta.textContent = tiempo.elemento.querySelector('.reloj-texto')?.textContent ?? '';
      if (DETENIDO.includes(this.reloj.estado) !== flotanteEnPausa) {
        flotanteEnPausa = !flotanteEnPausa;
        flotante.replaceChildren(icono(flotanteEnPausa ? 'reproducir' : 'pausar'));
        flotante.setAttribute('aria-label', flotanteEnPausa ? 'Reproducir en pantalla completa' : 'Pausar en pantalla completa');
      }
      const n = this.narracion;
      const segundos = n ? (n.audio ? this.reproductor.tiempoActual() : n.reloj.segundos()) : 0;
      if (n && !n.audio && segundos >= duracion(n.n)) this.narracion = null;
      narrador.actualizar({
        activo: e.narradorActivo,
        texto: this.narracion ? (subtituloEn(this.narracion.n, segundos)?.texto ?? null) : textoDia,
        hablando: !!this.narracion || this.vozDiaria.hablando,
        hayAnterior: !!this.pendientes.ultimaNarracion(this.reloj.tiempo),
      });
      // 7. Calidad: baja sola a básica tras 3 s por debajo de 30 fps, salvo elección manual (RNF-01).
      if (e.calidad === 'alta' && !e.calidadManual && !e.vistaComparada && vigilante.medir(real)) this.estado.cambiar({ calidad: 'basica' });
    });
  }

  private niveles = new Map<IdNivel, Nivel>();

  /** Cambia el nivel del estado; al entrar en otro nivel se ven sus capas iniciales (spec §7). */
  private ponerNivel(nivel: IdNivel, primeraVez = false) {
    const entra = primeraVez || nivel !== this.estado.leer().nivel;
    const capas = this.niveles.get(nivel)?.capasIniciales;
    this.estado.cambiar(entra && capas ? { nivel, capas: capasAlEntrar(capas) } : { nivel });
  }

  private reproducir() {
    this.alReproducir?.();
    this.alReproducir = undefined;
    this.reloj.reproducir();
    this.reproductor.reanudar();
    void this.mezclador?.reanudar();
  }

  private pausar() {
    this.reloj.pausar();
    this.reproductor.pausar();
    void this.mezclador?.pausar();
  }

  /** Suena la narración (con encuadre si tiene) y, al terminar, el reloj sigue (RF-07, RN-07, RN-09, spec §13). */
  private narrar(n: Narracion) {
    this.reproductor.detener();
    const reloj = crearTemporizador();
    const audio = this.estado.leer().narradorActivo;
    this.narracion = { n, audio, reloj };
    this.camara.irANarracion(n);
    if (this.vozDiaria.hablando) this.diaContada = true; // «Repetir» corta la historia
    if (n.camara) {
      this.encuadreActual = n.id;
      this.ponerNivel(this.camara.nivel); // botones, capas y ambiente del nivel nuevo
    }
    this.vozDiaria.detener();
    if (!audio) return;
    this.mezclador?.narracion(true);
    this.reproductor.reproducir(n, (fin) => {
      this.mezclador?.narracion(false);
      if (this.narracion?.n === n) this.narracion = fin === 'fallo' ? { n, audio: false, reloj } : null; // sin audio, siguen los subtítulos
      this.reloj.continuar();
    });
  }

  /** El reloj espera en la pregunta hasta "Continuar" u "Omitir" (RF-14, CA-23). */
  private abrirPregunta(p: Pregunta) {
    const abierta = new PreguntaAbierta(p, () => {
      ventana.remove();
      if (this.preguntaAbierta === abierta) this.preguntaAbierta = null;
      this.reloj.continuar();
      this.visor.renderizador.domElement.focus(); // el foco vuelve al 3D, no se pierde
    });
    const ventana = ventanaPregunta(abierta, this.cargado.datos.enfermedad.fuentes);
    this.preguntaAbierta = abierta;
    this.vista.append(ventana);
    this.anunciador.anunciar(`Pregunta de predicción: ${p.enunciado}`);
  }

  /** "Saltar": se corta el audio y el reloj sigue (CP-04). */
  private saltarNarracion() {
    if (this.vozDiaria.hablando) return this.vozDiaria.terminar('corte'); // «Saltar» también salta la historia
    this.reproductor.detener();
    this.mezclador?.narracion(false);
    this.narracion = null;
    if (this.reloj.estado === 'pausaNarracion') this.reloj.continuar();
  }

  /** Cursor y etapas: lo que queda en el punto o después vuelve a estar pendiente (RN-06, RN-08). */
  private saltar(t: number) {
    this.reproductor.detener(); // al saltar no suena nada intermedio (RN-08)
    if (this.vozDiaria.hablando) {
      this.vozDiaria.reiniciar(); // la historia de la etapa vuelve a empezar cuando el reloj ande
      this.tDia = 0;
    }
    this.mezclador?.narracion(false);
    this.narracion = null;
    this.preguntaAbierta?.cerrar(); // tras irA el reloj ya no espera: cerrar no lo hace avanzar de más
    this.reloj.irA(t);
    this.pendientes.recalcular(this.reloj.tiempo);
    if (this.reloj.estado !== 'pausaUsuario') void this.mezclador?.reanudar();
    // La cámara viaja (sin narrar) al lugar del último encuadre narrado hasta ese momento; si el lugar es otro,
    // se aleja del actual y se acerca al nuevo. Espera a que se suelte el cursor para no saltar de lugar en lugar.
    clearTimeout(this.viajeAlSaltar);
    this.viajeAlSaltar = setTimeout(() => {
      const destino = this.encuadresNarrados.filter((x) => x.momento <= this.reloj.tiempo + 1e-6).pop()?.n;
      if (!destino || destino.id === this.encuadreActual) return;
      this.encuadreActual = destino.id;
      this.camara.irANarracion(destino);
      this.ponerNivel(this.camara.nivel);
    }, 250);
  }

  private alActivar(e: ElementoPendiente) {
    if (e.tipo === 'evento') this.eventosDelCuadro.push(e.evento);
    else if (e.tipo === 'narracion') this.narrar(e.narracion);
    else this.abrirPregunta(e.pregunta);
  }

  /** Cancela y libera todo al volver al menú o cambiar de enfermedad (RF-01). */
  destruir() {
    clearTimeout(this.viajeAlSaltar);
    this.vozDiaria.detener();
    this.vozFinal?.pause();
    this.visor.renderizador.setAnimationLoop(null);
    this.reproductor.detener();
    this.mezclador?.narracion(false);
    void this.mezclador?.reanudar(); // si quedó en pausa del usuario, la siguiente enfermedad empieza con su ambiente
    for (const q of this.quitar) q();
    for (const g of this.cargado.modelos.niveles.values()) liberar(g);
    this.ambiente?.liberar();
    this.visor.renderizador.dispose();
    this.elemento.remove();
  }
}
