# Control de calidad completo (2026-12-09)

Pedido del responsable: revisar todo (animaciones, modelos, sonidos, errores) y arreglar o mejorar lo que se pueda, con atención a que las mini animaciones se cierren solas. Pruebas en Chrome con render por software (unos 4 fps: los tiempos del reloj van más lentos que en un equipo real, la lógica es la misma). Los scripts están en `herramientas/sesion/qa-*.py`.

## Qué se revisó

| Área | Cómo | Resultado |
|---|---|---|
| Recorrido completo con narrador, las 4 enfermedades | `qa-recorrido.py`: de la bienvenida al final, a la velocidad más rápida de cada fase | Las 21 historias suenan, cada una después de la narración de su etapa; el reloj las espera; la tarjeta aparece con la historia y se cierra sola unos 3 s después; el final muestra su tarjeta y suena la despedida. Cero errores y cero avisos en consola |
| Casos límite de la historia | `qa-limites.py` (27 comprobaciones) | Pasan las 27: pausa y reanudar, «Saltar», cerrar la tarjeta, saltar de etapa, «Etapa anterior», velocidad de la voz 1,5×, apagar el narrador, sin narrador (subtítulos de la historia, sin voz, cierre solo) |
| Casos de prueba del spec | `casos.py` | CP-01, 02, 05, 06, 15, 16, 24, 25, 26, 27 pasan |
| 3D de cada etapa en cada nivel y vista comparada | `qa-3d.py` | Cargan sin errores. Se encontraron los fallos 4 y 5 |
| «Reducir movimiento» del sistema | `reducido.py` con la preferencia emulada | La historia se mueve y sus efectos también |
| Teléfono (390 px) y portátil bajo (1280×640) | `qa-movil.py` | Se encontraron los fallos 6 a 8 |
| Volumen de las 50 voces | ffmpeg `ebur128` | De -14,5 a -18,6 LUFS antes; de -15,6 a -16,4 después (fallo 3) |
| Accesibilidad | Lighthouse en 8 pasos (portada, menú, bienvenida, simulador, ajustes, etapa 2, tarjeta de una parte, final) | 100 en todos |
| Pruebas y build | `npx vitest run`, `npm run build` | 133 pruebas pasan; build correcta |

## Fallos encontrados y arreglados

1. **Una historia no se contaba en una etapa corta** (aterosclerosis, «Ruptura de la placa»: 15 minutos de reloj). La voz esperaba 0,4 s antes de detener el reloj, y en ese tiempo la etapa terminaba. Ahora el reloj se detiene en cuanto la historia puede empezar y la voz entra tras el respiro. Repetido el recorrido: suenan las 6 historias.
2. **Cerrar la tarjeta antes de que empezara su voz no la cancelaba**: la voz habría sonado después con la tarjeta cerrada. Ahora «Cerrar» la cancela. Lo mismo si la historia ya se vio entera sin narrador y luego se enciende el narrador.
3. **Voces con volúmenes distintos** (hasta 4 LU de diferencia entre una narración y una historia). Nueva herramienta `igualar-volumen.py`: todas a -16 LUFS con una ganancia fija, sin cambiar la duración (los subtítulos siguen sincronizados). Los generadores la aplican solos a cada voz nueva.
4. **«Órgano» mostraba el páncreas en «Daño en los ojos» y en «Daño en los nervios y los pies»**: el botón usaba el encuadre general del nivel. Ahora va al lugar que la narración de esa etapa mostró en ese nivel (el ojo, los pies).
5. **Los rótulos «Sano» y «Enfermo» quedaban detrás de la barra de niveles** cuando el 3D es angosto. Ahora van junto a la línea que divide las dos mitades, debajo de los niveles; la tarjeta de la historia baja un poco en la vista comparada.
6. **En un portátil bajo, la tarjeta del final tapaba sus botones** (el 3D medía unos 330 px de alto). Ahora la tarjeta se compacta según el alto disponible y los botones siempre se ven.
7. **En el teléfono la página se salía de la pantalla por la derecha** (el botón de pantalla completa y el volumen quedaban cortados) y la tarjeta de la historia se estiraba hasta tapar los subtítulos. Ahora la columna no se desborda, los niveles bajan a una segunda fila, el menú queda solo con su icono, los controles del narrador se acomodan en dos filas, la tarjeta ocupa el ancho de arriba y los subtítulos bajan a 22 px.
8. **Con poco alto de pantalla, la historia y los subtítulos se encimaban.** La lista de síntomas se esconde (siguen en el panel) y, con la historia abierta, los subtítulos se corren a la izquierda.

## Mejoras

- La tarjeta «Así se siente» ya no tapa el 3D mientras habla la narración: aparece cuando empieza su historia. Sin narrador, también espera a que terminen los subtítulos de la narración, para que la historia y sus subtítulos coincidan.
- Mientras habla la historia (y la despedida del final) el ambiente baja, como con las narraciones.
- «Etapa siguiente» se ve apagado en la última etapa (sin perder el foco).
- La primera pose de cada historia se dibuja directo (antes el personaje empezaba de pie y se acostaba en la cama). La escena solo escribe estilos cuando cambian.
- La portada y la guía cuentan las novedades: las historias del día a día y el clic en una parte del cuerpo.
- Créditos de la voz y README al día (historias, despedida, volumen igualado).

## Pendiente para el responsable

- Escuchar las historias nuevas y las voces igualadas en su equipo (CP-22). Ningún texto agrega datos: solo cuentan lo que dice el panel de cada etapa.
- La entrega final (T-101).
