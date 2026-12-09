# TASKS.md — CronoPatía 3D

> **Etapa SDD:** planificación de tareas e implementación  
> **Propósito:** dividir el plan en tareas pequeñas, ordenadas y verificables.

| Campo | Valor |
|---|---|
| Proyecto | CronoPatía 3D |
| Versión | 1.0 |
| Responsable | Sebastian Madrigal Torres |
| Fecha | 2026-12-06 |

## 1. Objetivo

Convertir `PLAN.md` en 101 tareas pequeñas y verificables. Primero se construye y prueba toda la lógica sin 3D; luego lo que se ve y se oye, con una enfermedad de ejemplo ficticia; después el contenido real, empezando por la prueba vertical de aterosclerosis; y al final la verificación y la entrega.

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

## 4. Fase 1 — Preparación

### T-01 — Proyecto base

- **Objetivo:** Crear el proyecto con Vite, TypeScript (`strict: true`), Three.js y Vitest, con la estructura de carpetas del plan.
- **Requisitos relacionados:** C§3, C§5, P§3, P§5
- **Archivos afectados:** `package.json`, `index.html`, `tsconfig.json`, `src/`, `public/`, `herramientas/`, `pruebas/`
- **Dependencias:** Constitución firmada (C§12)
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Instalar las versiones de P§3, incluido `@types/three`, y fijarlas en `package.json`.
- [ ] Fijar Node.js 22 en `engines` (lo usa Vercel).
- [ ] Activar `strict: true`.
- [ ] Crear las carpetas de P§5.
- [ ] Agregar una prueba de ejemplo.

**Criterio de finalización:** `npm run dev` abre una página vacía sin errores y `vitest run` pasa.

**Evidencia:** Salida de `vitest run` en el commit y captura con fecha en `evidencias/`.

### T-02 — Conectar el repositorio a Vercel

- **Objetivo:** Publicar el sitio automáticamente desde GitHub.
- **Requisitos relacionados:** RNF-05, C§3, C§10, P§7.5
- **Archivos afectados:** Proyecto en Vercel (fuera del repositorio)
- **Dependencias:** T-01
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Entrar a Vercel con la cuenta de GitHub, en el plan Hobby.
- [ ] Importar `El0sebas/CronoPatia3D` con el preset de Vite (`npm run build`, salida `dist/`).
- [ ] No activar Vercel Analytics ni Speed Insights.
- [ ] Pasar la dirección del sitio a la IA para el README.

**Criterio de finalización:** La dirección de Vercel muestra la página vacía de T-01, y una subida nueva a `main` se publica sola.

**Evidencia:** Dirección del sitio y captura en `evidencias/`.

### T-03 — README inicial

- **Objetivo:** Escribir el README de partida.
- **Requisitos relacionados:** C§4, spec §2
- **Archivos afectados:** `README.md`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Describir el proyecto y anotar la dirección del sitio en Vercel.
- [ ] Explicar cómo ver el avance en local: `npm install` y `npm run dev` (P§7.5).
- [ ] Agregar una sección por módulo (vacía por ahora).
- [ ] Dejar espacio para la fecha de presentación y el equipo de referencia.

**Criterio de finalización:** El README tiene esas secciones.

**Evidencia:** Commit con el README.

### T-04 — Decodificador Draco

- **Objetivo:** Servir el decodificador Draco sin internet.
- **Requisitos relacionados:** RNF-05, P§5
- **Archivos afectados:** `public/decodificadores/`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Copiar el decodificador desde el paquete de Three.js.
- [ ] Cargar un GLB de prueba comprimido con Draco.

**Criterio de finalización:** El GLB de prueba carga con el wifi apagado.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-05 — Medir el equipo de referencia

- **Objetivo:** Conocer los fps del portátil de la presentación.
- **Requisitos relacionados:** RNF-01, P§13
- **Archivos afectados:** `README.md`
- **Dependencias:** T-04
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Abrir la escena de prueba que entrega la IA, con el cargador conectado.
- [ ] Medir los fps con el medidor de Chrome.
- [ ] Anotar las especificaciones y los fps en el README.

**Criterio de finalización:** El README tiene las especificaciones y los fps, y se decide si los presupuestos de tamaño se mantienen.

**Evidencia:** Captura del medidor de fps y commit del README.

### T-06 — Créditos iniciales

- **Objetivo:** Registrar los recursos de terceros elegidos.
- **Requisitos relacionados:** RF-09, C§7, spec §5
- **Archivos afectados:** `public/datos/creditos.json`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Registrar Z-Anatomy, BodyParts3D y la voz de Piper con autor, licencia, enlace y cambios.
- [ ] Registrar también Three.js (MIT) y su decodificador Draco (Apache-2.0), que van dentro de la app.

**Criterio de finalización:** Los cinco recursos están registrados.

**Evidencia:** Commit con `creditos.json`.

### T-07 — Prueba de Piper

- **Objetivo:** Dejar listas las herramientas de voz.
- **Requisitos relacionados:** RN-13, P§6 (módulo 8)
- **Archivos afectados:** `herramientas/voces/`, `README.md`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Instalar Piper con la voz `es_MX-claude-high` y ffmpeg.
- [ ] Generar una frase de prueba y convertirla a MP3.
- [ ] Explicar la instalación en el README.

**Criterio de finalización:** Existe un MP3 de prueba que se escucha bien.

**Evidencia:** MP3 de prueba y commit.

### T-08 — Prueba técnica de Z-Anatomy

- **Objetivo:** Comprobar que se puede procesar Z-Anatomy con Blender por script.
- **Requisitos relacionados:** Spec §5, P§13
- **Archivos afectados:** `herramientas/blender/`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Descargar Z-Anatomy.
- [ ] Abrirlo con Blender 5.2 LTS por script.
- [ ] Exportar un GLB con algunas estructuras.

**Criterio de finalización:** Existe el GLB de prueba; o, si no se puede en la nube, el responsable tiene el script y las instrucciones para su computador.

**Evidencia:** Captura del GLB en el visor o el script entregado.

### T-09 — Plantilla de enfermedad

- **Objetivo:** Crear el punto de partida de la ruta de nuevas enfermedades.
- **Requisitos relacionados:** Spec §16, P§6 (módulo 8)
- **Archivos afectados:** `herramientas/plantilla-enfermedad.json`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Incluir todos los campos de P§8.
- [ ] Explicar qué va en cada campo.

**Criterio de finalización:** La plantilla tiene todos los campos y sus explicaciones.

**Evidencia:** Commit con la plantilla.

## 5. Fase 2 — Desarrollo del núcleo

**Datos**

### T-10 — Tipos de las entidades

- **Objetivo:** Definir en TypeScript todas las entidades.
- **Requisitos relacionados:** Spec §7, P§8
- **Archivos afectados:** `src/datos/`
- **Dependencias:** T-01
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Escribir los tipos de las entidades del spec §7.
- [ ] Incluir los campos técnicos de P§8.

**Criterio de finalización:** El proyecto compila sin errores con los tipos.

**Evidencia:** Salida de la compilación.

### T-11 — Enfermedad de ejemplo ficticia

- **Objetivo:** Tener datos y un modelo de prueba que usen todo.
- **Requisitos relacionados:** C§9.7, P§11
- **Archivos afectados:** `pruebas/ejemplo/`, `herramientas/blender/`
- **Dependencias:** T-08, T-10
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Escribir una enfermedad inventada marcada "[EJEMPLO — no es contenido médico]".
- [ ] Usar todos los tipos de efecto y sonido.
- [ ] Crear con un script de Blender un GLB sencillo (dos nodos, un morph, un clip y un camino).

**Criterio de finalización:** La enfermedad de ejemplo está en `pruebas/` (no en `public/`) y su GLB carga.

**Evidencia:** Commit y captura del GLB.

### T-12 — Cargador

- **Objetivo:** Leer el índice, la enfermedad y los catálogos.
- **Requisitos relacionados:** RF-01, spec §13
- **Archivos afectados:** `src/datos/`
- **Dependencias:** T-10, T-11
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Leer `indice.json`.
- [ ] Leer la enfermedad, `estructuras.json` y `glosario.json`, informando el progreso.
- [ ] Manejar un archivo que falta o está mal escrito.
- [ ] Escribir sus pruebas.

**Criterio de finalización:** Carga la enfermedad de ejemplo; ante un archivo roto devuelve "No se pudo cargar la enfermedad" con el detalle.

**Evidencia:** Salida de `vitest run` en el commit.

### T-13 — Validador: campos obligatorios

- **Objetivo:** Detectar datos faltantes.
- **Requisitos relacionados:** Spec §13
- **Archivos afectados:** `src/datos/`, `pruebas/`
- **Dependencias:** T-12
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Comprobar los campos obligatorios de cada entidad.
- [ ] Probar con copias rotas del ejemplo.

**Criterio de finalización:** Un dato faltante produce un error con el elemento y el campo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-14 — Validador: reglas de tiempo

- **Objetivo:** Detectar tiempos incoherentes.
- **Requisitos relacionados:** RN-01, RN-03, spec §8, CP-12
- **Archivos afectados:** `src/datos/`, `pruebas/`
- **Dependencias:** T-13
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Rechazar huecos, solapes y etapas fuera de su fase.
- [ ] Rechazar momentos fuera de su fase, fases sin velocidades y unidades inválidas.

**Criterio de finalización:** Cada caso inválido se rechaza con la regla incumplida.

**Evidencia:** Salida de `vitest run` en el commit.

### T-15 — Validador: citas y versiones

- **Objetivo:** Exigir citas y su verificación según la versión.
- **Requisitos relacionados:** RN-02, RF-11, CP-07
- **Archivos afectados:** `src/datos/`, `pruebas/`
- **Dependencias:** T-13
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Exigir una cita por cada dato médico de RN-02.
- [ ] En la versión de presentación, rechazar citas sin `verificada`.
- [ ] En la de desarrollo, aceptarlas.

**Criterio de finalización:** Un síntoma sin cita se rechaza; una cita sin verificar se acepta en desarrollo y se rechaza en presentación.

**Evidencia:** Salida de `vitest run` en el commit.

### T-16 — Validador: referencias y rangos

- **Objetivo:** Detectar referencias rotas y valores fuera de rango.
- **Requisitos relacionados:** Spec §13, P§8
- **Archivos afectados:** `src/datos/`, `pruebas/`
- **Dependencias:** T-13
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Comprobar referencias a estructuras, efectos, sonidos, etapas, opciones y niveles.
- [ ] Comprobar rangos de 0 a 1 y de los sonidos.
- [ ] Rechazar encuadres en niveles no disponibles.

**Criterio de finalización:** Cada referencia rota o valor fuera de rango se rechaza con el elemento.

**Evidencia:** Salida de `vitest run` en el commit.

### T-17 — Validador: límites de contenido

- **Objetivo:** Hacer cumplir los límites de texto y de preguntas.
- **Requisitos relacionados:** RF-08, RF-14, RF-15, RN-10, RN-14
- **Archivos afectados:** `src/datos/`, `pruebas/`
- **Dependencias:** T-13
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Descripción ≤ 65 palabras, explicación ≤ 30, definición ≤ 25 y narración ≤ 30 s.
- [ ] Máximo una pregunta por etapa y ninguna en la primera.
- [ ] Diagnóstico como rango.

**Criterio de finalización:** Cada exceso se rechaza con el elemento y el límite.

**Evidencia:** Salida de `vitest run` en el commit.

### T-18 — Prueba de datos reales

- **Objetivo:** Validar todos los JSON de la app con una sola prueba.
- **Requisitos relacionados:** P§11, spec §16
- **Archivos afectados:** `pruebas/`
- **Dependencias:** T-14, T-15, T-16, T-17
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Escribir una prueba que valide todo `public/datos/`.
- [ ] Documentarla como comando de validación de la ruta de nuevas enfermedades.

**Criterio de finalización:** La prueba pasa con datos válidos y falla con uno roto.

**Evidencia:** Salida de `vitest run` en el commit.

**Estado y línea de tiempo**

### T-19 — Estado central

- **Objetivo:** Crear el tablón que todos leen.
- **Requisitos relacionados:** P§4, P§6 (módulo 7)
- **Archivos afectados:** `src/estado.ts`, `pruebas/`
- **Dependencias:** T-10
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Guardar el estado de P§4.
- [ ] Ofrecer funciones con nombre para cambiarlo.
- [ ] Avisar a los suscritos.

**Criterio de finalización:** Un cambio avisa a los suscritos y nada más lo cambia por fuera.

**Evidencia:** Salida de `vitest run` en el commit.

### T-20 — Fases, unidades y cursor

- **Objetivo:** Convertir tiempos y posiciones del cursor.
- **Requisitos relacionados:** Spec §8, RF-04
- **Archivos afectados:** `src/linea-tiempo/`, `pruebas/`
- **Dependencias:** T-19
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Convertir cada unidad a segundos simulados (mes = 30,44 días; año = 365,25 días).
- [ ] Convertir entre tiempo y cursor, con un tramo del mismo ancho por fase.

**Criterio de finalización:** Las conversiones de ida y vuelta dan el mismo valor.

**Evidencia:** Salida de `vitest run` en el commit.

### T-21 — Reloj: estados y acciones

- **Objetivo:** Implementar el comportamiento del reloj.
- **Requisitos relacionados:** Spec §9, RF-04, CP-16
- **Archivos afectados:** `src/linea-tiempo/`, `pruebas/`
- **Dependencias:** T-20
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Implementar los siete estados.
- [ ] Implementar cada evento de la tabla de §9 del spec.
- [ ] Limitar el paso a 100 ms por fotograma.

**Criterio de finalización:** Cada evento de §9 del spec tiene una prueba que pasa.

**Evidencia:** Salida de `vitest run` en el commit.

### T-22 — Velocidades y cambio de fase

- **Objetivo:** Aplicar las velocidades y detener el reloj en los límites de fase.
- **Requisitos relacionados:** RF-05, RN-03, RN-04, CA-02, CP-03, CP-09
- **Archivos afectados:** `src/linea-tiempo/`, `pruebas/`
- **Dependencias:** T-21
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Usar la velocidad inicial al entrar en una fase.
- [ ] Detener el reloj en el límite al reproducir, pero no al saltar.

**Criterio de finalización:** A 1 año/s, una fase de 55 años dura 55 s ± 2 %.

**Evidencia:** Salida de `vitest run` en el commit.

### T-23 — Etapa actual e interpolación

- **Objetivo:** Calcular el estado visual y sonoro del momento.
- **Requisitos relacionados:** Spec §8, CA-10
- **Archivos afectados:** `src/linea-tiempo/`, `pruebas/`
- **Dependencias:** T-21
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Encontrar la etapa y su fracción.
- [ ] Interpolar desde los valores `inicial`.

**Criterio de finalización:** A mitad de etapa, cada valor es el promedio entre el anterior y el suyo (± 1 %).

**Evidencia:** Salida de `vitest run` en el commit.

### T-24 — Datos del medidor

- **Objetivo:** Preparar los tramos del medidor de síntomas.
- **Requisitos relacionados:** RF-12, RN-11, RN-14
- **Archivos afectados:** `src/linea-tiempo/`, `pruebas/`
- **Dependencias:** T-23
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Calcular los tramos por nivel de síntomas.
- [ ] Calcular el rango de diagnóstico y las etapas condicionales.

**Criterio de finalización:** Con la enfermedad de ejemplo, los tramos y el rango salen correctos.

**Evidencia:** Salida de `vitest run` en el commit.

**Narrador y preguntas**

### T-25 — Lista de pendientes

- **Objetivo:** Decidir qué se activa y cuándo.
- **Requisitos relacionados:** RN-06, RN-07, RN-08, CA-04, CP-10
- **Archivos afectados:** `src/narrador/`, `pruebas/`
- **Dependencias:** T-21
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Activar en orden: fase → pregunta → narración.
- [ ] Recalcular lo pendiente al saltar o reiniciar.
- [ ] Implementar "repetir".

**Criterio de finalización:** A la velocidad máxima, cada narración se activa una sola vez, en orden y en su momento exacto.

**Evidencia:** Salida de `vitest run` en el commit.

### T-26 — Eventos sonoros

- **Objetivo:** Activar efectos sin detener el reloj.
- **Requisitos relacionados:** RF-10
- **Archivos afectados:** `src/narrador/`, `pruebas/`
- **Dependencias:** T-25
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Activar los eventos sonoros sin detener el reloj.
- [ ] Si varios coinciden, entregar solo el de mayor intensidad.

**Criterio de finalización:** Dos eventos en el mismo fotograma entregan solo el más fuerte.

**Evidencia:** Salida de `vitest run` en el commit.

### T-27 — Reproductor de narración

- **Objetivo:** Reproducir las narraciones de forma segura.
- **Requisitos relacionados:** RF-07, spec §13, CP-14
- **Archivos afectados:** `src/narrador/`
- **Dependencias:** T-25
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Precargar los audios.
- [ ] Avisar al terminar.
- [ ] Cortar el audio si no termina 5 s después de su duración.
- [ ] Si falla, dejar seguir subtítulos y reloj.

**Criterio de finalización:** Con un audio cortado, el reloj sigue a los 5 s.

**Evidencia:** Salida de `vitest run` en el commit y captura con fecha en `evidencias/`.

### T-28 — Subtítulos

- **Objetivo:** Mostrar el texto sincronizado con la voz.
- **Requisitos relacionados:** RN-09, CA-05, CP-06
- **Archivos afectados:** `src/narrador/`, `pruebas/`
- **Dependencias:** T-27
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Mostrar el segmento según el tiempo del audio.
- [ ] Con el narrador apagado, usar un temporizador con la misma duración, sin que el reloj espere.

**Criterio de finalización:** Los subtítulos cambian en sus tiempos (± 250 ms) con y sin narrador.

**Evidencia:** Salida de `vitest run` en el commit.

### T-29 — Lógica de preguntas

- **Objetivo:** Implementar el modo preguntas de predicción.
- **Requisitos relacionados:** RF-14, CA-23
- **Archivos afectados:** `src/narrador/`, `pruebas/`
- **Dependencias:** T-25
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Abrir la pregunta al inicio de su etapa si el modo está activo.
- [ ] Retener el panel en la etapa anterior.
- [ ] Registrar la respuesta y mostrar la explicación.
- [ ] Tratar Omitir, Esc y apagar el modo como omitir.

**Criterio de finalización:** Con el modo apagado no aparece ninguna pregunta; con el modo activo, cada una aparece una vez.

**Evidencia:** Salida de `vitest run` en el commit.

## 6. Fase 3 — Interfaz e integración

**Escena 3D**

### T-30 — Arranque y bucle mínimo

- **Objetivo:** Ver algo en pantalla con el bucle por fotograma.
- **Requisitos relacionados:** P§7.1, P§7.3
- **Archivos afectados:** `src/principal.ts`
- **Dependencias:** T-19
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Crear el bucle por fotograma con el paso limitado.
- [ ] Mostrar un cubo de prueba sobre el fondo azul oscuro.

**Criterio de finalización:** El cubo gira sin errores en la consola.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-31 — Visor

- **Objetivo:** Preparar renderizador, luz y cámara.
- **Requisitos relacionados:** RF-02, RNF-06
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-30
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Crear el renderizador y la luz de entorno común.
- [ ] Crear la cámara con `OrbitControls`.

**Criterio de finalización:** El GLB de prueba se ve iluminado y se rota, acerca y desplaza con ratón y panel táctil.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-32 — Carga de modelos

- **Objetivo:** Cargar y liberar modelos por nivel y capa.
- **Requisitos relacionados:** RF-01, RF-02, CP-15
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-31, T-04
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Cargar los GLB con Draco, informando el progreso.
- [ ] Organizarlos por nivel y capa.
- [ ] Liberar geometrías y texturas al cambiar de enfermedad.

**Criterio de finalización:** Tras cambiar 5 veces de enfermedad, la memoria se mantiene estable.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-33 — Capas

- **Objetivo:** Mostrar u ocultar capas.
- **Requisitos relacionados:** RF-03, CA-09, CP-11
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-32
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Mostrar u ocultar cada capa.
- [ ] Volver semitransparente la que tapa una estructura resaltada.

**Criterio de finalización:** CP-11 se cumple.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-34 — Selección de estructuras

- **Objetivo:** Identificar partes del cuerpo con un clic.
- **Requisitos relacionados:** RF-03, CA-09
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-32
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Detectar la estructura bajo el cursor.
- [ ] Mostrar su nombre y descripción del catálogo.

**Criterio de finalización:** El clic en una estructura muestra su etiqueta.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-35 — Cámara entre niveles

- **Objetivo:** Viajar entre cuerpo, órgano y tejido.
- **Requisitos relacionados:** RF-02, CA-08, CP-02
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-32
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Viajar al encuadre en ≤ 1,5 s con fundido si cambia el modelo.
- [ ] Implementar "Volver" y subir solo si el nivel no está disponible.
- [ ] Sin animación con `prefers-reduced-motion`.

**Criterio de finalización:** CP-02 y CA-08 se cumplen.

**Evidencia:** Video corto.

### T-36 — Efectos simples

- **Objetivo:** Aplicar deformaciones, opacidad, color y escala.
- **Requisitos relacionados:** Spec §8, CA-10
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-23, T-32
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Aplicar cada efecto según el estado interpolado.
- [ ] Probar con la enfermedad de ejemplo.

**Criterio de finalización:** Cada efecto sigue al estado al mover el cursor.

**Evidencia:** Video corto.

### T-37 — Efecto de animación

- **Objetivo:** Reproducir clips de Blender.
- **Requisitos relacionados:** Spec §8, CA-10
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-36
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Un clip no cíclico avanza con la etapa.
- [ ] Un clip cíclico se repite a su frecuencia, fija o tomada de un sonido.

**Criterio de finalización:** Ambos tipos de clip funcionan con el ejemplo.

**Evidencia:** Video corto.

### T-38 — Partículas

- **Objetivo:** Mover partículas por un trayecto.
- **Requisitos relacionados:** Spec §8, CA-10
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-36
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Leer la cadena de puntos vacíos del GLB.
- [ ] Mover partículas instanciadas por ella.
- [ ] Ligar la densidad al estado y la velocidad a un número o a un sonido.

**Criterio de finalización:** Las partículas siguen su trayecto y cambian de densidad con la etapa.

**Evidencia:** Video corto.

### T-39 — Resaltado

- **Objetivo:** Marcar las estructuras afectadas.
- **Requisitos relacionados:** RF-06, CA-09
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-32
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Aplicar color emisivo y contorno cian.
- [ ] Permitir desactivarlo.

**Criterio de finalización:** Las estructuras de la etapa se ven resaltadas y se pueden quitar.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-40 — Niveles de calidad

- **Objetivo:** Implementar calidad alta, básica y la bajada automática.
- **Requisitos relacionados:** RNF-01, CP-20
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-39
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Armar la calidad alta con `EffectComposer` (contorno, bloom, oclusión ambiental y profundidad de campo en tejido).
- [ ] Calidad básica: solo contorno.
- [ ] Bajar sola a básica tras 3 s por debajo de 30 fps; la elección manual desactiva el cambio automático.

**Criterio de finalización:** CP-20 se cumple.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-41 — Vista comparada

- **Objetivo:** Mostrar sano y enfermo lado a lado.
- **Requisitos relacionados:** RF-13, CA-22, CP-25
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-40
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Dibujar dos vistas con la misma cámara.
- [ ] "Sano" usa los valores iniciales y "Enfermo" el estado actual.
- [ ] Calidad básica mientras está activa.

**Criterio de finalización:** CP-25 se cumple.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-42 — Encuadres de narración

- **Objetivo:** Mover la cámara según la narración.
- **Requisitos relacionados:** RF-07, CA-05
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-35, T-25
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Ir al nivel y encuadre de la narración.
- [ ] Devolver el control si el usuario mueve la cámara.
- [ ] Quedarse donde está al terminar.

**Criterio de finalización:** El encuadre se aplica y el usuario puede retomar el control.

**Evidencia:** Video corto.

### T-43 — Errores de la escena

- **Objetivo:** Responder a modelos que fallan y a problemas de WebGL.
- **Requisitos relacionados:** Spec §13, CP-13
- **Archivos afectados:** `src/escena/`
- **Dependencias:** T-32
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Mostrar el nombre del modelo y "Vista no disponible" en ese nivel.
- [ ] Mensaje sin WebGL y botón "Recargar vista" si se pierde el contexto.

**Criterio de finalización:** CP-13 se cumple.

**Evidencia:** Captura con fecha en `evidencias/`.

**Sonido**

### T-44 — Mezclador

- **Objetivo:** Crear el grafo de Web Audio.
- **Requisitos relacionados:** RF-10, spec §13
- **Archivos afectados:** `src/sonido/`
- **Dependencias:** T-30
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Activarlo con el primer clic o Enter.
- [ ] Crear volumen general, ambiente y efectos.
- [ ] Si Web Audio no está disponible, que todo lo demás siga.

**Criterio de finalización:** El mezclador funciona y su ausencia no rompe la app.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-45 — Sintetizadores

- **Objetivo:** Generar los cinco sonidos.
- **Requisitos relacionados:** RF-10, RNF-06
- **Archivos afectados:** `src/sonido/`
- **Dependencias:** T-44
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Latido, flujo, respiración, impacto y zumbido con sus parámetros.
- [ ] Efectos ≥ 6 dB por debajo del máximo y con una entrada de ≥ 50 ms.

**Criterio de finalización:** Cada sonido suena y responde a sus parámetros.

**Evidencia:** Grabación corta.

### T-46 — Ambiente por nivel y etapa

- **Objetivo:** Hacer que el ambiente siga a la historia.
- **Requisitos relacionados:** RF-10, spec §9, CA-18, CP-19
- **Archivos afectados:** `src/sonido/`
- **Dependencias:** T-45, T-23
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Cambiar el ambiente con el nivel en ≤ 1,5 s.
- [ ] Seguir el estado sonoro.
- [ ] Bajar 12 dB durante la narración.
- [ ] Detenerse solo en la pausa del usuario.

**Criterio de finalización:** CP-19 y CA-18 se cumplen.

**Evidencia:** Video corto con sonido.

### T-47 — Ritmo compartido

- **Objetivo:** Sincronizar el latido visual y el sonoro.
- **Requisitos relacionados:** Spec §8, CA-10, CP-18
- **Archivos afectados:** `src/sonido/`, `src/escena/`
- **Dependencias:** T-46, T-37
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Dar a la escena el tiempo del latido y del flujo.
- [ ] Comprobar la sincronía cuando cambia el ritmo.

**Criterio de finalización:** El latido visual y el sonoro coinciden en ± 100 ms.

**Evidencia:** Video corto con sonido.

**Interfaz**

### T-48 — Pantalla de inicio

- **Objetivo:** Mostrar el menú de enfermedades.
- **Requisitos relacionados:** RF-01, RN-05, spec §10
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-12
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Aviso educativo y tarjetas con imagen y resumen.
- [ ] Casilla "Modo preguntas" y botón "Créditos".

**Criterio de finalización:** La pantalla de inicio muestra todo lo anterior con la enfermedad de ejemplo.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-49 — Carga y errores en pantalla

- **Objetivo:** Mostrar el progreso y los errores.
- **Requisitos relacionados:** RF-01, spec §13
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Barra de progreso.
- [ ] "La carga está tardando" y Cancelar a los 10 s.
- [ ] Mensajes de error de §13 legibles.

**Criterio de finalización:** Cada situación de §13 muestra su mensaje.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-50 — Controles de tiempo

- **Objetivo:** Controlar la reproducción.
- **Requisitos relacionados:** RF-04, RF-05, RN-04, CA-03, CA-12
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-22, T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Reproducir, pausar, reiniciar y etapa anterior/siguiente.
- [ ] Cursor por tramos con su unidad y selector de velocidad.
- [ ] Tiempo de la fase y aviso de cambio de escala.

**Criterio de finalización:** Al soltar el cursor, el 3D, el panel y el medidor se actualizan en < 200 ms.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-51 — Medidor en pantalla

- **Objetivo:** Mostrar los síntomas a lo largo del tiempo.
- **Requisitos relacionados:** RF-12, RN-11, CA-21, CP-24
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-24, T-50
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Barra con color y texto bajo el cursor.
- [ ] "Sin síntomas: la persona no nota nada" y marca de diagnóstico sobre su rango.
- [ ] Etapas condicionales marcadas.

**Criterio de finalización:** CP-24 se cumple con la enfermedad de ejemplo.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-52 — Panel de información

- **Objetivo:** Explicar la etapa actual.
- **Requisitos relacionados:** RF-08, RN-11, CA-06
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Nombre, descripción, rango, síntomas, "Puede ocurrir" y fuentes con enlace.
- [ ] Mostrar la etapa anterior mientras hay una pregunta abierta.

**Criterio de finalización:** El panel cambia con la etapa y no adelanta respuestas.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-53 — Glosario

- **Objetivo:** Explicar los términos difíciles.
- **Requisitos relacionados:** RF-15, CA-24, CP-27
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-52
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Subrayar la primera aparición de cada término y sus variantes.
- [ ] Abrir definición y fuente con ratón o Tab.
- [ ] Escribir pruebas de la búsqueda de términos.

**Criterio de finalización:** CP-27 se cumple.

**Evidencia:** Salida de `vitest run` en el commit y captura con fecha en `evidencias/`.

### T-54 — Controles del narrador

- **Objetivo:** Controlar la narración y ver los subtítulos.
- **Requisitos relacionados:** RF-07, RNF-03, CP-04, CP-05
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-28, T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Activar, saltar, repetir (desactivado sin narración anterior) y volumen.
- [ ] Subtítulos de ≥ 28 px.

**Criterio de finalización:** CP-04 y CP-05 se cumplen.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-55 — Ventana de pregunta

- **Objetivo:** Responder preguntas con ratón o teclado.
- **Requisitos relacionados:** RF-14, CA-23, CP-26
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-29, T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Retener el foco.
- [ ] 1/2/3 eligen y Esc omite.
- [ ] Marcar la correcta y mostrar la explicación.

**Criterio de finalización:** CP-26 se cumple.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-56 — Controles laterales

- **Objetivo:** Reunir las opciones de la vista.
- **Requisitos relacionados:** RF-03, RF-06, RF-10, RF-13, RF-14, RNF-01
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Capas, vista comparada y modo preguntas.
- [ ] Volumen y silencio del ambiente.
- [ ] Calidad y resaltado.

**Criterio de finalización:** Cada control cambia lo que corresponde.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-57 — Teclado y pantalla completa

- **Objetivo:** Usar toda la app sin ratón.
- **Requisitos relacionados:** RNF-03, RNF-05, CA-07
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-50, T-54, T-55, T-56
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Aplicar el mapa de teclas de §10 del spec.
- [ ] Foco siempre visible.
- [ ] F activa la pantalla completa.

**Criterio de finalización:** CA-07 se cumple.

**Evidencia:** Video corto usando solo el teclado.

### T-58 — Accesibilidad

- **Objetivo:** Cumplir RNF-03.
- **Requisitos relacionados:** RNF-03, CA-16
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-57
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Región `aria-live` para etapa, subtítulos y preguntas.
- [ ] `aria-label` del lienzo y panel ≥ 18 px.
- [ ] Contraste AA y reducción de movimiento.

**Criterio de finalización:** Lighthouse no muestra errores críticos con la enfermedad de ejemplo.

**Evidencia:** Informe de Lighthouse.

### T-59 — Avisos permanentes

- **Objetivo:** Mostrar siempre los avisos obligatorios.
- **Requisitos relacionados:** RN-05, RF-11, CA-13, CP-08
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-48, T-15
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] "Material educativo…" y "Curso típico" siempre visibles.
- [ ] Franja "Contenido sin verificar" solo en la versión de desarrollo.

**Criterio de finalización:** CP-08 se cumple.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-60 — Pantalla de créditos

- **Objetivo:** Mostrar los recursos y sus licencias.
- **Requisitos relacionados:** RF-09, CA-13
- **Archivos afectados:** `src/interfaz/`
- **Dependencias:** T-06, T-48
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Mostrar cada recurso de `creditos.json` con autor, licencia y enlace.

**Criterio de finalización:** Todos los recursos aparecen.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-61 — Integración completa

- **Objetivo:** Conectar todos los módulos en el bucle.
- **Requisitos relacionados:** P§7, spec §9, CP-15, CP-16
- **Archivos afectados:** `src/principal.ts`
- **Dependencias:** T-30 a T-60
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Seguir los siete pasos de P§7.3.
- [ ] Pausar al ocultar la pestaña.
- [ ] Cancelar y liberar todo al cambiar de enfermedad.

**Criterio de finalización:** La enfermedad de ejemplo se recorre de principio a fin sin errores y CP-15 y CP-16 se cumplen.

**Evidencia:** Video corto del recorrido completo.

## 7. Fase 4 — Contenido y enfermedades

**Herramientas de producción**

### T-62 — Script de voces

- **Objetivo:** Generar narraciones con subtítulos exactos.
- **Requisitos relacionados:** RN-13, P§6 (módulo 8)
- **Archivos afectados:** `herramientas/voces/`
- **Dependencias:** T-07
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Generar cada segmento desde `voz` (o `texto`).
- [ ] Unirlos con 0,25 s de silencio y escribir `desde` y `hasta` en el JSON.
- [ ] Producir el MP3.

**Criterio de finalización:** Con la narración de ejemplo, los tiempos del JSON coinciden con el MP3.

**Evidencia:** MP3 y JSON generados.

### T-63 — Script de Blender: recorte y renombrado

- **Objetivo:** Preparar los nodos de Z-Anatomy.
- **Requisitos relacionados:** C§5, P§6 (módulo 8)
- **Archivos afectados:** `herramientas/blender/`
- **Dependencias:** T-08
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Recortar Z-Anatomy a una lista de estructuras.
- [ ] Renombrar los nodos al español sin tildes.
- [ ] Guardar `nombreOriginal`.

**Criterio de finalización:** El GLB de prueba tiene los nodos renombrados.

**Evidencia:** Lista de nodos.

### T-64 — Script de Blender: capas y exportación

- **Objetivo:** Exportar los modelos dentro de los límites.
- **Requisitos relacionados:** RNF-05, C§10, P§8
- **Archivos afectados:** `herramientas/blender/`
- **Dependencias:** T-63
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Dividir el cuerpo en un GLB por capa.
- [ ] Exportar con Draco.
- [ ] Comprobar que cada GLB pesa ≤ 10 MB.

**Criterio de finalización:** Los GLB respetan los presupuestos de P§8.

**Evidencia:** Lista de tamaños.

### T-65 — Script de Blender: imágenes de tarjetas

- **Objetivo:** Crear la imagen del menú de cada enfermedad.
- **Requisitos relacionados:** RF-01, RNF-06
- **Archivos afectados:** `herramientas/blender/`
- **Dependencias:** T-64
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Renderizar la imagen con el estilo de RNF-06.

**Criterio de finalización:** Existe una imagen de prueba con el estilo acordado.

**Evidencia:** Captura con fecha en `evidencias/`.

**Prueba vertical: aterosclerosis**

### T-66 — Estructuras de aterosclerosis

- **Objetivo:** Definir qué partes del cuerpo se necesitan.
- **Requisitos relacionados:** RN-02, spec §7
- **Archivos afectados:** `public/datos/estructuras.json`
- **Dependencias:** T-63
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Escribir la lista de estructuras.
- [ ] Agregarlas al catálogo con descripción y cita.

**Criterio de finalización:** El catálogo tiene las estructuras con sus citas y pasa el validador en desarrollo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-67 — Contenido médico de aterosclerosis

- **Objetivo:** Escribir fases, etapas, síntomas y diagnóstico.
- **Requisitos relacionados:** RN-02, RN-12, RN-14
- **Archivos afectados:** `public/datos/enfermedades/aterosclerosis-iam.json`
- **Dependencias:** T-66, T-18
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Leer las fuentes.
- [ ] Escribir el recorrido del spec §8 con citas (ubicación, fragmento, traducción y fecha).
- [ ] No marcar `verificada`.

**Criterio de finalización:** El JSON pasa el validador en desarrollo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-68 — Guion de aterosclerosis

- **Objetivo:** Escribir las narraciones.
- **Requisitos relacionados:** RN-10, RN-11, RN-13
- **Archivos afectados:** El JSON de aterosclerosis
- **Dependencias:** T-67
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Narraciones ≤ 30 s, sin datos fuera del panel.
- [ ] Forma de pronunciación y atribución cuando ayuda.
- [ ] Decir en voz las etapas condicionales.

**Criterio de finalización:** El guion pasa el validador y cumple RN-10 y RN-11.

**Evidencia:** Salida de `vitest run` en el commit.

### T-69 — Preguntas y glosario de aterosclerosis

- **Objetivo:** Escribir las preguntas y los términos.
- **Requisitos relacionados:** RF-14, RF-15, RN-14
- **Archivos afectados:** El JSON de aterosclerosis, `public/datos/glosario.json`
- **Dependencias:** T-67
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Preguntas con cita en `correcta` y `explicacion`.
- [ ] Términos con definición y cita.

**Criterio de finalización:** Pasan el validador en desarrollo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-70 — Modelos de cuerpo y órgano

- **Objetivo:** Preparar el cuerpo por capas y el corazón.
- **Requisitos relacionados:** RF-02, RNF-05
- **Archivos afectados:** `public/modelos/aterosclerosis-iam/`
- **Dependencias:** T-64, T-66
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Exportar el cuerpo por capas.
- [ ] Exportar el corazón con sus coronarias.

**Criterio de finalización:** Los modelos cargan y respetan los presupuestos.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-71 — Modelo de tejido y animaciones

- **Objetivo:** Crear la arteria y su historia.
- **Requisitos relacionados:** Spec §8, RNF-06
- **Archivos afectados:** `herramientas/blender/`, `public/modelos/aterosclerosis-iam/`
- **Dependencias:** T-70
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Modelar la arteria.
- [ ] Animar o deformar placa, ruptura, coágulo y cicatriz.
- [ ] Crear el trayecto de las partículas de sangre.

**Criterio de finalización:** El modelo de tejido carga con sus clips y su trayecto.

**Evidencia:** Video corto.

### T-72 — Efectos y sonidos de aterosclerosis

- **Objetivo:** Conectar el contenido con lo visual y lo sonoro.
- **Requisitos relacionados:** RF-10, spec §8
- **Archivos afectados:** El JSON de aterosclerosis
- **Dependencias:** T-71
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Estado visual y sonoro por etapa.
- [ ] Latido y flujo ligados a sus ciclos.
- [ ] Impacto en la ruptura y encuadres de narración.

**Criterio de finalización:** La enfermedad se recorre completa en la versión de desarrollo.

**Evidencia:** Video corto con sonido.

### T-73 — Voces de aterosclerosis

- **Objetivo:** Generar todos los audios.
- **Requisitos relacionados:** RN-13
- **Archivos afectados:** `public/audio/aterosclerosis-iam/`
- **Dependencias:** T-62, T-68
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Ejecutar el script de voces con el guion.

**Criterio de finalización:** Existen todos los MP3 y los tiempos de los subtítulos.

**Evidencia:** MP3.

### T-74 — Escuchar los audios de aterosclerosis

- **Objetivo:** Comprobar que la voz se entiende.
- **Requisitos relacionados:** RN-13, CP-22
- **Archivos afectados:** —
- **Dependencias:** T-73
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Escuchar cada audio con su subtítulo.
- [ ] Anotar los errores de pronunciación y devolverlos a T-68.

**Criterio de finalización:** Todos los audios se entienden y pronuncian bien.

**Evidencia:** Lista de audios revisados.

### T-75 — Verificar las citas de aterosclerosis

- **Objetivo:** Confirmar cada dato con su fuente.
- **Requisitos relacionados:** RN-12, CA-11
- **Archivos afectados:** El JSON de aterosclerosis, `estructuras.json`, `glosario.json`
- **Dependencias:** T-72, T-74
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Comparar cada dato con su fragmento.
- [ ] Marcar `verificada` en un commit propio.

**Criterio de finalización:** La enfermedad carga en la versión de presentación.

**Evidencia:** Commits del responsable.

### T-76 — Aprobar la prueba vertical

- **Objetivo:** Decidir si la calidad es la buscada.
- **Requisitos relacionados:** CA-19
- **Archivos afectados:** —
- **Dependencias:** T-75
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Recorrer la lista de CA-19.
- [ ] Ejecutar los casos de prueba aplicables.

**Criterio de finalización:** La prueba vertical queda aprobada, o con cambios pedidos.

**Evidencia:** Aprobación anotada en el resumen de avance, con capturas en `evidencias/`.

**Las otras tres enfermedades**

### T-77 — Control del mínimo aceptable

- **Objetivo:** Decidir si se sigue completo o se aplica el mínimo.
- **Requisitos relacionados:** Spec §2
- **Archivos afectados:** `README.md`
- **Dependencias:** T-76
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Dos semanas antes de la presentación, revisar el avance.
- [ ] Decidir y anotarlo en el README.

**Criterio de finalización:** La decisión está escrita en el README.

**Evidencia:** Commit del README.

### T-78 — Cáncer de pulmón: contenido

- **Objetivo:** Escribir todo el contenido de cáncer de pulmón.
- **Requisitos relacionados:** RN-02, RN-10, RN-12, RN-14
- **Archivos afectados:** `public/datos/enfermedades/cancer-pulmon.json`, `estructuras.json`, `glosario.json`
- **Dependencias:** T-77
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Estructuras y catálogo (como T-66).
- [ ] Fases, etapas, síntomas y diagnóstico con citas (como T-67).
- [ ] Guion, preguntas y glosario (como T-68 y T-69).

**Criterio de finalización:** El JSON pasa el validador en desarrollo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-79 — Cáncer de pulmón: modelos, efectos y voces

- **Objetivo:** Producir lo visual y lo sonoro de cáncer de pulmón.
- **Requisitos relacionados:** RNF-05, spec §8, RN-13
- **Archivos afectados:** `public/modelos/cancer-pulmon/`, `public/audio/cancer-pulmon/`
- **Dependencias:** T-78
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Modelos de cuerpo y órgano (como T-70).
- [ ] Tejido y animaciones, solo si no se aplicó el mínimo aceptable (como T-71).
- [ ] Efectos, sonidos y voces (como T-72 y T-73).

**Criterio de finalización:** La enfermedad se recorre completa en la versión de desarrollo.

**Evidencia:** Video corto con sonido.

### T-80 — Cáncer de pulmón: escuchar, verificar y aprobar

- **Objetivo:** Validar cáncer de pulmón como la prueba vertical.
- **Requisitos relacionados:** RN-12, RN-13, CA-19
- **Archivos afectados:** —
- **Dependencias:** T-79
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Escuchar los audios (como T-74).
- [ ] Verificar las citas (como T-75).
- [ ] Aprobar con la lista de CA-19 (como T-76).

**Criterio de finalización:** La enfermedad carga en la versión de presentación y queda aprobada.

**Evidencia:** Commits del responsable y aprobación en el resumen de avance.

### T-81 — Diabetes tipo 2: contenido

- **Objetivo:** Escribir todo el contenido de diabetes tipo 2.
- **Requisitos relacionados:** RN-02, RN-10, RN-12, RN-14
- **Archivos afectados:** `public/datos/enfermedades/diabetes-2.json`, `estructuras.json`, `glosario.json`
- **Dependencias:** T-80
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Estructuras y catálogo (como T-66).
- [ ] Fases, etapas, síntomas y diagnóstico con citas (como T-67).
- [ ] Guion, preguntas y glosario (como T-68 y T-69).

**Criterio de finalización:** El JSON pasa el validador en desarrollo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-82 — Diabetes tipo 2: modelos, efectos y voces

- **Objetivo:** Producir lo visual y lo sonoro de diabetes tipo 2.
- **Requisitos relacionados:** RNF-05, spec §8, RN-13
- **Archivos afectados:** `public/modelos/diabetes-2/`, `public/audio/diabetes-2/`
- **Dependencias:** T-81
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Modelos de cuerpo y órgano (como T-70).
- [ ] Tejido y animaciones, solo si no se aplicó el mínimo aceptable (como T-71).
- [ ] Efectos, sonidos y voces (como T-72 y T-73).

**Criterio de finalización:** La enfermedad se recorre completa en la versión de desarrollo.

**Evidencia:** Video corto con sonido.

### T-83 — Diabetes tipo 2: escuchar, verificar y aprobar

- **Objetivo:** Validar diabetes tipo 2 como la prueba vertical.
- **Requisitos relacionados:** RN-12, RN-13, CA-19
- **Archivos afectados:** —
- **Dependencias:** T-82
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Escuchar los audios (como T-74).
- [ ] Verificar las citas (como T-75).
- [ ] Aprobar con la lista de CA-19 (como T-76).

**Criterio de finalización:** La enfermedad carga en la versión de presentación y queda aprobada.

**Evidencia:** Commits del responsable y aprobación en el resumen de avance.

### T-84 — Tuberculosis: contenido

- **Objetivo:** Escribir todo el contenido de tuberculosis.
- **Requisitos relacionados:** RN-02, RN-10, RN-12, RN-14
- **Archivos afectados:** `public/datos/enfermedades/tuberculosis.json`, `estructuras.json`, `glosario.json`
- **Dependencias:** T-83
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Estructuras y catálogo (como T-66).
- [ ] Fases, etapas, síntomas y diagnóstico con citas (como T-67).
- [ ] Guion, preguntas y glosario (como T-68 y T-69).

**Criterio de finalización:** El JSON pasa el validador en desarrollo.

**Evidencia:** Salida de `vitest run` en el commit.

### T-85 — Tuberculosis: modelos, efectos y voces

- **Objetivo:** Producir lo visual y lo sonoro de tuberculosis.
- **Requisitos relacionados:** RNF-05, spec §8, RN-13
- **Archivos afectados:** `public/modelos/tuberculosis/`, `public/audio/tuberculosis/`
- **Dependencias:** T-84
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Modelos de cuerpo y órgano (como T-70).
- [ ] Tejido y animaciones, solo si no se aplicó el mínimo aceptable (como T-71).
- [ ] Efectos, sonidos y voces (como T-72 y T-73).

**Criterio de finalización:** La enfermedad se recorre completa en la versión de desarrollo.

**Evidencia:** Video corto con sonido.

### T-86 — Tuberculosis: escuchar, verificar y aprobar

- **Objetivo:** Validar tuberculosis como la prueba vertical.
- **Requisitos relacionados:** RN-12, RN-13, CA-19
- **Archivos afectados:** —
- **Dependencias:** T-85
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Escuchar los audios (como T-74).
- [ ] Verificar las citas (como T-75).
- [ ] Aprobar con la lista de CA-19 (como T-76).

**Criterio de finalización:** La enfermedad carga en la versión de presentación y queda aprobada.

**Evidencia:** Commits del responsable y aprobación en el resumen de avance.

## 8. Fase 5 — Pruebas

### T-87 — Pruebas automáticas

- **Objetivo:** Comprobar toda la lógica y los datos.
- **Requisitos relacionados:** P§11, RN-02
- **Archivos afectados:** `pruebas/`
- **Dependencias:** T-86
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Ejecutar `vitest run`.
- [ ] Incluir la prueba de datos reales en modo presentación.

**Criterio de finalización:** Todas las pruebas pasan y todas las citas están verificadas.

**Evidencia:** Salida de `vitest run` en el commit.

### T-88 — Rendimiento por enfermedad

- **Objetivo:** Comprobar los fps.
- **Requisitos relacionados:** RNF-01, CA-14
- **Archivos afectados:** `README.md`
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Medir 60 s de cada enfermedad en calidad alta.
- [ ] Medir con la vista comparada en calidad básica.

**Criterio de finalización:** ≥ 30 fps en ambos casos; los resultados están en el README.

**Evidencia:** Capturas del medidor de fps.

### T-89 — Sin internet y privacidad

- **Objetivo:** Comprobar que la app no usa la red.
- **Requisitos relacionados:** RNF-02, RNF-05, CA-15, CP-21
- **Archivos afectados:** —
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Cargar las cuatro enfermedades con el wifi apagado.
- [ ] Revisar cookies y peticiones de red.

**Criterio de finalización:** Todo funciona y no hay cookies ni peticiones, salvo los enlaces a fuentes.

**Evidencia:** Captura de la pestaña de red.

### T-90 — Navegadores y tamaños

- **Objetivo:** Comprobar compatibilidad y límites.
- **Requisitos relacionados:** CA-01, CA-17
- **Archivos afectados:** —
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Probar Chrome, Edge y Firefox.
- [ ] Sumar el tamaño de los modelos de cada enfermedad.

**Criterio de finalización:** Las cuatro cargan en ≤ 10 s en los tres navegadores y pesan ≤ 30 MB.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-91 — Sitio publicado en Vercel

- **Objetivo:** Comprobar el sitio de producción.
- **Requisitos relacionados:** RNF-02, RNF-05, CA-25, CP-28
- **Archivos afectados:** —
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Abrir el sitio en una ventana privada con la red limitada a 20 Mb/s en las herramientas del navegador.
- [ ] Cargar las cuatro enfermedades.
- [ ] Comprobar que no hay cookies ni analítica y que solo aparece contenido verificado.

**Criterio de finalización:** CA-25 y CP-28 se cumplen.

**Evidencia:** Dirección del sitio y capturas.

### T-92 — Lighthouse

- **Objetivo:** Revisar la accesibilidad final.
- **Requisitos relacionados:** CA-16
- **Archivos afectados:** —
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Ejecutar Lighthouse en el simulador con una enfermedad real.

**Criterio de finalización:** Sin errores críticos de contraste ni de etiquetas.

**Evidencia:** Informe de Lighthouse.

### T-93 — Casos de prueba manuales

- **Objetivo:** Ejecutar todos los casos del spec.
- **Requisitos relacionados:** Spec §15
- **Archivos afectados:** —
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Ejecutar CP-01 a CP-28.
- [ ] Registrar el resultado y la evidencia de cada uno.
- [ ] Registrar los defectos en la sección de errores.

**Criterio de finalización:** Los 28 casos tienen resultado y evidencia.

**Evidencia:** Matriz de pruebas.

### T-94 — Revisión del historial de verificación

- **Objetivo:** Comprobar quién marcó las citas.
- **Requisitos relacionados:** RN-12, C§4
- **Archivos afectados:** —
- **Dependencias:** T-87
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Revisar el historial de git de los JSON.
- [ ] Confirmar que solo commits del responsable cambian `verificada`.

**Criterio de finalización:** La revisión queda registrada en el resumen de avance.

**Evidencia:** Nota de revisión en el resumen de avance.

### T-95 — Enlaces de fuentes

- **Objetivo:** Comprobar que las fuentes se pueden abrir.
- **Requisitos relacionados:** Spec §13
- **Archivos afectados:** Los JSON de `public/datos/`
- **Dependencias:** T-87
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Abrir cada enlace.
- [ ] Comprobar que los caídos tienen cita completa o DOI.

**Criterio de finalización:** Todos los enlaces abren o tienen alternativa.

**Evidencia:** Lista de enlaces revisados.

### T-96 — Ruta de nuevas enfermedades

- **Objetivo:** Probar que se puede agregar una enfermedad sin tocar el motor.
- **Requisitos relacionados:** Spec §16, RNF-04, CP-17
- **Archivos afectados:** `public/datos/`
- **Dependencias:** T-87, T-09
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Crear una enfermedad de prueba desde la plantilla.
- [ ] Validarla y añadirla al índice.
- [ ] Retirarla al terminar.

**Criterio de finalización:** Pasa el validador y aparece en el menú sin cambiar el código, comprobado en local con `vite build` y `vite preview` (no se sube a `main`).

**Evidencia:** Salida de `vitest run` en el commit y captura con fecha en `evidencias/`.

### T-97 — Ensayo de la presentación

- **Objetivo:** Probar en las condiciones reales de la clase.
- **Requisitos relacionados:** CA-20, CP-23
- **Archivos afectados:** —
- **Dependencias:** T-88 a T-96
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Conectar el proyector a 1280×720 y los parlantes del salón.
- [ ] Recorrer la presentación en pantalla completa en el sitio publicado.
- [ ] Probar la copia local sin internet, por si falla el wifi del salón.

**Criterio de finalización:** Se lee desde el fondo, se oye bien y mantiene ≥ 30 fps.

**Evidencia:** Foto o video del ensayo.

## 9. Fase 6 — Documentación y entrega

### T-98 — README final

- **Objetivo:** Completar la documentación.
- **Requisitos relacionados:** C§4, spec §17
- **Archivos afectados:** `README.md`
- **Dependencias:** T-97
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Describir cada módulo y cada script.
- [ ] Documentar la instalación, cómo ejecutar las versiones de desarrollo y presentación y cómo se publica en Vercel.
- [ ] Incluir la dirección del sitio, el equipo de referencia, los fps y la fecha de presentación.

**Criterio de finalización:** El README permite instalar y ejecutar el proyecto desde cero.

**Evidencia:** Commit del README.

### T-99 — Créditos y licencias completos

- **Objetivo:** Dar crédito a todos los recursos.
- **Requisitos relacionados:** RF-09, C§7
- **Archivos afectados:** `public/datos/creditos.json`
- **Dependencias:** T-97
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Revisar que estén todos los recursos y sus cambios.

**Criterio de finalización:** La pantalla de créditos muestra todos los recursos.

**Evidencia:** Captura con fecha en `evidencias/`.

### T-100 — Limitaciones conocidas

- **Objetivo:** Registrar lo que queda pendiente.
- **Requisitos relacionados:** Spec §17
- **Archivos afectados:** `README.md`
- **Dependencias:** T-97
- **Responsable:** IA (asistente)
- **Estado:** Pendiente

**Actividades:**

- [ ] Listar los errores y limitaciones que quedan.

**Criterio de finalización:** El README tiene la lista.

**Evidencia:** Commit del README.

### T-101 — Entrega final

- **Objetivo:** Cerrar el proyecto.
- **Requisitos relacionados:** Spec §17
- **Archivos afectados:** Repositorio
- **Dependencias:** T-98, T-99, T-100
- **Responsable:** Sebastian Madrigal Torres
- **Estado:** Pendiente

**Actividades:**

- [ ] Revisar todos los criterios de aceptación.
- [ ] Comprobar las restricciones.
- [ ] Organizar el repositorio.
- [ ] Preparar la demostración.
- [ ] Entregar las evidencias.

**Criterio de finalización:** La definición de terminado del spec §17 está completa.

**Evidencia:** Sección de cierre de este archivo llena.

## 10. Registro de errores

| ID | Error | Tarea relacionada | Estado |
|---|---|---|---|
| BUG-01 | (ninguno registrado todavía) | — | — |

## 11. Resumen de avance

| Tarea | Responsable | Estado | Evidencia |
|---|---|---|---|
| T-01 Proyecto base | IA (asistente) | Completada | commit T-01 (salida de pruebas en el mensaje) |
| T-02 Conectar el repositorio a Vercel | Sebastian Madrigal Torres | Completada | https://crono-patia3-d.vercel.app publica la página vacía; Vercel marcó el último commit de main como publicado |
| T-03 README inicial | IA (asistente) | Completada | commits T-03 y T-06 (dirección del sitio anotada) |
| T-04 Decodificador Draco | IA (asistente) | Completada | evidencias/T-04/carga-draco-sin-internet.txt: 7 mallas con el decodificador local, sin peticiones a internet |
| T-05 Medir el equipo de referencia | Sebastian Madrigal Torres | Completada | README: i5-12450H, 16 GB, RTX 3050 Laptop; escena de prueba a 60 fps estables (medido por el responsable el 2026-12-08) |
| T-06 Créditos iniciales | IA (asistente) | Completada | commit T-06: cinco recursos en public/datos/creditos.json |
| T-07 Prueba de Piper | IA (asistente) | Completada | commit T-07; evidencias/T-07/prueba-voz.mp3 |
| T-08 Prueba técnica de Z-Anatomy | IA (asistente) | Completada | evidencias/T-08/corazon-prueba.glb: 7 estructuras, 252 KB con Draco (2,3 MB sin comprimir) |
| T-09 Plantilla de enfermedad | IA (asistente) | Completada | commit T-09: plantilla con los mismos campos que src/datos/tipos.ts (comprobado por script) |
| T-10 Tipos de las entidades | IA (asistente) | Completada | commit T-10: npm run build compila los tipos sin errores |
| T-11 Enfermedad de ejemplo ficticia | IA (asistente) | Completada | commit T-11: pruebas/ejemplo/ (datos ficticios y GLB); el GLB carga en Chrome con sus 6 nodos, el morph crecer y la animación latir |
| T-12 Cargador | IA (asistente) | Completada | commit T-12: 3 pruebas del cargador pasan (carga, archivo que falta, JSON mal escrito) |
| T-13 Validador: campos obligatorios | IA (asistente) | Completada | commit T-13: 3 pruebas de campos obligatorios pasan (ejemplo sano, faltantes en etapa, cita y estructura) |
| T-14 Validador: reglas de tiempo | IA (asistente) | Completada | commit T-14: 5 pruebas de reglas de tiempo pasan (huecos, solapes, fuera de fase, velocidades, unidades, orden) |
| T-15 Validador: citas y versiones | IA (asistente) | Completada | commit T-15: 4 pruebas de citas pasan (desarrollo acepta, presentación rechaza 24 sin verificar, faltante y fuente inexistente) |
| T-16 Validador: referencias y rangos | IA (asistente) | Completada | commit T-16: 4 pruebas de referencias y rangos pasan; los nodos, clips y caminos del GLB se revisan al cargar el modelo (escena) |
| T-17 Validador: límites de contenido | IA (asistente) | Completada | commit T-17: 3 pruebas de límites pasan (textos, preguntas, narraciones y diagnóstico) |
| T-18 Prueba de datos reales | IA (asistente) | Completada | commit T-18: npm test -- datos-reales pasa (índice vacío por ahora; el validador completo acepta el ejemplo y rechaza una copia rota) |
| T-19 Estado central | IA (asistente) | Completada | commit T-19: 2 pruebas del estado central (aviso a suscritos, estado inmutable por fuera) |
| T-20 Fases, unidades y cursor | IA (asistente) | Completada | commit T-20: 4 pruebas de fases y cursor (segundos simulados, tramos iguales, ida y vuelta, unidad de fase) |
| T-21 Reloj: estados y acciones | IA (asistente) | Completada | commit T-21: 11 pruebas, una por evento de spec §9 más el límite de 100 ms |
| T-22 Velocidades y cambio de fase | IA (asistente) | Completada | commit T-22: 6 pruebas pasan, incluido CA-02 (55 años a 1 año/s = 55 s ± 2 %), CP-03 y CP-09 |
| T-23 Etapa actual e interpolación | IA (asistente) | Completada | commit T-23: 4 pruebas pasan, incluido CA-10 (mitad de etapa = promedio, ± 1 %) |
| T-24 Datos del medidor | IA (asistente) | Completada | commit T-24: la prueba del medidor pasa (tramos por etapa, condicional marcada, diagnóstico como rango) |
| T-25 Lista de pendientes | IA (asistente) | Completada | commit T-25: 7 pruebas integradas con el reloj pasan (CA-04, CP-05, CP-06, CP-10, CP-18) |
| T-26 Eventos sonoros | IA (asistente) | Completada | commit T-26: la prueba pasa (de varios eventos en un fotograma, el más fuerte); la activación sin detener el reloj ya la prueba T-25 |
| T-27 Reproductor de narración | IA (asistente) | Completada | commit T-27: 4 pruebas con audio simulado pasan (fin, CP-14 corte a duración + 5 s, bloqueo o error, detener y pausa) |
| T-28 Subtítulos | IA (asistente) | Completada | commit T-28: 2 pruebas de subtítulos pasan (segmentos por tiempo y temporizador sin narrador) |
| T-29 Lógica de preguntas | IA (asistente) | Completada | commit T-29: 3 pruebas de preguntas pasan; que con el modo apagado no aparezcan lo prueba T-25 |
| T-30 Arranque y bucle mínimo | IA (asistente) | Completada | evidencias/T-30/cubo.png: el cubo gira sobre el fondo azul oscuro, sin errores en la consola |
| T-31 Visor | IA (asistente) | Completada | evidencias/T-31: el modelo de ejemplo se ve iluminado; arrastrar rota y la rueda acerca (OrbitControls) |
| T-32 Carga de modelos | IA (asistente) | Completada | evidencias/T-32: 5 cargas y liberaciones seguidas dejan 3 geometrías en la GPU cada vez (memoria estable); capas asignadas |
| T-33 Capas | IA (asistente) | Completada | evidencias/T-33: la piel queda semitransparente sobre el órgano resaltado, opaca sin resaltado y desaparece al ocultarla (CP-11) |
| T-34 Selección de estructuras | IA (asistente) | Completada | evidencias/T-34/etiqueta.png: el clic sobre la estructura A muestra su nombre y descripción del catálogo |
| T-35 Cámara entre niveles | IA (asistente) | Completada | evidencias/T-35/viaje.mp4: cuerpo → tejido con fundido en 1,2 s, aparece Volver y vuelve al cuerpo |
| T-36 Efectos simples | IA (asistente) | Completada | evidencias/T-36/efectos.mp4: al mover el cursor, A crece y se vuelve amarilla, B aparece y se agranda |
| T-37 Efecto de animación | IA (asistente) | Completada | evidencias/T-37/animaciones.mp4: 'latir' se repite al ritmo del latido y 'girar' llega a 1,57 rad (90°) al final del cursor |
| T-38 Partículas | IA (asistente) | Completada | evidencias/T-38/particulas.mp4: 200 partículas recorren el trayecto en e1 y bajan a 67 en e3 (densidad 0,3), más lentas al bajar el flujo |
| T-39 Resaltado | IA (asistente) | Completada | evidencias/T-39: nodo_a brilla en cian con contorno en e2–e3 y vuelve a su color al desmarcar 'Resaltar' |
| T-40 Niveles de calidad | IA (asistente) | Completada | evidencias/T-40: alta vs básica; con la CPU limitada 6× baja sola a básica a los 3,6 s (fps 4 → 15) y se queda ahí (CP-20) |
| T-41 Vista comparada | IA (asistente) | Completada | evidencias/T-41: tras avanzar a e3 y girar la cámara, 'Sano' sigue sano y 'Enfermo' cambia, ambos con la misma cámara, en calidad básica (CP-25) |
| T-42 Encuadres de narración | IA (asistente) | Completada | evidencias/T-42/encuadre.mp4: n2 lleva al tejido y a su encuadre (0, 1, 3) y se queda; al arrastrar durante el viaje, el usuario recupera el control |
| T-43 Errores de la escena | IA (asistente) | Completada | evidencias/T-43: 'Vista no disponible: no se pudo cargar placa-que-no-existe.glb' en tejido; al perder el contexto aparece 'Recargar vista' y la escena vuelve iluminada |
| T-44 Mezclador | IA (asistente) | Completada | evidencias/T-44: mezclador creado con efectos a −6 dB; sin Web Audio la página sigue sin errores |
| T-45 Sintetizadores | IA (asistente) | Completada | evidencias/T-45: latido 8 → 14 golpes en 4 s al pasar de 60 a 120 lpm; flujo 4× más fuerte con intensidad 0,9; respiración 2 ciclos en 8 s a 15 rpm; zumbido 80 y 160 Hz medidos; impacto con entrada de 80 ms y pico a −11 dBFS |
| T-46 Ambiente por nivel y etapa | IA (asistente) | Completada | evidencias/T-46: a 1,5 s de pasar a tejido sus sonidos están al 99 % y la respiración al 1 %; narrando el ambiente baja 12 dB y sigue sonando (CP-19); solo la pausa del usuario lo detiene |
| T-47 Ritmo compartido | IA (asistente) | Completada | evidencias/T-47/sincronia.png: 13 inicios del latido visual contra los golpes oídos, con el ritmo de 70 a 130 lpm: error máximo 15,8 ms (≤ 100 ms, CA-10) |
| T-48 Pantalla de inicio | IA (asistente) | Completada | evidencias/T-48/inicio.png: aviso educativo, tarjeta de la enfermedad de ejemplo con imagen y resumen, casilla 'Modo preguntas' y botón 'Créditos' |
| T-49 Carga y errores en pantalla | IA (asistente) | Completada | evidencias/T-49: carga normal; datos inexistentes, mal escritos, incoherentes y con una parte que no está en el modelo muestran su mensaje; a los 10 s aparece 'La carga está tardando' con Cancelar (con foco) y Cancelar vuelve al inicio |
| T-50 Controles de tiempo | IA (asistente) | Completada | evidencias/T-50: reproducir a 5 años/s avanza (11 años en 2 s), pausar detiene, etapa siguiente salta a 20 años, al fin de la fase aparece 'Cambio de escala: ahora 1 s = 1 minuto' con las velocidades de la fase aguda, el cursor actualiza la vista en 2 ms (< 200 ms) y al final se ofrecen Reiniciar y Volver al menú |
| T-51 Medidor en pantalla | IA (asistente) | Completada | evidencias/T-51/medidor.png: bajo el cursor, 'Sin síntomas: la persona no nota nada', 'Síntomas leves' y 'Síntomas graves · Puede ocurrir' (rayado) con la marca 'Diagnóstico típico (aprox.)' sobre su rango (CP-24 con el ejemplo) |
| T-52 Panel de información | IA (asistente) | Completada | evidencias/T-52: el panel cambia de e1 a e2 y e3 con nombre, descripción, rango, síntomas, 'Puede ocurrir' en e3 y la fuente con enlace y los datos que respalda |
| T-53 Glosario | IA (asistente) | Completada | evidencias/T-53/termino-con-tab.png: con Tab se llega a 'lesión' subrayada y aparece su definición con su fuente (CP-27); 2 pruebas de la búsqueda de términos pasan |
| T-54 Controles del narrador | IA (asistente) | Completada | evidencias/T-54: el reloj espera la narración n1 con su subtítulo; Saltar corta el audio y el reloj sigue (CP-04); al arrastrar el cursor no suena nada y Repetir reproduce n2 con su encuadre en tejido (CP-05); con el narrador apagado salen los subtítulos sin espera (RN-09) |
| T-55 Ventana de pregunta | IA (asistente) | Completada | evidencias/T-55: la pregunta p1 abre al llegar a e2 (reloj espera en 20 años, foco retenido, panel en e1); responder mal marca la correcta con su explicación y fuente; tras reiniciar vuelve; Esc omite; con el modo apagado no aparece ninguna (CP-26, CA-23) |
| T-56 Controles laterales | IA (asistente) | Completada | evidencias/T-56: cada capa se oculta y se muestra; resaltado y calidad manual ('Elegida a mano'); la vista comparada fija básica y al quitarla vuelve la anterior; volumen 0,3 y silencio llegan al mezclador; apagar el modo con la pregunta abierta la omite y el reloj sigue |
| T-57 Teclado y pantalla completa | IA (asistente) | Completada | evidencias/T-57/solo-teclado.mp4 y recorrido.txt: desde el menú (Tab + Enter) se usan todas las teclas de spec §10 sin ratón: Espacio, Inicio, RePág/AvPág, [ ], 1/2/3, Esc, flechas y +/− en el 3D, N, S, R, H, A, Q, V, P y F (pantalla completa); 25 paradas de Tab, todas con marco de foco (CA-07) |
| T-58 Accesibilidad | IA (asistente) | Completada | evidencias/T-58: Lighthouse 100 en accesibilidad, sin fallos, en inicio, simulador y etapa 2 (lighthouse.html); la región aria-live anuncia etapa y pregunta; lienzo con aria-label; texto del panel ≥ 18 px; con reducir movimiento la cámara llega al instante |
| T-59 Avisos permanentes | IA (asistente) | Completada | evidencias/T-59: en desarrollo la franja 'Contenido sin verificar' se ve en inicio y simulador (sin tapar nada); en la compilación de presentación no existe (0 archivos en dist) y la misma enfermedad con citas sin verificar no carga (24 problemas); 'Material educativo…' y 'Curso típico' siempre visibles (CP-08) |
| T-60 Pantalla de créditos | IA (asistente) | Completada | evidencias/T-60: los 5 recursos de creditos.json aparecen con autor, licencia, enlace y cambios (comprobado uno por uno contra el archivo); el foco empieza en 'Volver al menú' y Enter vuelve al inicio (CA-13) |
| T-61 Integración completa | IA (asistente) | Completada | evidencias/T-61/recorrido-completo.mp4 y recorrido.txt: la enfermedad de ejemplo se recorre de principio a fin con voz y preguntas (n1, pregunta p1, cambio de escala, n2 con encuadre en tejido, final) sin errores; CP-16: con la pestaña oculta 5 s queda en pausa sin avanzar; CP-15: cambiar de enfermedad con una pregunta abierta la cierra y carga desde cero con un solo lienzo |
| T-62 Script de voces | IA (asistente) | Completada | evidencias/T-62: con la narración de ejemplo, n1.mp3 (5,51 s; segmentos 0,00–3,34 y 3,59–5,45) y n2.mp3 (4,88 s) coinciden con los tiempos escritos en el JSON; ffmpeg encuentra el silencio entre segmentos donde dice el JSON, y la comprobación avisa si un corte o el final no coinciden |
| T-63 Script de Blender: recorte y renombrado | IA (asistente) | Completada | evidencias/T-63/lista-nodos.txt y corazon-renombrado.png: el GLB de prueba tiene los 7 nodos renombrados al español sin tildes (ventriculo_izquierdo, arteria_coronaria_derecha…) con nombreOriginal y capa en sus extras, y carga en Three.js sin errores |
| T-64 Script de Blender: capas y exportación | IA (asistente) | Completada | evidencias/T-64: con Blender 5.2.5 LTS y Draco, el cuerpo de prueba sale en 5 GLB (piel 0,08 MB, músculos 0,57, esqueleto 0,49, órganos 0,09 y vasos 0,01; total 1,25 MB, 10,6 MB sin Draco), cada uno ≤ 10 MB, y los cinco cargan en Three.js con el decodificador local sin errores |
| T-65 Script de Blender: imágenes de tarjetas | IA (asistente) | Completada | evidencias/T-65/tarjeta-prueba.jpg: imagen de prueba de 800 × 500 (21 KB) con el estilo de RNF-06: fondo #0b1a33 (medido #0a1a33 en el JPEG), corazón en rosados suaves, la arteria descendente anterior en ámbar como lesión y luz de contra cian; se genera en 10 s con Cycles en la CPU |
| T-66 Estructuras de aterosclerosis | IA (asistente) | Completada | evidencias/T-66: 12 estructuras en public/datos/estructuras.json (9 de Z-Anatomy, cuyos nombres existen y se exportan renombradas, y 3 capas de la pared arterial del modelo propio), cada una con descripción ≤ 30 palabras y cita con ubicación, fragmento y traducción; el catálogo pasa el validador en desarrollo; ninguna cita marcada como verificada |
| T-67 Contenido médico de aterosclerosis | IA (asistente) | Completada | evidencias/T-67: public/datos/enfermedades/aterosclerosis-iam.json con 3 fases (crónica 55 años, aguda 360 min, recuperación 12 semanas), 6 etapas (3 condicionales), síntomas, nivel de síntomas y diagnóstico típico, con 73 citas a 12 fuentes; pasa el validador en desarrollo; resumen-contenido.md para la revisión; nada marcado como verificado |
| T-68 Guion de aterosclerosis | IA (asistente) | Completada | evidencias/T-68/guion.md: 6 narraciones (n1–n6, de 9 a 21 s estimados) que solo dicen lo que está en el panel de su etapa; las 3 de etapas condicionales lo dicen en voz ('Puede ocurrir…'); formas de pronunciación para números y la sigla NHLBI; pasa el validador |
| T-69 Preguntas y glosario de aterosclerosis | IA (asistente) | Completada | evidencias/T-69/revision.txt: 5 preguntas (una por etapa desde la segunda, 3 opciones, explicación ≤ 22 palabras, citas en correcta y explicación) y 7 términos del glosario (definición ≤ 25 palabras con su cita), todos presentes en algún panel; pasan el validador en desarrollo; nada verificado |
| T-70 Modelos de cuerpo y órgano | IA (asistente) | Completada | evidencias/T-70: cuerpo de aterosclerosis en 5 capas (piel 0,08 MB, músculos 0,53, esqueleto 0,41, órganos 0,07 con corazón y pulmones, vasos 0,13 con aorta y coronarias) y el corazón con sus coronarias (organo.glb, 0,28 MB, 9 nodos con los ids del catálogo); 1,51 MB en total con Draco; cargan en Three.js con sus colores y sin errores |
| T-71 Modelo de tejido y animaciones | IA (asistente) | Completada | evidencias/T-71: tejido.glb (124 KB con Draco) carga en Three.js con su clip 'latir', los morphs 'crecer' y 'romper' de la placa y 'crecer' del coágulo, y los 13 puntos del trayecto de la sangre; etapas-tejido.mp4 y .png muestran la arteria sana, la estría grasa, la placa que estrecha la luz, la ruptura con el coágulo, la zona del infarto en ámbar y la cicatriz |
| T-72 Efectos y sonidos de aterosclerosis | IA (asistente) | Completada | evidencias/T-72: aterosclerosis se recorre completa en la versión de desarrollo sin errores (recorrido.txt y recorrido-aterosclerosis.mp4, 147 s): 6 narraciones con su encuadre (tejido y órgano), 5 preguntas, 2 cambios de escala con su aviso y el final; el panel ya no adelanta la etapa nueva en la pausa por cambio de fase. El video no lleva sonido (Chrome sin pantalla): el sonido lo revisa el responsable en T-74 y T-76 |
| T-73 Voces de aterosclerosis | IA (asistente) | Completada | evidencias/T-73/salida.txt: los 6 MP3 de aterosclerosis (n1–n6, de 9,2 a 20,1 s, 625 KB en total) en public/audio/aterosclerosis-iam/ y los tiempos de sus subtítulos escritos en el JSON; el script no da avisos (coinciden con el audio ± 250 ms y ninguno pasa de 30 s) |
| T-74 Escuchar los audios de aterosclerosis | Sebastian Madrigal Torres | Completada | Audios de aterosclerosis escuchados por el responsable (confirmado en el chat el 2026-12-09); lista en evidencias/T-74/audios-revisados.md |
| T-75 Verificar las citas de aterosclerosis | Sebastian Madrigal Torres | Completada | Citas de aterosclerosis, estructuras y glosario verificadas por el responsable en su commit bd5db96; la enfermedad carga en la versión de presentación (vite preview, 3,0 s) |
| T-76 Aprobar la prueba vertical | Sebastian Madrigal Torres | Completada | Prueba vertical aprobada por el responsable el 2026-12-09 (evidencias/T-76/aprobacion.md, README Presentación) |
| T-77 Control del mínimo aceptable | Sebastian Madrigal Torres | Completada | README (Presentación): mínimo aceptable aplicado; decisión del responsable del 2026-12-08, registrada por la IA a pedido suyo |
| T-78 Cáncer de pulmón: contenido | IA (asistente) | Completada | vitest run: Test Files 31 passed (31) Tests 115 passed (115)  — cancer-pulmon.json pasa el validador en desarrollo (pruebas/datos-reales) |
| T-79 Cáncer de pulmón: modelos, efectos y voces | IA (asistente) | Completada | evidencias/T-79/recorrido-cancer-pulmon.mp4 (recorrido completo con las voces), recorrido.txt sin errores, capturas |
| T-80 Cáncer de pulmón: escuchar, verificar y aprobar | Sebastian Madrigal Torres | Completada | Cáncer de pulmón: audios escuchados y aprobados por el responsable (evidencias/T-74/audios-revisados.md), 75 citas verificadas en su commit bd5db96; carga en la versión de presentación (2,4 s) |
| T-81 Diabetes tipo 2: contenido | IA (asistente) | Completada | vitest run: Test Files 31 passed (31) Tests 115 passed (115)  — diabetes-2.json pasa el validador en desarrollo (pruebas/datos-reales) |
| T-82 Diabetes tipo 2: modelos, efectos y voces | IA (asistente) | Completada | evidencias/T-82/recorrido-diabetes-2.mp4 (recorrido completo con las voces), recorrido.txt sin errores, capturas de cada encuadre |
| T-83 Diabetes tipo 2: escuchar, verificar y aprobar | Sebastian Madrigal Torres | Completada | Diabetes tipo 2: audios escuchados y aprobados por el responsable (evidencias/T-74/audios-revisados.md), 103 citas verificadas en su commit bd5db96; carga en la versión de presentación (2,6 s) |
| T-84 Tuberculosis: contenido | IA (asistente) | Completada | vitest run: Test Files 31 passed (31) Tests 116 passed (116)  — tuberculosis.json pasa el validador en desarrollo (pruebas/datos-reales) |
| T-85 Tuberculosis: modelos, efectos y voces | IA (asistente) | Completada | evidencias/T-85/recorrido-tuberculosis.mp4 (recorrido completo con las voces), recorrido.txt sin errores, capturas |
| T-86 Tuberculosis: escuchar, verificar y aprobar | Sebastian Madrigal Torres | Completada | Tuberculosis: audios escuchados y aprobados por el responsable (evidencias/T-74/audios-revisados.md), 84 citas verificadas en su commit bd5db96; carga en la versión de presentación (2,2 s) |
| T-87 Pruebas automáticas | IA (asistente) | Completada | vitest run: 31 archivos y 121 pruebas pasan, incluida la de datos reales en modo presentación con las 4 enfermedades; 430 citas verificadas (evidencias/T-87/adelanto.md) |
| T-88 Rendimiento por enfermedad | IA (asistente) | Pendiente | — |
| T-89 Sin internet y privacidad | IA (asistente) | Completada | Versión de presentación con todo lo externo bloqueado: sin peticiones fuera del sitio, sin cookies, sin errores; solo se guarda si la guía se vio (evidencias/T-89/adelanto.md) |
| T-90 Navegadores y tamaños | IA (asistente) | Pendiente | — |
| T-91 Sitio publicado en Vercel | IA (asistente) | Pendiente | — |
| T-92 Lighthouse | IA (asistente) | Completada | Lighthouse accesibilidad 100 sin fallos en portada, menú, bienvenida, simulador, ajustes y etapa 2 (evidencias/T-92/lighthouse-tuberculosis.html) |
| T-93 Casos de prueba manuales | IA (asistente) | Pendiente | — |
| T-94 Revisión del historial de verificación | Sebastian Madrigal Torres | Pendiente | — |
| T-95 Enlaces de fuentes | IA (asistente) | Pendiente | — |
| T-96 Ruta de nuevas enfermedades | IA (asistente) | Completada | Enfermedad de prueba desde la plantilla en copia temporal: pasa el validador, aparece en el menú y carga con vite build y vite preview sin cambiar el código; no se subió (evidencias/T-96/) |
| T-97 Ensayo de la presentación | Sebastian Madrigal Torres | Pendiente | — |
| T-98 README final | IA (asistente) | Pendiente | — |
| T-99 Créditos y licencias completos | IA (asistente) | Pendiente | — |
| T-100 Limitaciones conocidas | IA (asistente) | Pendiente | — |
| T-101 Entrega final | Sebastian Madrigal Torres | Pendiente | — |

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
- **Tareas completadas:** 90 de 101
- **Pruebas ejecutadas:** 0
- **Errores pendientes:** 0
- **Observaciones:** completadas T-01 a T-96. Equipo de referencia: 60 fps estables en la escena de prueba. Sitio: https://crono-patia3-d.vercel.app
