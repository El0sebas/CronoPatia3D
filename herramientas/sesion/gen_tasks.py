IA="IA (asistente)"; SE="Sebastian Madrigal Torres"
EV="Salida de `vitest run` en el commit"; EC="Captura con fecha en `evidencias/`"; EVC="Salida de `vitest run` en el commit y captura con fecha en `evidencias/`"
T=[]  # (id, nombre, objetivo, reqs, archivos, deps, resp, actividades, criterio, evidencia)
def t(*a): T.append(a)
F={}
def fase(n,titulo,sub=None): F.setdefault(len(T),[]).append((n,titulo,sub))
def sub(titulo): F.setdefault(len(T),[]).append((None,None,titulo))

fase(4,"Fase 1 — Preparación")
t("T-01","Proyecto base","Crear el proyecto con Vite, TypeScript (`strict: true`), Three.js y Vitest, con la estructura de carpetas del plan","C§3, C§5, P§3, P§5","`package.json`, `index.html`, `tsconfig.json`, `src/`, `public/`, `herramientas/`, `pruebas/`","Constitución firmada (C§12)",IA,
 ["Instalar las versiones de P§3, incluido `@types/three`, y fijarlas en `package.json`","Fijar Node.js 22 en `engines` (lo usa Vercel)","Activar `strict: true`","Crear las carpetas de P§5","Agregar una prueba de ejemplo"],
 "`npm run dev` abre una página vacía sin errores y `vitest run` pasa",EVC)
t("T-02","Conectar el repositorio a Vercel","Publicar el sitio automáticamente desde GitHub","RNF-05, C§3, C§10, P§7.5","Proyecto en Vercel (fuera del repositorio)","T-01",SE,
 ["Entrar a Vercel con la cuenta de GitHub, en el plan Hobby","Importar `El0sebas/CronoPatia3D` con el preset de Vite (`npm run build`, salida `dist/`)","No activar Vercel Analytics ni Speed Insights","Pasar la dirección del sitio a la IA para el README"],
 "La dirección de Vercel muestra la página vacía de T-01, y una subida nueva a `main` se publica sola","Dirección del sitio y captura en `evidencias/`")
t("T-03","README inicial","Escribir el README de partida","C§4, spec §2","`README.md`","T-01",IA,
 ["Describir el proyecto y anotar la dirección del sitio en Vercel","Explicar cómo ver el avance en local: `npm install` y `npm run dev` (P§7.5)","Agregar una sección por módulo (vacía por ahora)","Dejar espacio para la fecha de presentación y el equipo de referencia"],
 "El README tiene esas secciones","Commit con el README")
t("T-04","Decodificador Draco","Servir el decodificador Draco sin internet","RNF-05, P§5","`public/decodificadores/`","T-01",IA,
 ["Copiar el decodificador desde el paquete de Three.js","Cargar un GLB de prueba comprimido con Draco"],
 "El GLB de prueba carga con el wifi apagado",EC)
t("T-05","Medir el equipo de referencia","Conocer los fps del portátil de la presentación","RNF-01, P§13","`README.md`","T-04",SE,
 ["Abrir la escena de prueba que entrega la IA, con el cargador conectado","Medir los fps con el medidor de Chrome","Anotar las especificaciones y los fps en el README"],
 "El README tiene las especificaciones y los fps, y se decide si los presupuestos de tamaño se mantienen","Captura del medidor de fps y commit del README")
t("T-06","Créditos iniciales","Registrar los recursos de terceros elegidos","RF-09, C§7, spec §5","`public/datos/creditos.json`","T-01",IA,
 ["Registrar Z-Anatomy, BodyParts3D y la voz de Piper con autor, licencia, enlace y cambios","Registrar también Three.js (MIT) y su decodificador Draco (Apache-2.0), que van dentro de la app"],
 "Los cinco recursos están registrados","Commit con `creditos.json`")
t("T-07","Prueba de Piper","Dejar listas las herramientas de voz","RN-13, P§6 (módulo 8)","`herramientas/voces/`, `README.md`","T-01",IA,
 ["Instalar Piper con la voz `es_MX-claude-high` y ffmpeg","Generar una frase de prueba y convertirla a MP3","Explicar la instalación en el README"],
 "Existe un MP3 de prueba que se escucha bien","MP3 de prueba y commit")
t("T-08","Prueba técnica de Z-Anatomy","Comprobar que se puede procesar Z-Anatomy con Blender por script","Spec §5, P§13","`herramientas/blender/`","T-01",IA,
 ["Descargar Z-Anatomy","Abrirlo con Blender 5.2 LTS por script","Exportar un GLB con algunas estructuras"],
 "Existe el GLB de prueba; o, si no se puede en la nube, el responsable tiene el script y las instrucciones para su computador","Captura del GLB en el visor o el script entregado")
t("T-09","Plantilla de enfermedad","Crear el punto de partida de la ruta de nuevas enfermedades","Spec §16, P§6 (módulo 8)","`herramientas/plantilla-enfermedad.json`","T-01",IA,
 ["Incluir todos los campos de P§8","Explicar qué va en cada campo"],
 "La plantilla tiene todos los campos y sus explicaciones","Commit con la plantilla")

fase(5,"Fase 2 — Desarrollo del núcleo"); sub("Datos")
t("T-10","Tipos de las entidades","Definir en TypeScript todas las entidades","Spec §7, P§8","`src/datos/`","T-01",IA,
 ["Escribir los tipos de las entidades del spec §7","Incluir los campos técnicos de P§8"],
 "El proyecto compila sin errores con los tipos","Salida de la compilación")
t("T-11","Enfermedad de ejemplo ficticia","Tener datos y un modelo de prueba que usen todo","C§9.7, P§11","`pruebas/ejemplo/`, `herramientas/blender/`","T-08, T-10",IA,
 ["Escribir una enfermedad inventada marcada \"[EJEMPLO — no es contenido médico]\"","Usar todos los tipos de efecto y sonido","Crear con un script de Blender un GLB sencillo (dos nodos, un morph, un clip y un camino)"],
 "La enfermedad de ejemplo está en `pruebas/` (no en `public/`) y su GLB carga","Commit y captura del GLB")
t("T-12","Cargador","Leer el índice, la enfermedad y los catálogos","RF-01, spec §13","`src/datos/`","T-10, T-11",IA,
 ["Leer `indice.json`","Leer la enfermedad, `estructuras.json` y `glosario.json`, informando el progreso","Manejar un archivo que falta o está mal escrito","Escribir sus pruebas"],
 "Carga la enfermedad de ejemplo; ante un archivo roto devuelve \"No se pudo cargar la enfermedad\" con el detalle",EV)
t("T-13","Validador: campos obligatorios","Detectar datos faltantes","Spec §13","`src/datos/`, `pruebas/`","T-12",IA,
 ["Comprobar los campos obligatorios de cada entidad","Probar con copias rotas del ejemplo"],
 "Un dato faltante produce un error con el elemento y el campo",EV)
t("T-14","Validador: reglas de tiempo","Detectar tiempos incoherentes","RN-01, RN-03, spec §8, CP-12","`src/datos/`, `pruebas/`","T-13",IA,
 ["Rechazar huecos, solapes y etapas fuera de su fase","Rechazar momentos fuera de su fase, fases sin velocidades y unidades inválidas"],
 "Cada caso inválido se rechaza con la regla incumplida",EV)
t("T-15","Validador: citas y versiones","Exigir citas y su verificación según la versión","RN-02, RF-11, CP-07","`src/datos/`, `pruebas/`","T-13",IA,
 ["Exigir una cita por cada dato médico de RN-02","En la versión de presentación, rechazar citas sin `verificada`","En la de desarrollo, aceptarlas"],
 "Un síntoma sin cita se rechaza; una cita sin verificar se acepta en desarrollo y se rechaza en presentación",EV)
t("T-16","Validador: referencias y rangos","Detectar referencias rotas y valores fuera de rango","Spec §13, P§8","`src/datos/`, `pruebas/`","T-13",IA,
 ["Comprobar referencias a estructuras, efectos, sonidos, etapas, opciones y niveles","Comprobar rangos de 0 a 1 y de los sonidos","Rechazar encuadres en niveles no disponibles"],
 "Cada referencia rota o valor fuera de rango se rechaza con el elemento",EV)
t("T-17","Validador: límites de contenido","Hacer cumplir los límites de texto y de preguntas","RF-08, RF-14, RF-15, RN-10, RN-14","`src/datos/`, `pruebas/`","T-13",IA,
 ["Descripción ≤ 65 palabras, explicación ≤ 30, definición ≤ 25 y narración ≤ 30 s","Máximo una pregunta por etapa y ninguna en la primera","Diagnóstico como rango"],
 "Cada exceso se rechaza con el elemento y el límite",EV)
t("T-18","Prueba de datos reales","Validar todos los JSON de la app con una sola prueba","P§11, spec §16","`pruebas/`","T-14, T-15, T-16, T-17",IA,
 ["Escribir una prueba que valide todo `public/datos/`","Documentarla como comando de validación de la ruta de nuevas enfermedades"],
 "La prueba pasa con datos válidos y falla con uno roto",EV)
sub("Estado y línea de tiempo")
t("T-19","Estado central","Crear el tablón que todos leen","P§4, P§6 (módulo 7)","`src/estado.ts`, `pruebas/`","T-10",IA,
 ["Guardar el estado de P§4","Ofrecer funciones con nombre para cambiarlo","Avisar a los suscritos"],
 "Un cambio avisa a los suscritos y nada más lo cambia por fuera",EV)
t("T-20","Fases, unidades y cursor","Convertir tiempos y posiciones del cursor","Spec §8, RF-04","`src/linea-tiempo/`, `pruebas/`","T-19",IA,
 ["Convertir cada unidad a segundos simulados (mes = 30,44 días; año = 365,25 días)","Convertir entre tiempo y cursor, con un tramo del mismo ancho por fase"],
 "Las conversiones de ida y vuelta dan el mismo valor",EV)
t("T-21","Reloj: estados y acciones","Implementar el comportamiento del reloj","Spec §9, RF-04, CP-16","`src/linea-tiempo/`, `pruebas/`","T-20",IA,
 ["Implementar los siete estados","Implementar cada evento de la tabla de §9 del spec","Limitar el paso a 100 ms por fotograma"],
 "Cada evento de §9 del spec tiene una prueba que pasa",EV)
t("T-22","Velocidades y cambio de fase","Aplicar las velocidades y detener el reloj en los límites de fase","RF-05, RN-03, RN-04, CA-02, CP-03, CP-09","`src/linea-tiempo/`, `pruebas/`","T-21",IA,
 ["Usar la velocidad inicial al entrar en una fase","Detener el reloj en el límite al reproducir, pero no al saltar"],
 "A 1 año/s, una fase de 55 años dura 55 s ± 2 %",EV)
t("T-23","Etapa actual e interpolación","Calcular el estado visual y sonoro del momento","Spec §8, CA-10","`src/linea-tiempo/`, `pruebas/`","T-21",IA,
 ["Encontrar la etapa y su fracción","Interpolar desde los valores `inicial`"],
 "A mitad de etapa, cada valor es el promedio entre el anterior y el suyo (± 1 %)",EV)
t("T-24","Datos del medidor","Preparar los tramos del medidor de síntomas","RF-12, RN-11, RN-14","`src/linea-tiempo/`, `pruebas/`","T-23",IA,
 ["Calcular los tramos por nivel de síntomas","Calcular el rango de diagnóstico y las etapas condicionales"],
 "Con la enfermedad de ejemplo, los tramos y el rango salen correctos",EV)
sub("Narrador y preguntas")
t("T-25","Lista de pendientes","Decidir qué se activa y cuándo","RN-06, RN-07, RN-08, CA-04, CP-10","`src/narrador/`, `pruebas/`","T-21",IA,
 ["Activar en orden: fase → pregunta → narración","Recalcular lo pendiente al saltar o reiniciar","Implementar \"repetir\""],
 "A la velocidad máxima, cada narración se activa una sola vez, en orden y en su momento exacto",EV)
t("T-26","Eventos sonoros","Activar efectos sin detener el reloj","RF-10","`src/narrador/`, `pruebas/`","T-25",IA,
 ["Activar los eventos sonoros sin detener el reloj","Si varios coinciden, entregar solo el de mayor intensidad"],
 "Dos eventos en el mismo fotograma entregan solo el más fuerte",EV)
t("T-27","Reproductor de narración","Reproducir las narraciones de forma segura","RF-07, spec §13, CP-14","`src/narrador/`","T-25",IA,
 ["Precargar los audios","Avisar al terminar","Cortar el audio si no termina 5 s después de su duración","Si falla, dejar seguir subtítulos y reloj"],
 "Con un audio cortado, el reloj sigue a los 5 s",EVC)
t("T-28","Subtítulos","Mostrar el texto sincronizado con la voz","RN-09, CA-05, CP-06","`src/narrador/`, `pruebas/`","T-27",IA,
 ["Mostrar el segmento según el tiempo del audio","Con el narrador apagado, usar un temporizador con la misma duración, sin que el reloj espere"],
 "Los subtítulos cambian en sus tiempos (± 250 ms) con y sin narrador",EV)
t("T-29","Lógica de preguntas","Implementar el modo preguntas de predicción","RF-14, CA-23","`src/narrador/`, `pruebas/`","T-25",IA,
 ["Abrir la pregunta al inicio de su etapa si el modo está activo","Retener el panel en la etapa anterior","Registrar la respuesta y mostrar la explicación","Tratar Omitir, Esc y apagar el modo como omitir"],
 "Con el modo apagado no aparece ninguna pregunta; con el modo activo, cada una aparece una vez",EV)

fase(6,"Fase 3 — Interfaz e integración"); sub("Escena 3D")
t("T-30","Arranque y bucle mínimo","Ver algo en pantalla con el bucle por fotograma","P§7.1, P§7.3","`src/principal.ts`","T-19",IA,
 ["Crear el bucle por fotograma con el paso limitado","Mostrar un cubo de prueba sobre el fondo azul oscuro"],
 "El cubo gira sin errores en la consola",EC)
t("T-31","Visor","Preparar renderizador, luz y cámara","RF-02, RNF-06","`src/escena/`","T-30",IA,
 ["Crear el renderizador y la luz de entorno común","Crear la cámara con `OrbitControls`"],
 "El GLB de prueba se ve iluminado y se rota, acerca y desplaza con ratón y panel táctil",EC)
t("T-32","Carga de modelos","Cargar y liberar modelos por nivel y capa","RF-01, RF-02, CP-15","`src/escena/`","T-31, T-04",IA,
 ["Cargar los GLB con Draco, informando el progreso","Organizarlos por nivel y capa","Liberar geometrías y texturas al cambiar de enfermedad"],
 "Tras cambiar 5 veces de enfermedad, la memoria se mantiene estable",EC)
t("T-33","Capas","Mostrar u ocultar capas","RF-03, CA-09, CP-11","`src/escena/`","T-32",IA,
 ["Mostrar u ocultar cada capa","Volver semitransparente la que tapa una estructura resaltada"],
 "CP-11 se cumple",EC)
t("T-34","Selección de estructuras","Identificar partes del cuerpo con un clic","RF-03, CA-09","`src/escena/`","T-32",IA,
 ["Detectar la estructura bajo el cursor","Mostrar su nombre y descripción del catálogo"],
 "El clic en una estructura muestra su etiqueta",EC)
t("T-35","Cámara entre niveles","Viajar entre cuerpo, órgano y tejido","RF-02, CA-08, CP-02","`src/escena/`","T-32",IA,
 ["Viajar al encuadre en ≤ 1,5 s con fundido si cambia el modelo","Implementar \"Volver\" y subir solo si el nivel no está disponible","Sin animación con `prefers-reduced-motion`"],
 "CP-02 y CA-08 se cumplen","Video corto")
t("T-36","Efectos simples","Aplicar deformaciones, opacidad, color y escala","Spec §8, CA-10","`src/escena/`","T-23, T-32",IA,
 ["Aplicar cada efecto según el estado interpolado","Probar con la enfermedad de ejemplo"],
 "Cada efecto sigue al estado al mover el cursor","Video corto")
t("T-37","Efecto de animación","Reproducir clips de Blender","Spec §8, CA-10","`src/escena/`","T-36",IA,
 ["Un clip no cíclico avanza con la etapa","Un clip cíclico se repite a su frecuencia, fija o tomada de un sonido"],
 "Ambos tipos de clip funcionan con el ejemplo","Video corto")
t("T-38","Partículas","Mover partículas por un trayecto","Spec §8, CA-10","`src/escena/`","T-36",IA,
 ["Leer la cadena de puntos vacíos del GLB","Mover partículas instanciadas por ella","Ligar la densidad al estado y la velocidad a un número o a un sonido"],
 "Las partículas siguen su trayecto y cambian de densidad con la etapa","Video corto")
t("T-39","Resaltado","Marcar las estructuras afectadas","RF-06, CA-09","`src/escena/`","T-32",IA,
 ["Aplicar color emisivo y contorno cian","Permitir desactivarlo"],
 "Las estructuras de la etapa se ven resaltadas y se pueden quitar",EC)
t("T-40","Niveles de calidad","Implementar calidad alta, básica y la bajada automática","RNF-01, CP-20","`src/escena/`","T-39",IA,
 ["Armar la calidad alta con `EffectComposer` (contorno, bloom, oclusión ambiental y profundidad de campo en tejido)","Calidad básica: solo contorno","Bajar sola a básica tras 3 s por debajo de 30 fps; la elección manual desactiva el cambio automático"],
 "CP-20 se cumple",EC)
t("T-41","Vista comparada","Mostrar sano y enfermo lado a lado","RF-13, CA-22, CP-25","`src/escena/`","T-40",IA,
 ["Dibujar dos vistas con la misma cámara","\"Sano\" usa los valores iniciales y \"Enfermo\" el estado actual","Calidad básica mientras está activa"],
 "CP-25 se cumple",EC)
t("T-42","Encuadres de narración","Mover la cámara según la narración","RF-07, CA-05","`src/escena/`","T-35, T-25",IA,
 ["Ir al nivel y encuadre de la narración","Devolver el control si el usuario mueve la cámara","Quedarse donde está al terminar"],
 "El encuadre se aplica y el usuario puede retomar el control","Video corto")
t("T-43","Errores de la escena","Responder a modelos que fallan y a problemas de WebGL","Spec §13, CP-13","`src/escena/`","T-32",IA,
 ["Mostrar el nombre del modelo y \"Vista no disponible\" en ese nivel","Mensaje sin WebGL y botón \"Recargar vista\" si se pierde el contexto"],
 "CP-13 se cumple",EC)
sub("Sonido")
t("T-44","Mezclador","Crear el grafo de Web Audio","RF-10, spec §13","`src/sonido/`","T-30",IA,
 ["Activarlo con el primer clic o Enter","Crear volumen general, ambiente y efectos","Si Web Audio no está disponible, que todo lo demás siga"],
 "El mezclador funciona y su ausencia no rompe la app",EC)
t("T-45","Sintetizadores","Generar los cinco sonidos","RF-10, RNF-06","`src/sonido/`","T-44",IA,
 ["Latido, flujo, respiración, impacto y zumbido con sus parámetros","Efectos ≥ 6 dB por debajo del máximo y con una entrada de ≥ 50 ms"],
 "Cada sonido suena y responde a sus parámetros","Grabación corta")
t("T-46","Ambiente por nivel y etapa","Hacer que el ambiente siga a la historia","RF-10, spec §9, CA-18, CP-19","`src/sonido/`","T-45, T-23",IA,
 ["Cambiar el ambiente con el nivel en ≤ 1,5 s","Seguir el estado sonoro","Bajar 12 dB durante la narración","Detenerse solo en la pausa del usuario"],
 "CP-19 y CA-18 se cumplen","Video corto con sonido")
t("T-47","Ritmo compartido","Sincronizar el latido visual y el sonoro","Spec §8, CA-10, CP-18","`src/sonido/`, `src/escena/`","T-46, T-37",IA,
 ["Dar a la escena el tiempo del latido y del flujo","Comprobar la sincronía cuando cambia el ritmo"],
 "El latido visual y el sonoro coinciden en ± 100 ms","Video corto con sonido")
sub("Interfaz")
t("T-48","Pantalla de inicio","Mostrar el menú de enfermedades","RF-01, RN-05, spec §10","`src/interfaz/`","T-12",IA,
 ["Aviso educativo y tarjetas con imagen y resumen","Casilla \"Modo preguntas\" y botón \"Créditos\""],
 "La pantalla de inicio muestra todo lo anterior con la enfermedad de ejemplo",EC)
t("T-49","Carga y errores en pantalla","Mostrar el progreso y los errores","RF-01, spec §13","`src/interfaz/`","T-48",IA,
 ["Barra de progreso","\"La carga está tardando\" y Cancelar a los 10 s","Mensajes de error de §13 legibles"],
 "Cada situación de §13 muestra su mensaje",EC)
t("T-50","Controles de tiempo","Controlar la reproducción","RF-04, RF-05, RN-04, CA-03, CA-12","`src/interfaz/`","T-22, T-48",IA,
 ["Reproducir, pausar, reiniciar y etapa anterior/siguiente","Cursor por tramos con su unidad y selector de velocidad","Tiempo de la fase y aviso de cambio de escala"],
 "Al soltar el cursor, el 3D, el panel y el medidor se actualizan en < 200 ms",EC)
t("T-51","Medidor en pantalla","Mostrar los síntomas a lo largo del tiempo","RF-12, RN-11, CA-21, CP-24","`src/interfaz/`","T-24, T-50",IA,
 ["Barra con color y texto bajo el cursor","\"Sin síntomas: la persona no nota nada\" y marca de diagnóstico sobre su rango","Etapas condicionales marcadas"],
 "CP-24 se cumple con la enfermedad de ejemplo",EC)
t("T-52","Panel de información","Explicar la etapa actual","RF-08, RN-11, CA-06","`src/interfaz/`","T-48",IA,
 ["Nombre, descripción, rango, síntomas, \"Puede ocurrir\" y fuentes con enlace","Mostrar la etapa anterior mientras hay una pregunta abierta"],
 "El panel cambia con la etapa y no adelanta respuestas",EC)
t("T-53","Glosario","Explicar los términos difíciles","RF-15, CA-24, CP-27","`src/interfaz/`","T-52",IA,
 ["Subrayar la primera aparición de cada término y sus variantes","Abrir definición y fuente con ratón o Tab","Escribir pruebas de la búsqueda de términos"],
 "CP-27 se cumple",EVC)
t("T-54","Controles del narrador","Controlar la narración y ver los subtítulos","RF-07, RNF-03, CP-04, CP-05","`src/interfaz/`","T-28, T-48",IA,
 ["Activar, saltar, repetir (desactivado sin narración anterior) y volumen","Subtítulos de ≥ 28 px"],
 "CP-04 y CP-05 se cumplen",EC)
t("T-55","Ventana de pregunta","Responder preguntas con ratón o teclado","RF-14, CA-23, CP-26","`src/interfaz/`","T-29, T-48",IA,
 ["Retener el foco","1/2/3 eligen y Esc omite","Marcar la correcta y mostrar la explicación"],
 "CP-26 se cumple",EC)
t("T-56","Controles laterales","Reunir las opciones de la vista","RF-03, RF-06, RF-10, RF-13, RF-14, RNF-01","`src/interfaz/`","T-48",IA,
 ["Capas, vista comparada y modo preguntas","Volumen y silencio del ambiente","Calidad y resaltado"],
 "Cada control cambia lo que corresponde",EC)
t("T-57","Teclado y pantalla completa","Usar toda la app sin ratón","RNF-03, RNF-05, CA-07","`src/interfaz/`","T-50, T-54, T-55, T-56",IA,
 ["Aplicar el mapa de teclas de §10 del spec","Foco siempre visible","F activa la pantalla completa"],
 "CA-07 se cumple","Video corto usando solo el teclado")
t("T-58","Accesibilidad","Cumplir RNF-03","RNF-03, CA-16","`src/interfaz/`","T-57",IA,
 ["Región `aria-live` para etapa, subtítulos y preguntas","`aria-label` del lienzo y panel ≥ 18 px","Contraste AA y reducción de movimiento"],
 "Lighthouse no muestra errores críticos con la enfermedad de ejemplo","Informe de Lighthouse")
t("T-59","Avisos permanentes","Mostrar siempre los avisos obligatorios","RN-05, RF-11, CA-13, CP-08","`src/interfaz/`","T-48, T-15",IA,
 ["\"Material educativo…\" y \"Curso típico\" siempre visibles","Franja \"Contenido sin verificar\" solo en la versión de desarrollo"],
 "CP-08 se cumple",EC)
t("T-60","Pantalla de créditos","Mostrar los recursos y sus licencias","RF-09, CA-13","`src/interfaz/`","T-06, T-48",IA,
 ["Mostrar cada recurso de `creditos.json` con autor, licencia y enlace"],
 "Todos los recursos aparecen",EC)
t("T-61","Integración completa","Conectar todos los módulos en el bucle","P§7, spec §9, CP-15, CP-16","`src/principal.ts`","T-30 a T-60",IA,
 ["Seguir los siete pasos de P§7.3","Pausar al ocultar la pestaña","Cancelar y liberar todo al cambiar de enfermedad"],
 "La enfermedad de ejemplo se recorre de principio a fin sin errores y CP-15 y CP-16 se cumplen","Video corto del recorrido completo")

fase(7,"Fase 4 — Contenido y enfermedades"); sub("Herramientas de producción")
t("T-62","Script de voces","Generar narraciones con subtítulos exactos","RN-13, P§6 (módulo 8)","`herramientas/voces/`","T-07",IA,
 ["Generar cada segmento desde `voz` (o `texto`)","Unirlos con 0,25 s de silencio y escribir `desde` y `hasta` en el JSON","Producir el MP3"],
 "Con la narración de ejemplo, los tiempos del JSON coinciden con el MP3","MP3 y JSON generados")
t("T-63","Script de Blender: recorte y renombrado","Preparar los nodos de Z-Anatomy","C§5, P§6 (módulo 8)","`herramientas/blender/`","T-08",IA,
 ["Recortar Z-Anatomy a una lista de estructuras","Renombrar los nodos al español sin tildes","Guardar `nombreOriginal`"],
 "El GLB de prueba tiene los nodos renombrados","Lista de nodos")
t("T-64","Script de Blender: capas y exportación","Exportar los modelos dentro de los límites","RNF-05, C§10, P§8","`herramientas/blender/`","T-63",IA,
 ["Dividir el cuerpo en un GLB por capa","Exportar con Draco","Comprobar que cada GLB pesa ≤ 10 MB"],
 "Los GLB respetan los presupuestos de P§8","Lista de tamaños")
t("T-65","Script de Blender: imágenes de tarjetas","Crear la imagen del menú de cada enfermedad","RF-01, RNF-06","`herramientas/blender/`","T-64",IA,
 ["Renderizar la imagen con el estilo de RNF-06"],
 "Existe una imagen de prueba con el estilo acordado",EC)
sub("Prueba vertical: aterosclerosis")
t("T-66","Estructuras de aterosclerosis","Definir qué partes del cuerpo se necesitan","RN-02, spec §7","`public/datos/estructuras.json`","T-63",IA,
 ["Escribir la lista de estructuras","Agregarlas al catálogo con descripción y cita"],
 "El catálogo tiene las estructuras con sus citas y pasa el validador en desarrollo",EV)
t("T-67","Contenido médico de aterosclerosis","Escribir fases, etapas, síntomas y diagnóstico","RN-02, RN-12, RN-14","`public/datos/enfermedades/aterosclerosis-iam.json`","T-66, T-18",IA,
 ["Leer las fuentes","Escribir el recorrido del spec §8 con citas (ubicación, fragmento, traducción y fecha)","No marcar `verificada`"],
 "El JSON pasa el validador en desarrollo",EV)
t("T-68","Guion de aterosclerosis","Escribir las narraciones","RN-10, RN-11, RN-13","El JSON de aterosclerosis","T-67",IA,
 ["Narraciones ≤ 30 s, sin datos fuera del panel","Forma de pronunciación y atribución cuando ayuda","Decir en voz las etapas condicionales"],
 "El guion pasa el validador y cumple RN-10 y RN-11",EV)
t("T-69","Preguntas y glosario de aterosclerosis","Escribir las preguntas y los términos","RF-14, RF-15, RN-14","El JSON de aterosclerosis, `public/datos/glosario.json`","T-67",IA,
 ["Preguntas con cita en `correcta` y `explicacion`","Términos con definición y cita"],
 "Pasan el validador en desarrollo",EV)
t("T-70","Modelos de cuerpo y órgano","Preparar el cuerpo por capas y el corazón","RF-02, RNF-05","`public/modelos/aterosclerosis-iam/`","T-64, T-66",IA,
 ["Exportar el cuerpo por capas","Exportar el corazón con sus coronarias"],
 "Los modelos cargan y respetan los presupuestos",EC)
t("T-71","Modelo de tejido y animaciones","Crear la arteria y su historia","Spec §8, RNF-06","`herramientas/blender/`, `public/modelos/aterosclerosis-iam/`","T-70",IA,
 ["Modelar la arteria","Animar o deformar placa, ruptura, coágulo y cicatriz","Crear el trayecto de las partículas de sangre"],
 "El modelo de tejido carga con sus clips y su trayecto","Video corto")
t("T-72","Efectos y sonidos de aterosclerosis","Conectar el contenido con lo visual y lo sonoro","RF-10, spec §8","El JSON de aterosclerosis","T-71",IA,
 ["Estado visual y sonoro por etapa","Latido y flujo ligados a sus ciclos","Impacto en la ruptura y encuadres de narración"],
 "La enfermedad se recorre completa en la versión de desarrollo","Video corto con sonido")
t("T-73","Voces de aterosclerosis","Generar todos los audios","RN-13","`public/audio/aterosclerosis-iam/`","T-62, T-68",IA,
 ["Ejecutar el script de voces con el guion"],
 "Existen todos los MP3 y los tiempos de los subtítulos","MP3")
t("T-74","Escuchar los audios de aterosclerosis","Comprobar que la voz se entiende","RN-13, CP-22","—","T-73",SE,
 ["Escuchar cada audio con su subtítulo","Anotar los errores de pronunciación y devolverlos a T-68"],
 "Todos los audios se entienden y pronuncian bien","Lista de audios revisados")
t("T-75","Verificar las citas de aterosclerosis","Confirmar cada dato con su fuente","RN-12, CA-11","El JSON de aterosclerosis, `estructuras.json`, `glosario.json`","T-72, T-74",SE,
 ["Comparar cada dato con su fragmento","Marcar `verificada` en un commit propio"],
 "La enfermedad carga en la versión de presentación","Commits del responsable")
t("T-76","Aprobar la prueba vertical","Decidir si la calidad es la buscada","CA-19","—","T-75",SE,
 ["Recorrer la lista de CA-19","Ejecutar los casos de prueba aplicables"],
 "La prueba vertical queda aprobada, o con cambios pedidos","Aprobación anotada en el resumen de avance, con capturas en `evidencias/`")
sub("Las otras tres enfermedades")
t("T-77","Control del mínimo aceptable","Decidir si se sigue completo o se aplica el mínimo","Spec §2","`README.md`","T-76",SE,
 ["Dos semanas antes de la presentación, revisar el avance","Decidir y anotarlo en el README"],
 "La decisión está escrita en el README","Commit del README")
for (ida,idb,idc,nombre,clave,dep) in [("T-78","T-79","T-80","Cáncer de pulmón","cancer-pulmon","T-77"),
                                       ("T-81","T-82","T-83","Diabetes tipo 2","diabetes-2","T-80"),
                                       ("T-84","T-85","T-86","Tuberculosis","tuberculosis","T-83")]:
    t(ida,f"{nombre}: contenido",f"Escribir todo el contenido de {nombre.lower()}","RN-02, RN-10, RN-12, RN-14",f"`public/datos/enfermedades/{clave}.json`, `estructuras.json`, `glosario.json`",dep,IA,
      ["Estructuras y catálogo (como T-66)","Fases, etapas, síntomas y diagnóstico con citas (como T-67)","Guion, preguntas y glosario (como T-68 y T-69)"],
      "El JSON pasa el validador en desarrollo",EV)
    t(idb,f"{nombre}: modelos, efectos y voces",f"Producir lo visual y lo sonoro de {nombre.lower()}","RNF-05, spec §8, RN-13",f"`public/modelos/{clave}/`, `public/audio/{clave}/`",ida,IA,
      ["Modelos de cuerpo y órgano (como T-70)","Tejido y animaciones, solo si no se aplicó el mínimo aceptable (como T-71)","Efectos, sonidos y voces (como T-72 y T-73)"],
      "La enfermedad se recorre completa en la versión de desarrollo","Video corto con sonido")
    t(idc,f"{nombre}: escuchar, verificar y aprobar",f"Validar {nombre.lower()} como la prueba vertical","RN-12, RN-13, CA-19","—",idb,SE,
      ["Escuchar los audios (como T-74)","Verificar las citas (como T-75)","Aprobar con la lista de CA-19 (como T-76)"],
      "La enfermedad carga en la versión de presentación y queda aprobada","Commits del responsable y aprobación en el resumen de avance")

fase(8,"Fase 5 — Pruebas")
t("T-87","Pruebas automáticas","Comprobar toda la lógica y los datos","P§11, RN-02","`pruebas/`","T-86",IA,
 ["Ejecutar `vitest run`","Incluir la prueba de datos reales en modo presentación"],
 "Todas las pruebas pasan y todas las citas están verificadas",EV)
t("T-88","Rendimiento por enfermedad","Comprobar los fps","RNF-01, CA-14","`README.md`","T-87",IA,
 ["Medir 60 s de cada enfermedad en calidad alta","Medir con la vista comparada en calidad básica"],
 "≥ 30 fps en ambos casos; los resultados están en el README","Capturas del medidor de fps")
t("T-89","Sin internet y privacidad","Comprobar que la app no usa la red","RNF-02, RNF-05, CA-15, CP-21","—","T-87",IA,
 ["Cargar las cuatro enfermedades con el wifi apagado","Revisar cookies y peticiones de red"],
 "Todo funciona y no hay cookies ni peticiones, salvo los enlaces a fuentes","Captura de la pestaña de red")
t("T-90","Navegadores y tamaños","Comprobar compatibilidad y límites","CA-01, CA-17","—","T-87",IA,
 ["Probar Chrome, Edge y Firefox","Sumar el tamaño de los modelos de cada enfermedad"],
 "Las cuatro cargan en ≤ 10 s en los tres navegadores y pesan ≤ 30 MB",EC)
t("T-91","Sitio publicado en Vercel","Comprobar el sitio de producción","RNF-02, RNF-05, CA-25, CP-28","—","T-87",IA,
 ["Abrir el sitio en una ventana privada con la red limitada a 20 Mb/s en las herramientas del navegador","Cargar las cuatro enfermedades","Comprobar que no hay cookies ni analítica y que solo aparece contenido verificado"],
 "CA-25 y CP-28 se cumplen","Dirección del sitio y capturas")
t("T-92","Lighthouse","Revisar la accesibilidad final","CA-16","—","T-87",IA,
 ["Ejecutar Lighthouse en el simulador con una enfermedad real"],
 "Sin errores críticos de contraste ni de etiquetas","Informe de Lighthouse")
t("T-93","Casos de prueba manuales","Ejecutar todos los casos del spec","Spec §15","—","T-87",IA,
 ["Ejecutar CP-01 a CP-28","Registrar el resultado y la evidencia de cada uno","Registrar los defectos en la sección de errores"],
 "Los 28 casos tienen resultado y evidencia","Matriz de pruebas")
t("T-94","Revisión del historial de verificación","Comprobar quién marcó las citas","RN-12, C§4","—","T-87",SE,
 ["Revisar el historial de git de los JSON","Confirmar que solo commits del responsable cambian `verificada`"],
 "La revisión queda registrada en el resumen de avance","Nota de revisión en el resumen de avance")
t("T-95","Enlaces de fuentes","Comprobar que las fuentes se pueden abrir","Spec §13","Los JSON de `public/datos/`","T-87",IA,
 ["Abrir cada enlace","Comprobar que los caídos tienen cita completa o DOI"],
 "Todos los enlaces abren o tienen alternativa","Lista de enlaces revisados")
t("T-96","Ruta de nuevas enfermedades","Probar que se puede agregar una enfermedad sin tocar el motor","Spec §16, RNF-04, CP-17","`public/datos/`","T-87, T-09",IA,
 ["Crear una enfermedad de prueba desde la plantilla","Validarla y añadirla al índice","Retirarla al terminar"],
 "Pasa el validador y aparece en el menú sin cambiar el código, comprobado en local con `vite build` y `vite preview` (no se sube a `main`)",EVC)
t("T-97","Ensayo de la presentación","Probar en las condiciones reales de la clase","CA-20, CP-23","—","T-88 a T-96",SE,
 ["Conectar el proyector a 1280×720 y los parlantes del salón","Recorrer la presentación en pantalla completa en el sitio publicado","Probar la copia local sin internet, por si falla el wifi del salón"],
 "Se lee desde el fondo, se oye bien y mantiene ≥ 30 fps","Foto o video del ensayo")

fase(9,"Fase 6 — Documentación y entrega")
t("T-98","README final","Completar la documentación","C§4, spec §17","`README.md`","T-97",IA,
 ["Describir cada módulo y cada script","Documentar la instalación, cómo ejecutar las versiones de desarrollo y presentación y cómo se publica en Vercel","Incluir la dirección del sitio, el equipo de referencia, los fps y la fecha de presentación"],
 "El README permite instalar y ejecutar el proyecto desde cero","Commit del README")
t("T-99","Créditos y licencias completos","Dar crédito a todos los recursos","RF-09, C§7","`public/datos/creditos.json`","T-97",IA,
 ["Revisar que estén todos los recursos y sus cambios"],
 "La pantalla de créditos muestra todos los recursos",EC)
t("T-100","Limitaciones conocidas","Registrar lo que queda pendiente","Spec §17","`README.md`","T-97",IA,
 ["Listar los errores y limitaciones que quedan"],
 "El README tiene la lista","Commit del README")
t("T-101","Entrega final","Cerrar el proyecto","Spec §17","Repositorio","T-98, T-99, T-100",SE,
 ["Revisar todos los criterios de aceptación","Comprobar las restricciones","Organizar el repositorio","Preparar la demostración","Entregar las evidencias"],
 "La definición de terminado del spec §17 está completa","Sección de cierre de este archivo llena")

out=[]
W=out.append
W("""# TASKS.md — CronoPatía 3D

> **Etapa SDD:** planificación de tareas e implementación  
> **Propósito:** dividir el plan en tareas pequeñas, ordenadas y verificables.

| Campo | Valor |
|---|---|
| Proyecto | CronoPatía 3D |
| Versión | 1.0 |
| Responsable | Sebastian Madrigal Torres |
| Fecha | 2026-12-06 |

## 1. Objetivo

Convertir `PLAN.md` en {N} tareas pequeñas y verificables. Primero se construye y prueba toda la lógica sin 3D; luego lo que se ve y se oye, con una enfermedad de ejemplo ficticia; después el contenido real, empezando por la prueba vertical de aterosclerosis; y al final la verificación y la entrega.

**Referencias:** RF, RNF, RN, CA y CP = `PROJECT_SPEC.md`; P§ = `PLAN.md`; C§ = `CONSTITUTION.md`. Los identificadores usan el formato `T-XX` de la constitución §10 (commits `T-XX: …`).

## 2. Reglas de ejecución

1. Leer `CONSTITUTION.md`, `PROJECT_SPEC.md` y `PLAN.md`.
2. Seguir el orden y las dependencias entre tareas.
3. Implementar una tarea verificable a la vez y subirla directo a `main` (sin ramas ni PR).
4. No agregar funcionalidades no especificadas.
5. Ejecutar y registrar las pruebas disponibles: las tareas de lógica incluyen sus pruebas de Vitest.
6. Marcar una tarea completa solo con evidencia y con `vitest run` y `npm run build` pasando. La salida de las pruebas va en el mensaje del commit; las capturas, videos e informes, en `evidencias/T-XX/`. Al completarla, se actualiza el resumen de avance.
7. La IA nunca marca citas como verificadas (RN-12); esas tareas son del responsable.

## 3. Estados

- **Pendiente:** aún no iniciada.
- **En progreso:** en desarrollo.
- **Bloqueada:** no puede continuar.
- **En revisión:** requiere validación.
- **Completada:** cumple el criterio y tiene evidencia.
""")
for i,task in enumerate(T):
    for (n,titulo,subt) in F.get(i,[]):
        if titulo: W(f"\n## {n}. {titulo}\n")
        if subt: W(f"\n**{subt}**\n")
    (tid,nom,obj,req,arch,dep,resp,acts,crit,evid)=task
    W(f"\n### {tid} — {nom}\n")
    W(f"- **Objetivo:** {obj}.")
    W(f"- **Requisitos relacionados:** {req}")
    W(f"- **Archivos afectados:** {arch}")
    W(f"- **Dependencias:** {dep}")
    W(f"- **Responsable:** {resp}")
    W(f"- **Estado:** Pendiente\n")
    W("**Actividades:**\n")
    for a in acts: W(f"- [ ] {a}.")
    W(f"\n**Criterio de finalización:** {crit}.\n")
    W(f"**Evidencia:** {evid}.")
W("""
## 10. Registro de errores

| ID | Error | Tarea relacionada | Estado |
|---|---|---|---|
| BUG-01 | (ninguno registrado todavía) | — | — |

## 11. Resumen de avance

| Tarea | Responsable | Estado | Evidencia |
|---|---|---|---|""")
ESTADO={"T-54":("Completada",'evidencias/T-54: el reloj espera la narración n1 con su subtítulo; Saltar corta el audio y el reloj sigue (CP-04); al arrastrar el cursor no suena nada y Repetir reproduce n2 con su encuadre en tejido (CP-05); con el narrador apagado salen los subtítulos sin espera (RN-09)'),
        "T-53":("Completada","evidencias/T-53/termino-con-tab.png: con Tab se llega a 'lesión' subrayada y aparece su definición con su fuente (CP-27); 2 pruebas de la búsqueda de términos pasan"),
        "T-52":("Completada","evidencias/T-52: el panel cambia de e1 a e2 y e3 con nombre, descripción, rango, síntomas, 'Puede ocurrir' en e3 y la fuente con enlace y los datos que respalda"),
        "T-51":("Completada","evidencias/T-51/medidor.png: bajo el cursor, 'Sin síntomas: la persona no nota nada', 'Síntomas leves' y 'Síntomas graves · Puede ocurrir' (rayado) con la marca 'Diagnóstico típico (aprox.)' sobre su rango (CP-24 con el ejemplo)"),
        "T-50":("Completada","evidencias/T-50: reproducir a 5 años/s avanza (11 años en 2 s), pausar detiene, etapa siguiente salta a 20 años, al fin de la fase aparece 'Cambio de escala: ahora 1 s = 1 minuto' con las velocidades de la fase aguda, el cursor actualiza la vista en 2 ms (< 200 ms) y al final se ofrecen Reiniciar y Volver al menú"),
        "T-49":("Completada","evidencias/T-49: carga normal; datos inexistentes, mal escritos, incoherentes y con una parte que no está en el modelo muestran su mensaje; a los 10 s aparece 'La carga está tardando' con Cancelar (con foco) y Cancelar vuelve al inicio"),
        "T-48":("Completada","evidencias/T-48/inicio.png: aviso educativo, tarjeta de la enfermedad de ejemplo con imagen y resumen, casilla 'Modo preguntas' y botón 'Créditos'"),
        "T-47":("Completada",'evidencias/T-47/sincronia.png: 13 inicios del latido visual contra los golpes oídos, con el ritmo de 70 a 130 lpm: error máximo 15,8 ms (≤ 100 ms, CA-10)'),
        "T-46":("Completada",'evidencias/T-46: a 1,5 s de pasar a tejido sus sonidos están al 99 % y la respiración al 1 %; narrando el ambiente baja 12 dB y sigue sonando (CP-19); solo la pausa del usuario lo detiene'),
        "T-45":("Completada",'evidencias/T-45: latido 8 → 14 golpes en 4 s al pasar de 60 a 120 lpm; flujo 4× más fuerte con intensidad 0,9; respiración 2 ciclos en 8 s a 15 rpm; zumbido 80 y 160 Hz medidos; impacto con entrada de 80 ms y pico a −11 dBFS'),
        "T-44":("Completada",'evidencias/T-44: mezclador creado con efectos a −6 dB; sin Web Audio la página sigue sin errores'),
        "T-43":("Completada","evidencias/T-43: 'Vista no disponible: no se pudo cargar placa-que-no-existe.glb' en tejido; al perder el contexto aparece 'Recargar vista' y la escena vuelve iluminada"),
        "T-42":("Completada",'evidencias/T-42/encuadre.mp4: n2 lleva al tejido y a su encuadre (0, 1, 3) y se queda; al arrastrar durante el viaje, el usuario recupera el control'),
        "T-41":("Completada","evidencias/T-41: tras avanzar a e3 y girar la cámara, 'Sano' sigue sano y 'Enfermo' cambia, ambos con la misma cámara, en calidad básica (CP-25)"),
        "T-40":("Completada",'evidencias/T-40: alta vs básica; con la CPU limitada 6× baja sola a básica a los 3,6 s (fps 4 → 15) y se queda ahí (CP-20)'),
        "T-39":("Completada","evidencias/T-39: nodo_a brilla en cian con contorno en e2–e3 y vuelve a su color al desmarcar 'Resaltar'"),
        "T-38":("Completada",'evidencias/T-38/particulas.mp4: 200 partículas recorren el trayecto en e1 y bajan a 67 en e3 (densidad 0,3), más lentas al bajar el flujo'),
        "T-37":("Completada","evidencias/T-37/animaciones.mp4: 'latir' se repite al ritmo del latido y 'girar' llega a 1,57 rad (90°) al final del cursor"),
        "T-36":("Completada",'evidencias/T-36/efectos.mp4: al mover el cursor, A crece y se vuelve amarilla, B aparece y se agranda'),
        "T-35":("Completada",'evidencias/T-35/viaje.mp4: cuerpo → tejido con fundido en 1,2 s, aparece Volver y vuelve al cuerpo'),
        "T-34":("Completada",'evidencias/T-34/etiqueta.png: el clic sobre la estructura A muestra su nombre y descripción del catálogo'),
        "T-33":("Completada",'evidencias/T-33: la piel queda semitransparente sobre el órgano resaltado, opaca sin resaltado y desaparece al ocultarla (CP-11)'),
        "T-32":("Completada",'evidencias/T-32: 5 cargas y liberaciones seguidas dejan 3 geometrías en la GPU cada vez (memoria estable); capas asignadas'),
        "T-31":("Completada",'evidencias/T-31: el modelo de ejemplo se ve iluminado; arrastrar rota y la rueda acerca (OrbitControls)'),
        "T-30":("Completada",'evidencias/T-30/cubo.png: el cubo gira sobre el fondo azul oscuro, sin errores en la consola'),
        "T-29":("Completada",'commit T-29: 3 pruebas de preguntas pasan; que con el modo apagado no aparezcan lo prueba T-25'),
        "T-28":("Completada",'commit T-28: 2 pruebas de subtítulos pasan (segmentos por tiempo y temporizador sin narrador)'),
        "T-27":("Completada",'commit T-27: 4 pruebas con audio simulado pasan (fin, CP-14 corte a duración + 5 s, bloqueo o error, detener y pausa)'),
        "T-26":("Completada",'commit T-26: la prueba pasa (de varios eventos en un fotograma, el más fuerte); la activación sin detener el reloj ya la prueba T-25'),
        "T-25":("Completada",'commit T-25: 7 pruebas integradas con el reloj pasan (CA-04, CP-05, CP-06, CP-10, CP-18)'),
        "T-24":("Completada",'commit T-24: la prueba del medidor pasa (tramos por etapa, condicional marcada, diagnóstico como rango)'),
        "T-23":("Completada",'commit T-23: 4 pruebas pasan, incluido CA-10 (mitad de etapa = promedio, ± 1 %)'),
        "T-22":("Completada",'commit T-22: 6 pruebas pasan, incluido CA-02 (55 años a 1 año/s = 55 s ± 2 %), CP-03 y CP-09'),
        "T-21":("Completada",'commit T-21: 11 pruebas, una por evento de spec §9 más el límite de 100 ms'),
        "T-20":("Completada",'commit T-20: 4 pruebas de fases y cursor (segundos simulados, tramos iguales, ida y vuelta, unidad de fase)'),
        "T-19":("Completada",'commit T-19: 2 pruebas del estado central (aviso a suscritos, estado inmutable por fuera)'),
        "T-01":("Completada","commit T-01 (salida de pruebas en el mensaje)"),
        "T-02":("Completada","https://crono-patia3-d.vercel.app publica la página vacía; Vercel marcó el último commit de main como publicado"),
        "T-03":("Completada","commits T-03 y T-06 (dirección del sitio anotada)"),
        "T-04":("Completada","evidencias/T-04/carga-draco-sin-internet.txt: 7 mallas con el decodificador local, sin peticiones a internet"),
        "T-05":("Completada","README: i5-12450H, 16 GB, RTX 3050 Laptop; escena de prueba a 60 fps estables (medido por el responsable el 2026-12-08)"),
        "T-06":("Completada","commit T-06: cinco recursos en public/datos/creditos.json"),
        "T-07":("Completada","commit T-07; evidencias/T-07/prueba-voz.mp3"),
        "T-09":("Completada","commit T-09: plantilla con los mismos campos que src/datos/tipos.ts (comprobado por script)"),
        "T-10":("Completada","commit T-10: npm run build compila los tipos sin errores"),
        "T-11":("Completada","commit T-11: pruebas/ejemplo/ (datos ficticios y GLB); el GLB carga en Chrome con sus 6 nodos, el morph crecer y la animación latir"),
        "T-12":("Completada","commit T-12: 3 pruebas del cargador pasan (carga, archivo que falta, JSON mal escrito)"),
        "T-13":("Completada","commit T-13: 3 pruebas de campos obligatorios pasan (ejemplo sano, faltantes en etapa, cita y estructura)"),
        "T-14":("Completada","commit T-14: 5 pruebas de reglas de tiempo pasan (huecos, solapes, fuera de fase, velocidades, unidades, orden)"),
        "T-15":("Completada","commit T-15: 4 pruebas de citas pasan (desarrollo acepta, presentación rechaza 24 sin verificar, faltante y fuente inexistente)"),
        "T-16":("Completada","commit T-16: 4 pruebas de referencias y rangos pasan; los nodos, clips y caminos del GLB se revisan al cargar el modelo (escena)"),
        "T-17":("Completada","commit T-17: 3 pruebas de límites pasan (textos, preguntas, narraciones y diagnóstico)"),
        "T-18":("Completada","commit T-18: npm test -- datos-reales pasa (índice vacío por ahora; el validador completo acepta el ejemplo y rechaza una copia rota)"),
        "T-08":("Completada","evidencias/T-08/corazon-prueba.glb: 7 estructuras, 252 KB con Draco (2,3 MB sin comprimir)")}
for task in T:
    e,ev=ESTADO.get(task[0],("Pendiente","—"))
    W(f"| {task[0]} {task[1]} | {task[6]} | {e} | {ev} |")
W("""
## 12. Checklist final

- [ ] Tareas obligatorias terminadas y comprobadas (o el mínimo aceptable del spec §2).
- [ ] Requisitos implementados.
- [ ] Restricciones respetadas.
- [ ] Pruebas documentadas: `vitest run`, CA-01 a CA-25 y CP-01 a CP-28.
- [ ] Sitio publicado en Vercel y copia local sin internet comprobados.
- [ ] Todas las citas verificadas por el responsable y todos los audios escuchados.
- [ ] Errores críticos resueltos.
- [ ] Código y documentación entregados.

## 13. Cierre

- **Estado del proyecto:** En progreso
- **Tareas completadas:** 54 de {N}
- **Pruebas ejecutadas:** 0
- **Errores pendientes:** 0
- **Observaciones:** completadas T-01 a T-54. Equipo de referencia: 60 fps estables en la escena de prueba. Sitio: https://crono-patia3-d.vercel.app""")
import re, json
txt="\n".join(out)+"\n"
assert [tk[0] for tk in T]==[f"T-{i+1:02d}" for i in range(len(T))], "IDs fuera de orden"
txt=txt.replace("{N}",str(len(T)))
open('/home/claude/TASKS.md','w').write(txt)

print(len(T))
