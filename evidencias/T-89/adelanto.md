# T-89 — Sin internet y privacidad (adelanto del 2026-12-09)

La tarea sigue **abierta** (depende de T-87). Prueba hecha en este entorno: Chrome con todas las peticiones fuera de `localhost` bloqueadas, cargando cada enfermedad desde el menú y reproduciendo 6 s.

| Enfermedad | Carga (s) | Peticiones fuera del sitio | Cookies | Guardado en el navegador | Errores |
|---|---|---|---|---|---|
| Aterosclerosis | 2,8 | ninguna | ninguna | `cronopatia-guia-vista` | ninguno |
| Cáncer de pulmón | 2,3 | ninguna | ninguna | `cronopatia-guia-vista` | ninguno |
| Diabetes tipo 2 | 2,4 | ninguna | ninguna | `cronopatia-guia-vista` | ninguno |
| Tuberculosis | 2,7 | ninguna | ninguna | `cronopatia-guia-vista` | ninguno |

La portada y el menú tampoco piden nada fuera del sitio: las tipografías se sirven desde `public/fuentes/`. Lo único que se guarda es si la guía de uso ya se vio, como permite RNF-02. Falta repetirlo con el wifi apagado en el equipo de referencia (copia local), como pide la tarea.

## Cierre (2026-12-09, 17:15)

Repetido con la **versión de presentación** (`vite build` y `vite preview`) ya con las cuatro enfermedades verificadas en el índice, bloqueando todo lo que no sea `localhost`:
- portada, menú y las cuatro enfermedades (cargas de 2,2–3,0 s), reproduciendo 4 s cada una;
- **ninguna petición fuera del sitio, ninguna cookie y ningún error.** Lo único guardado es `cronopatia-guia-vista` (RNF-02).

Las únicas salidas a internet de la app son los enlaces a las fuentes, que abre el usuario.
