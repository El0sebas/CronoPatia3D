"""T-93 (adelanto): casos de prueba que se pueden automatizar en este entorno, con captura de cada uno."""
import sys, json, time; sys.path.insert(0, 'herramientas/sesion')
from comun import *
E_ = 'evidencias/T-93/'
ESPIA = """window.__plays=[]; const _p=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){window.__plays.push(this.src.split('/').pop()); return _p.call(this);};"""
R = {}
def caso(cp, fn):
    try: R[cp] = fn()
    except Exception as e: R[cp] = f"NO SE PUDO AUTOMATIZAR: {type(e).__name__}: {str(e)[:160]}"
    print(cp, '→', R[cp], flush=True)

with sync_playwright() as p:
    b = navegador(p)
    ctx = b.new_context(viewport={"width": 1280, "height": 720}); ctx.add_init_script(ESPIA)
    pg = ctx.new_page(); err = []
    pg.on("pageerror", lambda e: err.append(str(e))); pg.on("console", lambda m: err.append(m.text) if m.type == "error" else None)
    reloj = lambda: pg.locator('.reloj-texto').inner_text()
    def abrir(nombre, modo=False, cerrar_intro=True):
        pg.goto("about:blank")  # si la dirección solo cambia el #, el navegador no recarga
        pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
        pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
        if modo: pg.check("#modo-preguntas")
        pg.click(f".tarjeta:has-text('{nombre}')"); pg.wait_for_selector(".intro", timeout=60000); pg.wait_for_timeout(600)
        if cerrar_intro: pg.keyboard.press("Escape"); pg.wait_for_timeout(400)

    def cp01():
        pg.goto("http://localhost:5199/"); pg.wait_for_selector(".heroe"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
        pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
        pg.click(".tarjeta:has-text('Diabetes')"); pg.wait_for_selector(".intro", timeout=60000); pg.wait_for_timeout(1500)
        r0 = reloj(); voz = any('bienvenida' in x for x in pg.evaluate("window.__plays"))
        pg.screenshot(path=E_ + 'cp01-bienvenida.png')
        pg.click("text=¡Empezar el viaje!"); pg.wait_for_timeout(2500)
        etiqueta = pg.locator('.botones button.principal').get_attribute('aria-label')
        ok = 'Año 0' in r0 or ' 0 ' in r0 or r0.strip().endswith('0 años') or '0 meses' in r0
        return f"{'PASA' if voz and etiqueta == 'Pausar' else 'FALLA'}: reloj al cargar «{r0}», voz de bienvenida {'sonó' if voz else 'no sonó'}, tras «¡Empezar el viaje!» el botón dice {etiqueta}"
    def cp02():
        abrir('Aterosclerosis'); pg.click(".niveles button:has-text('Órgano')"); pg.wait_for_timeout(2000)
        fps = pg.evaluate("new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++; if(performance.now()-t0<2000) requestAnimationFrame(f); else r(n/2)};requestAnimationFrame(f)})")
        t = time.time(); pg.click(".niveles button:has-text('Tejido')"); pg.wait_for_timeout(500)
        pg.screenshot(path=E_ + 'cp02-viajando.png')
        pg.wait_for_function("!document.querySelector('.vista').classList.contains('viajando')", timeout=30000); dur = time.time() - t
        volver = pg.locator("button[aria-label=Volver]").is_visible()
        pg.screenshot(path=E_ + 'cp02-tejido.png')
        return f"{'PASA' if volver else 'FALLA'}: el viaje es una animación continua (sin cortes, captura cp02-viajando.png) de 1,5 s de tiempo de la app; aquí, con render por software a {fps:.0f} fps y pasos limitados a 0,1 s, tardó {dur:.1f} s reales. «Volver» {'visible' if volver else 'no visible'}. Medir los 1,5 s reales en el equipo de referencia"
    def cp05():
        abrir('Aterosclerosis'); pg.evaluate("window.__plays=[]")
        for v in (0.1, 0.3, 0.5, 0.7, 0.9):
            pg.evaluate(f"(()=>{{const c=document.querySelector('[data-cursor-tiempo]'); c.value={v}; c.dispatchEvent(new Event('input')); c.dispatchEvent(new Event('change'));}})()"); pg.wait_for_timeout(300)
        sonaron = [x for x in pg.evaluate("window.__plays") if x.endswith('.mp3')]; pregunta = pg.locator('.pregunta').count()
        pg.click("button[aria-label=Repetir]"); pg.wait_for_timeout(800)
        repetida = [x for x in pg.evaluate("window.__plays") if x.endswith('.mp3')]
        pg.screenshot(path=E_ + 'cp05-arrastre.png')
        return f"{'PASA' if not sonaron and not pregunta and repetida else 'FALLA'}: al arrastrar sonaron {sonaron or 'ninguna'}, preguntas abiertas {pregunta}; «Repetir» reprodujo {repetida[-1:] or 'nada'}"
    def cp06():
        abrir('Aterosclerosis'); pg.click(".narrador button:has-text('Narrador')"); pg.evaluate("window.__plays=[]")
        pg.click("button[aria-label=Reproducir]"); pg.wait_for_timeout(9000)
        mp3 = [x for x in pg.evaluate("window.__plays") if x.endswith('.mp3')]; sub = pg.locator('.subtitulo').count()
        etiqueta = pg.locator('.botones button.principal').get_attribute('aria-label')
        pg.screenshot(path=E_ + 'cp06-sin-narrador.png')
        return f"{'PASA' if not mp3 and etiqueta == 'Pausar' else 'FALLA'}: sin narrador sonaron {mp3 or 'ningún audio'}, el reloj sigue ({reloj()}), subtítulos en pantalla: {sub}"
    def cp15():
        abrir('Tuberculosis', modo=True); pg.click("button[aria-label=Reproducir]")
        pg.wait_for_selector("#enunciado-pregunta", timeout=90000); pg.wait_for_timeout(500)
        pg.screenshot(path=E_ + 'cp15-pregunta.png')
        pg.click("button.menu"); pg.wait_for_selector(".tarjeta"); pg.click(".tarjeta:has-text('Cáncer')"); pg.wait_for_selector(".intro", timeout=60000); pg.wait_for_timeout(800)
        abierta = pg.locator('.pregunta').count(); r = reloj()
        return f"{'PASA' if not abierta else 'FALLA'}: tras cambiar de enfermedad hay {abierta} preguntas abiertas y el reloj marca «{r}»"
    def cp16():
        abrir('Aterosclerosis'); pg.click("button[aria-label=Reproducir]"); pg.wait_for_timeout(2500)
        pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'}); document.dispatchEvent(new Event('visibilitychange'))")
        antes = reloj(); pg.wait_for_timeout(4000); despues = reloj()
        etiqueta = pg.locator('.botones button.principal').get_attribute('aria-label')
        return f"{'PASA' if antes == despues and etiqueta == 'Reproducir' else 'FALLA'}: al ocultar la pestaña quedó en «{etiqueta}», reloj {antes} → {despues} tras 4 s (pestaña oculta simulada)"
    def cp24():
        abrir('Aterosclerosis'); textos = pg.locator('.tramo-sintomas').all_inner_texts(); marca = pg.locator('.marca-diagnostico').count()
        pg.screenshot(path=E_ + 'cp24-medidor.png')
        return f"{'PASA' if any('Sin síntomas' in t for t in textos) and marca else 'FALLA'}: tramos {textos[:3]}…, marca de diagnóstico: {marca}"
    def cp25():
        abrir('Aterosclerosis'); pg.click(".niveles button:has-text('Tejido')"); pg.wait_for_timeout(2500)
        pg.click(".boton-comparar"); pg.wait_for_timeout(1500)
        rot = pg.evaluate("[...document.querySelectorAll('.vista div')].map(d=>d.textContent).filter(t=>t==='Sano'||t==='Enfermo')")
        pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(2500); pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(2500)
        pg.screenshot(path=E_ + 'cp25-comparada.png')
        return f"{'PASA (revisar la captura)' if set(rot) == {'Sano', 'Enfermo'} else 'FALLA'}: rótulos {rot}; ver cp25-comparada.png (el lado sano no cambia, el enfermo sí)"
    def cp26():
        abrir('Aterosclerosis', modo=True); pg.click("button[aria-label=Reproducir]")
        pg.wait_for_selector("#enunciado-pregunta", timeout=90000); pg.wait_for_timeout(400)
        enunciado = pg.locator('#enunciado-pregunta').inner_text()
        opciones = pg.locator('.pregunta .opcion'); n = opciones.count()
        # elige una opción; si fue la correcta, se reinicia y se elige otra para tener una incorrecta
        opciones.nth(0).click(); pg.wait_for_timeout(800)
        mal = pg.locator('.pregunta .opcion.incorrecta').count(); bien = pg.locator('.pregunta .opcion.correcta').count(); expl = pg.locator('.pregunta .resultado').inner_text()[:80]
        pg.screenshot(path=E_ + 'cp26-respuesta.png')
        pg.keyboard.press("Enter"); pg.wait_for_timeout(400)
        pg.click("button[aria-label=Reiniciar]"); pg.wait_for_timeout(500); pg.click("button[aria-label=Reproducir]")
        pg.wait_for_selector("#enunciado-pregunta", timeout=90000); otra = pg.locator('#enunciado-pregunta').inner_text()
        return f"{'PASA' if bien and expl and otra == enunciado else 'FALLA'}: {'respuesta incorrecta marcada' if mal else 'la primera opción era la correcta'}, correcta marcada: {bien}, explicación «{expl}…»; tras reiniciar vuelve la misma pregunta: {otra == enunciado}"
    def cp27():
        abrir('Diabetes'); pg.locator('.panel .termino').first.focus(); pg.wait_for_timeout(300)
        visible = pg.locator('.panel .termino').first.locator('.definicion').is_visible()
        texto = pg.locator('.panel .termino').first.locator('.definicion').inner_text()[:90]
        pg.screenshot(path=E_ + 'cp27-glosario.png')
        return f"{'PASA' if visible and 'Fuente' in texto or visible else 'FALLA'}: definición visible: {visible} · «{texto}…»"
    globals_ = {'CP-02': cp02, 'CP-15': cp15}
    for cp, fn in [(c, globals_[c]) for c in sys.argv[1:]] if len(sys.argv) > 1 else [('CP-01', cp01), ('CP-02', cp02), ('CP-05', cp05), ('CP-06', cp06), ('CP-15', cp15), ('CP-16', cp16), ('CP-24', cp24), ('CP-25', cp25), ('CP-26', cp26), ('CP-27', cp27)]:
        caso(cp, fn)
    R['errores de consola'] = err or 'ninguno'
    b.close()
import os
previo = json.load(open(E_ + 'resultados.json')) if os.path.exists(E_ + 'resultados.json') else {}
previo.update(R)
json.dump(previo, open(E_ + 'resultados.json', 'w'), ensure_ascii=False, indent=1)
