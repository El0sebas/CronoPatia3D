# CronoPatía 3D

Aplicación web educativa e inmersiva que muestra en un cuerpo humano 3D, con animación, sonido y un narrador, cómo avanza una enfermedad con el tiempo: qué partes ataca, en qué orden, cuánto tiempo puede pasar sin síntomas y en qué se diferencia de un cuerpo sano.

> **Material educativo. No reemplaza la consulta médica.** Muestra un curso típico: los tiempos son aproximados y varían entre personas.

Proyecto sin uso comercial.

## Sitio publicado

Se publica en Vercel con cada subida a `main`.

- **Dirección:** https://crono-patia3-d.vercel.app

## Ver el avance en local (solo en tu computador)

Necesitas **Node.js 22 LTS** (22.12 o superior).

```bash
git clone https://github.com/El0sebas/CronoPatia3D.git
cd CronoPatia3D
npm install
npm run dev
```

Abre `http://localhost:5173`. Solo se ve en tu computador, no se publica, y es la única versión que muestra el contenido médico todavía sin verificar (con una franja de aviso).

| Comando | Para qué |
|---|---|
| `npm run dev` | Versión de desarrollo, para ver el avance |
| `npm test` | Ejecuta las pruebas (`vitest run`) |
| `npm test -- datos-reales` | Valida todas las enfermedades del índice en modo publicación (ruta de nuevas enfermedades) |
| `npm run build` | Revisa los tipos y construye la versión publicada en `dist/` |
| `npm run preview` | Abre la versión publicada; funciona sin internet |

## Herramientas de producción (no van dentro de la app)

### Voces (`herramientas/voces/`)

Necesitas **Python 3.11 o superior** y **ffmpeg**. El modelo de la voz pesa unos 60 MB y no se guarda en el repositorio.

```bash
cd herramientas/voces
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
mkdir -p modelos && cd modelos
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/claude/high/es_MX-claude-high.onnx
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/claude/high/es_MX-claude-high.onnx.json
cd ..
echo "Prueba de la voz del narrador." | python3 -m piper -m modelos/es_MX-claude-high.onnx -f prueba.wav
ffmpeg -i prueba.wav -codec:a libmp3lame -q:a 4 prueba.mp3
```

Si descargas el modelo de otro sitio, comprueba que es el original: `md5sum modelos/*` debe dar `cb1966e0ff20ca3aa010f6c9a0ce296a` para el `.onnx` y `36882201922fabb409f18d284af3eddd` para el `.onnx.json` (los de `voices.json` de rhasspy/piper-samples).

**Generar las narraciones** (`generar-voces.py`): lee cada narración de una enfermedad, pide a Piper cada segmento por separado (usa `voz`, la forma de pronunciarlo, o si no tiene, `texto`), los une con 0,25 s de silencio, escribe `desde` y `hasta` en el JSON y guarda el MP3. Después comprueba que el MP3 coincide con los subtítulos (± 250 ms) y que dura 30 s o menos; si no, avisa y termina con error. La voz es más alegre que la de Piper tal cual: algo más rápida (`length_scale` 0,9), con más variación de entonación (`noise_scale` 0,85, `noise_w_scale` 0,95) y un 7 % más aguda con `rubberband` (que no cambia la duración, así que los tiempos de los subtítulos no se mueven). Si la enfermedad tiene `presentacion` con subtítulos, también genera la voz de bienvenida (`audio/<id>/bienvenida.mp3`; con `--solo` su id es `bienvenida`).

```bash
python3 herramientas/voces/generar-voces.py public/datos/enfermedades/<id>.json public/audio/<id>/
python3 herramientas/voces/generar-voces.py public/datos/enfermedades/<id>.json public/audio/<id>/ --solo n3   # solo una
```

**Generar las historias «En su día a día»** (`generar-vida-diaria.py`): lee `public/datos/historias/<id>.json`, pide a Piper cada frase con la misma voz, las une con 0,25 s de silencio, escribe `desde` y `hasta` de cada frase en ese JSON (la animación y los subtítulos los usan) y guarda `dia-<etapa>.mp3` y la despedida `final.mp3`. Comprueba los cortes y que cada historia dure 30 s o menos.

**Igualar el volumen** (`igualar-volumen.py`): deja todas las voces en -16 LUFS con un pico de -1,5 dBTP, con una ganancia fija que no cambia la duración. Los dos generadores lo aplican solos a cada MP3 nuevo; también se puede correr sobre los existentes.

```bash
python3 herramientas/voces/generar-vida-diaria.py            # todas las enfermedades (o: … diabetes-2)
python3 herramientas/voces/igualar-volumen.py                # todas las voces de public/audio/
```

### Modelos (`herramientas/blender/`)

Necesitas la **aplicación completa de Blender 5.2 LTS**: el módulo `bpy` que se instala con pip no trae la compresión Draco. Z-Anatomy (unos 300 MB) no se guarda en el repositorio.

```bash
git clone --depth 1 https://github.com/Z-Anatomy/Models-of-human-anatomy.git z-anatomy
unzip z-anatomy/Z-Anatomy.zip Z-Anatomy/Startup.blend
blender -b -P herramientas/blender/prueba-z-anatomy.py -- Z-Anatomy/Startup.blend corazon-prueba.glb
```

La prueba exporta el corazón y las arterias coronarias (2,3 MB sin comprimir, 252 KB con Draco).

Los scripts también corren con el módulo `bpy` 5.2 de pip (`python script.py …`, sin `blender -b -P` ni `--`), salvo la compresión Draco, que solo trae la aplicación completa. `comun.py` reúne lo que comparten.

**Recortar y renombrar** (`recortar-renombrar.py`, T-63): copia a una escena aparte solo las estructuras de una lista (`listas/*.json`, o el catálogo `public/datos/estructuras.json`), las convierte en malla (los vasos de Z-Anatomy son curvas), les pone su `id` en español sin tildes y guarda el nombre de Z-Anatomy en `nombreOriginal` (sale en los `extras` del glTF).

```bash
blender -b -P herramientas/blender/recortar-renombrar.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/prueba-corazon.json corazon.glb --draco
```

**Capas del cuerpo** (`capas-cuerpo.py`, T-64): arma un GLB por capa (`cuerpo-<capa>.glb`) según una receta (`listas/cuerpo-*.json`). Cada nodo une piezas de Z-Anatomy (por nombre o por colección) o es una **envolvente**: Z-Anatomy no trae piel, así que la piel se genera rellenando con vóxeles el volumen de músculos y huesos y suavizándolo. Cada nodo se simplifica con `proporcion`, lleva el color de su capa (RNF-06) y queda en coordenadas del mundo para que las capas encajen. Al final comprueba que cada archivo pesa ≤ 10 MB y que el total cabe en el presupuesto.

```bash
blender -b -P herramientas/blender/capas-cuerpo.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/cuerpo-prueba.json salida/ --draco
```

Con la receta de prueba, las cinco capas pesan 1,25 MB con Draco (10,6 MB sin él).

**Imagen de la tarjeta** (`imagen-tarjeta.py`, T-65): importa los GLB, pinta el tejido con los colores del proyecto y los nodos de `--lesion` en ámbar, ilumina igual para todas las enfermedades (con una luz de contra cian, como el contorno del resaltado) y renderiza con Cycles en la CPU un JPEG de 800 × 500 sobre el fondo `#0b1a33`. Después, `aclarar-tarjeta.py` (también en Blender: `blender -b --python herramientas/blender/aclarar-tarjeta.py -- public/modelos/<id>/tarjeta.jpg`) cambia ese fondo por el lavanda del diseño claro.

```bash
blender -b -P herramientas/blender/imagen-tarjeta.py -- tarjeta.jpg organo.glb --lesion arteria_interventricular_anterior
```

**Un solo mundo** (`organo-aterosclerosis.py` y `arteria.py`): la cámara no cambia de modelo entre niveles; todo el cuerpo se ve siempre y la cámara se acerca al lugar. El script arma `organo.glb` con el corazón (bajo el nodo `latido`, con el clip `latir`), los parches `zona_infarto` y `cicatriz` sobre la pared del ventrículo izquierdo, y el **tramo de arteria en corte** del nivel tejido (`arteria.py`: íntima, media, adventicia, estría, placa, coágulo, camino de la sangre y clip `pulso`) a escala real dentro de la arteria descendente anterior, en el primer lugar que se ve desde fuera sin que lo tape la orejuela. Escribe los encuadres del órgano y del tejido; `herramientas/sesion/mundo-aterosclerosis.py` los pasa al JSON. Desde lejos se ve el cuerpo entero; al acercarse, el cuerpo queda como una silueta tenue.

```bash
blender -b -P herramientas/blender/organo-aterosclerosis.py -- Z-Anatomy/Startup.blend public/datos/estructuras.json organo.glb encuadres.json
python3 herramientas/sesion/mundo-aterosclerosis.py public/datos/enfermedades/aterosclerosis-iam.json encuadres.json
```

**Cáncer de pulmón**: `listas/cuerpo-cancer-pulmon.json` arma el cuerpo con la columna vertebral, el cerebro y el hígado como nodos propios (la opción `excepto` saca las vértebras del esqueleto) y sin pulmones; `organo-cancer-pulmon.py` arma `organo.glb` con los lóbulos, la vía aérea y los ganglios (que respiran con el clip `respirar`), el tumor, las metástasis en su sitio, los caminos de las células, el líquido alrededor del pulmón (`derrame`, peor caso) y, junto al bronquio principal derecho, el bloque de pared de bronquio del nivel tejido (`tejido_bronquial.py`; `tejido-cancer-pulmon.py` lo exporta solo para revisarlo). `efectos-cancer-pulmon.py` pasa modelos, efectos y encuadres al JSON.

```bash
blender -b -P herramientas/blender/capas-cuerpo.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/cuerpo-cancer-pulmon.json public/modelos/cancer-pulmon --draco
blender -b -P herramientas/blender/organo-cancer-pulmon.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/organo-cancer-pulmon.json organo.glb encuadres.json
python3 herramientas/sesion/efectos-cancer-pulmon.py public/datos/enfermedades/cancer-pulmon.json encuadres.json
```

**Diabetes tipo 2**: `listas/cuerpo-diabetes-2.json` arma el cuerpo sin el páncreas, los riñones ni los huesos de los pies; `organo-diabetes-2.py` los pone en `organo.glb` (con las retinas y los nervios de las piernas) para que de cerca no se atenúen, junto con la úlcera del pie, el camino de la glucosa por la aorta y, delante del páncreas, el capilar y las células del nivel tejido (`tejido_glucosa.py`). `edema.py` también arma su `edema.glb` (hinchazón de pies, peor caso). `efectos-diabetes-2.py` pasa modelos, efectos y encuadres al JSON. Las partículas aceptan `tamano` para trayectos largos que se miran de cerca.

```bash
blender -b -P herramientas/blender/capas-cuerpo.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/cuerpo-diabetes-2.json public/modelos/diabetes-2 --draco
blender -b -P herramientas/blender/organo-diabetes-2.py -- Z-Anatomy/Startup.blend organo.glb encuadres.json
python3 herramientas/sesion/efectos-diabetes-2.py public/datos/enfermedades/diabetes-2.json encuadres.json
```

**Tuberculosis**: reutiliza el cuerpo de cáncer de pulmón (`modelos/cancer-pulmon/cuerpo-*.glb`) para no duplicar archivos. `organo-tuberculosis.py` toma las piezas de `organo-cancer-pulmon.py` y agrega el granuloma, la lesión activa, la cavidad, los nódulos miliares, los focos fuera del pulmón, los caminos del aire y de la sangre y los alvéolos en corte del nivel tejido (`tejido_alveolo.py`). `efectos-tuberculosis.py` pasa modelos, efectos y encuadres al JSON.

```bash
blender -b -P herramientas/blender/organo-tuberculosis.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/organo-cancer-pulmon.json organo.glb encuadres.json
python3 herramientas/sesion/efectos-tuberculosis.py public/datos/enfermedades/tuberculosis.json encuadres.json
```

### Medir los fps de cada enfermedad (T-88)

En el equipo de referencia, con `npm run dev`: abre las herramientas del navegador (F12), pulsa `Ctrl+Shift+P`, escribe **«Show frame rate»** y actívalo. Elige la enfermedad y reproduce 60 s en calidad alta. Repite con la vista sano vs. enfermo en calidad básica, y anota el mínimo de fps (criterio: ≥ 30). Los pasos detallados están en `evidencias/T-88/adelanto.md`.

### Medir el equipo de referencia (T-05)

1. Conecta el cargador del portátil.
2. Ejecuta `npm run dev` y abre `http://localhost:5173/herramientas/escena-prueba/` en Chrome.
3. Abre el medidor de fps: F12 → menú ⋮ → *More tools* → *Rendering* → activa *Frame rendering stats*.
4. Deja la escena girando 60 segundos y anota los fps promedio, junto con el procesador, la tarjeta gráfica (o "gráficos integrados") y la memoria RAM del portátil.

La escena carga 20 copias del corazón de T-08 con los efectos de la calidad alta. No forma parte de la app y no se publica.

## Video de presentación (modo demostración)

Con `?demo` al final de la dirección (`https://crono-patia3-d.vercel.app/?demo`) la app hace sola el recorrido
completo, en tiempo real y con un puntero dibujado: portada, créditos, menú, aterosclerosis (guía, partes, glosario,
comparar con sano, narrador e historias, niveles, línea de tiempo, ajustes, preguntas y peor caso) y cáncer de pulmón
(tejido, órgano, cuerpo y peor caso). Empieza a los 6 s de abrir la portada y deja la app en silencio para grabar
encima la voz de quien presenta (`?demo&sonido` deja los sonidos). Es una herramienta para grabar la pantalla: el
código está en `src/demo/` y solo se carga con `?demo`.

## Documentos del proyecto (SDD)

| Documento | Qué contiene |
|---|---|
| [`CONSTITUTION.md`](CONSTITUTION.md) | Reglas que respetan el desarrollador y la IA |
| [`PROJECT_SPEC.md`](PROJECT_SPEC.md) | Qué se construye y con qué condiciones |
| [`PLAN.md`](PLAN.md) | Cómo se construye técnicamente |
| [`TASKS.md`](TASKS.md) | Las tareas, su estado y su evidencia |

## Verificar citas y escuchar audios (responsable)

En `verificacion/` hay una lista por enfermedad (`citas-<id>.md`: primero los audios para escuchar, luego cada cita con su enlace y su fragmento) y otra para los catálogos comunes (`citas-catalogos.md`: estructuras y glosario, que se verifican una sola vez). Marca con `[x]` cada cita que compruebes y ejecuta:

```bash
python3 herramientas/sesion/aplicar-verificacion.py verificacion/citas-<id>.md --probar   # muestra qué cambiaría
python3 herramientas/sesion/aplicar-verificacion.py verificacion/citas-<id>.md            # pone verificada: true en las marcadas
```

Si ya revisaste todas las citas de una o varias listas, no hace falta marcar las casillas una por una: `--todas` las toma como marcadas (por ejemplo, `python3 herramientas/sesion/aplicar-verificacion.py verificacion/citas-*.md --todas`). Revisa el cambio con `git diff` y súbelo en un commit tuyo (RN-12: la IA nunca marca citas). Si el contenido cambia, las listas se regeneran con `python3 herramientas/sesion/listar-citas.py public/datos verificacion`; las citas ya verificadas salen marcadas.

## Cómo se usa (interfaz)

- **Portada:** explica la app con un visor animado (cuerpo → órgano → tejido mientras pasan los años), cómo funciona en tres pasos, los tres niveles de zum, lo que hay mientras viajas y los viajes disponibles. «¡Empezar el viaje!» lleva al menú. Toda visita empieza en la portada, aunque se recargue la página o el enlace termine en `/#enfermedades`.
- **Menú («Elige tu viaje»):** el modo preguntas arriba, una tarjeta por enfermedad y los créditos; el botón «¿Qué es CronoPatía?» vuelve a la portada.
- **Bienvenida de cada enfermedad:** qué es en palabras sencillas (con su fuente), una imagen para entenderla, el camino de etapas que se va a ver y una voz de bienvenida. «¡Empezar el viaje!» arranca el reloj; Escape la cierra sin arrancar. El texto sale de `presentacion` en el JSON (`herramientas/sesion/presentaciones.py` lo escribe, con sus citas, y reescribe las narraciones en tono cercano sin cambiar ningún dato).
- **Guía de los controles:** cuatro pasos con un foco sobre cada zona; sale sola la primera vez y luego con el botón **?**.
- **Más espacio para el 3D:** las opciones (capas, ambiente, calidad) están en el cajón **Ajustes** de la esquina del 3D; «Comparar con sano» va como botón sobre el 3D. El cambio de escala sale como aviso flotante y el final del viaje como una tarjeta de cierre sobre el 3D, sin mover la pantalla.
- **Pantalla completa:** botón de la esquina del 3D o tecla **F**. Dentro quedan los subtítulos, las preguntas, la etapa actual y una barra flotante para retroceder o saltar una etapa, reproducir o pausar, ver el momento y cambiar la velocidad de la voz.
- **Velocidad de la voz:** 0,75×, 1×, 1,25× o 1,5×, sin cambiar el tono, desde el botón del narrador, Ajustes o la barra de pantalla completa. Vale también para la bienvenida.
- **Sano vs. enfermo:** los dos lados se ven igual (capas, transparencia, cuerpo tenue de cerca y zona resaltada) para comparar el deterioro en el mismo lugar.
- **«Así se siente»:** en cada etapa, después de su narración, una tarjeta sobre el 3D con la historia animada «En su día a día» de un personaje (Andrés, Marta, Luis o Sofía) al que la etapa le cambia la rutina, y los síntomas citados de la etapa, con un icono cada uno. El narrador lee la historia mientras la animación va al ritmo de su voz, y el tiempo la espera. La tarjeta se cierra sola 3 s después (o con su ×, que también corta la voz) y se ve aunque el sistema pida reducir movimiento. Las historias están en `public/datos/historias/<id>.json` y solo cuentan lo que dice el panel de su etapa.
- **Clic en una parte del cuerpo:** dice qué es y qué le pasa en ese momento de la enfermedad (o en qué etapas cambia).
- **Botones de nivel:** si la etapa ya mostró ese nivel en un lugar propio (el ojo, los pies), la cámara va ahí.
- **Final del viaje:** el viaje acaba en el peor caso, así que la despedida es tranquila: las etapas recorridas se encienden, la tarjeta recuerda que las de borde punteado no le pasan a todas las personas, la cámara gira alrededor del cuerpo y una voz se despide.
- **Viajes de cámara:** 1,5 s con un efecto de túnel de zum; entre lugares lejanos (del ojo al pie) la cámara se aleja hasta ver los dos y se acerca al segundo (2,4 s). Al saltar a otra etapa, la cámara viaja al lugar de esa etapa. Los cambios entre etapas se suavizan en vez de saltar. La portada hace el mismo zum: del cuerpo al corazón y del corazón a la arteria, y se puede pausar.
- **Diseño:** claro y juguetón (tinta violeta, lavanda, coral, sol, menta y uva; Fredoka y Nunito, ambas OFL). Accesibilidad 100 en Lighthouse en la portada, el menú, la bienvenida, el simulador, Ajustes, la tarjeta de una parte y el final.

## Módulos

El código de la app está en `src/` (TypeScript estricto, three.js y Vite). Cada archivo empieza con un comentario que explica qué hace y qué requisitos cumple.

| Módulo | Carpeta | Qué hace |
|---|---|---|
| Datos | `src/datos/` | `tipos.ts` define los JSON; `cargador.ts` los lee (fetch en la app, disco en las pruebas); `validar.ts` revisa campos, ids, tiempos, límites de palabras y duración, y citas (en modo publicación exige que estén verificadas). |
| Línea de tiempo | `src/linea-tiempo/` | `fases.ts` convierte unidades y velocidades por fase; `reloj.ts` es el reloj con pausas, saltos y pendientes; `etapas.ts` calcula el estado visual y sonoro de cada momento; `medidor.ts` arma los tramos de la barra de síntomas. |
| Narrador | `src/narrador/` | `reproductor.ts` reproduce cada MP3 y lo sincroniza con el reloj; `subtitulos.ts` elige el subtítulo del segundo actual; `pendientes.ts` ordena preguntas y narraciones de un mismo momento; `preguntas.ts` lleva el modo preguntas; `eventos.ts` decide qué evento sonoro suena; `voz-diaria.ts` lee la historia «En su día a día» como una narración más (el reloj la espera, nunca pisa otra voz). |
| Escena 3D | `src/escena/` | `visor.ts` (renderizador, cámara, posprocesado y vista comparada), `escenario.ts` (luces, fondo lavanda y polvo), `modelos.ts` (GLB por nivel, con Draco), `capas.ts` (capas del cuerpo y desvanecido del contexto), `camara.ts` (viajes de 1,5 s entre niveles), `efectos.ts`, `animaciones.ts` y `particulas.ts` (cambios de cada etapa), `apariencia.ts` (materiales de tejido), `resaltado.ts` y `seleccion.ts` (contorno y clic), `comparada.ts` (lado sano), `calidad.ts` (aviso de fps bajos), `errores.ts` (modelos que no cargan). |
| Sonido | `src/sonido/` | `sintes.ts` sintetiza los cinco sonidos sin archivos; `ambiente.ts` los ajusta según la etapa; `mezclador.ts` reparte los volúmenes y evita los sustos. |
| Interfaz | `src/interfaz/` | Pantallas y controles: `portada.ts`, `inicio.ts` (menú), `carga.ts`, `intro.ts` (bienvenida), `guia.ts`, `tiempo.ts` (reproducir, cursor y velocidad), `medidor.ts`, `narrador.ts` (subtítulos y controles), `panel.ts` y `glosario.ts`, `sintomas.ts` («Así se siente»), `vida-diaria.ts` (historias animadas «En su día a día»), `final.ts` (tarjeta de cierre), `pregunta.ts`, `lateral.ts` (Ajustes), `teclado.ts`, `anunciador.ts` (lector de pantalla), `avisos.ts`, `creditos.ts`, `iconos.ts`, `textos.ts`, `dom.ts` y `estilos.css` (diseño claro). |
| Estado y arranque | `src/estado.ts`, `src/principal.ts`, `src/carga.ts`, `src/simulador.ts` | El estado compartido; el arranque y la navegación portada → menú → simulador; la carga con progreso y cancelación; y el simulador, que une todo en el bucle por fotograma. |
| Herramientas | `herramientas/` | Lo que produce los datos y no va dentro de la app; ver la tabla siguiente. |

### Scripts de `herramientas/`

| Carpeta | Script | Qué hace |
|---|---|---|
| `voces/` | `generar-voces.py`, `generar-vida-diaria.py`, `igualar-volumen.py` | Genera las narraciones y la bienvenida con Piper, calcula los tiempos de los subtítulos y los comprueba; `generar-vida-diaria.py` genera con la misma voz las historias de «En su día a día» (`dia-<etapa>.mp3`, frase por frase, y escribe sus tiempos en `public/datos/historias/<id>.json`) y la despedida (`final.mp3`); `igualar-volumen.py` deja todas las voces en -16 LUFS. |
| `blender/` | `prueba-z-anatomy.py`, `recortar-renombrar.py`, `capas-cuerpo.py` | Prueban Z-Anatomy, recortan y renombran al español y exportan el cuerpo por capas. |
| `blender/` | `organo-*.py`, `arteria.py`, `tejido-aterosclerosis.py` | Arman el `organo.glb` de cada enfermedad (lesiones, animaciones, caminos de partículas y encuadres). |
| `blender/` | `imagen-tarjeta.py`, `aclarar-tarjeta.py` | Renderizan la imagen de cada tarjeta y le ponen el fondo lavanda. |
| `blender/` | `edema.py` | Arma `edema.glb`: el líquido de las piernas (insuficiencia cardíaca, falla renal), a partir de la piel del cuerpo. |
| `blender/` | `tejido_bronquial.py`, `tejido_glucosa.py`, `tejido_alveolo.py` | Piezas del nivel tejido de cáncer de pulmón, diabetes tipo 2 y tuberculosis, que los scripts `organo-*.py` ponen dentro de `organo.glb`. |
| `blender/` | `modelo-ejemplo.py`, `comun.py` | Modelo ficticio de las pruebas y funciones compartidas. |
| `sesion/` | `contenido-*.py`, `guion-aterosclerosis.py`, `preguntas-glosario-aterosclerosis.py`, `presentaciones.py` | Escriben el contenido de cada enfermedad (etapas, narraciones, preguntas, glosario y bienvenida) con sus citas, sin marcarlas como verificadas. |
| `sesion/` | `peor-caso-aterosclerosis.py` | Agrega a aterosclerosis las etapas del peor caso (insuficiencia cardíaca y paro cardíaco) con sus citas, narraciones, preguntas, efectos y términos del glosario, sin marcar nada como verificado. |
| `sesion/` | `peor-caso-cancer-pulmon.py`, `peor-caso-diabetes-2.py`, `peor-caso-tuberculosis.py` | Lo mismo para las otras tres (cáncer avanzado y final de la vida; insuficiencia renal y sin diálisis ni trasplante; sin tratamiento), y además su nivel tejido. |
| `sesion/` | `publicar.py` | Para el responsable, después de verificar: devuelve a `public/datos/indice.json` las enfermedades en preparación que ya tienen todas sus citas verificadas. |
| `sesion/` | `efectos-*.py`, `mundo-aterosclerosis.py` | Pasan al JSON los efectos y los encuadres que salen de Blender. |
| `sesion/` | `listar-citas.py`, `aplicar-verificacion.py` | Listas de verificación del responsable y paso a los JSON de lo que marcó. |
| `sesion/` | `recorrido-enfermedad.py`, `captura.py`, `video-cursor.py`, `con-servidor.sh`, `lighthouse-flujo.mjs`, `comun.py` | Evidencias: recorridos con Playwright, capturas, videos, servidor temporal y Lighthouse. |
| `sesion/` | `qa-recorrido.py`, `qa-limites.py`, `qa-movil.py`, `qa-encuadre.py`, `qa-3d.py`, `escenas.py`, `reducido.py`, `video-historias.py` | Control de calidad (`evidencias/control-calidad/`): recorrido completo con narrador, casos límite de las historias, pantallas pequeñas, encuadres por etapa, capturas del 3D, hojas de escenas, «reducir movimiento» y video de las historias con su voz. En la versión de desarrollo el simulador queda en `window.__sim` para estas pruebas. |
| `sesion/` | `cerrar.py`, `gen_tasks.py` | Cierran tareas en `TASKS.md` con su evidencia y generan la lista de tareas. |
| `escena-prueba/` | `index.html` | Escena de 20 corazones para medir el equipo de referencia (T-05). |
| — | `plantilla-enfermedad.json`, `plantilla-historias.json` | Plantillas con todos los campos de una enfermedad nueva y de sus historias «En su día a día» (spec §16). |

## Estado del proyecto

- **Aprobación de la prueba vertical (T-76, CA-19):** el responsable (Sebastian Madrigal Torres) aprobó el 2026-12-09 el avance de las cuatro enfermedades con el diseño claro, la portada, la bienvenida y la voz alegre. Ese mismo día verificó las 430 citas (commit `bd5db96`) y confirmó que escuchó todos los audios (`evidencias/T-74/audios-revisados.md`). La IA registró en el chat, a pedido suyo, la aprobación y la escucha.
- **Mínimo aceptable (T-77, spec §2):** se aplicó el 2026-12-08 (decisión del responsable, Sebastian Madrigal Torres) y dejó de hacer falta el 2026-12-10: las cuatro enfermedades tienen ahora cuerpo, órgano y tejido.
- **Equipo de referencia** (portátil del responsable, medido en T-05 el 2026-12-08): HP Victus 15-fa0xxx · Intel Core i5-12450H · 16 GB RAM · NVIDIA GeForce RTX 3050 Laptop (4 GB) + Intel UHD Graphics · Windows de 64 bits.
  - **Escena de prueba** (20 corazones con oclusión ambiental, contorno y bloom): **60 fps estables** en Chrome, con el cargador conectado. Probablemente es el límite de la pantalla; hay margen para la calidad alta y los presupuestos de tamaño se mantienen.
  - **Las cuatro enfermedades** (T-88, medido por el responsable el 2026-12-09): **60 fps** con el diseño claro.
  - **Consejo:** el portátil tiene dos gráficas. Para que Chrome use la NVIDIA: *Configuración → Sistema → Pantalla → Gráficos → Google Chrome → Alto rendimiento*.

## Limitaciones conocidas

Al 2026-12-09:

- **Publicación:** el responsable verificó las 430 citas (commit `bd5db96` del 2026-12-09), y las cuatro enfermedades pasaron al índice publicado (`public/datos/indice.json`). `pruebas/en-preparacion.json` queda vacío para las próximas enfermedades.
- **Navegador:** se prueba solo en Chrome (spec RNF-05). Edge y Firefox recientes deberían funcionar, pero no se prueban.
- **Rendimiento:** en el equipo de referencia, las cuatro enfermedades van a 60 fps (T-88). Los modelos pesan de 1,96 a 2,22 MB por enfermedad (límite 30 MB).
- **Voz sintética:** algunos términos médicos o números pueden sonar raros; se corrigen con el campo `voz` de cada subtítulo. El responsable escuchó y aprobó los audios de las narraciones y bienvenidas el 2026-12-09; faltan por escuchar las historias de «En su día a día», la despedida y todas las voces con el volumen igualado.
- **Voz de bienvenida:** suena sola si el navegador lo permite. Si la bloquea, se escucha con el botón «Escuchar».
- **Guía de uso:** si el navegador no deja guardar datos (por ejemplo, en algunos modos privados), la guía aparece cada vez.
- **Celulares:** fuera de alcance (spec §2). En pantallas de menos de 900 px el simulador se apila en una columna y las tarjetas se acomodan para no romper la pantalla, pero no está pensado para tocar.
- **Curso típico:** los tiempos son aproximados y varían entre personas (RN-05); la app no simula casos particulares.
- **Lighthouse:** solo se mide accesibilidad (T-92), no rendimiento.
- **Peor caso (en preparación):** las cuatro enfermedades llegan ya hasta su peor caso, con citas nuevas sin verificar; mientras el responsable no las verifique, están en `pruebas/en-preparacion.json` (solo se ven en la versión de desarrollo) y la versión publicada muestra el aviso de viajes en revisión. Para publicarlas: revisar las listas de `verificacion/`, correr `aplicar-verificacion.py` (con `--todas` si ya se revisó todo) y luego `publicar.py`.
- **Comprobaciones:** el responsable confirmó el sitio de Vercel con las cuatro enfermedades (T-91), los enlaces de las fuentes (T-95) y CP-19, CP-21 y CP-28 (T-93). Queda la entrega final (T-101).
- **Control de calidad:** el del 2026-12-09 está en `evidencias/control-calidad/informe.md`.

## Créditos y licencias

Los recursos de terceros y sus licencias se listan en la pantalla de créditos de la app y en `public/datos/creditos.json`.
