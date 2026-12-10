# PROJECT_SPEC.md — CronoPatía 3D

> **Etapa SDD:** 2. Especificación  
> **Propósito:** definir qué construir, para quién, con qué requisitos y cómo comprobarlo. El cómo técnico va en `PLAN.md`.

| Campo | Valor |
|---|---|
| Proyecto | CronoPatía 3D |
| Versión | 1.2 |
| Responsable | Sebastian Madrigal Torres |
| Fecha | 2026-12-09 |
| Estado | Aprobado |

## 1. Descripción, objetivos y usuarios

Aplicación web educativa e inmersiva con un cuerpo humano 3D animado y una línea de tiempo, con un tono cercano y entretenido para cualquier persona. Una portada explica qué hace la app; el usuario elige una enfermedad, una bienvenida le cuenta en palabras sencillas qué es, y ve qué partes ataca, en qué orden y cuándo la persona empieza a sentir algo, con cámara cinematográfica, sonido ambiental y un narrador. Puede elegir la velocidad, pausar, acercarse del cuerpo al tejido, comparar con un cuerpo sano y responder preguntas de predicción. Muestra un **curso típico**: los tiempos son aproximados y varían entre personas. Se publica en Vercel y también funciona sin internet en una copia local. El código está en un repositorio público.

- **Objetivo general:** que una persona entienda qué pasa, dónde, en qué orden y en cuánto tiempo avanza una enfermedad, y cuánto tiempo puede avanzar sin síntomas.
- **Usuarios:** estudiantes de bachillerato y de primeros semestres de salud, y docentes. Los libros muestran imágenes fijas y es difícil ver cómo avanza un proceso de años.

## 2. Alcance

**Incluye:** portada que explica la app; bienvenida de cada enfermedad con voz; guía de uso; cuatro enfermedades (§8); línea de tiempo dividida por fases, con velocidad ajustable y salto entre etapas; medidor de síntomas y diagnóstico típico; cuerpo 3D con capas y tres niveles (cuerpo, órgano, tejido); vista opcional sano vs. enfermo; animaciones y partículas; cámara cinematográfica; sonido ambiental y efectos; narrador con voz sintética y subtítulos; modo opcional de preguntas de predicción; tarjeta «Así se siente» con los síntomas de cada etapa y una historia animada de su día a día; tarjeta de cada parte del cuerpo al hacer clic; final animado; panel por etapa con glosario y fuentes; pantalla de créditos; publicación del sitio en Vercel.

**Mínimo aceptable:** si no se pueden completar las cuatro enfermedades, se entrega aterosclerosis completa y las otras tres sin el nivel tejido. Es lo único que se puede recortar (ya no hace falta: desde el 2026-12-10 las cuatro tienen nivel tejido).

**No incluye:** elegir factores de riesgo o tratamientos (las etapas que no ocurren en todas las personas se muestran como **condicionales**, RN-11); narración generada en vivo; música; quiz con puntaje; otros idiomas; cuentas; guardado; realidad virtual; celulares; pantallas táctiles ni uso comercial.

## 3. Requisitos funcionales

> Todos los requisitos (RF, RNF y RN) son **obligatorios**, salvo el recorte del mínimo aceptable (§2).

| ID | Requisito | Entrada | Salida |
|---|---|---|---|
| RF-01 | Elegir la enfermedad | Clic o Enter en una tarjeta del menú o de la portada | Se cancelan la carga, la narración y la pregunta en curso, se liberan los recursos anteriores y se carga la nueva con barra de progreso; el reloj vuelve a cero |
| RF-02 | Visualizar en 3D y cambiar de nivel | Ratón, panel táctil, teclado o botón del nivel | La cámara se acerca al nivel en ≤ 1,5 s; si cambia el modelo, uno se funde en el otro sin cortes. El viaje se mantiene aunque el sistema pida reducir movimiento (RNF-06). Si la etapa actual ya mostró ese nivel en un lugar propio (el ojo, los pies), la cámara va ahí. "Volver" sube un nivel. Si la etapa nueva no tiene el nivel actual, la cámara sube al nivel disponible más cercano |
| RF-03 | Capas y estructuras | Casilla de cada capa (piel, músculos, esqueleto, órganos, vasos); clic sobre una estructura | La capa aparece o desaparece; una tarjeta junto al clic con el nombre y la descripción (≤ 30 palabras) y qué le pasa a esa parte ahora: la descripción de la etapa actual si la parte cambia en ella, o en qué etapas cambia. Se cierra con su botón, con Esc, con otro clic o al cambiar de etapa. Una capa que tapa una estructura resaltada se vuelve semitransparente |
| RF-04 | Controlar el tiempo | Reproducir, pausar, reiniciar, etapa anterior/siguiente, cursor | El 3D, sus efectos y el sonido cambian según la etapa (§8). Se muestran la fase y el tiempo desde su inicio (ej.: "Fase crónica · 23 años"). Al final el reloj se detiene y aparece una tarjeta de cierre tranquila (el viaje acaba en el peor caso: sin confeti; las etapas recorridas se encienden una a una y recuerda que las de borde punteado no le pasan a todas las personas) con "Ver otra vez" (reinicia) y "Elegir otra enfermedad" (vuelve al menú); la cámara se aleja al cuerpo entero y gira despacio hasta que la persona la mueve, y una voz se despide |
| RF-05 | Elegir la velocidad | Selector con las velocidades de la fase | La reproducción avanza a esa velocidad y se muestra (ej.: "1 s = 1 año"). Al entrar en una fase se usa su velocidad inicial |
| RF-06 | Resaltar las partes afectadas | Cambio de etapa (automático) | Las estructuras afectadas se resaltan con color y contorno brillante; se puede desactivar |
| RF-07 | Narrador | El reloj llega al momento de una narración; botones activar, saltar, repetir, volumen y velocidad de la voz (0,75×, 1×, 1,25× o 1,5×, sin cambiar el tono; también en Ajustes y en pantalla completa) | Suena el audio con subtítulos y el reloj espera, salvo con el narrador desactivado (RN-09) o si el audio falla (§13). Si la narración tiene encuadre, la cámara va a su nivel y encuadre; si el usuario la mueve, recupera el control; al terminar, se queda donde está |
| RF-08 | Panel de información | Cambio de etapa | Nombre, qué ocurre (≤ 65 palabras), rango típico, síntomas, marca "Puede ocurrir" si es condicional, y las fuentes con enlace |
| RF-09 | Créditos | Botón "Créditos y fuentes" en la portada y en el menú | Modelos, voces, autores y licencias de cada recurso |
| RF-10 | Sonido ambiental y efectos | Nivel, etapa, eventos sonoros, narración; volumen del ambiente y botón para silenciarlo | Cada nivel suena con su ambiente, que cambia con la etapa (p. ej., el latido se acelera en el infarto). Los efectos suenan en su momento; si varios coinciden, suena solo el más fuerte. El ambiente baja de volumen mientras habla el narrador. El ambiente y los movimientos cíclicos solo se detienen cuando el usuario pausa |
| RF-11 | Modo de desarrollo | Abrir la versión de desarrollo | Carga contenido con citas sin verificar y muestra una franja "Contenido sin verificar". En la versión publicada no existe |
| RF-12 | Medidor de síntomas | Cambio de etapa (automático) | Bajo el cursor, una barra muestra el nivel de síntomas de cada etapa (ninguno, leves, evidentes, graves) con color y texto, y una marca "Diagnóstico típico" sobre su rango. El tramo sin síntomas dice "Sin síntomas: la persona no nota nada" |
| RF-13 | Vista sano vs. enfermo | Botón "Comparar con sano" sobre el 3D, casilla de Ajustes o tecla V (apagada por defecto) | La vista 3D se divide en dos con la misma cámara: a la izquierda, "Sano", que no cambia con el tiempo; a la derecha, "Enfermo", en el estado actual. Los dos lados se ven igual (las mismas capas, la misma piel semitransparente, el mismo cuerpo tenue de cerca y la misma zona resaltada), para comparar el deterioro en el mismo lugar. Mientras está activa, la calidad pasa a básica |
| RF-14 | Modo preguntas de predicción | Casilla en el menú o tecla P (apagado por defecto) | Al llegar a una etapa que tiene pregunta, el reloj espera y aparece la pregunta con 2–3 opciones y "Omitir". Mientras está abierta, el panel sigue mostrando la etapa anterior, para no adelantar la respuesta. Al responder se marca la correcta y se muestra su explicación (≤ 30 palabras); "Continuar" sigue. Esc o apagar el modo equivale a "Omitir". La primera etapa no tiene pregunta |
| RF-15 | Glosario | Ratón o foco de teclado sobre un término subrayado | La primera aparición de cada término del glosario en el panel se subraya; al pasar el ratón o enfocarlo con Tab, aparece su definición (≤ 25 palabras) y su fuente |
| RF-16 | Portada | Abrir la app | Explica qué hace la app con una animación que recorre cuerpo, órgano y tejido mientras pasan los años; cómo funciona en tres pasos; los tres niveles; lo que hay durante el viaje y los viajes disponibles. "¡Empezar el viaje!" lleva al menú; la tarjeta de un viaje lo abre directamente. Toda visita empieza en la portada, aunque se recargue o el enlace apunte al menú. La animación se puede pausar; con «reducir movimiento» pierde los latidos, pero el zum se mantiene (RNF-06) |
| RF-17 | Bienvenida de la enfermedad | Al terminar de cargar una enfermedad | Una ventana muestra qué es la enfermedad en palabras sencillas (≤ 45 palabras, con su fuente), una comparación para imaginarla (≤ 30 palabras), el camino de etapas (las condicionales marcadas) y una voz de bienvenida con subtítulos (≤ 30 s). "¡Empezar el viaje!" arranca el reloj; Esc la cierra sin arrancar; reproducir desde la línea de tiempo también la cierra |
| RF-18 | Guía de uso | Primera vez que se abre el simulador, o botón "?" | Una guía de cuatro pasos señala el 3D, el botón de reproducir, la línea de tiempo y el panel; se puede saltar. El navegador solo recuerda que ya se vio |
| RF-19 | «Así se siente» | Cambio de etapa (automático) | Una tarjeta sobre el 3D muestra «En su día a día»: una historia animada de 7 a 15 s con un personaje de cada enfermedad (Andrés, Marta, Luis, Sofía) al que la etapa le cambia la rutina: corre, sube escaleras, juega, tose, tiene sed, no ve bien la letra, tiene fiebre en la noche… El narrador la lee frase por frase, con subtítulos, y la animación va al ritmo de su voz; una lupa muestra en pequeño lo que pasa por dentro. Debajo, dos síntomas con un icono cada uno (o "Por ahora no nota nada") y su nivel de síntomas; con poco alto de pantalla solo queda la historia. La tarjeta aparece cuando empieza la historia (antes habla la narración y el 3D queda despejado), se queda mientras dura y se cierra sola 3 s después, o con su botón (que también corta la voz) |

## 4. Requisitos no funcionales

- **RNF-01 (Rendimiento):** ≥ 30 fps en calidad alta en el **equipo de referencia**: el portátil del responsable, con el cargador conectado (especificaciones y fps medidos al empezar, anotados en el README). Hay dos niveles de calidad: *alta*, con efectos visuales de acabado, y *básica*, con solo el contorno de resaltado. Si los fps bajan de 30 durante 3 s, pasa sola a básica y no vuelve sola; una elección manual desactiva el cambio automático.
- **RNF-02 (Seguridad y privacidad):** sitio estático sin servidor, sin datos personales, cookies ni analítica (tampoco la de Vercel); las respuestas a las preguntas no se guardan. Lo único que guarda el navegador es si la guía de uso ya se vio (RF-18).
- **RNF-03 (Usabilidad):** español; todos los controles con teclado y foco visible (§10); contraste WCAG AA; subtítulos siempre disponibles (≥ 28 px a 1280×720) y panel ≥ 18 px; un lector de pantalla anuncia la etapa, los subtítulos y las preguntas; se respeta la preferencia del sistema de reducir movimiento.
- **RNF-04 (Mantenibilidad):** agregar una enfermedad = agregar sus archivos de datos (la enfermedad y sus historias de «En su día a día»), modelos y audios, y añadirla al índice, sin cambiar el código del motor (en el sitio publicado basta con volver a construirlo, y Vercel lo hace solo al subir a `main`), siguiendo la ruta de §16. Las enfermedades solo usan los efectos visuales y sonoros de §8.
- **RNF-05 (Compatibilidad y tamaño):** Chrome reciente (Edge y Firefox recientes deberían funcionar, pero no se prueban); desde 1280×720; pantalla completa del 3D con la tecla F o con su botón. Se publica en Vercel: cada subida a `main` actualiza el sitio. También funciona completa sin internet en el equipo de referencia; solo los enlaces a fuentes usan la red. ≤ 30 MB de modelos por enfermedad; carga completa ≤ 10 s, en el sitio publicado con una conexión de 20 Mb/s.
- **RNF-06 (Estilo visual y sonoro):** semiilustrado, no gráfico, claro y juguetón, con textos cercanos y sin tono científico. Fondo lavanda claro; botones y tarjetas tipo pegatina con borde oscuro y colores alegres; tipografías redondeadas; tejido sano en rosados y rojos suaves; lesiones en ámbar y amarillo; resaltado con contorno violeta. Iluminación común a todas las enfermedades y materiales que parecen tejido húmedo. Los viajes de cámara se ven como un zum animado, nunca como un corte: entre dos lugares lejanos (del ojo al pie) la cámara se aleja hasta ver los dos y se acerca al segundo, y al saltar a otra etapa viaja al lugar de esa etapa. Con «reducir movimiento» se apagan las animaciones decorativas, pero el zum se mantiene porque muestra a dónde se va, y también las historias de «En su día a día» y la tarjeta del final, que son contenido (se pueden cerrar). La voz del narrador suena alegre, y todas las voces (narraciones, bienvenidas, historias y despedida) suenan al mismo volumen. Los efectos de sonido no sobresaltan: suenan por debajo del volumen máximo y sin entrar de golpe.

## 5. Tecnologías, recursos y arquitectura

- **Tecnologías:** las de la constitución §3.
- **Recursos:** modelo anatómico Z-Anatomy (CC BY-SA 4.0), con atribución también a BodyParts3D (CC BY-SA 2.1 Japón), del que deriva; voz sintética `es_MX-claude-high` de Piper (Apache-2.0), con un tono más alegre. Tipografías Fredoka y Nunito (SIL OFL 1.1), servidas desde la app para que funcionen sin internet. Los modelos del nivel tejido, las animaciones, el sonido y las imágenes de las tarjetas los produce el proyecto.
- **Arquitectura:** aplicación de una sola página, modular y dirigida por datos. Cada enfermedad es un archivo de datos con sus modelos y audios; el motor es el mismo para todas.

## 6. Estructura inicial de carpetas

```text
CronoPatia3D/
├── CONSTITUTION.md, PROJECT_SPEC.md, PLAN.md, TASKS.md, README.md
├── public/          # datos, modelos y audios que la app lee al ejecutarse
├── herramientas/    # scripts que generan voces y modelos (no van en la app)
└── src/             # escena/, linea-tiempo/, narrador/, sonido/, datos/, interfaz/
```

## 7. Módulos y entidades

| Módulo | Responsabilidad | Requisitos |
|---|---|---|
| 1. Escena 3D | Modelos, cámara, niveles, capas, resaltado, efectos, vista comparada, calidad | RF-02, RF-03, RF-06, RF-13, RNF-01 |
| 2. Línea de tiempo | Reloj (§9), etapa actual, velocidad, saltos, cambio de fase, medidor | RF-04, RF-05, RF-12 |
| 3. Narrador | Narraciones, voz de las historias y preguntas: cuándo aparecen, subtítulos, saltar, repetir, encuadres | RF-07, RF-14, RF-19 |
| 4. Sonido | Ambiente, efectos y mezcla con el narrador | RF-10 |
| 5. Datos | Leer y validar los datos (§8, §11, §13); modo de desarrollo | RF-01, RF-09, RF-11 |
| 6. Interfaz | Portada, menú, bienvenida, guía, controles, teclado, panel, glosario, preguntas, «Así se siente», avisos, créditos | RF-01, RF-03 a RF-05, RF-07 a RF-10, RF-12 a RF-19 |

| Entidad | Información principal | Propósito |
|---|---|---|
| Enfermedad | Nombre, resumen e imagen para el menú; datos de la bienvenida (qué es, para imaginarla, voz con subtítulos y citas); niveles; fases; etapas; narraciones; preguntas; sonidos y eventos sonoros; diagnóstico típico (fase y rango); fuentes | Describe una enfermedad |
| Nivel | Cuerpo, órgano o tejido; modelos; encuadre inicial; capas visibles al entrar; etapas en que está disponible; ambiente sonoro | Una vista del 3D |
| Fase | Nombre, unidad de tiempo, duración, velocidades y velocidad inicial | Tramo de tiempo con su escala |
| Etapa | Fase, inicio, fin, nombre, descripción, rango típico, síntomas, nivel de síntomas, si es condicional, estructuras afectadas, estado visual y sonoro al final de la etapa, citas | Momento de la enfermedad |
| Cita | Dato que respalda, fuente, ubicación (página o sección), fragmento (≤ 50 palabras, idioma original), traducción si no está en español, si está verificada | Respaldo de un dato médico |
| Narración | Fase, momento, audio, subtítulos por segmento (texto y forma de pronunciarlo), encuadre opcional (nivel y vista) | Explicación en voz |
| Historia | Personaje de la enfermedad; por etapa, frases con su texto, sus tiempos en la voz y los pasos de la animación (pose, movimiento, fondo y objetos) | «En su día a día» (RF-19) |
| Pregunta | Etapa (máximo una por etapa), enunciado, 2–3 opciones, opción correcta, explicación (≤ 30 palabras), citas | Predicción antes de una etapa |
| Estructura | Nombre, capa, descripción, citas | Catálogo común de partes del cuerpo |
| Término | Término y sus variantes, definición (≤ 25 palabras), citas | Glosario común |
| Fuente | Tipo (guía, OMS/OPS, CDC/NIH, libro, artículo), cita, año, enlace, DOI opcional, fecha de consulta | Referencia científica |
| Recurso | Autor, licencia, enlace, cambios hechos | Créditos |

## 8. Reglas de datos y efectos

**Tiempo:** cada fase usa una unidad (segundo, minuto, hora, día, semana, mes o año). Las fases son contiguas y van en orden; los tiempos de etapas, narraciones y eventos se escriben en la unidad de su fase, desde el inicio de esa fase. Una velocidad indica cuánto tiempo simulado pasa por cada segundo real. En el cursor, cada fase ocupa un tramo del mismo ancho, rotulado con su unidad, así una fase de horas se puede seleccionar aunque la anterior dure décadas.

**Cambios graduales:** dentro de una etapa, el estado visual y sonoro avanza de forma continua desde el final de la etapa anterior hasta el suyo. Al empezar, todo está en su estado sano: la sangre fluye, el corazón late y el pulmón respira. La vista "Sano" (RF-13) muestra siempre ese estado. El sonido que se oye es el del lado enfermo.

**Efectos que el motor ofrece** (una enfermedad no puede pedir otros, RNF-04):
- Visuales: deformar una estructura, mostrarla u ocultarla, cambiar su color, cambiar su tamaño, reproducir una animación hecha en Blender (avanzando con la etapa o repitiéndose como un ciclo) y partículas que recorren un trayecto (sangre, células o bacterias).
- Sonoros: latido, flujo, respiración, impacto y zumbido, cada uno con parámetros que pueden cambiar por etapa (ritmo, intensidad, tono, volumen).
- Un ciclo visual puede ir al ritmo de un sonido; el latido visual y el sonoro siempre van juntos.

**Enfermedades incluidas** (etapas, tiempos, síntomas y citas en sus datos; las etapas condicionales se confirman con cita). Cada recorrido llega hasta el peor caso sin tratamiento, incluida la muerte cuando las fuentes la describen, contado con cuidado y sin imágenes crudas (§12):

| Enfermedad | Partes del cuerpo | Recorrido (cond. = puede no ocurrir) | Escala típica |
|---|---|---|---|
| Aterosclerosis → infarto | Arterias coronarias, corazón, piernas (edema) | Arteria sana → estría grasa → placa → ruptura y coágulo (cond.) → infarto (cond.) → cicatriz (cond.) → insuficiencia cardíaca (cond.) → paro cardíaco (cond.) | Décadas, luego horas, semanas, años y minutos |
| Cáncer de pulmón | Pulmón, ganglios, cerebro, huesos, hígado; pared del bronquio (tejido) | Lesión precursora → tumor localizado → ganglios (cond.) → metástasis (cond.) → cáncer avanzado: derrame pleural y vía respiratoria bloqueada (cond.) → final de la vida (cond.) | Años a meses, luego años y días |
| Diabetes tipo 2 | Páncreas, vasos, ojos, riñones, nervios, pies, piernas (edema); capilar y células (tejido) | Resistencia a la insulina → prediabetes → diabetes → cada complicación (cond.) → insuficiencia renal (cond.) → sin diálisis ni trasplante (cond.) | Años a décadas, luego años y meses |
| Tuberculosis pulmonar | Pulmones, ganglios; otros órganos si se disemina; alvéolos (tejido) | Contagio → infección latente → enfermedad activa (cond.) → cavitación (cond.) → diseminación (cond.) → sin tratamiento (cond.) | Semanas a años |

## 9. Comportamiento del reloj

Solo la línea de tiempo cambia el tiempo; el narrador y las preguntas le piden esperar. El reloj nunca salta hacia adelante después de una pausa del navegador. El ambiente y los movimientos cíclicos siguen en todos los estados menos cuando el usuario pausa, así el cuerpo nunca se congela mientras habla el narrador.

Estados: detenido (t = 0), reproduciendo, pausa del usuario, pausa por narración, pausa por pregunta, pausa por cambio de fase y terminado.

| Evento | Efecto |
|---|---|
| Reproducir | Desde detenido, pausa del usuario o pausa por fase → reproduciendo. Si había una narración a medias, primero se reanuda el audio |
| Pausar | Se detienen el reloj, el audio, el ambiente y las animaciones → pausa del usuario |
| El reloj llega a una pregunta pendiente (modo activo) | Se fija en el inicio de su etapa → pausa por pregunta; "Continuar" u "Omitir" → reproduciendo |
| El reloj llega a una narración pendiente | Se fija en su momento → pausa por narración; al terminar el audio → reproduciendo |
| La historia de la etapa puede empezar (narrador activo, sin narración ni pregunta) | → pausa por narración mientras suena; al terminar, "Saltar" o cerrar su tarjeta → reproduciendo (RN-10) |
| El reloj llega al fin de una fase | Se fija en el límite, aparece el aviso de escala y se aplica la velocidad inicial de la nueva fase → pausa por fase |
| El reloj llega al final | → terminado |
| Cursor, etapa anterior o siguiente | Se detiene el audio, se cierra la pregunta abierta y se recalcula lo pendiente (RN-06). Si estaba reproduciendo o en pausa por narración o pregunta, sigue reproduciendo; si no, → pausa del usuario |
| Reiniciar | Se detiene el audio, t = 0, todo queda pendiente → detenido |
| Saltar | Se detiene el audio, la narración queda como sonada → reproduciendo |
| Repetir | Suena la última narración anterior al punto actual; el reloj espera y luego vuelve al estado anterior. Si no hay ninguna, el botón está desactivado |
| La pestaña se oculta | → pausa del usuario |

Si coinciden en el mismo momento, el orden es: cambio de fase, pregunta y narración. Los eventos sonoros siguen la regla de pendientes, pero no detienen el reloj.

## 10. Interfaz de usuario

- **Portada (RF-16):** qué es la app, con el visor animado, y "¡Empezar el viaje!".
- **Menú ("Elige tu viaje"):** casilla "Modo preguntas", tarjetas de las enfermedades, botón "Créditos y fuentes" y botón para volver a la portada.
- **Bienvenida (RF-17):** ventana sobre el simulador al terminar la carga.
- **Simulador:** 3D a la izquierda y lo más grande posible (dividido si la vista comparada está activa); sobre él, el menú, los botones de nivel, la etapa actual, "Comparar con sano", la tarjeta «Así se siente», la tarjeta de la parte elegida con un clic, los subtítulos y, en la esquina, Ajustes, "?" (guía, RF-18) y pantalla completa. En pantalla completa queda una barra flotante para retroceder o saltar una etapa, reproducir o pausar, ver el momento y cambiar la velocidad de la voz. Ajustes es un cajón sobre el 3D con capas, vista, resaltado, modo preguntas, velocidad de la voz, volumen del ambiente y calidad. Panel con glosario a la derecha; abajo, la línea de tiempo con el cursor, el medidor de síntomas y el narrador. Junto al cursor: "Curso típico: los tiempos varían entre personas". El aviso de cambio de escala y el final del viaje flotan sobre el 3D sin mover la pantalla.
- **Pregunta:** ventana sobre el 3D que retiene el foco del teclado; mientras está abierta, las teclas 1, 2 y 3 eligen opción y Esc equivale a "Omitir". Esc también cierra la bienvenida, la guía y Ajustes.
- **Teclado:** Espacio reproducir/pausar · Inicio reiniciar · RePág/AvPág etapa anterior/siguiente · ←/→ con foco en el cursor mueven 1 % del tramo · [ / ] velocidad · 1/2/3 nivel · Esc volver · flechas con foco en el 3D rotan · + / − acercar · N narrador · S saltar · R repetir · H resaltado · A silenciar ambiente · Q calidad · V sano vs. enfermo · P modo preguntas · F pantalla completa.

**Flujo:** la portada explica la app → el usuario elige una enfermedad → la app carga y valida, con barra de progreso ("La carga está tardando" y Cancelar a los 10 s) → la bienvenida cuenta qué es → la primera vez, la guía muestra los controles → aparece el cuerpo con su ambiente y el usuario reproduce → todo se actualiza hasta el final, con la opción de volver al menú en cualquier momento. No se guarda nada.

## 11. Reglas de negocio

- **RN-01:** las etapas van en orden, una tras otra, sin huecos ni solapes y dentro de su fase.
- **RN-02:** cada dato médico tiene al menos una cita que lo nombra. Son datos médicos: de cada etapa, la descripción, los tiempos, el rango, los síntomas, el nivel de síntomas y si es condicional; la descripción de cada estructura; la definición de cada término; la opción correcta y la explicación de cada pregunta; el diagnóstico típico; y el texto de la bienvenida (qué es y para imaginarla). Sin cita no se carga. Con alguna cita sin verificar, solo carga en modo de desarrollo (RF-11); del glosario, que es común, cuentan los términos que aparecen en el panel de esa enfermedad.
- **RN-03:** cada fase define sus velocidades y su velocidad inicial (ej.: crónica de 1 s = 1 mes a 1 s = 5 años; aguda de 1 s = 10 s a 1 s = 1 h).
- **RN-04:** al reproducir hasta el fin de una fase, el reloj se detiene en el límite y avisa "Cambio de escala: ahora 1 s = 1 hora"; el aviso se cierra al reproducir. Al saltar con el cursor solo cambia la etiqueta de escala.
- **RN-05:** "Material educativo. No reemplaza la consulta médica." y "Curso típico" están siempre visibles.
- **RN-06:** una narración, pregunta o evento pendiente se activa cuando, durante la reproducción, el reloj llega a su momento (para una pregunta, el inicio de su etapa). Al saltar o reiniciar a un punto, queda pendiente lo que está en ese punto o después, y como pasado lo anterior.
- **RN-07:** mientras suena una narración el reloj espera. Si varias coinciden, suenan en su orden, una tras otra.
- **RN-08:** al saltar no suenan narraciones ni aparecen preguntas intermedias; "repetir" reproduce la última narración antes del punto actual.
- **RN-09:** con el narrador desactivado no suena audio ni espera el reloj por las narraciones; los subtítulos se muestran durante lo que duraría el audio.
- **RN-10:** cada narración y cada voz de bienvenida dura máximo 30 s y no agrega datos que no estén en el panel de su etapa. Puede atribuir la fuente cuando ayuda ("Según la OMS, en esta etapa…"), pero no lee citas completas. La historia de «En su día a día» (RF-19) cumple lo mismo: solo cuenta lo que dice el panel de su etapa (síntomas y descripción citados); lo cotidiano (el parque, el bus, las plantas) es la escena, no un dato médico. Se lee como una narración más: empieza cuando no hay narración ni pregunta, el reloj la espera mientras habla (el 3D sigue moviéndose), nunca se superpone a otra voz, se pausa con el reloj y "Saltar" o cerrar la tarjeta la cortan. Sin narrador, la animación y sus subtítulos van a su propio ritmo y el reloj no espera.
- **RN-11:** las etapas condicionales se marcan en el panel, el cursor y el medidor con "Puede ocurrir; no sucede en todas las personas", y su narración lo dice en voz.
- **RN-12:** la IA escribe el contenido médico según la constitución §4 y §9.7, y nunca lo marca como verificado. El responsable compara cada dato con su fragmento y lo marca como verificado en un commit propio.
- **RN-13:** todas las voces (narraciones, bienvenida, historias y despedida) usan la voz sintética de §5; cada segmento se pronuncia según su forma de pronunciación (ej.: "de diez a treinta años"). El responsable escucha cada audio antes de verificar la narración.
- **RN-14:** una pregunta no adelanta datos que no estén en el panel de su etapa, y su explicación respalda la opción correcta con una cita. El diagnóstico típico se muestra como un rango aproximado, nunca como una fecha exacta.

## 12. Restricciones negativas

El sistema **NO** debe: pedir datos personales, mostrar la edad de una persona, calcular riesgos ni recomendar tratamientos; mostrar tiempos como exactos o como un destino, ni una etapa condicional como inevitable; mostrar o narrar contenido médico sin cita o sin verificar fuera del modo de desarrollo; reproducir dos narraciones a la vez; ni mostrar imágenes gráficas (sangre explícita, imágenes crudas).

## 13. Manejo de errores

| Situación | Comportamiento esperado |
|---|---|
| Los datos de una enfermedad no existen o están mal escritos | "No se pudo cargar la enfermedad" con el detalle |
| Falta un dato o una cita, o hay citas sin verificar fuera del modo de desarrollo | Mensaje con el elemento (etapa, estructura, término o pregunta) y el dato; no se carga |
| Datos incoherentes: huecos o solapes, momentos fuera de su fase, fase sin velocidades, valores fuera de rango, referencias a algo que no existe (estructura, efecto, sonido, etapa, opción, nivel o parte del modelo), o un encuadre en un nivel no disponible en esa etapa | No se carga; mensaje con la regla incumplida y el elemento |
| Un término del glosario no aparece en ningún panel, o un audio dura más de 30 s o no coincide con sus subtítulos | Advertencia en la versión de desarrollo; se carga |
| Un modelo 3D no carga | Mensaje con el nombre del modelo; el panel y la narración siguen y ese nivel muestra "Vista no disponible" |
| Un audio no carga, el navegador lo bloquea o se corta | Se muestran los subtítulos y el reloj sigue. Si el audio no termina 5 s después de lo que debía durar, se detiene y el reloj sigue |
| El sonido ambiental no está disponible o el navegador lo bloquea | Sin ambiente ni efectos; todo lo demás sigue |
| La carga pasa de 10 s | "La carga está tardando" con un botón Cancelar |
| Cambio de enfermedad durante una carga, narración o pregunta | Se cancela todo lo anterior y se liberan sus recursos |
| No hay WebGL o se pierde el contexto gráfico | Mensaje que pide un navegador compatible o botón "Recargar vista" |
| Enlace de fuente caído | La cita completa (y el DOI) permite buscarla; los enlaces se revisan antes de publicar |

## 14. Criterios de aceptación

- **CA-01 (RF-01, RF-16, RF-17):** la portada explica la app y lleva al menú; el menú muestra las 4 enfermedades y cada una carga sin errores en ≤ 10 s en el equipo de referencia y abre su bienvenida, con el texto citado y su voz.
- **CA-02 (RF-04/05):** a 1 año/s, una fase de 55 años dura 55 s ± 2 % sin contar pausas.
- **CA-03 (RF-04):** al soltar el cursor o cambiar de etapa, el 3D, el panel y el medidor muestran la etapa correcta en < 200 ms.
- **CA-04 (RF-07):** a la velocidad máxima, cada narración suena una sola vez, en orden y sin solaparse, y al empezar el tiempo mostrado es igual a su momento.
- **CA-05 (RF-07, RN-13):** subtítulos a ± 250 ms del audio; cada narración se puede saltar o repetir y su encuadre se aplica en el nivel indicado.
- **CA-06 (RF-08):** cada etapa y cada estructura muestran al menos una fuente con cita y enlace.
- **CA-07 (RNF-03, RF-18):** todas las acciones del mapa de teclas (§10) funcionan sin ratón y el foco siempre se ve, también en la portada, la bienvenida, la guía y Ajustes.
- **CA-08 (RF-02):** cada botón de nivel lleva la cámara a su posición en ≤ 1,5 s, sin cortes si cambia el modelo, y "Volver" sube un nivel.
- **CA-09 (RF-03, RF-06):** cada capa se oculta y se muestra; el clic en una estructura muestra su nombre, su descripción y qué le pasa en la etapa actual; las estructuras de cada etapa se ven resaltadas y el resaltado se puede quitar.
- **CA-10 (§8):** a la mitad de una etapa, el estado está a medio camino entre el de la etapa anterior y el suyo; las partículas siguen su trayecto; el ambiente y los movimientos cíclicos siguen durante narraciones, preguntas y cambios de fase; el latido visual y el sonoro coinciden en ± 100 ms.
- **CA-11 (contenido):** descripciones ≤ 65 palabras, narraciones, voces de bienvenida e historias ≤ 30 s y todas las citas (bienvenida, etapas, estructuras, glosario, preguntas, diagnóstico) verificadas por el responsable en sus propios commits.
- **CA-12 (RN-04, RN-11):** al reproducir hacia otra fase, el reloj se detiene en el límite y aparece el aviso; las etapas condicionales se marcan en el panel, el cursor, el medidor y la narración.
- **CA-13 (RN-05, RF-09, RF-11):** el aviso educativo y "Curso típico" están siempre visibles; los créditos muestran cada recurso con autor, licencia y enlace; la franja del modo de desarrollo aparece en la versión de desarrollo y no existe en la publicada.
- **CA-14 (RNF-01):** ≥ 30 fps en calidad alta durante 60 s de reproducción de cada enfermedad en el equipo de referencia; con la vista comparada, ≥ 30 fps en calidad básica.
- **CA-15 (RNF-02, RNF-05):** sin cookies ni peticiones de red, salvo al abrir enlaces de fuentes; todo carga con el wifi apagado.
- **CA-16 (RNF-03):** contraste AA sin errores críticos en Lighthouse.
- **CA-17 (RNF-05):** CA-01 se cumple en Chrome y los modelos de cada enfermedad suman ≤ 30 MB.
- **CA-18 (RF-10, RNF-06):** al cambiar de nivel, el ambiente cambia en ≤ 1,5 s; sigue a la etapa; baja mientras habla el narrador; los efectos suenan a ≤ 100 ms de su momento y sin sobresaltar.
- **CA-19 (inmersión):** antes de hacer las otras tres enfermedades, el responsable aprueba la prueba vertical de aterosclerosis con esta lista: transiciones sin saltos ni parpadeos, sonido sincronizado (CA-18), el cuerpo nunca se congela salvo en pausa, la voz se entiende, pronuncia bien y suena alegre, la historia se entiende sin leer el panel, y la tarjeta «Así se siente» (RF-19) muestra los síntomas de cada etapa.
- **CA-21 (RF-12):** cada etapa tiene nivel de síntomas; el medidor muestra el tramo sin síntomas y la marca "Diagnóstico típico" sobre su rango.
- **CA-22 (RF-13):** con la vista comparada, ambos lados usan la misma cámara; "Sano" no cambia al avanzar el tiempo; al desactivarla vuelve la calidad anterior.
- **CA-23 (RF-14):** con el modo activo, cada pregunta aparece una sola vez al inicio de su etapa, el reloj espera hasta "Continuar" u "Omitir", el panel no adelanta la respuesta y la explicación se muestra; con el modo apagado no aparece ninguna.
- **CA-24 (RF-15):** cada término del glosario se subraya en su primera aparición en el panel y su definición, con su fuente, se abre con el ratón y con Tab.
- **CA-25 (RNF-02, RNF-05):** el sitio publicado en Vercel muestra las cuatro enfermedades, carga cada una en ≤ 10 s con 20 Mb/s, solo con contenido verificado, y sin cookies ni analítica.

## 15. Casos de prueba

| ID | Requisito | Escenario | Resultado esperado |
|---|---|---|---|
| CP-01 | RF-01, RF-16, RF-17 | Desde la portada, ir al menú y elegir "Diabetes tipo 2" | Carga su modelo y su línea de tiempo en cero, aparece su bienvenida con voz y "¡Empezar el viaje!" arranca el reloj |
| CP-02 | RF-02 | Ir del nivel "Órgano" al nivel "Tejido" | La cámara se acerca sin cortes en ≤ 1,5 s y aparece "Volver" |
| CP-03 | RF-04/05 | Reproducir a 1 año/s y luego a 5 años/s | Las etapas cambian en sus tiempos, y a 5 años/s cinco veces más rápido (± 2 %) |
| CP-04 | RF-07 | Reproducir hasta una narración y presionar "saltar" | El reloj espera, el audio se detiene al saltar y el reloj continúa |
| CP-05 | RN-08 | Arrastrar el cursor sobre varias narraciones y preguntas | No suena ni aparece ninguna; "repetir" reproduce la última narración |
| CP-06 | RN-09 | Desactivar el narrador y reproducir | El reloj no espera por narraciones; solo aparecen subtítulos |
| CP-07 | RN-02 | Cargar una enfermedad con un síntoma sin cita | Mensaje con la etapa y el dato |
| CP-08 | RF-11 | Cargar contenido con citas sin verificar en la versión de desarrollo y en la publicada | En desarrollo carga con la franja; en la versión publicada no carga |
| CP-09 | RN-04 | Reproducir hasta el fin de la fase crónica | El reloj se detiene en el límite, aparece el aviso y se aplica la velocidad inicial de la fase aguda |
| CP-10 | RN-07 | A velocidad máxima, dos narraciones casi en el mismo momento | Suenan las dos, en orden y sin solaparse |
| CP-11 | RF-03 | Mostrar la piel con una estructura interna resaltada | La piel se vuelve semitransparente sobre ella |
| CP-12 | §13 | Datos con dos etapas solapadas, o que nombran una parte que no existe en el modelo | No se carga; mensaje con la regla y el elemento |
| CP-13 | §13 | Falta el modelo del órgano afectado | Mensaje con el nombre; panel y narración siguen |
| CP-14 | §13 | Audio que se corta (red limitada en las herramientas del navegador) | 5 s después de lo que debía durar, el reloj sigue |
| CP-15 | RF-01 | Cambiar de enfermedad durante una pregunta | Se cierra la pregunta y la nueva enfermedad carga desde cero |
| CP-16 | §9 | Ocultar la pestaña 30 s mientras se reproduce | Al volver está en pausa y no se saltó nada |
| CP-17 | RNF-04 | Agregar una enfermedad de prueba solo con archivos y el índice | Aparece en el menú sin cambiar el código |
| CP-18 | RF-10 | Ir al nivel corazón y reproducir hasta el infarto | El latido visual y el sonoro se aceleran juntos y el efecto suena en su momento |
| CP-19 | §9 | Reproducir hasta una narración en el nivel tejido | El flujo de sangre y el latido siguen mientras habla el narrador |
| CP-20 | RNF-01 | Limitar la CPU en las herramientas del navegador hasta bajar de 30 fps | A los 3 s pasa a calidad básica y se queda ahí |
| CP-21 | RNF-05 | Apagar el wifi y cargar las cuatro enfermedades | Todo carga y funciona |
| CP-22 | RN-13 | Escuchar cada narración con su subtítulo | Pronuncia bien siglas, números y términos; subtítulos a ± 250 ms |
| CP-24 | RF-12 | Reproducir aterosclerosis desde cero | El medidor muestra décadas "Sin síntomas" y la marca de diagnóstico típico |
| CP-25 | RF-13 | Activar la vista comparada en el nivel tejido y avanzar | "Sano" no cambia, "Enfermo" sí, ambos con la misma cámara |
| CP-26 | RF-14 | Activar el modo preguntas, responder una mal y luego reiniciar | Se marca la correcta con su explicación; tras reiniciar, la pregunta vuelve a aparecer |
| CP-27 | RF-15 | Tab hasta un término subrayado del panel | Aparece su definición y su fuente |
| CP-28 | RNF-05 | Abrir el sitio publicado en una ventana privada, con la red limitada a 20 Mb/s | Las cuatro enfermedades cargan en ≤ 10 s y no hay cookies |

## 16. Ruta para agregar una enfermedad

Las cuatro enfermedades son el alcance de esta versión. Más adelante se pueden agregar otras siguiendo estos pasos, sin cambiar el motor (RNF-04):

1. **Elegirla:** debe ser una enfermedad bien estudiada (constitución §1) y poder contarse con los efectos de §8. Si necesita un efecto nuevo, primero se mejora el motor como un cambio aparte.
2. **Registrarla:** se agrega a la tabla de §8 siguiendo la gestión de cambios de la constitución (§11), que sube la versión de este documento.
3. **Contenido:** bienvenida (qué es y para imaginarla), fases, etapas, síntomas, diagnóstico típico, narraciones, preguntas y términos nuevos del glosario, todo con citas (RN-02, RN-12), y una historia de «En su día a día» por etapa que solo cuenta lo de su panel (RN-10). Si faltan partes del cuerpo en el catálogo de estructuras, se agregan con su cita.
4. **Modelos, animaciones y voces:** dentro de los límites de RNF-05, con el estilo de RNF-06 y las voces de RN-13 (narraciones, bienvenida, historias y despedida), más la imagen de su tarjeta para el menú y la portada.
5. **Publicarla:** se añade al índice y aparece en el menú sin cambiar el motor; al subirse a `main`, Vercel la publica en el sitio.
6. **Aprobarla:** el responsable verifica las citas, escucha los audios, la aprueba con la lista de CA-19, y la enfermedad cumple CA-03 a CA-06, CA-10 a CA-12, CA-14, CA-17, CA-18, CA-21 y CA-23, además de cargar sin errores en ≤ 10 s.

## 17. Instrucciones para la IA, orden y terminado

**Instrucciones:** leer `CONSTITUTION.md` y este documento; respetar el alcance y las tecnologías; no inventar funcionalidades ni dependencias; preguntar ante contradicciones; hacer las tareas de `TASKS.md` una por una, explicando cada cambio y reportando por separado las pruebas ejecutadas y las pendientes; escribir el contenido médico solo según RN-12.

**Orden recomendado:**
1. Preparación: proyecto base, publicación en Vercel, medición del equipo de referencia y preparación de los recursos de §5.
2. Lógica principal: datos y validación, reloj, narrador, preguntas y sonido, con pruebas.
3. **Prueba vertical de aterosclerosis**, completa, aprobada por el responsable (CA-19).
4. Las otras tres enfermedades (con el mínimo aceptable de §2 si el tiempo no alcanza), y luego los criterios y casos de prueba.
5. Documentación: README, créditos y licencias.

**Terminado:** requisitos implementados (o el mínimo aceptable) y restricciones respetadas · CA-01 a CA-25 (sin CA-20) verificados y CP-01 a CP-28 (sin CP-23) documentados · todas las citas verificadas y todos los audios escuchados · limitaciones conocidas registradas · código, documentación y créditos disponibles.

## 18. Registro de cambios

| Versión | Fecha | Cambio | Responsable |
|---|---|---|---|
| 1.0 | 2026-12-03 | Versión inicial: cuatro enfermedades, línea de tiempo y narrador | Sebastian Madrigal Torres |
| 1.1 | 2026-12-06 | Mejora: tiempo por fases, animación, sonido, medidor de síntomas, vista sano vs. enfermo, modo preguntas, glosario, citas verificadas, presentación sin internet y ruta para nuevas enfermedades | Sebastian Madrigal Torres |
| 1.2 | 2026-12-09 | Mejora pedida por el responsable tras ver el avance: interfaz más amena para cualquier persona. Portada (RF-16), bienvenida con voz (RF-17), guía de uso (RF-18), «Así se siente» (RF-19), botones del final "Ver otra vez" y "Elegir otra enfermedad" (RF-04), estilo claro, tipografías Fredoka y Nunito (§5), voz alegre y viajes de cámara que se alejan y se acercan entre lugares (RNF-06), velocidad de la voz (RF-07), los dos lados de la vista comparada iguales (RF-13), sin referencias a una presentación en clase (se retiran CA-20 y CP-23, y el mínimo aceptable ya no depende de una fecha), solo Chrome como navegador probado (RNF-05, CA-17), Ajustes en un cajón sobre el 3D y pantalla completa con botón (§10). Después: tarjeta de una parte con lo que le pasa ahora (RF-03), «En su día a día» como historia animada por etapa que lee el narrador (RF-19, RN-10, RNF-06), final animado con despedida (RF-04), toda visita empieza en la portada (RF-16) y, tras el control de calidad, voces al mismo volumen (RNF-06) y la tarjeta de la historia que aparece cuando empieza su voz (RF-19); en la revisión de coherencia, las historias pasan a los datos (entidad Historia, RNF-04), el nivel de la etapa (RF-02), el zum de la portada con «reducir movimiento» (RF-16) y el evento de la historia en el reloj (§9). Luego, a pedido del responsable, cada enfermedad llega hasta su peor caso (§8), empezando por aterosclerosis (insuficiencia cardíaca y paro cardíaco) y siguiendo con cáncer de pulmón, diabetes tipo 2 y tuberculosis, que además ganan el nivel tejido (§2, §8), y el final del viaje es una despedida tranquila (RF-04). Impacto: plan §3, §5, §6, §8, §9, §11, §12 y §16; CA-01, CA-07, CA-09, CA-11, CA-19 y CP-01 amplían lo que comprueban, sin cambiar sus IDs | Sebastian Madrigal Torres |
