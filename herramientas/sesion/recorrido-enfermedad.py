import sys, time; sys.path.insert(0, '/home/claude/scripts')
from comun import *
E = '/home/claude/cronopatia3d/evidencias/T-72/'
LEER = """({reloj: document.querySelector('.reloj-texto').textContent, boton: document.querySelector('.botones button:nth-child(3)').getAttribute('aria-label'),
  sub: document.querySelector('.subtitulo').hidden ? '' : document.querySelector('.subtitulo').textContent, aviso: document.querySelector('.aviso-escala').hidden ? '' : document.querySelector('.aviso-escala').textContent,
  final: !document.querySelector('.final').hidden, pregunta: document.querySelector('#enunciado-pregunta')?.textContent ?? '', nivel: document.querySelector('.niveles button[aria-pressed=true]')?.textContent,
  panel: document.querySelector('.panel h2')?.textContent, vista: document.querySelector('.aviso-vista, .vista-no-disponible')?.textContent ?? ''})"""
t0 = time.time(); visto = set()
def log(pg, que):
    d = pg.evaluate(LEER)
    print(f"[{time.time()-t0:5.1f} s] {que}: {d['reloj']} · {d['boton']} · nivel {d['nivel']} · panel «{d['panel']}»" + (f" · «{d['sub'][:60]}»" if d['sub'] else '') + (f" · aviso «{d['aviso']}»" if d['aviso'] else '') + (f" · PREGUNTA «{d['pregunta']}»" if d['pregunta'] else '') + (" · FIN" if d['final'] else '') + (f" · {d['vista']}" if d['vista'] else ''), flush=True)
    return d
with sync_playwright() as p:
    b = navegador(p)
    ctx = b.new_context(viewport={"width": 1280, "height": 720}, record_video_dir="/tmp/video72", record_video_size={"width": 1280, "height": 720})
    pg = ctx.new_page(); err = []
    pg.on("pageerror", lambda e: err.append(str(e))); pg.on("console", lambda m: err.append(m.text) if m.type in ("error", "warning") and "GL Driver" not in m.text else None)
    pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta"); pg.screenshot(path=E + "0-menu.png")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")  # sin la guía de los controles
    pg.check("#modo-preguntas"); pg.click(".tarjeta:has-text('Aterosclerosis')")
    pg.wait_for_selector(".simulador, .pantalla-error", timeout=40000); pg.wait_for_timeout(2500)
    if pg.locator(".pantalla-error").count():
        print("ERROR DE CARGA:", pg.inner_text(".pantalla-error")); sys.exit(1)
    log(pg, "cargada"); pg.screenshot(path=E + "1-cuerpo.png")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(500)  # cierra la bienvenida
    pg.click("button[aria-label=Reproducir]")
    fin = time.time() + 400
    while time.time() < fin:
        d = pg.evaluate(LEER)
        clave = (d['panel'], bool(d['sub']), d['pregunta'], d['aviso'], d['final'])
        if clave not in visto:
            visto.add(clave); log(pg, "cambio")
            nombre = f"{len(visto):02d}"
            pg.screenshot(path=f"/tmp/t72-{nombre}.png")
        if d['pregunta']:
            pg.wait_for_timeout(800); pg.keyboard.press("1"); pg.wait_for_timeout(1500); pg.keyboard.press("Enter")
        elif d['aviso'] and d['boton'] == 'Reproducir':
            pg.wait_for_timeout(1200); pg.click("button[aria-label=Reproducir]")
        elif d['final']:
            break
        elif not d['sub'] and d['boton'] == 'Pausar':
            pg.evaluate("""() => { const s = document.querySelector('select[aria-label=Velocidad]');
              if (s.options.length && s.selectedIndex !== s.options.length - 1) { s.selectedIndex = s.options.length - 1; s.dispatchEvent(new Event('change')); } }""")
        pg.wait_for_timeout(300)
    log(pg, "terminó"); pg.screenshot(path=E + "9-final.png")
    print("errores:", err or "ninguno")
    ctx.close(); b.close()
