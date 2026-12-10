# PLAN.md — CronoPatía 3D

> **Etapa SDD:** 4. Planificación  
> **Propósito:** explicar cómo se implementarán los requisitos aprobados.

| Campo | Valor |
|---|---|
| Proyecto | CronoPatía 3D |
| Versión | 1.1 |
| Responsable | Sebastian Madrigal Torres |
| Fecha | 2026-12-09 |
| Estado | Aprobado |

## 1. Objetivo del plan

Construir una aplicación web de una sola página, sin servidor, que muestra cómo avanza una enfermedad en un cuerpo 3D animado, con sonido, narrador, medidor de síntomas, vista sano vs. enfermo, preguntas de predicción y glosario, tal como define `PROJECT_SPEC.md`.

La estrategia técnica es **sencilla y apta para principiantes**: tres capas (datos, lógica y presentación) que se comunican a través de un estado central, sin framework de interfaz, con toda la lógica de tiempo y narración probada con Vitest antes de dibujar nada. El contenido médico vive en archivos JSON, así que el mismo motor sirve para las cuatro enfermedades y para las que se agreguen después.

Este documento no repite requisitos: los nombra por su ID (RF, RNF, RN, CA, CP).

## 2. Documentos de referencia

- `CONSTITUTION.md` — versión 1.4
- `PROJECT_SPEC.md` — versión 1.2
- Decisiones aprobadas en la clarificación:
  - La IA escribe el contenido médico con una cita por dato; solo el responsable lo verifica (RN-12).
  - Voz sintética con Piper (`es_MX-claude-high`) y modelo anatómico Z-Anatomy.
  - Proyecto sin uso comercial: el sitio se publica en Vercel (plan Hobby), el repositorio es público y la app también funciona sin internet.
  - Node.js, npm, Python y git son herramientas permitidas (constitución 1.2), y `@types/three` es una dependencia de desarrollo permitida (constitución 1.3). Playwright se permite para las pruebas en el navegador (constitución 1.4, revisión del 2026-12-09).
  - No se usan texturas KTX2, porque crearlas exige una herramienta no autorizada.
  - Las reglas de proceso (como RN-12) se comprueban con una revisión documentada, no con Vitest.

## 3. Tecnologías y dependencias

| Tecnología | Uso | Versión acordada |
|---|---|---|
| TypeScript (`strict: true`) | Lenguaje de desarrollo | 7.0.x |
| Three.js (`three`) | 3D, cargadores, controles de cámara, posprocesado y decodificador Draco | 0.187.x |
| Vite | Servidor de desarrollo, compilación (`vite build`) y versión publicada (`vite preview`) | 8.4.x |
| Vitest | Pruebas de la lógica y de los datos | 5.1.x |
| Web Audio API, `<audio>`, Fullscreen API, `aria-live` | Sonido, narración, pantalla completa y accesibilidad | Las del navegador (Chrome, Edge y Firefox recientes) |
| Node.js y npm | Ejecutar Vite y Vitest, en local y en Vercel | Node.js 22 LTS (≥ 22.12, que exige Vitest), fijado en `package.json` (`engines`) |
| Vercel | Publicar el sitio en cada subida a `main` | Plan Hobby (gratis, solo uso no comercial) |
| Python | Scripts de `herramientas/` | 3.11 o superior |
| Blender | Preparar, animar y exportar modelos | 5.2 LTS |
| Piper TTS | Generar las voces con `es_MX-claude-high` | 1.9.x |
| ffmpeg | Convertir las voces a MP3, subir su tono con el filtro `rubberband` e igualar su volumen con `loudnorm`, filtros que trae ffmpeg | 6 o superior |
| Lighthouse | Revisar la accesibilidad | El incluido en Chrome |
| Playwright | Recorrer la app en Chrome para las pruebas manuales, las evidencias y el control de calidad (`herramientas/sesion/`); no va dentro de la app | 1.x (con Python) |
| git | Control de versiones | Cualquiera reciente |

- **Dependencias adicionales:** `@types/three` (los tipos de TypeScript de Three.js), versión 0.187.x, aprobada en la constitución 1.3.
- **Justificación:** Three.js no trae sus propios tipos. Sin ellos, TypeScript en modo `strict` no puede comprobar el código que usa Three.js, y se perdería la ventaja que justifica usar TypeScript (constitución §3). No va dentro de la app: solo se usa al programar.

Las versiones exactas quedan fijadas en `package.json` en T-01 y no se actualizan sin seguir la gestión de cambios.

## 4. Arquitectura técnica

- **Arquitectura:** por capas, con un estado central.

```text
┌───────────────────────────────────────────────────────────────┐
│ PRESENTACIÓN   escena/ (3D)   sonido/ (audio)   interfaz/ (HTML)  │  ← muestra el estado
├───────────────────────────────────────────────────────────────┤
│ LÓGICA         linea-tiempo/          narrador/                    │  ← decide qué pasa
├───────────────────────────────────────────────────────────────┤
│ DATOS          datos/  (lee y valida los JSON de public/)          │  ← qué contiene cada enfermedad
└───────────────────────────────────────────────────────────────┘
        estado.ts: el "tablón" que todos leen
        principal.ts: arranca la app y corre el bucle de cada fotograma
```

- **Justificación:** es la forma más fácil de entender y de probar.
  - **Datos** solo lee archivos y comprueba que estén bien; no dibuja ni suena.
  - **Lógica** solo hace cuentas: qué tiempo es, en qué etapa estamos, qué narración toca. No sabe que existe Three.js (constitución §4), así que se prueba sin navegador 3D.
  - **Presentación** solo muestra lo que dice el estado; no decide nada importante.
- **Componentes:** datos, línea de tiempo, narrador, escena 3D, sonido, interfaz, estado central y arranque (detalle en §6), más las herramientas de producción, que no van dentro de la app.
- **Comunicación entre componentes:**
  - Un único objeto de estado guarda todo lo que cambia: enfermedad, tiempo, etapa, nivel, capas, modos, volumen y calidad.
  - Los módulos lo leen y lo cambian con funciones de nombre claro (`reproducir`, `cambiarNivel`). Cuando cambia, avisa a quien se suscribió.
  - Nadie habla directamente con nadie, salvo dos casos: `principal.ts` llama a cada módulo en el bucle, y la escena pide el ritmo compartido al sonido.
  - Un módulo de lógica o de datos nunca importa uno de la capa de presentación.

## 5. Estructura de carpetas

```text
CronoPatia3D/
├── CONSTITUTION.md, PROJECT_SPEC.md, PLAN.md, TASKS.md, README.md
├── index.html                    # la única página
├── package.json                  # dependencias con versiones fijas y versión de Node (engines)
├── tsconfig.json                 # TypeScript con strict: true
├── public/
│   ├── datos/                    # indice.json, estructuras.json, glosario.json, creditos.json
│   │   ├── enfermedades/         # <id>.json, uno por enfermedad
│   │   └── historias/            # <id>.json: personaje e historias «En su día a día» de cada enfermedad
│   ├── modelos/<id>/             # cuerpo-<capa>.glb, organo.glb, tejido.glb
│   ├── audio/<id>/               # <id-narracion>.mp3, bienvenida.mp3, dia-<etapa>.mp3 (historias) y final.mp3
│   ├── fuentes/                  # tipografías del diseño claro con su licencia
│   └── decodificadores/          # decodificador Draco, copiado del paquete de Three.js
├── herramientas/
│   ├── voces/                    # scripts de Python con Piper y ffmpeg (voces, historias y volumen)
│   ├── blender/                  # scripts de Blender
│   ├── sesion/                   # contenido, verificación, evidencias y control de calidad
│   ├── plantilla-enfermedad.json # punto de partida para una enfermedad nueva
│   └── plantilla-historias.json  # y para sus historias «En su día a día»
├── evidencias/                   # T-XX/: capturas, videos e informes de cada tarea
├── verificacion/                 # listas para que el responsable verifique citas y escuche audios
├── src/
│   ├── principal.ts              # arranque y bucle por fotograma
│   ├── estado.ts                 # estado central y suscripciones
│   ├── datos/  linea-tiempo/  narrador/  escena/  sonido/  interfaz/
└── pruebas/                      # pruebas de Vitest y la enfermedad de ejemplo ficticia
```

**Cambios respecto a `PROJECT_SPEC.md` §6:** se agregan `index.html`, `package.json` y `tsconfig.json` (los exigen Vite y TypeScript), `estado.ts` y `principal.ts` (estado central y arranque), las subcarpetas de `public/` y `herramientas/`, `pruebas/` y `evidencias/` (donde queda la evidencia de cada tarea, porque no se usan PR). No se usa `docs/`: la documentación vive en el README y en los cuatro documentos SDD. Tampoco hace falta `vercel.json`: Vercel reconoce Vite, ejecuta `npm run build` y publica la carpeta `dist/`.

## 6. Módulos y responsabilidades

### Módulo 1 — Datos (`src/datos/`)

- **Responsabilidad:** leer y validar los archivos de datos. Es el único que sabe cómo están escritos.
- **Entradas:** `indice.json`; el JSON de la enfermedad elegida y sus historias (`historias/<id>.json`, opcional); `estructuras.json`; `glosario.json`; `creditos.json`; la versión de la app (desarrollo o publicada).
- **Procesamiento:**
  - Define los tipos de todas las entidades.
  - Carga los archivos e informa el progreso.
  - Valida con un validador escrito a mano, sin librerías: campos obligatorios, reglas de tiempo, citas, referencias, rangos y límites de contenido (§8 de este plan), también de las historias.
  - En la versión publicada rechaza citas sin verificar.
- **Salidas:** la enfermedad lista para usar, o una lista de errores que dice el elemento y la regla incumplida.
- **Requisitos relacionados:** RF-01, RF-09, RF-11, RN-01, RN-02, RN-10, RN-14, spec §13.

### Módulo 2 — Línea de tiempo (`src/linea-tiempo/`)

- **Responsabilidad:** el tiempo y la etapa actual. Es el **único** módulo que cambia el tiempo.
- **Entradas:** fases y etapas de la enfermedad; acciones del usuario (reproducir, pausar, reiniciar, ir a, etapa anterior o siguiente, velocidad); paso real de cada fotograma; peticiones del narrador (esperar o seguir).
- **Procesamiento:**
  - Convierte cada unidad a segundos simulados (mes = 30,44 días; año = 365,25 días).
  - Limita el paso a 100 ms por fotograma.
  - Aplica los siete estados y los eventos de §9 del spec.
  - Usa la velocidad inicial al entrar en una fase y se detiene en el límite de la fase al reproducir.
  - Convierte entre tiempo y cursor, con tramos del mismo ancho por fase.
  - Encuentra la etapa y la fracción que ya pasó, e interpola el estado visual y sonoro desde los valores `inicial`.
  - Prepara los tramos del medidor de síntomas.
- **Salidas:** tiempo, estado del reloj, etapa actual, fracción de la etapa, estado visual y sonoro del momento, posición del cursor y datos del medidor.
- **Requisitos relacionados:** RF-04, RF-05, RF-12, RN-03, RN-04, RN-11, RN-14, spec §8 y §9.

### Módulo 3 — Narrador (`src/narrador/`)

- **Responsabilidad:** decidir qué narración, pregunta o evento sonoro toca y cuándo debe esperar el reloj.
- **Entradas:** narraciones, preguntas y eventos sonoros de la enfermedad; tiempo del reloj; modo preguntas; narrador activado o desactivado; acciones saltar, repetir, responder y omitir.
- **Procesamiento:**
  - Mantiene la lista de pendientes en orden: fase → pregunta → narración. Si varios eventos sonoros coinciden, entrega solo el de mayor intensidad.
  - Recalcula lo pendiente al saltar o reiniciar.
  - Reproduce cada narración con un `<audio>` precargado y la corta si no termina 5 s después de su duración.
  - Muestra los subtítulos según el tiempo del audio, o con un temporizador si el narrador está apagado.
  - Abre la pregunta, registra la respuesta y avisa al reloj para continuar.
  - Lee la historia de cada etapa (`voz-diaria.ts`) como una narración más: en cuanto no hay narración ni pregunta, el reloj la espera; habla tras un respiro de 0,4 s, se pausa con el reloj y se corta con «Saltar», al cerrar su tarjeta, al apagar el narrador o al cambiar de etapa. Su segundo de audio mueve la animación y los subtítulos.
- **Salidas:** peticiones al reloj (esperar o seguir), subtítulo actual, pregunta abierta y su resultado, eventos sonoros a disparar y encuadre de cámara pedido.
- **Requisitos relacionados:** RF-07, RF-14, RF-19, RN-06 a RN-10, RN-13, RN-14, CA-04, CA-05, CA-23.

### Módulo 4 — Escena 3D (`src/escena/`)

- **Responsabilidad:** todo lo que se ve en 3D.
- **Entradas:** modelos GLB; nivel y capas; estructuras afectadas; estado visual del momento; encuadres; ritmo compartido del sonido; calidad; vista comparada.
- **Procesamiento:**
  - Crea el renderizador, la luz de entorno común y la cámara con `OrbitControls`.
  - Carga los GLB con `GLTFLoader` y Draco, y libera geometrías y texturas al cambiar de enfermedad.
  - Viaja entre encuadres en ≤ 1,5 s con fundido entre modelos (2,4 s entre lugares lejanos, §9), también con «reducir movimiento». Un botón de nivel va al lugar que la narración de la etapa mostró en ese nivel, si hay uno.
  - Muestra u oculta capas, y vuelve semitransparente la que tapa algo resaltado.
  - Resalta con color emisivo y contorno.
  - Aplica los efectos: deformaciones (morph targets), opacidad, color, escala, `AnimationMixer` y partículas con `InstancedMesh` sobre la cadena de puntos vacíos.
  - Calidad alta: `EffectComposer` con contorno, bloom suave, oclusión ambiental y profundidad de campo en el nivel tejido. Calidad básica: solo contorno. Baja sola a básica tras 3 s por debajo de 30 fps.
  - En la vista comparada dibuja dos veces por fotograma, cada vez en una mitad de la pantalla.
- **Salidas:** la imagen en pantalla, la estructura seleccionada al hacer clic y los fps medidos.
- **Requisitos relacionados:** RF-02, RF-03, RF-06, RF-07 (encuadres), RF-13, RNF-01, RNF-06, spec §8 y §13.

### Módulo 5 — Sonido (`src/sonido/`)

- **Responsabilidad:** el ambiente, los efectos y la mezcla. La narración no es suya: es del narrador.
- **Entradas:** nivel actual, estado sonoro del momento, eventos sonoros, narración sonando o no, volumen y silencio del ambiente, pausa del usuario.
- **Procesamiento:**
  - Arma el grafo de Web Audio: volumen general → ambiente y efectos.
  - Sintetiza los cinco tipos de sonido sin archivos: latido, flujo, respiración, impacto y zumbido.
  - Baja el ambiente 12 dB durante la narración. Mantiene los efectos ≥ 6 dB por debajo del máximo y con una entrada de ≥ 50 ms.
  - Se activa con el primer gesto del usuario y se detiene solo en la pausa del usuario.
- **Salidas:** el sonido y el ritmo compartido para la escena (latido y flujo).
- **Requisitos relacionados:** RF-10, RNF-06, spec §8 y §13, CA-18.

### Módulo 6 — Interfaz (`src/interfaz/`)

- **Responsabilidad:** botones, textos, teclado y avisos.
- **Entradas:** el estado completo y lo que el usuario hace con el ratón y el teclado.
- **Procesamiento:**
  - Dibuja las pantallas (portada, menú, carga, simulador y créditos), los controles, el cursor por tramos y el medidor.
  - Muestra la bienvenida de cada enfermedad (`intro.ts`), la guía de uso (`guia.ts`), la tarjeta «Así se siente» (`sintomas.ts`) con la historia «En su día a día» y la tarjeta de cierre (`final.ts`); los iconos son SVG propios (`iconos.ts`). `vida-diaria.ts` dibuja el personaje articulado en SVG (sin librerías) y lo mueve con JavaScript al segundo de la voz, con los pasos de cada frase (pose, movimiento, fondo y objetos). La tarjeta aparece cuando empieza la historia y se cierra sola 3 s después de que termina.
  - La tarjeta de una parte (`escena/seleccion.ts`) dice qué es y qué le pasa en la etapa actual, con los datos de esa etapa.
  - Ajustes es un cajón dentro del 3D (también en pantalla completa); el aviso de escala y el final flotan sobre el 3D.
  - Muestra el panel con el glosario: la primera aparición de cada término y sus variantes. Mientras hay una pregunta abierta, muestra la etapa anterior.
  - Muestra la ventana de pregunta, que retiene el foco.
  - Aplica el mapa de teclas de §10 del spec.
  - Muestra los avisos permanentes, la franja de desarrollo y los errores.
  - Gestiona la región `aria-live`, el `aria-label` del lienzo y la pantalla completa.
- **Salidas:** la página HTML y las llamadas a funciones del estado.
- **Requisitos relacionados:** RF-01, RF-03 a RF-05, RF-07 a RF-19, RN-05, RN-11, RNF-03, RNF-05, RNF-06.

### Módulo 7 — Estado y arranque (`src/estado.ts`, `src/principal.ts`)

- **Responsabilidad:** guardar el estado, avisar los cambios, arrancar la app y correr el bucle.
- **Entradas:** las funciones que llaman los demás módulos; el reloj del navegador; la visibilidad de la pestaña.
- **Procesamiento:** el bucle por fotograma de §7.3; ocultar la pestaña llama a `pausar`.
- **Salidas:** estado actualizado y módulos llamados en orden en cada fotograma.
- **Requisitos relacionados:** spec §9, CP-16.

### Módulo 8 — Herramientas de producción (`herramientas/`, fuera de la app)

- **Responsabilidad:** producir voces, modelos e imágenes.
- **Entradas:** textos y formas de pronunciación de las narraciones; Z-Anatomy; lista de estructuras de cada enfermedad.
- **Procesamiento:**
  - **Voces:** Piper genera un segmento a la vez y lo une con 0,25 s de silencio; se calculan `desde` y `hasta`, se convierte a MP3 con ffmpeg y la voz se registra en `creditos.json`. Para una voz alegre (RNF-06), Piper habla algo más rápido y con más entonación, y `rubberband` sube el tono un 7 % sin cambiar la duración, así los tiempos de los subtítulos no se mueven. La voz de bienvenida se genera igual; `generar-vida-diaria.py` hace lo mismo con cada frase de las historias y escribe sus tiempos en `historias/<id>.json`, y genera la despedida. `igualar-volumen.py` deja cada voz en -16 LUFS con una ganancia fija (los generadores lo aplican solos).
  - **Contenido de la bienvenida:** `herramientas/sesion/presentaciones.py` escribe `presentacion` con sus citas (sin marcarlas como verificadas).
  - **Verificación:** `herramientas/sesion/listar-citas.py` arma las listas de `verificacion/` y `aplicar-verificacion.py` pasa a los JSON solo las citas que el responsable marcó (RN-12).
  - **Blender:** recorta Z-Anatomy, renombra los nodos al español (guarda `nombreOriginal`), divide el cuerpo por capas, crea los modelos y animaciones del nivel tejido, exporta con Draco y renderiza la imagen de cada tarjeta; `aclarar-tarjeta.py` le pone el fondo lavanda del diseño claro.
  - **Plantillas:** `plantilla-enfermedad.json` y `plantilla-historias.json` son el punto de partida de una enfermedad nueva y de sus historias (`desde` y `hasta` los llena `generar-vida-diaria.py`; poses, movimientos, fondos y objetos posibles en `vida-diaria.ts`).
- **Salidas:** MP3, subtítulos y frases con tiempos, GLB e imágenes de tarjetas.
- **Requisitos relacionados:** RN-13, RNF-05, RNF-06, spec §5 y §16.

## 7. Flujo técnico

1. **Recepción de entrada:** el usuario elige una enfermedad (clic o Enter).
2. **Validación:** se cargan su JSON y los catálogos y se validan; si hay errores, se muestran (spec §13) y se vuelve al inicio.
3. **Procesamiento:** se cargan los modelos y se precargan los audios con barra de progreso; se arman las fases, el cursor y la lista de pendientes.
4. **Integración:** en cada fotograma, el reloj avanza, el narrador activa lo pendiente y se calcula el estado del momento.
5. **Presentación:** la escena dibuja, el sonido suena y la interfaz se actualiza. No se guarda nada.

**Ejemplo CronoPatía:** elegir aterosclerosis → validar → cargar modelos y audios → reproducir → el reloj llega a una narración y espera → suena la voz con subtítulos mientras el corazón sigue latiendo → continúa → cambio de fase con aviso de escala → infarto con efecto sonoro y latido acelerado.

### 7.1 Arranque
1. `principal.ts` crea el estado, la escena, el sonido y la interfaz.
2. `datos/` lee `indice.json` y la interfaz muestra la portada: toda visita empieza ahí, aunque la dirección termine en `#enfermedades`.
3. El sonido se activa con el primer clic o Enter, porque el navegador no deja sonar antes.

### 7.2 Elegir una enfermedad (RF-01)
1. Si había otra cargada: se detienen el audio y el sonido, se cierra la pregunta y se liberan geometrías, texturas y audios.
2. Se carga y valida (§8).
3. Se cargan los modelos y los audios con barra de progreso; a los 10 s aparece "La carga está tardando" con Cancelar.
4. Todo queda en t = 0, en estado detenido, y aparece la bienvenida (RF-17). "¡Empezar el viaje!" muestra la guía si no se ha visto, o reproduce.

### 7.3 Cada fotograma (bucle de `principal.ts`)
1. **Paso real:** el tiempo desde el fotograma anterior, limitado a 100 ms.
2. **Reloj:** si está reproduciendo, avanza `paso × velocidad`, sin pasar el siguiente pendiente. Si llega a uno, se fija en su momento y se activa en orden: cambio de fase → pregunta → narración. Los eventos sonoros suenan sin detener el reloj.
3. **Etapa e interpolación:** se calculan la etapa, su fracción y el estado visual y sonoro.
4. **Escena:** aplica el estado, avanza los ciclos con el ritmo compartido, mueve partículas y cámara, y dibuja una o dos vistas.
5. **Sonido:** ajusta el ambiente y la mezcla.
6. **Interfaz:** actualiza el cursor, el tiempo, el medidor, los subtítulos y, si cambió la etapa, el panel.
7. **Calidad:** registra los fps y, si toca, baja a básica.

En la pausa del usuario se salta el paso 2 y se detienen los ciclos y el sonido; en las demás pausas los ciclos y el ambiente siguen.

### 7.4 Flujo del contenido (antes de la app)
1. La IA lee las fuentes y escribe el JSON con citas (ubicación, fragmento, traducción y fecha), sin marcar `verificada`.
2. Se valida con `vitest run` y se revisa en la versión de desarrollo, con la franja de aviso.
3. Se generan las voces y se preparan los modelos con `herramientas/`.
4. El responsable verifica cada cita, escucha cada audio y marca `verificada` en un commit propio.
5. Se añade la enfermedad al índice; desde ahí carga también en la versión publicada.

### 7.5 Publicación en Vercel
1. Cada tarea se sube directo a `main` cuando sus pruebas y `npm run build` pasan.
2. Vercel ejecuta `npm install` y `npm run build` con Node.js 22 y publica `dist/`. Siempre es la versión publicada: el contenido con citas sin verificar no carga ahí y se revisa en la versión de desarrollo local.
3. Con cada subida, Vercel publica el sitio; el responsable revisa el avance ahí o en local y pide los cambios necesarios.
4. Si Vercel o el wifi fallan, se usa la copia local (`vite build` + `vite preview`), que funciona sin internet.
5. **Ver el avance solo nosotros:** con `npm install` y `npm run dev` en el computador del responsable, la app se abre en `http://localhost:5173`. No se publica, solo se ve en esa máquina y es la única versión que muestra el contenido sin verificar, con su franja de aviso.

## 8. Diseño de datos

| Dato | Tipo | Origen | Destino |
|---|---|---|---|
| Índice de enfermedades | JSON (`indice.json`) | `public/datos/` | Datos → portada y menú |
| Enfermedad | JSON (`enfermedades/<id>.json`) | `public/datos/` | Datos → línea de tiempo, narrador, escena, sonido, interfaz |
| Catálogo de estructuras | JSON (`estructuras.json`, con su lista `fuentes`) | `public/datos/` | Datos → escena (etiquetas) e interfaz |
| Glosario | JSON (`glosario.json`, con su lista `fuentes`) | `public/datos/` | Datos → interfaz (panel) |
| Créditos | JSON (`creditos.json`) | `public/datos/` | Datos → pantalla de créditos |
| Modelos | GLB con Draco; texturas PNG o JPEG ≤ 2048 px | `public/modelos/<id>/` | Escena |
| Narraciones | MP3 | `public/audio/<id>/` | Narrador |
| Voz de bienvenida | MP3 (`bienvenida.mp3`) | `public/audio/<id>/` | Interfaz (bienvenida) |
| Historias «En su día a día» | JSON (`historias/<id>.json`): personaje y, por etapa, frases con texto, `desde`, `hasta` y pasos | `public/datos/` | Datos → interfaz (tarjeta) y narrador (voz) |
| Voces de las historias y despedida | MP3 (`dia-<etapa>.mp3`, `final.mp3`) | `public/audio/<id>/` | Narrador (`voz-diaria.ts`) y final |
| Guía de uso vista | `localStorage` (`cronopatia-guia-vista`), envuelto en try/catch | Navegador | Interfaz |
| Estado de la app | Objeto en memoria | `estado.ts` | Todos los módulos |
| Respuestas a preguntas | En memoria, solo mientras la pregunta está abierta | Interfaz | Narrador (se descartan) |

**Campos técnicos** (además de los del spec §7):

| Elemento | Campos |
|---|---|
| Efecto | `clave`, `nodo`, `tipo` (`morph`, `opacidad`, `color`, `escala`, `animacion`, `particulas`), `inicial` (0 por defecto; 1 para flujo y latido), `ciclico`, `frecuencia` (Hz, o un parámetro de sonido como `"latido.ritmo"`), `parametros` |
| Etapa | `estadoVisual`: valores 0–1 por `clave`; `estadoSonoro`: valores por `"<sonido>.<parametro>"` |
| Sonido | `latido` (ritmo 40–180 lpm), `flujo` (intensidad 0–1), `respiracion` (ritmo 8–40 rpm), `impacto` (intensidad 0–1), `zumbido` (tono 40–200 Hz); todos con volumen 0–1 |
| Cita | `campo` con los nombres de RN-02 (`descripcion`, `tiempos`, `rango`, `sintomas`, `nivelSintomas`, `condicional`, `definicion`, `correcta`, `explicacion`, `diagnostico`, `presentacion`) y `verificada` (true/false) |
| Presentación | `queEs` (≤ 45 palabras), `paraImaginar` (≤ 30, opcional), `audio`, `subtitulos` (como una narración, ≤ 30 s) y `citas` |
| Estructura | `id` = nombre del nodo en el GLB, ya renombrado al español; `nombreOriginal` = el de Z-Anatomy |
| Partículas | Trayecto = cadena de puntos vacíos del GLB (`<camino>_00`, `<camino>_01`…), porque glTF no exporta curvas |
| Tiempo | Interno en segundos simulados; mes = 30,44 días; año = 365,25 días |

- **Persistencia:** solo si la guía de uso ya se vio (RF-18, RNF-02); nada más se guarda.
- **Validaciones:**
  - Campos obligatorios.
  - Etapas contiguas, sin solapes y dentro de su fase; momentos dentro de su fase; fases con velocidades (RN-01, RN-03).
  - Una cita para cada dato médico; en la versión publicada, todas verificadas (RN-02).
  - Referencias existentes: estructuras, efectos, sonidos, etapas (también las de las historias), opciones, niveles, nodos, clips y trayectos; encuadres en niveles disponibles.
  - Rangos: 0–1 y los rangos de los sonidos.
  - Límites de contenido: descripción ≤ 65 palabras, explicación ≤ 30, definición ≤ 25, narración, voz de bienvenida e historia ≤ 30 s, «qué es» ≤ 45 y «para imaginarla» ≤ 30, una pregunta por etapa como máximo, ninguna en la primera etapa y diagnóstico como rango (RN-10, RN-14).

## 9. Diseño de interfaz

- **Tipo:** web, probada en Chrome, desde 1280×720 (Edge y Firefox recientes deberían funcionar).
- **Pantallas:**
  - **Portada:** visor animado en CSS y SVG (sin librerías), cómo funciona, niveles, funciones y viajes disponibles.
  - **Menú:** casilla "Modo preguntas", tarjetas, "Créditos y fuentes" y vuelta a la portada.
  - **Bienvenida:** ventana a pantalla completa sobre el simulador.
  - **Carga:** barra de progreso; a los 10 s, "La carga está tardando" con Cancelar.
  - **Simulador:**
    - A la izquierda y lo más grande posible, el 3D (dividido si la vista comparada está activa), con el menú, los niveles, la etapa, "Comparar con sano", «Así se siente» (con la escena «En su día a día»), la tarjeta de una parte al hacer clic, la tarjeta de cierre al final, los subtítulos de ≥ 28 px y, en la esquina, Ajustes, guía y pantalla completa.
    - Abajo, la línea de tiempo con el cursor, el medidor de síntomas y el narrador.
    - A la derecha, el panel con el glosario (≥ 18 px).
    - Ajustes: cajón dentro del 3D con capas, vista comparada, modo preguntas, velocidad de la voz, volumen del ambiente, calidad y resaltado.
    - Pantalla completa: barra flotante con etapa anterior, reproducir o pausar, etapa siguiente, el momento y la velocidad de la voz.
  - **Créditos:** cada recurso con autor, licencia y enlace.
  - **Ventana de pregunta:** sobre el 3D.
- **Controles principales:**
  - Reproducir, pausar, reiniciar, etapa anterior y siguiente, cursor y velocidad.
  - Botones de nivel y "Volver".
  - Narrador: activar, saltar, repetir y volumen.
  - Teclado completo según §10 del spec.
- **Interacciones:**
  - Cada clic o tecla llama a una función del estado; la escena y la interfaz se actualizan en el siguiente fotograma.
  - Avisos siempre visibles: "Material educativo…", "Curso típico" y, en desarrollo, la franja "Contenido sin verificar".
  - Accesibilidad: foco siempre visible, región `aria-live` para la etapa, los subtítulos y las preguntas, y respeto por la reducción de movimiento.
- **Estilo (RNF-06):** claro y tipo pegatina. Colores: tinta `#24204a`, cielo `#eef1ff`, papel `#ffffff`, coral `#ff5d73`, sol `#ffc93c`, menta `#2ec4a6` y uva `#6b48ff`; tinta sobre coral, sol y menta, y blanco solo sobre uva y tinta (contraste AA). Bordes de 2,5 px en tinta y sombra sólida de 4 px. Títulos en Fredoka y texto en Nunito, servidas desde `public/fuentes/`. Viajes de cámara de 1,5 s con un efecto de túnel de zum y transiciones suavizadas entre etapas. Entre lugares lejanos (los objetivos separados más de lo que muestra el encuadre más abierto) el viaje dura 2,4 s y la distancia sube a mitad de camino hasta ver los dos lugares (1,4 × su separación). Al saltar de etapa, la cámara viaja al encuadre de la última narración de ese momento, sin narrarla. Con «reducir movimiento» se apagan latidos, rebotes y el túnel; el viaje de cámara, el zum de la portada, las historias y la tarjeta del final se mantienen (son contenido; la portada se puede pausar y las tarjetas cerrar).
- **Tamaños de pantalla:** las tarjetas se adaptan al tamaño del 3D con consultas de contenedor (`@container`): con poco alto, la tarjeta de la historia deja solo la escena y corre los subtítulos a la izquierda (siempre ≥ 28 px a 1280×720), y la del final se compacta para que sus botones se vean; con el 3D angosto (menos de 600 px), los niveles bajan a una segunda fila. Los celulares siguen fuera de alcance (spec §2): esto solo evita que la pantalla se rompa.

## 10. Fases de implementación

### Fase 1 — Preparación

- **Objetivo:** dejar el proyecto y las herramientas listos y conocer el equipo de referencia.
- **Actividades:** proyecto base, conexión con Vercel, README inicial, decodificador Draco, medición del portátil, `creditos.json`, prueba de Piper, prueba técnica de Z-Anatomy y plantilla de enfermedad.
- **Entregable:** proyecto que arranca y ya publicado en Vercel, fps del portátil medidos y herramientas probadas (TASKS T-01 a T-09).

### Fase 2 — Núcleo funcional

- **Objetivo:** toda la lógica sin 3D, probada.
- **Actividades:** tipos, enfermedad de ejemplo ficticia, cargador y validador, estado central, fases, reloj, interpolación, medidor, pendientes, reproductor, subtítulos y preguntas.
- **Entregable:** `vitest run` cubre cada regla de negocio que es lógica de la app (T-10 a T-29).

### Fase 3 — Interfaz e integración

- **Objetivo:** que se vea, se oiga y se controle todo, con la enfermedad de ejemplo.
- **Actividades:** escena 3D, efectos, calidad, vista comparada, sonido, interfaz, teclado, accesibilidad e integración del bucle.
- **Entregable:** la app completa funciona de principio a fin con la enfermedad de ejemplo (T-30 a T-61).

### Fase 4 — Contenido y enfermedades

- **Objetivo:** producir el contenido real, empezando por la prueba vertical.
- **Actividades:** scripts de voces y Blender; aterosclerosis completa y aprobada; control del mínimo aceptable; cáncer de pulmón, diabetes tipo 2 y tuberculosis.
- **Entregable:** las cuatro enfermedades verificadas, o el mínimo aceptable del spec §2 (T-62 a T-86).
- **Por qué se agrega esta fase a la plantilla:** el contenido médico, las voces y los modelos son tanto trabajo como el código, y la prueba vertical debe aprobarse antes de seguir (CA-19).

### Fase 5 — Validación y entrega

- **Objetivo:** comprobar todos los criterios y entregar.
- **Actividades:** pruebas automáticas, rendimiento, modo sin internet, sitio publicado en Vercel, Lighthouse, casos de prueba, revisión del historial de verificación, enlaces, prueba de la ruta de nuevas enfermedades, README y créditos.
- **Entregable:** CA-01 a CA-25 (sin CA-20) verificados, CP-01 a CP-28 (sin CP-23) documentados y el proyecto terminado (T-87 a T-101).

## 11. Estrategia de pruebas

- **Unitarias (Vitest):**
  - Validador: campos, tiempo, citas, referencias, rangos y límites.
  - Reloj: estados, eventos, paso de 100 ms, velocidades y cambio de fase.
  - Conversión entre tiempo y cursor, interpolación, medidor.
  - Pendientes: orden, saltos, repetir y eventos coincidentes.
  - Subtítulos, preguntas y búsqueda de términos del glosario.
- **Integración:**
  - Una prueba de Vitest valida todos los JSON reales de `public/datos/`; también es el comando de validación de la ruta de nuevas enfermedades.
  - La enfermedad de ejemplo se recorre de principio a fin en el navegador (T-61).
- **Funcionales:** los casos de prueba CP-01 a CP-28 del spec (sin CP-23), a mano, en el navegador (en local o en el sitio publicado). Los fps se miden con el medidor que trae Chrome.
- **Errores:**
  - Copias rotas de la enfermedad de ejemplo: campo faltante, cita faltante, solapes, referencias inexistentes y valores fuera de rango.
  - Archivos ausentes, audio cortado (red limitada en las herramientas del navegador), sin Web Audio y sin WebGL.

**Reglas de negocio:** cada RN que es lógica de la app tiene su prueba de Vitest (constitución §4). RN-12 es una regla de proceso: se comprueba revisando el historial de git (T-94).

| Requisito | Prueba | Evidencia |
|---|---|---|
| RF-01 | Unitaria del cargador y del validador; CP-01, CP-15 | Salida de `vitest run`; captura |
| RF-02 | CP-02 y CA-08 en el navegador | Captura o video corto |
| RF-03 | CP-11 y CA-09 | Captura |
| RF-04 | Unitarias del reloj y de las fases; CP-03, CP-16 | `vitest run`; captura |
| RF-05 | Unitaria de velocidades y cambio de fase; CP-09, CA-02 | `vitest run` |
| RF-06 | CA-09 en el navegador | Captura |
| RF-07 | Unitarias de pendientes y subtítulos; CP-04, CP-05, CP-10, CA-04, CA-05 | `vitest run`; video corto |
| RF-08 | CA-06 y CA-11 | Captura |
| RF-09 | CA-13 (créditos) | Captura |
| RF-10 | CP-18, CP-19 y CA-18 con audio | Video corto con sonido |
| RF-11 | Unitaria del validador por versión; CP-08 | `vitest run`; captura |
| RF-12 | Unitaria del medidor; CP-24, CA-21 | `vitest run`; captura |
| RF-13 | CP-25 y CA-22 | Captura |
| RF-14 | Unitaria de preguntas; CP-26, CA-23 | `vitest run`; captura |
| RF-15 | Unitaria de búsqueda de términos; CP-27, CA-24 | `vitest run`; captura |
| RF-16 | CP-01 y el flujo de Lighthouse (la portada siempre al abrir) | Informe de Lighthouse; captura |
| RF-17 | CP-01 | Captura |
| RF-18 | CA-07 | Captura |
| RF-19 | Unitarias de la historia, su voz y su validación; recorrido completo con narrador y casos límite (`herramientas/sesion/qa-*.py`) | `vitest run`; registro del recorrido; video con sonido |
| RNF-01 | CP-20 y CA-14 con el medidor de Chrome | fps anotados en el README |
| RNF-02, RNF-05 | CP-21, CA-15 y CA-17 con el wifi apagado; CP-28 y CA-25 en el sitio publicado | Captura de la pestaña de red y enlace del sitio |
| RNF-03 | CA-07 y CA-16 (Lighthouse) | Informe de Lighthouse; captura |
| RNF-04 | Prueba de datos reales; CP-17 | `vitest run`; captura del menú |
| RNF-06 | CA-19 (lista de inmersión) | Aprobación del responsable en el resumen de avance de `TASKS.md` |

## 12. Seguridad y errores

- **Riesgos:**
  - Mostrar contenido médico sin verificar.
  - Un JSON mal escrito o incoherente.
  - Un modelo o audio que no carga.
  - El navegador bloquea el sonido.
  - Falta WebGL o se pierde el contexto gráfico.
  - Fugas de memoria al cambiar de enfermedad.
  - Peticiones de red no deseadas.
  - El sitio publicado es visible para cualquiera con el enlace.
- **Validaciones:**
  - Las de §8, al cargar cada enfermedad.
  - En la versión publicada, ninguna cita sin verificar.
  - Sin cookies, sin servicios externos y sin almacenamiento, salvo la marca de la guía vista (RNF-02); en Vercel no se activan Analytics ni Speed Insights.
  - El sitio publicado es la versión publicada, así que solo muestra contenido verificado, siempre con el aviso educativo (RN-05).
- **Respuesta ante fallos:** la de spec §13, módulo por módulo:
  - **Datos:** mensaje con el elemento y la regla; no se carga.
  - **Escena:** "Vista no disponible" en ese nivel, mensaje de navegador no compatible, o botón "Recargar vista".
  - **Narrador:** subtítulos y reloj siguen si el audio falla o se corta (con un margen de 5 s).
  - **Sonido:** sin ambiente ni efectos, y todo lo demás sigue.
  - **Al cambiar de enfermedad:** se cancela todo y se liberan los recursos.

## 13. Riesgos técnicos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Z-Anatomy es muy grande para procesarlo en la nube | Alto | Prueba técnica en T-08; si no se puede, la IA entrega el script de Blender para el computador del responsable |
| El portátil no llega a 30 fps en calidad alta | Alto | Medirlo en T-05; ajustar efectos y presupuestos de tamaño antes de producir modelos |
| La voz pronuncia mal términos médicos | Medio | Forma de pronunciación por segmento y escucha de cada audio (RN-13) |
| El tiempo no alcanza | Alto | Control del mínimo aceptable en T-77 (spec §2) |
| Los tipos de `@types/three` no coinciden con la versión de Three.js | Bajo | Fijar ambos en la misma versión (0.187.x) en T-01 |
| TypeScript 7 es una versión mayor reciente | Bajo | Fijar la versión en T-01; si algo falla, se propone otra por gestión de cambios |
| Vercel o el wifi fallan | Medio | Copia local con `vite preview`, que funciona sin internet (P§7.5) |
| El proyecto deja de ser no comercial | Bajo | El plan Hobby solo permite uso no comercial; si eso cambia, se revisa por gestión de cambios |
| Fuentes de pago que no se pueden leer completas | Medio | Usar solo el texto leído (constitución §9.7) y preferir guías y OMS/OPS de acceso libre |

## 14. Control de versiones

- **Repositorio:** https://github.com/El0sebas/CronoPatia3D.git (público).
- **Rama principal:** `main` (estable).
- **Estrategia de integración:** sin ramas por tarea ni PR, porque es una sola persona: cada tarea se sube directo a `main` cuando cumple su criterio de finalización, y Vercel publica el sitio.
- **Reglas para commits y revisiones:**
  - Commits `T-XX: descripción breve en español` (o un título descriptivo si el cambio no es de una tarea), marcando el trabajo hecho por IA.
  - Solo se sube con `vitest run` y `npm run build` pasando. La salida de las pruebas va en el mensaje del commit; capturas, videos e informes, en `evidencias/T-XX/`; y el estado de la tarea, en el resumen de avance de `TASKS.md`.
  - Solo el responsable cambia `verificada`, en commits propios.
  - Cada GLB o MP3 ocupa ≤ 10 MB (constitución §10).

## 15. Criterios para iniciar la implementación

- [x] Constitución aprobada.
- [x] Especificación revisada.
- [x] Preguntas críticas de clarificación resueltas.
- [x] Arquitectura y dependencias aprobadas.
- [x] Responsabilidades de módulos definidas.
- [x] Estrategia de pruebas definida.

## 16. Decisiones técnicas

| Fecha | Decisión | Justificación | Responsable |
|---|---|---|---|
| 2026-12-06 | Arquitectura por capas con estado central y sin framework de interfaz | Sencilla para principiantes y fácil de probar | Sebastian Madrigal Torres |
| 2026-12-06 | Tiempo interno en segundos simulados y paso máximo de 100 ms por fotograma | Una sola unidad para todas las fases; sin saltos tras pausas del navegador | Sebastian Madrigal Torres |
| 2026-12-06 | Validador escrito a mano | La constitución no permite librerías extra | Sebastian Madrigal Torres |
| 2026-12-06 | Partículas sobre cadenas de puntos vacíos | glTF no exporta curvas | Sebastian Madrigal Torres |
| 2026-12-06 | Solo Draco; texturas PNG o JPEG | KTX2 exige una herramienta no autorizada | Sebastian Madrigal Torres |
| 2026-12-06 | Sonidos sintetizados con Web Audio | Sin archivos de terceros ni licencias | Sebastian Madrigal Torres |
| 2026-12-06 | Voces por segmentos con Piper | Tiempos de subtítulos exactos | Sebastian Madrigal Torres |
| 2026-12-06 | fps medidos con el medidor de Chrome | No agregar a la app funciones que el spec no pide | Sebastian Madrigal Torres |
| 2026-12-06 | Versiones de §3 fijadas en `package.json` | Que el proyecto no cambie solo | Sebastian Madrigal Torres |
| 2026-12-06 | `@types/three` como dependencia de desarrollo | Three.js no trae sus tipos y TypeScript `strict` los necesita | Sebastian Madrigal Torres |
| 2026-12-08 | Publicar el sitio en Vercel (plan Hobby) | Despliegue automático desde GitHub, sin configuración extra para Vite | Sebastian Madrigal Torres |
| 2026-12-08 | Subir directo a `main`, sin ramas por tarea ni PR | Es una sola persona; la evidencia va en el commit, en `evidencias/` y en `TASKS.md` | Sebastian Madrigal Torres |
| 2026-12-09 | Diseño claro, portada, bienvenida, guía y «Así se siente» sin librerías nuevas (DOM, CSS y SVG propios) | Interfaz más amena pedida por el responsable (spec 1.2) sin agregar dependencias | Sebastian Madrigal Torres |
| 2026-12-09 | Voz alegre con parámetros de Piper y el filtro `rubberband` de ffmpeg | Sube el tono sin cambiar la duración: los subtítulos siguen a ± 250 ms (CA-05) | Sebastian Madrigal Torres |
| 2026-12-09 | Viajes de cámara siempre animados, alejándose entre lugares lejanos | El responsable vio que el cambio de lugar parecía un corte; el viaje explica dónde está cada parte, por eso se mantiene con «reducir movimiento» | Sebastian Madrigal Torres |
| 2026-12-09 | Ajustes en un cajón dentro del 3D y avisos flotantes | Más espacio para el 3D a 1280×720 y sin saltos de la pantalla | Sebastian Madrigal Torres |
| 2026-12-09 | Listas de verificación con un script que solo aplica lo que marca el responsable | Facilita RN-12 sin que la IA marque citas | Sebastian Madrigal Torres |
| 2026-12-09 | Historias de «En su día a día» dibujadas en SVG y movidas con JavaScript, con sus datos en `public/datos/historias/` | Sin librerías nuevas; se ven aunque el sistema pida reducir movimiento; agregar una enfermedad no toca el código (RNF-04) | Sebastian Madrigal Torres |
| 2026-12-09 | La historia detiene el reloj como una narración, en cuanto puede empezar | Una etapa corta no se pasa sin contarla y nunca hay dos voces a la vez | Sebastian Madrigal Torres |
| 2026-12-10 | En la versión publicada, cada enfermedad exige verificados solo los términos del glosario que muestra su panel | El glosario es común: un término nuevo de una enfermedad en preparación no debe impedir cargar las ya publicadas (RN-02 se cumple en lo que se muestra) | Sebastian Madrigal Torres |
| 2026-12-10 | Peor caso con efectos que ya ofrece el motor (escala, opacidad, color, ciclos en 0) | Corazón dilatado, edema, piel gris azulada y latido que se detiene sin efectos nuevos (RNF-04) ni imágenes crudas | Sebastian Madrigal Torres |
| 2026-12-10 | Nivel tejido de cáncer de pulmón, diabetes y tuberculosis como un bloque en corte dentro de `organo.glb` (`tejido_bronquial.py`, `tejido_glucosa.py`, `tejido_alveolo.py`), en un lugar del órgano que la cámara ve sin que nada opaco lo tape y lejos de lo que crece en el peor caso | Igual que el tramo de arteria de aterosclerosis: todos los niveles en el mismo mundo (§5), sin modelos ni efectos nuevos; el bloque no respira para que no suba y baje en la vista | Sebastian Madrigal Torres |
| 2026-12-10 | Cada muerte se cuenta solo con lo que dicen las fuentes leídas (ACS y NCI para cáncer, MedlinePlus y National Kidney Foundation para la falla renal, OMS y Tiemersma 2011 para tuberculosis), y se muestra apagando los colores y deteniendo la respiración y el sonido | Sin imágenes crudas (§12) ni datos inventados (constitución §4) | Sebastian Madrigal Torres |
| 2026-12-09 | Todas las voces a -16 LUFS con `loudnorm` de ffmpeg (ganancia fija) | Iban de -14,5 a -18,6 LUFS; la ganancia fija no cambia la duración ni los subtítulos | Sebastian Madrigal Torres |

## 17. Resultado esperado

Al terminar:
- **Estructura:** un repositorio con la estructura de §5. La lógica de datos, tiempo y narración está probada con Vitest y separada del 3D; la escena, el sonido y la interfaz solo muestran el estado. Las cuatro enfermedades (o el mínimo aceptable) son archivos JSON verificados, con sus modelos y voces.
- **Ejecución:** el sitio está publicado en Vercel, y la misma versión publicada, compilada con `vite build` y abierta con `vite preview`, corre sin internet en el equipo de referencia a ≥ 30 fps. Muestra, con animación, sonido y narración, cómo avanza cada enfermedad, cuánto tiempo pasa sin síntomas y en qué se diferencia de un cuerpo sano.
- **Ampliación:** agregar una enfermedad nueva es seguir la ruta del spec §16 desde la plantilla, sin tocar el motor.
