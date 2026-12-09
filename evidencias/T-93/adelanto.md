# T-93 — Casos de prueba (matriz final, 2026-12-09)

Los 27 casos vigentes tienen resultado (CP-23 se retiró en el spec 1.2). Los que pedían el equipo de referencia los comprobó el responsable en su portátil y en el sitio de Vercel. Los casos automáticos se ejecutaron en Chrome con render por software, con `casos.py`; los resultados también están en `resultados.json`.

| Caso | Cómo | Resultado | Evidencia |
|---|---|---|---|
| CP-01 | Automático | PASA: reloj al cargar «Antes de la diabetes · 0 años», voz de bienvenida sonó, tras «¡Empezar el viaje!» el botón dice Pausar | cp01-bienvenida.png |
| CP-02 | Automático | PASA: el viaje es una animación continua (sin cortes, captura cp02-viajando.png) de 1,5 s de tiempo de la app; aquí, con render por software a 4 fps y pasos limitados a 0,1 s, tardó 9.2 s reales. «Volver» visible. Medir los 1,5 s reales en el equipo de referencia | cp02-viajando.png, cp02-tejido.png |
| CP-03 | Prueba unitaria | Pasa: `pruebas/velocidades.test.ts` (etapas en sus tiempos y ×5 a 5 años/s). | — |
| CP-04 | Prueba unitaria | Pasa: `pruebas/reproductor.test.ts` (espera, saltar detiene el audio y el reloj sigue). | — |
| CP-05 | Automático | PASA: al arrastrar sonaron ninguna, preguntas abiertas 0; «Repetir» reprodujo ['n6.mp3'] | cp05-arrastre.png |
| CP-06 | Automático | PASA: sin narrador sonaron ningún audio, el reloj sigue (Fase crónica · 3,7 años), subtítulos en pantalla: 1 | cp06-sin-narrador.png |
| CP-07 | Prueba unitaria | Pasa: `pruebas/validar.test.ts` («un síntoma sin cita… se rechazan», con la etapa y el dato). | — |
| CP-08 | Prueba unitaria y T-87 | Pasa: en desarrollo cargan con la franja; en la versión publicada el validador las rechaza (ver `evidencias/T-87/adelanto.md`). | — |
| CP-09 | Prueba unitaria | Pasa: `pruebas/velocidades.test.ts` (límite de fase, aviso y velocidad inicial de la fase siguiente). | — |
| CP-10 | Prueba unitaria | Pasa: `pruebas/pendientes.test.ts` (dos narraciones en orden, sin solaparse). | — |
| CP-11 | Prueba unitaria | Pasa: `pruebas/capas.test.ts` (piel semitransparente sobre lo resaltado). | — |
| CP-12 | Prueba unitaria | Pasa: `pruebas/modelos.test.ts` y `pruebas/validar.test.ts` (etapas solapadas o nodo inexistente: no carga, con la regla). | — |
| CP-13 | Prueba unitaria | Pasa: `pruebas/errores.test.ts` (aviso con el nombre; panel y narración siguen). | — |
| CP-14 | Prueba unitaria | Pasa: `pruebas/reproductor.test.ts` (5 s después de lo que debía durar, el reloj sigue). | — |
| CP-15 | Automático | PASA: tras cambiar de enfermedad hay 0 preguntas abiertas y el reloj marca «Formación · 0 años» | cp15-pregunta.png |
| CP-16 | Automático | PASA: al ocultar la pestaña quedó en «Reproducir», reloj Fase crónica · 0 años → Fase crónica · 0 años tras 4 s (pestaña oculta simulada) | — |
| CP-17 | T-96 | Pasa: enfermedad de prueba solo con archivos y el índice, en el menú sin cambiar el código (`evidencias/T-96/`). | — |
| CP-18 | Prueba unitaria | Pasa: `pruebas/pendientes.test.ts` (efecto en su momento); falta verlo y oírlo en el equipo de referencia. | — |
| CP-19 | Responsable | Pasa: el responsable confirmó en el sitio publicado que la sangre y el latido siguen mientras habla el narrador (2026-12-09). | Confirmación en el chat de la sesión |
| CP-20 | Prueba unitaria | Pasa: `pruebas/calidad.test.ts` (a los 3 s pasa a básica y se queda); falta probarlo limitando la CPU en el equipo de referencia. | — |
| CP-21 | Responsable y T-89 | Pasa: sin peticiones externas (`evidencias/T-89/`) y, según el responsable, con el wifi apagado las cuatro cargan y funcionan (2026-12-09). | `evidencias/T-89/`, confirmación del responsable |
| CP-22 | Responsable | Pasa: el responsable escuchó los audios de las narraciones. Los tiempos de los subtítulos los comprueba `generar-voces.py` (± 250 ms). Las voces nuevas de «En su día a día» se escuchan al aprobar esa mejora. | Confirmación del responsable |
| CP-23 | — | Retirado en el spec 1.2 (ya no hay presentación en clase). | — |
| CP-24 | Automático | PASA: tramos ['Sin síntomas', 'Sin síntomas', 'Sin síntomas']…, marca de diagnóstico: 1 | cp24-medidor.png |
| CP-25 | Automático | PASA (revisar la captura): rótulos ['Sano', 'Enfermo']; ver cp25-comparada.png (el lado sano no cambia, el enfermo sí) | cp25-comparada.png |
| CP-26 | Automático | PASA: la primera opción era la correcta, correcta marcada: 1, explicación «¡Correcto! En la capa interna de la arteria se acumulan grasas, células inflamat…»; tras reiniciar vuelve la misma pregunta: True | cp26-respuesta.png |
| CP-27 | Automático | PASA: definición visible: True · «Hormona que produce el páncreas y que ayuda a que la glucosa entre en las células para usa…» | cp27-glosario.png |
| CP-28 | Responsable (T-91) | Pasa: el responsable abrió `https://crono-patia3-d.vercel.app` y confirmó que se ven y cargan las cuatro enfermedades (2026-12-09). | Captura del sitio enviada en el chat, `evidencias/T-91/` |

Errores de consola durante los casos automáticos: ninguno.

**Defectos encontrados:** ninguno. En CP-02 y CP-15 los dos primeros intentos fallaron por errores del script de prueba (selector del botón Menú y espera demasiado corta con render por software), no de la app.
