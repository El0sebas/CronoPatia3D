# CronoPatía 3D

Aplicación web educativa e inmersiva que muestra en un cuerpo humano 3D, con animación, sonido y un narrador, cómo avanza una enfermedad con el tiempo: qué partes ataca, en qué orden, cuánto tiempo puede pasar sin síntomas y en qué se diferencia de un cuerpo sano.

> **Material educativo. No reemplaza la consulta médica.** Muestra un curso típico: los tiempos son aproximados y varían entre personas.

Proyecto académico, sin uso comercial.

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
| `npm test -- datos-reales` | Valida todas las enfermedades del índice en modo presentación (ruta de nuevas enfermedades) |
| `npm run build` | Revisa los tipos y construye la versión de presentación en `dist/` |
| `npm run preview` | Abre la versión de presentación; funciona sin internet, como respaldo en clase |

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

**Cáncer de pulmón** (mínimo aceptable, sin tejido): `listas/cuerpo-cancer-pulmon.json` arma el cuerpo con la columna vertebral, el cerebro y el hígado como nodos propios (la opción `excepto` saca las vértebras del esqueleto) y sin pulmones; `organo-cancer-pulmon.py` arma `organo.glb` con los lóbulos, la vía aérea y los ganglios (que respiran con el clip `respirar`), el tumor, las metástasis en su sitio y los caminos de las células. `efectos-cancer-pulmon.py` pasa modelos, efectos y encuadres al JSON.

```bash
blender -b -P herramientas/blender/capas-cuerpo.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/cuerpo-cancer-pulmon.json public/modelos/cancer-pulmon --draco
blender -b -P herramientas/blender/organo-cancer-pulmon.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/organo-cancer-pulmon.json organo.glb encuadres.json
python3 herramientas/sesion/efectos-cancer-pulmon.py public/datos/enfermedades/cancer-pulmon.json encuadres.json
```

**Diabetes tipo 2** (mínimo aceptable, sin tejido): `listas/cuerpo-diabetes-2.json` arma el cuerpo sin el páncreas, los riñones ni los huesos de los pies; `organo-diabetes-2.py` los pone en `organo.glb` (con las retinas y los nervios de las piernas) para que de cerca no se atenúen, junto con la úlcera del pie y el camino de la glucosa por la aorta. `efectos-diabetes-2.py` pasa modelos, efectos y encuadres al JSON. Las partículas aceptan `tamano` para trayectos largos que se miran de cerca.

```bash
blender -b -P herramientas/blender/capas-cuerpo.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/cuerpo-diabetes-2.json public/modelos/diabetes-2 --draco
blender -b -P herramientas/blender/organo-diabetes-2.py -- Z-Anatomy/Startup.blend organo.glb encuadres.json
python3 herramientas/sesion/efectos-diabetes-2.py public/datos/enfermedades/diabetes-2.json encuadres.json
```

**Tuberculosis** (mínimo aceptable, sin tejido): reutiliza el cuerpo de cáncer de pulmón (`modelos/cancer-pulmon/cuerpo-*.glb`) para no duplicar archivos. `organo-tuberculosis.py` toma las piezas de `organo-cancer-pulmon.py` y agrega el granuloma, la lesión activa, la cavidad, los nódulos miliares, los focos fuera del pulmón y los caminos del aire y de la sangre. `efectos-tuberculosis.py` pasa modelos, efectos y encuadres al JSON.

```bash
blender -b -P herramientas/blender/organo-tuberculosis.py -- Z-Anatomy/Startup.blend herramientas/blender/listas/organo-cancer-pulmon.json organo.glb encuadres.json
python3 herramientas/sesion/efectos-tuberculosis.py public/datos/enfermedades/tuberculosis.json encuadres.json
```

### Medir el portátil de la presentación (T-05)

1. Conecta el cargador del portátil.
2. Ejecuta `npm run dev` y abre `http://localhost:5173/herramientas/escena-prueba/` en Chrome.
3. Abre el medidor de fps: F12 → menú ⋮ → *More tools* → *Rendering* → activa *Frame rendering stats*.
4. Deja la escena girando 60 segundos y anota los fps promedio, junto con el procesador, la tarjeta gráfica (o "gráficos integrados") y la memoria RAM del portátil.

La escena carga 20 copias del corazón de T-08 con los efectos de la calidad alta. No forma parte de la app y no se publica.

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

Revisa el cambio con `git diff` y súbelo en un commit tuyo (RN-12: la IA nunca marca citas). Si el contenido cambia, las listas se regeneran con `python3 herramientas/sesion/listar-citas.py public/datos verificacion`; las citas ya verificadas salen marcadas.

## Cómo se usa (interfaz)

- **Portada:** explica la app con un visor animado (cuerpo → órgano → tejido mientras pasan los años), cómo funciona en tres pasos, los tres niveles de zum, lo que hay mientras viajas y los viajes disponibles. «¡Empezar el viaje!» lleva al menú. La dirección `/#enfermedades` abre el menú directamente.
- **Menú («Elige tu viaje»):** el modo preguntas arriba, una tarjeta por enfermedad y los créditos; el botón «¿Qué es CronoPatía?» vuelve a la portada.
- **Bienvenida de cada enfermedad:** qué es en palabras sencillas (con su fuente), una imagen para entenderla, el camino de etapas que se va a ver y una voz de bienvenida. «¡Empezar el viaje!» arranca el reloj; Escape la cierra sin arrancar. El texto sale de `presentacion` en el JSON (`herramientas/sesion/presentaciones.py` lo escribe, con sus citas, y reescribe las narraciones en tono cercano sin cambiar ningún dato).
- **Guía de los controles:** cuatro pasos con un foco sobre cada zona; sale sola la primera vez y luego con el botón **?**.
- **Más espacio para el 3D:** las opciones (capas, ambiente, calidad) están en el cajón **Ajustes** de la esquina del 3D; «Comparar con sano» va como botón sobre el 3D. El cambio de escala y el final del viaje salen como avisos flotantes, sin mover la pantalla.
- **Pantalla completa:** botón de la esquina del 3D o tecla **F**. Dentro quedan los subtítulos, las preguntas, la etapa actual y un botón flotante de reproducir y pausar.
- **«Así se siente»:** al empezar cada etapa, una tarjeta animada sobre el 3D con lo que nota la persona (los síntomas citados de la etapa, con un icono cada uno).
- **Viajes de cámara:** 1,5 s con un efecto de túnel de zum; los cambios entre etapas se suavizan en vez de saltar.
- **Diseño:** claro y juguetón (tinta violeta, lavanda, coral, sol, menta y uva; Fredoka y Nunito, ambas OFL). Accesibilidad 100 en Lighthouse en la portada, el menú, la bienvenida, el simulador y Ajustes.

## Módulos

Cada sección se completa en la tarea que construye el módulo.

| Módulo | Carpeta | Descripción |
|---|---|---|
| Datos | `src/datos/` | Pendiente |
| Línea de tiempo | `src/linea-tiempo/` | Pendiente |
| Narrador | `src/narrador/` | Pendiente |
| Escena 3D | `src/escena/` | Pendiente |
| Sonido | `src/sonido/` | Pendiente |
| Interfaz | `src/interfaz/` | Pendiente |
| Estado y arranque | `src/estado.ts`, `src/principal.ts` | Pendiente |
| Herramientas | `herramientas/` | Pendiente |

## Presentación

- **Fecha de presentación:** por definir.
- **Aprobación de la prueba vertical (T-76, CA-19):** el responsable (Sebastian Madrigal Torres) aprobó el 2026-12-09, en el chat y registrado por la IA a pedido suyo, el avance de aterosclerosis y de las otras tres enfermedades con el diseño claro, la portada, la bienvenida y la voz alegre. T-76, T-80, T-83 y T-86 se cierran cuando él termine de escuchar los audios y verificar las citas (T-74, T-75 y sus equivalentes), porque esa parte no la puede hacer la IA (RN-12).
- **Mínimo aceptable (T-77, spec §2):** aplicado. Decisión del responsable (Sebastian Madrigal Torres) del 2026-12-08, registrada por la IA a pedido suyo: se entrega **aterosclerosis completa** (cuerpo, órgano y tejido) y **cáncer de pulmón, diabetes tipo 2 y tuberculosis sin el nivel tejido** (solo cuerpo y órgano). Es el único recorte; los demás requisitos se mantienen.
- **Equipo de referencia** (portátil de la presentación, medido en T-05 el 2026-12-08): HP Victus 15-fa0xxx · Intel Core i5-12450H · 16 GB RAM · NVIDIA GeForce RTX 3050 Laptop (4 GB) + Intel UHD Graphics · Windows de 64 bits.
  - **Escena de prueba** (20 corazones con oclusión ambiental, contorno y bloom): **60 fps estables** en Chrome, con el cargador conectado. Probablemente es el límite de la pantalla; hay margen para la calidad alta y los presupuestos de tamaño se mantienen.
  - **Consejo:** el portátil tiene dos gráficas. Para que Chrome use la NVIDIA también con el proyector: *Configuración → Sistema → Pantalla → Gráficos → Google Chrome → Alto rendimiento*.

## Créditos y licencias

Los recursos de terceros y sus licencias se listan en la pantalla de créditos de la app y en `public/datos/creditos.json`.
