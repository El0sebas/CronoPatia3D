"""Graba la página de efectos moviendo el cursor de 0 a 1. Uso: video-cursor.py <salida.mp4> [js_al_cargar]"""
import glob, subprocess, sys, shutil
from playwright.sync_api import sync_playwright
salida = sys.argv[1]; js = sys.argv[2] if len(sys.argv) > 2 else None; js_final = sys.argv[3] if len(sys.argv) > 3 else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width":960,"height":540}, record_video_dir="/tmp/vcur", record_video_size={"width":960,"height":540})
    pg = ctx.new_page(); err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    pg.on("console", lambda m: err.append(m.text) if m.type == "error" else None)
    pg.goto("http://localhost:5199/pruebas/paginas/efectos.html"); pg.wait_for_function("window.PRUEBA", timeout=15000)
    if js: print("js:", pg.evaluate(js))
    pg.wait_for_timeout(1000)
    for i in range(0, 101, 2):
        pg.evaluate(f"document.getElementById('cursor').value = {i/100}"); pg.wait_for_timeout(120)
    pg.wait_for_timeout(1500)
    if js_final: print("js final:", pg.evaluate(js_final))
    print("errores:", err or "ninguno")
    ctx.close(); b.close()
subprocess.run(["ffmpeg","-loglevel","error","-y","-i",glob.glob("/tmp/vcur/*.webm")[0],"-c:v","libx264","-preset","veryfast","-crf","30","-pix_fmt","yuv420p","-an",salida], check=True)
shutil.rmtree("/tmp/vcur")
