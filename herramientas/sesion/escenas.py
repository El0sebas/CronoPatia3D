import sys; sys.path.insert(0, '/home/claude/scripts')
from comun import *
D = '/tmp/dia/'
# Pinta cada historia en varios momentos (sin el simulador) para revisar poses y objetos.
JS = """async ([enf, frac]) => {
  const m = await import('/src/interfaz/vida-diaria.ts');
  const datos = await (await fetch(`/datos/historias/${enf}.json`)).json();
  document.body.innerHTML = '';
  const caja = document.createElement('div');
  caja.style.cssText = 'display:grid;grid-template-columns:repeat(4,300px);gap:8px;padding:8px;background:#fff';
  document.body.append(caja);
  for (const etapa of Object.keys(datos.etapas)) {
    const h = m.historiaDe(datos, etapa);
    const dur = m.duracionHistoria(h.historia);
    for (const f of frac) {
      const e = new m.EscenaDia(h.personaje, h.historia);
      const t = dur * f;
      // simula 3 s de ciclos hasta llegar a t
      for (let i = 0; i < 90; i++) e.dibujar(1/30, Math.max(0, t - 3 + i/30));
      const d = document.createElement('div');
      d.style.cssText = 'font:11px sans-serif;width:300px';
      d.append(e.elemento, etapa + ' t=' + t.toFixed(1) + ' ' + h.historia.frases[m.fraseEn(h.historia, t)].texto.slice(0, 60));
      caja.append(d);
    }
  }
}"""
with sync_playwright() as p:
    b = navegador(p)
    pg = b.new_page(viewport={"width": 1260, "height": 900})
    err = []; pg.on("pageerror", lambda e: err.append(str(e)))
    pg.goto("http://localhost:5199/"); pg.wait_for_selector(".heroe")
    for enf in sys.argv[1:]:
        pg.evaluate(JS, [enf, [0.15, 0.45, 0.7, 0.95]])
        pg.wait_for_timeout(600)
        pg.screenshot(path=f"{D}esc-{enf}.png", full_page=True)
    print("errores:", err)
    b.close()
