"""Recorrido completo de una enfermedad con narrador: registra narraciones, historias, tarjeta y final."""
import sys, json, time; sys.path.insert(0, '/home/claude/scripts')
from comun import *
ESPIA = """window.__plays=[]; const _p=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){window.__plays.push([this.src.split('/').pop(), performance.now()/1000|0]); return _p.call(this);};"""
nombre, corto = sys.argv[1], sys.argv[2]
LIMITE = int(sys.argv[3]) if len(sys.argv) > 3 else 1500
ESTADO = """() => { const q = (s) => document.querySelector(s);
  return { reloj: q('.reloj-texto')?.textContent, boton: q('.botones button:nth-child(3)')?.getAttribute('aria-label'),
    chip: q('.chip-etapa')?.textContent, sub: q('.subtitulo')?.textContent || '', tarjeta: !!q('.asi-se-siente') && !q('.asi-se-siente').hidden,
    cierre: !!q('.cierre-viaje') && !q('.cierre-viaje').hidden, pregunta: !!q('.pregunta'), aviso: q('.aviso-escala:not([hidden])')?.textContent || '',
    plays: window.__plays.length, ultimo: window.__plays.at(-1)?.[0] }; }"""
with sync_playwright() as p:
    b = navegador(p)
    ctx = b.new_context(viewport={"width": 1100, "height": 680}); ctx.add_init_script(ESPIA)
    pg = ctx.new_page(); err = []
    pg.on("pageerror", lambda e: err.append(str(e))); pg.on("console", lambda m: err.append(m.text) if m.type in ("error", "warning") and 'GL' not in m.text and 'GPU' not in m.text else None)
    pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
    pg.click(f".tarjeta:has-text('{nombre}')"); pg.wait_for_selector(".intro", timeout=90000); pg.wait_for_timeout(500)
    pg.click("text=¡Empezar el viaje!")
    t0 = time.time(); antes = {}; log = []; plays_vistos = 0
    def maxima():
        # la velocidad más rápida de la fase, para no esperar años de reloj entre narraciones
        pg.evaluate("""() => { const s = [...document.querySelectorAll('select')].find(x => x.closest('.tiempo')); if (!s) return; const i = s.options.length - 1; if (s.selectedIndex !== i) { s.selectedIndex = i; s.dispatchEvent(new Event('change')); } }""")
    while time.time() - t0 < LIMITE:
        maxima()
        e = pg.evaluate(ESTADO)
        seg = round(time.time() - t0)
        if e['plays'] > plays_vistos:
            nuevos = pg.evaluate(f"window.__plays.slice({plays_vistos}).map(x=>x[0])"); plays_vistos = e['plays']
            for n in nuevos: log.append((seg, 'suena', n, e['reloj'], e['chip']))
        for k in ('chip', 'tarjeta', 'cierre', 'boton', 'aviso'):
            if e[k] != antes.get(k): log.append((seg, k, e[k], e['reloj'], e['chip']))
        if e['sub'] != antes.get('sub') and e['sub']: log.append((seg, 'sub', e['sub'][:60], e['reloj'], ''))
        antes = e
        if e['boton'] == 'Reproducir' and not e['cierre']: pg.click(".botones button:nth-child(3)"); log.append((seg, 'clic', 'Reproducir', e['reloj'], e['aviso'][:40]))
        if e['cierre']:
            pg.wait_for_timeout(6000); e = pg.evaluate(ESTADO)
            nuevos = pg.evaluate(f"window.__plays.slice({plays_vistos}).map(x=>x[0])"); log += [(round(time.time()-t0), 'suena', n, '', '') for n in nuevos]
            pg.screenshot(path=f"/tmp/qa/{corto}-final.png"); break
        pg.wait_for_timeout(700)
    for l in log: print(*l, sep=' | ')
    print('TOTAL', round(time.time() - t0), 's · errores:', err)
    b.close()
