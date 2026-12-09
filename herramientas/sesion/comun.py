"""Utilidades de Playwright para las evidencias: abre la app con la enfermedad de ejemplo."""
from playwright.sync_api import sync_playwright
ESPIA_AUDIO = """
window.__objetivos = [];
const o = AudioParam.prototype.setTargetAtTime;
AudioParam.prototype.setTargetAtTime = function (v, t, c) { window.__objetivos.push(Math.round(v * 1000) / 1000); return o.call(this, v, t, c); };
"""
def navegador(p):
    return p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
def abrir_ejemplo(b, modo=False, sin_narrador=True, viewport=(1280, 720)):
    pg = b.new_page(viewport={"width": viewport[0], "height": viewport[1]})
    pg.err = []
    pg.on("pageerror", lambda e: pg.err.append(str(e)))
    pg.on("console", lambda m: pg.err.append(m.text) if m.type == "error" else None)
    pg.add_init_script(ESPIA_AUDIO)
    pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal")
    pg.wait_for_selector(".tarjeta")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")  # sin la guía de los controles
    if modo: pg.check("#modo-preguntas")
    pg.click(".tarjeta")
    pg.wait_for_selector(".simulador", timeout=20000)
    pg.wait_for_timeout(1500)
    if pg.locator(".intro").count(): pg.keyboard.press("Escape"); pg.wait_for_timeout(500)  # cierra la bienvenida
    if sin_narrador: pg.click(".narrador button:has-text('Narrador')")
    return pg
