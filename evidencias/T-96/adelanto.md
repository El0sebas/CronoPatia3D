# T-96 — Ruta de nuevas enfermedades (adelanto del 2026-12-09)

La tarea sigue **abierta** (depende de T-87). Prueba hecha en una **copia temporal** del repositorio (`git worktree`), borrada al terminar: nada se subió a `main`.

1. **Desde la plantilla:** `crear-prueba.py` recorre `herramientas/plantilla-enfermedad.json` clave por clave (incluida `presentacion`) y llena cada una con contenido ficticio de la enfermedad de ejemplo, marcado «[PRUEBA — no es contenido médico]». No quedó ninguna clave de la plantilla sin llenar ni sobró ninguna.
2. **Archivos:** el modelo, la tarjeta y dos narraciones van en `public/modelos/prueba-ruta/` y `public/audio/prueba-ruta/`.
3. **Validador (`npm test -- datos-reales`):** al principio rechazó la enfermedad, por dos motivos:
   - usaba estructuras que no estaban en el catálogo (`nodo_a`);
   - las citas de los catálogos comunes (estructuras y glosario) no estaban verificadas.

   En la copia temporal se usaron los catálogos ficticios de la enfermedad de ejemplo, verificados solo allí. Con eso, la enfermedad pasó el modo presentación.
4. **Índice:** se añadió su entrada a `public/datos/indice.json`.
5. **`vite build` y `vite preview`:** sin cambiar el código:
   - la tarjeta aparece en el menú (`menu-con-prueba.png`);
   - la portada la nombra en «Elige una enfermedad»;
   - carga con su bienvenida (`bienvenida-prueba.png`);
   - no hay franja de desarrollo ni errores en la consola.
6. **Retirada:** la copia temporal se borró y el repositorio quedó igual.

**Lo que se aprendió:** el modo presentación revisa también los catálogos comunes, así que **ninguna enfermedad se publica hasta que estén verificadas las citas de `verificacion/citas-catalogos.md`**. Conviene que el responsable empiece por esa lista.
