"""Captura cada etapa en cada nivel disponible (sin narrador, tarjetas cerradas) para revisar el 3D."""
import sys, time; sys.path.insert(0, '/home/claude/scripts')
from comun import *
nombre, corto = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b = navegador(p)
    pg = b.new_page(viewport={"width": 1100, "height": 760}); err = []
    pg.on("pageerror", lambda e: err.append(str(e))); pg.on("console", lambda m: err.append(m.text) if m.type == "error" and 'GL' not in m.text else None)
    pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
    pg.click(f".tarjeta:has-text('{nombre}')"); pg.wait_for_selector(".intro", timeout=90000); pg.wait_for_timeout(500)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    pg.click(".narrador button[aria-label='Narrador']")
    def esperar_viaje():
        t = time.time()
        while time.time() - t < 25 and pg.evaluate("document.querySelector('.vista').classList.contains('viajando')"): pg.wait_for_timeout(300)
        pg.wait_for_timeout(1500)
    i = 0; vistas = set()
    while True:
        etapa = pg.evaluate("document.querySelector('.chip-etapa').textContent")
        niveles = pg.evaluate("[...document.querySelectorAll('.niveles button')].filter(b=>!b.disabled && !/Volver/.test(b.textContent)).map(b=>b.textContent.trim())")
        for n in niveles:
            pg.click(f".niveles button:has-text('{n}')"); esperar_viaje()
            pg.evaluate("document.querySelectorAll('.asi-se-siente, .tarjeta-parte').forEach(e=>e.hidden=true)")
            pg.locator('.vista').screenshot(path=f"/tmp/qa3d/{corto}-{i}-{n}.png")
        print(i, etapa, niveles, flush=True)
        if pg.locator("button[aria-label='Etapa siguiente'][aria-disabled=true]").count() or etapa in vistas: break
        vistas.add(etapa)
        pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(800); i += 1
    # vista comparada en la última etapa
    pg.click(".boton-comparar"); esperar_viaje(); pg.wait_for_timeout(2000)
    pg.evaluate("document.querySelectorAll('.asi-se-siente').forEach(e=>e.hidden=true)")
    pg.locator('.vista').screenshot(path=f"/tmp/qa3d/{corto}-comparada.png")
    print('errores:', err)
    b.close()
