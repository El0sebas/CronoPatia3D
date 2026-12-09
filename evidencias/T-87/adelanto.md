# T-87 — Pruebas automáticas (adelanto del 2026-12-09)

La tarea sigue **abierta**: depende de T-86 y su criterio pide todas las citas verificadas.

- `npx vitest run`: **31 archivos, 118 pruebas, todas pasan.** Hoy el índice de presentación está vacío, porque ninguna enfermedad tiene sus citas verificadas.
- Validador en **modo presentación** sobre las cuatro enfermedades de `pruebas/en-preparacion.json`. El único error es «cita sin verificar»; no falla ninguna otra regla (campos, límites, citas faltantes, fuentes, tiempos):

| Enfermedad | Errores | Tipo |
|---|---|---|
| aterosclerosis-iam | 168 | cita sin verificar |
| cancer-pulmon | 144 | cita sin verificar |
| diabetes-2 | 172 | cita sin verificar |
| tuberculosis | 153 | cita sin verificar |

Cuando el responsable verifique (`verificacion/`) y pase cada enfermedad al índice, se repite la prueba de datos reales en modo presentación y se cierra la tarea.
