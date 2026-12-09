# T-90 — Navegadores y tamaños (adelanto del 2026-12-09)

La tarea sigue **abierta** (depende de T-87).

**Tamaño de los modelos por enfermedad** (límite ≤ 30 MB, RNF-05):

| Enfermedad | Modelos | Total | Audio |
|---|---|---|---|
| Aterosclerosis | 5 capas del cuerpo + `organo.glb` | 2,01 MB | 0,75 MB |
| Cáncer de pulmón | 5 capas del cuerpo + `organo.glb` | 1,99 MB | 0,57 MB |
| Diabetes tipo 2 | 5 capas del cuerpo + `organo.glb` | 1,96 MB | 0,61 MB |
| Tuberculosis | 5 capas del cuerpo + `organo.glb` | 2,22 MB | 0,59 MB |

**Navegadores:** en este entorno solo hay Chrome. Las cuatro cargan en 2,3–2,8 s con render por software (ver T-89). Edge y Firefox se prueban en el equipo de referencia: abrir `npm run dev`, cargar cada enfermedad desde el menú y anotar si carga en ≤ 10 s.
