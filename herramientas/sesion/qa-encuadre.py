"""El botón «Órgano» lleva al lugar de la etapa (el ojo en «Daño en los ojos») y los rótulos de la vista comparada se ven."""
import sys, time; sys.path.insert(0, '/home/claude/scripts')
from comun import *
with sync_playwright() as p:
    b = navegador(p)
    pg = b.new_page(viewport={"width": 1100, "height": 760})
    pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
    pg.click(".tarjeta:has-text('Diabetes')"); pg.wait_for_selector(".intro", timeout=90000); pg.wait_for_timeout(500)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300); pg.click(".narrador button[aria-label='Narrador']")
    def esperar():
        t = time.time()
        while time.time() - t < 30 and pg.evaluate("document.querySelector('.vista').classList.contains('viajando')"): pg.wait_for_timeout(300)
        pg.wait_for_timeout(1500)
    for _ in range(3): pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(400)
    pg.click(".niveles button:has-text('Cuerpo')"); esperar()
    pg.click(".niveles button:has-text('Órgano')"); esperar()
    pg.evaluate("document.querySelectorAll('.asi-se-siente').forEach(e=>e.hidden=true)")
    pg.locator('.vista').screenshot(path="/tmp/qa/ojo-organo.png")
    pg.click(".boton-comparar"); pg.wait_for_timeout(3000)
    pg.locator('.vista').screenshot(path="/tmp/qa/ojo-comparada.png")
    for _ in range(2): pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(400)
    print('siguiente apagado en la última etapa:', pg.get_attribute("button[aria-label='Etapa siguiente']", 'aria-disabled'))
    b.close()
