"""Casos límite de la historia «En su día a día» con narrador (aterosclerosis)."""
import sys, json, time; sys.path.insert(0, '/home/claude/scripts')
from comun import *
ESPIA = """window.__log=[]; const _p=HTMLMediaElement.prototype.play, _q=HTMLMediaElement.prototype.pause;
HTMLMediaElement.prototype.play=function(){window.__log.push('play '+this.src.split('/').pop()+' x'+this.playbackRate); return _p.call(this);};
HTMLMediaElement.prototype.pause=function(){if(!this.paused) window.__log.push('pause '+this.src.split('/').pop()); return _q.call(this);};"""
R = []
def ok(nombre, cond, detalle=''):
    R.append((nombre, bool(cond), detalle)); print(('PASA ' if cond else 'FALLA'), nombre, detalle, flush=True)
with sync_playwright() as p:
    b = navegador(p)
    ctx = b.new_context(viewport={"width": 1100, "height": 680}); ctx.add_init_script(ESPIA)
    pg = ctx.new_page(); err = []
    pg.on("pageerror", lambda e: err.append(str(e))); pg.on("console", lambda m: err.append(m.text) if m.type in ("error",) and 'GL' not in m.text else None)
    q = lambda js: pg.evaluate(js)
    reloj = lambda: q("document.querySelector('.reloj-texto').textContent")
    tarjeta = lambda: q("(()=>{const t=document.querySelector('.asi-se-siente'); return !!t && !t.hidden && t.classList.contains('visible')})()")
    sub = lambda: q("document.querySelector('.subtitulo')?.textContent||''")
    log = lambda: q("window.__log")
    def esperar(cond, seg, paso=300):
        t = time.time()
        while time.time() - t < seg:
            if cond(): return True
            pg.wait_for_timeout(paso)
        return False
    def suena_dia(): return any(x.startswith('play dia-') for x in log())
    pg.goto("http://localhost:5199/"); pg.click(".heroe button.principal"); pg.wait_for_selector(".tarjeta")
    pg.evaluate("localStorage.setItem('cronopatia-guia-vista','1')")
    pg.click(".tarjeta:has-text('Aterosclerosis')"); pg.wait_for_selector(".intro", timeout=90000); pg.wait_for_timeout(500)
    pg.click("text=¡Empezar el viaje!")
    # 1. Durante la narración la tarjeta espera; luego la historia la abre y el reloj espera.
    pg.wait_for_timeout(1500)
    ok('con narrador, la tarjeta no tapa el 3D durante la narración', not tarjeta() and not suena_dia())
    ok('la historia empieza tras la narración', esperar(suena_dia, 60), str(log()[-2:]))
    pg.wait_for_timeout(600)
    ok('la tarjeta aparece con la historia', tarjeta())
    r1 = reloj(); s1 = sub(); pg.wait_for_timeout(2000)
    ok('el reloj espera mientras habla la historia', reloj() == r1, r1)
    ok('los subtítulos muestran la historia', 'Andrés' in s1 or 'corazón' in s1, s1)
    # 2. Pausa y reanudar.
    pg.click(".botones button:nth-child(3)"); pg.wait_for_timeout(500)
    ok('la pausa detiene la voz de la historia', any(x.startswith('pause dia-') for x in log()), str(log()[-1:]))
    n = len(log()); pg.click(".botones button:nth-child(3)"); pg.wait_for_timeout(500)
    ok('al reanudar sigue la misma voz', any(x.startswith('play dia-') for x in log()[n:]), str(log()[n:]))
    # 3. Termina sola: la tarjeta se cierra y el reloj sigue.
    ok('al terminar, la tarjeta se cierra sola', esperar(lambda: not tarjeta(), 30))
    r2 = reloj(); pg.wait_for_timeout(2500)
    ok('y el reloj sigue', reloj() != r2, f'{r2} → {reloj()}')
    # 4. Saltar durante la historia de la etapa 2.
    pg.click("button[aria-label='Etapa siguiente']")
    ok('etapa 2: suena su historia', esperar(lambda: any('dia-estria' in x for x in log()), 90))
    pg.wait_for_timeout(800)
    pg.click(".narrador button[aria-label='Saltar']"); pg.wait_for_timeout(600)
    ok('«Saltar» corta la historia', any(x.startswith('pause dia-estria') for x in log()))
    r3 = reloj(); pg.wait_for_timeout(2500)
    ok('tras «Saltar» el reloj sigue', reloj() != r3)
    ok('y la tarjeta se cierra sola', esperar(lambda: not tarjeta(), 8))
    # 5. Cerrar la tarjeta durante la historia de la etapa 3.
    pg.click("button[aria-label='Etapa siguiente']")
    ok('etapa 3: suena su historia', esperar(lambda: any('dia-placa' in x for x in log()), 90))
    pg.wait_for_timeout(800)
    pg.click(".cerrar-sintomas"); pg.wait_for_timeout(700)
    ok('cerrar la tarjeta corta la voz', any(x.startswith('pause dia-placa') for x in log()))
    r4 = reloj(); pg.wait_for_timeout(2500)
    ok('tras cerrar, el reloj sigue y la tarjeta no vuelve', reloj() != r4 and not tarjeta())
    # 6. Saltar de etapa mientras habla: la nueva etapa trae su historia.
    pg.click("button[aria-label='Etapa siguiente']")
    ok('etapa 4: suena su historia', esperar(lambda: any('dia-ruptura' in x for x in log()), 90))
    pg.wait_for_timeout(800)
    pg.click("button[aria-label='Etapa siguiente']")
    ok('al saltar de etapa, la historia anterior se calla', any(x.startswith('pause dia-ruptura') for x in log()))
    ok('y suena la de la etapa nueva', esperar(lambda: any('dia-infarto' in x for x in log()), 90))
    # 7. Apagar el narrador durante la historia.
    pg.wait_for_timeout(600)
    pg.click(".narrador button[aria-label='Narrador']"); pg.wait_for_timeout(700)
    ok('apagar el narrador corta la historia', any(x.startswith('pause dia-infarto') for x in log()))
    ok('y la tarjeta se cierra sola', esperar(lambda: not tarjeta(), 8))
    # 9. Sin narrador: la siguiente etapa abre la tarjeta enseguida y la historia va a su ritmo, con subtítulos.
    n = len(log()); pg.click("button[aria-label='Etapa siguiente']"); pg.wait_for_timeout(1200)
    if q("document.querySelector('.botones button:nth-child(3)').getAttribute('aria-label')") == 'Reproducir': pg.click(".botones button:nth-child(3)")
    ok('sin narrador la tarjeta aparece después de los subtítulos de la narración', esperar(tarjeta, 60))
    pg.wait_for_timeout(1500)
    ok('sin narrador no suena ninguna voz', not any(x.startswith('play') for x in log()[n:]), str(log()[n:]))
    ok('sin narrador hay subtítulos de la historia', 'Andrés' in sub() or 'infarto' in sub(), sub())
    # 8. Velocidad de la voz durante una historia (con narrador otra vez, etapa anterior).
    pg.click(".narrador button[aria-label='Narrador']")
    pg.click("button[aria-label='Etapa anterior']")
    ok('etapa anterior: vuelve a sonar su historia', esperar(lambda: log()[-1].startswith('play dia-infarto') or log()[-1].startswith('play dia-cicatriz'), 90), str(log()[-1:]))
    pg.wait_for_timeout(500)
    for _ in range(2): pg.click(".narrador button[aria-label^='Velocidad de la voz']")
    pg.wait_for_timeout(500)
    v = q("document.querySelector(\".narrador button[aria-label^='Velocidad de la voz']\").textContent")
    ok('cambiar la velocidad de la voz durante la historia no la corta', tarjeta() and not log()[-1].startswith('pause'), v)
    ok('sin narrador la tarjeta se cierra sola al terminar', esperar(lambda: not tarjeta(), 25))
    print('errores de consola:', err)
    print(json.dumps({'pasan': sum(1 for r in R if r[1]), 'fallan': [r[0] for r in R if not r[1]]}, ensure_ascii=False))
    b.close()
