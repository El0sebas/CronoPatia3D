# CONSTITUTION.md — CronoPatía 3D

> **Etapa SDD:** 1. Constitución  
> **Propósito:** definir reglas y restricciones para el equipo y los agentes de IA.

| Campo | Valor |
|---|---|
| Proyecto | CronoPatía 3D |
| Versión | 1.4 |
| Responsable | Sebastian Madrigal Torres |
| Fecha | 2026-12-08 |
| Estado | Aprobado |

## 1. Propósito y jerarquía

Reglas para construir una aplicación web educativa e inmersiva que muestra en un cuerpo humano 3D, con animación, sonido y un narrador, cómo avanzan enfermedades bien estudiadas (con una guía de práctica clínica vigente o una ficha de la OMS/OPS). Es un **proyecto académico**: la app se publica en Vercel como sitio educativo, sin uso comercial, y el repositorio es público. Aplica a toda persona y a todo agente de IA que participe.

**Jerarquía:** `CONSTITUTION.md` > `PROJECT_SPEC.md` > `PLAN.md` > `TASKS.md`. Si dos documentos se contradicen, manda el de mayor rango hasta que el conflicto se resuelva con §11.

**Qué va en cada documento:** la constitución fija las reglas que respetan el desarrollador y la IA; el spec define qué aplicación se construye y con qué condiciones; el plan decide cómo se construye técnicamente; las tareas dividen el plan en pasos verificables. Ningún documento repite ni contradice a otro: un detalle técnico va en el plan, no en el spec ni aquí.

## 2. Roles

| Rol | Quién | Responsabilidad |
|---|---|---|
| Responsable | Sebastian Madrigal Torres | Aprueba cambios (§11), revisa el código, verifica el contenido médico y aprueba la calidad visual y sonora |
| Agente de IA | Asistente de IA | Escribe código, contenido médico con fuentes, guiones, voces, animaciones y scripts de Blender |

La IA nunca aprueba. Lo que escribe el responsable lo revisa la IA, y esa revisión queda registrada en el commit.

## 3. Tecnologías obligatorias

| Tecnología | Uso |
|---|---|
| TypeScript (`strict: true`) | Lenguaje de desarrollo |
| Three.js (con las extensiones que trae su propio paquete) | Render 3D, animación, cámara y efectos visuales |
| glTF / GLB | Formato de los modelos |
| HTML5 Audio (MP3) y Web Audio API | Narración, sonido ambiental y efectos |
| Vite y Vitest | Desarrollo, compilación y pruebas de la lógica |
| Tipos de Three.js (`@types/three`) | Comprobar con TypeScript el código que usa Three.js (solo al programar; no va dentro de la app) |
| Blender (scripts de Python) | Preparar y animar modelos |

**Herramientas permitidas** (no van dentro de la app): Node.js y npm para ejecutar Vite y Vitest; Python para los scripts de `herramientas/`; Piper TTS y ffmpeg para generar las voces; Lighthouse para revisar la accesibilidad; Playwright para recorrer la app en el navegador en las pruebas, las evidencias y el control de calidad; git para el control de versiones; Vercel (plan Hobby, solo uso no comercial) para publicar el sitio. No se usa ninguna otra dependencia ni herramienta. Para agregar una, se sigue §11.

## 4. Principios de desarrollo

| Principio | Regla | Cómo se comprueba |
|---|---|---|
| Modularidad | Cada módulo de `src/` tiene una sola responsabilidad | La lógica del tiempo, del narrador y de los datos no importa `three` |
| Datos separados | Todo contenido médico vive en JSON, nunca en el código | No hay textos ni tiempos médicos en `src/` (revisión del responsable) |
| Rigor científico | Cada dato médico (descripción, tiempo, rango, síntoma, nivel de síntomas, diagnóstico típico, etapa condicional, estructura, término del glosario, pregunta y su explicación) tiene su propia cita a una fuente fiable: guía de práctica clínica, OMS/OPS, CDC, NIH/NCI, texto universitario o artículo revisado por pares, preferiblemente de los últimos 10 años | La validación del JSON rechaza datos sin cita |
| Respaldo | Cada cita guarda la ubicación (página o sección) y el fragmento de la fuente (≤ 50 palabras, en su idioma original y con una traducción marcada si no está en español) que respalda el dato | El responsable compara el dato con el fragmento y marca la cita como verificada |
| Citación | La fuente se muestra en el panel (cita y enlace). La narración no lee citas, salvo una atribución breve cuando ayuda ("Según la OMS, en esta etapa…") | Revisión del responsable |
| Vigencia | Las fuentes se revisan en cada versión | Fecha `consultada` en cada fuente |
| Manejo de errores | La app nunca queda en blanco: el mensaje dice qué falló, en qué archivo y qué puede hacer el usuario | Casos de prueba de error del spec |
| Accesibilidad | Uso con teclado, subtítulos siempre disponibles, contraste WCAG AA | Criterios de accesibilidad del spec |
| Representación | Imágenes no gráficas (sin sangre ni imágenes crudas); lenguaje que no culpa ni estigmatiza | Aprobación del responsable |
| Pruebas | Cada regla de negocio (RN) del spec que sea lógica de la app tiene una prueba en Vitest; las reglas de proceso (p. ej., quién verifica las citas) se comprueban con una revisión documentada; el 3D y el audio tienen pruebas manuales documentadas | Lista de pruebas en el commit |
| Documentación | Cada módulo y cada script de `herramientas/` tiene una descripción breve en el README | Revisión del responsable |

## 5. Convenciones de programación

- **Idioma:** código, archivos, claves JSON e ids en español, **sin tildes ni ñ** (`anio`, `etapaActual`); también los nodos de los modelos. Las API externas (Three.js, DOM, Web Audio) se usan tal cual.
- **Archivos:** `kebab-case` (`linea-tiempo.ts`, `aterosclerosis-iam.json`).
- **Variables y funciones:** `camelCase`. **Clases, tipos y módulos:** `PascalCase`. **Constantes:** `MAYUSCULAS_CON_GUION`.
- **Comentarios:** explican el *por qué*, no el *qué*.
- **Estructura:** una carpeta por módulo en `src/`. Los datos, modelos y audios se leen en tiempo de ejecución desde `public/`, así que agregarlos no exige cambiar el código. Los scripts que generan voces y modelos van en `herramientas/` y no forman parte de la app.

## 6. Restricciones no negociables

El proyecto **NO** debe:

- Dar diagnósticos, predicciones personales ni recomendaciones de tratamiento.
- Mostrar o narrar datos médicos sin cita o sin la verificación del responsable, salvo en el modo de desarrollo del spec.
- Presentar los tiempos como exactos o una etapa condicional como inevitable: siempre es un curso típico aproximado.
- Usar recursos de terceros (modelos, voces, imágenes, textos) fuera de §7.
- Agregar enfermedades, funciones o dependencias que no estén en `PROJECT_SPEC.md`. Una enfermedad nueva se agrega solo con la ruta que define el spec.

## 7. Licencias

- **Alcance y permitidas:** estas reglas valen para los recursos que van dentro de la app; las herramientas no cuentan (Piper es GPL-3.0, pero esa licencia no se aplica al audio que genera). Se permiten CC0, CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA, MIT, Apache-2.0 y, solo para tipografías, SIL Open Font License 1.1 (OFL), que exige incluir su licencia junto a la fuente. Un recurso ND solo se usa sin modificarlo.
- **Inventario:** cada recurso se registra en `public/datos/creditos.json` con autor, licencia, enlace y cambios hechos, y se muestra en la pantalla de créditos. Un recurso BY-SA modificado conserva su licencia, y un recurso derivado de otro cita a ambos. Los recursos concretos se eligen en el spec.

## 8. Seguridad y privacidad

- **Datos tratados:** solo contenido educativo. No se guarda ningún dato personal.
- **Validaciones obligatorias:** el JSON de cada enfermedad se valida al cargarse según las reglas del spec.
- **Servicios externos:** la app no llama a ninguno. El sitio se aloja en Vercel sin Vercel Analytics ni Speed Insights; la app también funciona sin internet en una copia local, y solo los enlaces a fuentes, que abre el usuario, usan la red. Sin analítica ni cookies.
- **Secretos y credenciales:** no aplica.

## 9. Reglas para el uso de IA

1. Leer `CONSTITUTION.md` y `PROJECT_SPEC.md` antes de implementar.
2. Respetar las tecnologías y restricciones aprobadas; no agregar funcionalidades por iniciativa propia.
3. Pedir aclaraciones ante contradicciones o ante decisiones sobre licencias, dependencias, esquemas JSON o esta constitución.
4. Trabajar en una tarea verificable a la vez y explicar los archivos creados o modificados.
5. No declarar pruebas exitosas sin evidencia: la salida de `vitest run` en el mensaje del commit, o una captura con fecha en `evidencias/` para las pruebas manuales.
6. Informar riesgos, limitaciones y decisiones técnicas.
7. **Contenido médico:** la IA lo escribe solo a partir de texto de fuentes fiables (§4) que haya leído de verdad; un resumen cuenta solo para lo que dice el resumen. Guarda en cada cita la ubicación, el fragmento y la fecha de consulta. Nunca inventa un dato, una cita ni un fragmento; si no encuentra respaldo, no escribe el dato y lo informa. Nunca marca una cita como verificada.
8. Marcar el trabajo hecho por IA en el commit.

## 10. Control de versiones

- **Repositorio:** https://github.com/El0sebas/CronoPatia3D.git (público).
- **Ramas y commits:** todo se sube directo a `main`, sin ramas por tarea ni PR (es una sola persona); commits `T-XX: descripción breve en español`, o un título descriptivo en español cuando el cambio no pertenece a una tarea.
- **Subir a `main`:** solo con `vitest run` y `npm run build` pasando y la evidencia de la tarea. Cada subida publica el sitio en Vercel; el responsable revisa el avance en local o en el sitio y pide los cambios necesarios.
- **Binarios:** máximo 10 MB por archivo GLB o MP3; un archivo mayor se optimiza antes de subirlo.

## 11. Gestión de cambios

1. Registrar el cambio en la tabla. 2. Justificarlo. 3. Evaluar su impacto en el spec, el plan y las pruebas. 4. Obtener la aprobación del responsable. 5. Actualizar los archivos afectados. **Versiones:** cada mejora aprobada sube la versión (1.1, 1.2…).

| Versión | Fecha | Cambio | Aprobó |
|---|---|---|---|
| 1.0 | 2026-12-03 | Versión inicial | Sebastian Madrigal Torres |
| 1.1 | 2026-12-06 | Mejora: roles, jerarquía y qué va en cada documento, licencias, contenido médico escrito por la IA con cita por dato, voces sintéticas, repositorio privado | Sebastian Madrigal Torres |
| 1.2 | 2026-12-06 | Mejora: Node.js, npm, Python y git como herramientas permitidas; pruebas de Vitest solo para reglas que son lógica de la app | Sebastian Madrigal Torres |
| 1.3 | 2026-12-06 | Mejora: `@types/three` como dependencia de desarrollo | Sebastian Madrigal Torres |
| 1.4 | 2026-12-08 | Mejora: repositorio público (todas las licencias de §7 permiten redistribuir). Ajuste del 2026-12-09, sin cambio de versión por decisión del responsable: OFL 1.1 permitida solo para tipografías; se quita la mención al equipo de presentación (§8: la copia local funciona sin internet); y, en la revisión de coherencia del 2026-12-09: sin «para presentar en clase» (§1), Playwright como herramienta de pruebas (§3), títulos descriptivos para cambios fuera de una tarea (§10) y el checklist referido al spec 1.2 (§12) | Sebastian Madrigal Torres |

## 12. Checklist de aprobación

- [x] Tecnologías, principios, convenciones, restricciones, seguridad y licencias documentados.
- [x] Roles asignados, recursos elegidos y coherencia con `PROJECT_SPEC.md` v1.2 verificada.
- [x] `creditos.json` creado (T-06 de `TASKS.md`).
- [x] Constitución firmada por el responsable:

| Nombre | Rol | Fecha | Decisión |
|---|---|---|---|
| Sebastian Madrigal Torres | Responsable | 2026-12-08 | Aprobada (registrada por la IA a pedido del responsable) |
