# T-88 — Rendimiento por enfermedad (preparado el 2026-12-09)

Hay que medirlo en el **equipo de referencia** (HP Victus, RTX 3050). Este entorno dibuja por software a unos 4 fps y su medida no sirve.

**Cómo medir (unos 5 minutos por enfermedad):**
1. `npm run dev` y abrir `http://localhost:5173/#enfermedades` en Chrome con el cargador conectado.
2. Abrir las herramientas del navegador (F12) → `Ctrl+Shift+P` → escribir **«Show frame rate»** y activarlo. Aparece un contador de fps arriba a la izquierda.
3. Elegir la enfermedad, en **Ajustes → Calidad: alta**, cerrar la bienvenida y reproducir **60 s**. Anotar el mínimo de fps.
4. Repetir con **Ajustes → Vista sano vs. enfermo** activa y **Calidad: básica**.
5. Anotar los cuatro resultados (o pasármelos y yo los escribo en el README).

Criterio: ≥ 30 fps en ambos casos. El diseño nuevo no cambió la escena 3D salvo el fondo y las luces (mismo bloom, un poco más suave), así que no debería bajar respecto a T-05 (60 fps estables).
