"""Abre una URL del servidor de desarrollo en Chrome sin pantalla, espera, informa errores y guarda una captura.
Uso: python3 captura.py <ruta> <salida.png> [espera_ms] [script_js_opcional]"""
import sys
from playwright.sync_api import sync_playwright
ruta, salida = sys.argv[1], sys.argv[2]
espera = int(sys.argv[3]) if len(sys.argv) > 3 else 4000
js = sys.argv[4] if len(sys.argv) > 4 else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    errores = []
    pg.on("pageerror", lambda e: errores.append(f"pageerror: {e}"))
    pg.on("console", lambda m: errores.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") and "GL Driver Message" not in m.text else None)
    pg.on("response", lambda r: errores.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    pg.goto(f"http://localhost:5199{ruta}")
    pg.wait_for_timeout(espera)
    if js:
        print("js:", pg.evaluate(js))
    pg.screenshot(path=salida)
    print("errores:", errores or "ninguno")
    b.close()
