import sys, subprocess; sys.path.insert(0, '/home/claude/scripts')
from comun import *
V = '/tmp/video/'; FPS = 20
historias = [('aterosclerosis-iam', 'ruptura-coagulo'), ('diabetes-2', 'diabetes'), ('tuberculosis', 'enfermedad-activa'), ('cancer-pulmon', 'ganglios')]
PREP = """async ([enf, etapa]) => {
  const m = await import('/src/interfaz/vida-diaria.ts');
  document.body.innerHTML = '';
  const datos = await (await fetch(`/datos/historias/${enf}.json`)).json();
  const h = m.historiaDe(datos, etapa);
  const caja = document.createElement('div');
  caja.id = 'caja';
  caja.style.cssText = 'width:640px;padding:16px;background:#fff1c4;border:3px solid #24204a;border-radius:24px;font:600 22px Fredoka, sans-serif;color:#24204a';
  const e = new m.EscenaDia(h.personaje, h.historia);
  const sub = document.createElement('p'); sub.style.cssText = 'margin:12px 4px 0;min-height:56px;line-height:1.25';
  caja.append(e.elemento, sub); document.body.append(caja);
  window.__e = e; window.__h = h.historia; window.__m = m; window.__sub = sub;
  return m.duracionHistoria(h.historia);
}"""
PASO = """(t) => { window.__e.dibujar(1/%d, t); window.__sub.textContent = window.__h.frases[window.__m.fraseEn(window.__h, t)].texto; }""" % FPS
with sync_playwright() as p:
    b = navegador(p)
    pg = b.new_page(viewport={"width": 700, "height": 520}, device_scale_factor=1.5)
    pg.goto("http://localhost:5199/"); pg.wait_for_selector(".heroe")
    clips = []
    for enf, etapa in historias:
        dur = pg.evaluate(PREP, [enf, etapa]); pg.wait_for_timeout(300)
        d = f"{V}{etapa}/"; subprocess.run(['mkdir', '-p', d])
        n = int((dur + 0.8) * FPS)
        for i in range(n):
            pg.evaluate(PASO, i / FPS)
            pg.locator('#caja').screenshot(path=f"{d}{i:04d}.png")
        salida = f"{V}{etapa}.mp4"
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{d}%04d.png', '-i', f'/home/claude/cronopatia3d/public/audio/{enf}/dia-{etapa}.mp3',
                        '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2:color=white,format=yuv420p', '-map', '0:v', '-map', '1:a', '-ar', '44100', '-ac', '1',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-c:a', 'aac', salida], check=True)
        clips.append(salida); print(etapa, round(dur, 1), 's', n, 'cuadros', flush=True)
    open(V + 'lista.txt', 'w').write(''.join(f"file '{c}'\n" for c in clips))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', V + 'lista.txt', '-c', 'copy', V + 'historias-en-su-dia-a-dia.mp4'], check=True)
    b.close()
