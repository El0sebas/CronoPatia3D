import sys; sys.path.insert(0, '/home/claude/scripts')
from comun import *
with sync_playwright() as p:
    b = navegador(p)
    ctx = b.new_context(viewport={"width": 1280, "height": 760}, reduced_motion="reduce")
    pg = ctx.new_page()
    pg.goto("http://localhost:5199/#enfermedades"); pg.wait_for_selector(".heroe")
    print("aterriza en portada:", pg.locator(".heroe").count() == 1 and pg.locator(".tarjeta-menu, .inicio .tarjeta").count() == 0)
    pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
    pg.click(".tarjeta:has-text('Diabetes')"); pg.wait_for_selector(".intro", timeout=60000); pg.wait_for_timeout(500)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    pg.click(".narrador button:has-text('Narrador')")  # sin narrador: la historia va a su ritmo
    for _ in range(2): pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(400)
    pg.click("button[aria-label='Reproducir']"); pg.wait_for_timeout(1500)
    a = pg.locator(".escena-dia").screenshot(); pg.wait_for_timeout(700); c = pg.locator(".escena-dia").screenshot()
    print("con «reducir movimiento» la escena se mueve:", a != c)
    print("animación CSS de un efecto:", pg.evaluate("getComputedStyle(document.querySelector('.escena-dia .gota-sed path')).animationName"))
    b.close()
