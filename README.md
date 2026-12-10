# CronoPatía 3D

Aplicación web educativa que muestra en un cuerpo humano 3D, con animación, sonido y un narrador, cómo avanza una enfermedad con el tiempo: qué partes ataca, en qué orden, cuánto tiempo puede pasar sin síntomas y en qué se diferencia de un cuerpo sano. Incluye cuatro enfermedades: aterosclerosis e infarto, cáncer de pulmón, diabetes tipo 2 y tuberculosis.

> **Material educativo. No reemplaza la consulta médica.** Muestra un curso típico: los tiempos son aproximados y varían entre personas.

- **Sitio:** https://crono-patia3-d.vercel.app (se publica en Vercel con cada subida a `main`).
- **Uso:** sin fines comerciales.

## Ejecutar en local

Necesitas **Node.js 22 LTS** (22.12 o superior).

```bash
git clone https://github.com/El0sebas/CronoPatia3D.git
cd CronoPatia3D
npm install
npm run dev        # versión de desarrollo en http://localhost:5173
```

| Comando | Para qué |
|---|---|
| `npm test` | Pruebas (`vitest run`); `npm test -- datos-reales` valida las enfermedades publicadas |
| `npm run build` | Revisa los tipos y construye el sitio en `dist/` |
| `npm run preview` | Abre la versión construida (funciona sin internet) |

La versión de desarrollo también muestra el contenido aún sin verificar de `pruebas/en-preparacion.json`, con una franja de aviso.

## Tecnologías

TypeScript estricto, three.js y Vite en la app; Vitest para las pruebas; Piper TTS y ffmpeg para las voces; Blender con Z-Anatomy para los modelos; Python y Playwright para las herramientas; Vercel para publicar. Los datos, modelos y audios se leen desde `public/`, así que agregar una enfermedad no exige cambiar el código.

## Módulos (`src/`)

Cada archivo empieza con un comentario que explica qué hace.

| Módulo | Qué hace |
|---|---|
| `datos/` | Tipos de los JSON, carga y validación (campos, tiempos, límites y citas verificadas). |
| `linea-tiempo/` | Reloj con pausas y saltos, fases, estado de cada etapa y barra de síntomas. |
| `narrador/` | Voz sincronizada con el reloj, subtítulos, preguntas, eventos sonoros e historias «En su día a día». |
| `escena/` | Visor 3D: modelos por nivel, capas del cuerpo, cámara, efectos, partículas, resaltado y clic, vista sano vs. enfermo y aviso de fps bajos. |
| `sonido/` | Cinco sonidos sintetizados, ambiente según la etapa y mezcla de volúmenes. |
| `interfaz/` | Pantallas y controles: portada, menú, bienvenida, guía, línea de tiempo, panel, glosario, «Así se siente», Ajustes, final, teclado y lector de pantalla. |
| `estado.ts`, `principal.ts`, `carga.ts`, `simulador.ts` | Estado compartido, arranque y navegación, carga con progreso y bucle del simulador. |

## Herramientas (`herramientas/`, no van en la app)

| Script | Qué hace |
|---|---|
| `voces/generar-voces.py` | Genera con Piper las narraciones y la bienvenida, y escribe los tiempos de los subtítulos. |
| `voces/generar-vida-diaria.py` | Genera las historias «En su día a día» (`dia-<etapa>.mp3`) y la despedida. |
| `voces/igualar-volumen.py` | Deja todas las voces en -16 LUFS. |
| `blender/prueba-z-anatomy.py`, `recortar-renombrar.py` | Prueban Z-Anatomy y recortan y renombran estructuras al español. |
| `blender/capas-cuerpo.py` | Exporta el cuerpo por capas según una receta de `listas/`. |
| `blender/organo-*.py`, `arteria.py`, `tejido_*.py`, `tejido-*.py` | Arman el `organo.glb` de cada enfermedad con sus lesiones, animaciones y nivel tejido. |
| `blender/edema.py` | Arma `edema.glb` (hinchazón de piernas del peor caso). |
| `blender/imagen-tarjeta.py`, `aclarar-tarjeta.py` | Renderizan la imagen de cada tarjeta del menú. |
| `blender/modelo-ejemplo.py`, `comun.py` | Modelo ficticio de las pruebas y funciones compartidas. |
| `sesion/contenido-*.py`, `guion-aterosclerosis.py`, `preguntas-glosario-aterosclerosis.py`, `presentaciones.py`, `peor-caso-*.py` | Escriben el contenido de cada enfermedad con sus citas, sin marcarlas como verificadas. |
| `sesion/efectos-*.py`, `mundo-aterosclerosis.py` | Pasan al JSON los efectos y encuadres que salen de Blender. |
| `sesion/listar-citas.py`, `aplicar-verificacion.py`, `publicar.py` | Listas de verificación, paso de lo marcado a los JSON y publicación en el índice. |
| `sesion/recorrido-enfermedad.py`, `captura.py`, `con-servidor.sh`, `lighthouse-flujo.mjs`, `comun.py` | Evidencias: recorridos con Playwright, capturas y Lighthouse. |
| `sesion/qa-*.py`, `escenas.py`, `reducido.py`, `video-historias.py` | Control de calidad (`evidencias/control-calidad/`). |
| `sesion/cerrar.py`, `gen_tasks.py` | Generan `TASKS.md` y cierran sus tareas. |
| `escena-prueba/index.html` | Escena de 20 corazones para medir el equipo de referencia. |
| `plantilla-enfermedad.json`, `plantilla-historias.json` | Plantillas para agregar una enfermedad nueva. |

**Voces:** Python 3.11+, ffmpeg y la voz `es_MX-claude-high` de Piper (unos 60 MB, no está en el repo):

```bash
cd herramientas/voces && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
mkdir -p modelos && cd modelos
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/claude/high/es_MX-claude-high.onnx
curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/claude/high/es_MX-claude-high.onnx.json
cd ../../.. && python3 herramientas/voces/generar-voces.py public/datos/enfermedades/<id>.json public/audio/<id>/
```

**Modelos:** Blender 5.2 LTS completo (trae la compresión Draco) y Z-Anatomy (no está en el repo). Cada script se corre así: `blender -b -P herramientas/blender/<script>.py -- <argumentos>`. El comentario inicial de cada script explica sus argumentos.

## Verificar citas (responsable)

En `verificacion/` hay una lista por enfermedad. Marca con `[x]` cada cita revisada y ejecuta:

```bash
python3 herramientas/sesion/aplicar-verificacion.py verificacion/citas-<id>.md --probar   # muestra qué cambiaría
python3 herramientas/sesion/aplicar-verificacion.py verificacion/citas-<id>.md            # aplica (o --todas)
```

Solo el responsable marca citas (RN-12). Si el contenido cambia, las listas se regeneran con `listar-citas.py`.

## Estado

- **Equipo de referencia:** HP Victus 15 · Intel Core i5-12450H · 16 GB RAM · NVIDIA RTX 3050 Laptop (4 GB) · Windows 64 bits. Escena de prueba y las cuatro enfermedades: **60 fps** en Chrome con el cargador conectado (T-05, T-88).
- **Contenido:** las cuatro enfermedades llegan hasta su peor caso; el responsable verificó todas las citas (commit `974f792`, 2026-12-10).
- **Accesibilidad:** 100 en Lighthouse en las pantallas principales (T-92).
- **Pendiente:** la entrega final (T-101).

## Limitaciones

- Se prueba solo en Chrome de escritorio; los celulares están fuera de alcance.
- La voz es sintética: algunos términos pueden sonar raros (se corrigen con el campo `voz` de cada subtítulo).
- Si el navegador bloquea el sonido automático, la bienvenida se escucha con el botón «Escuchar».
- Muestra un curso típico; no simula casos particulares.

## Documentos del proyecto

[`CONSTITUTION.md`](CONSTITUTION.md) (reglas), [`PROJECT_SPEC.md`](PROJECT_SPEC.md) (qué se construye), [`PLAN.md`](PLAN.md) (cómo) y [`TASKS.md`](TASKS.md) (tareas y evidencia, en `evidencias/`).

## Créditos y licencias

Los recursos de terceros y sus licencias están en la pantalla de créditos de la app y en `public/datos/creditos.json`.
