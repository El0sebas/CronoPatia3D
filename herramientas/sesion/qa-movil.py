"""Interfaz en móvil y en un portátil bajo: portada, menú, simulador con la historia y final."""
import sys, time; sys.path.insert(0, '/home/claude/scripts')
from comun import *
with sync_playwright() as p:
    b = navegador(p)
    for nombre, vp, escala in [('movil', (390, 844), 2), ('portatil', (1280, 640), 1)]:
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=escala)
        pg = ctx.new_page(); err = []
        pg.on("pageerror", lambda e: err.append(str(e)))
        pg.goto("http://localhost:5199/"); pg.wait_for_selector(".heroe"); pg.wait_for_timeout(800)
        pg.screenshot(path=f"/tmp/qa/{nombre}-portada.png")
        pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta"); pg.wait_for_timeout(500)
        pg.screenshot(path=f"/tmp/qa/{nombre}-menu.png")
        pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
        pg.click(".tarjeta:has-text('Diabetes')"); pg.wait_for_selector(".intro", timeout=90000); pg.wait_for_timeout(800)
        pg.screenshot(path=f"/tmp/qa/{nombre}-intro.png")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
        pg.click(".narrador button[aria-label='Narrador']")  # sin narrador: la tarjeta sale cuando no hay subtítulos delante
        for _ in range(2): pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(300)
        if pg.evaluate("document.querySelector('.botones button:nth-child(3)').getAttribute('aria-label')") == 'Reproducir': pg.click(".botones button:nth-child(3)")
        t = time.time()
        while time.time() - t < 60 and not pg.evaluate("(()=>{const t=document.querySelector('.asi-se-siente'); return t && !t.hidden})()"): pg.wait_for_timeout(500)
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f"/tmp/qa/{nombre}-historia.png")
        pg.evaluate("(()=>{const c=document.querySelector('[data-cursor-tiempo]'); c.value=0.999; c.dispatchEvent(new Event('input'));})()")
        if pg.evaluate("document.querySelector('.botones button:nth-child(3)').getAttribute('aria-label')") == 'Reproducir': pg.click(".botones button:nth-child(3)")
        pg.wait_for_timeout(6000)
        pg.screenshot(path=f"/tmp/qa/{nombre}-final.png")
        print(nombre, 'errores:', err)
        ctx.close()
    b.close()
