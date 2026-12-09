"""Lista en Markdown todas las citas de una enfermedad y de los catálogos que usa, para verificarlas (RN-12).
Uso: python3 listar-citas.py <enfermedad.json> <estructuras.json> <glosario.json> > citas.md"""
import json, sys
enf, est, glo = (json.load(open(r)) for r in sys.argv[1:4])
fuentes = {f["id"]: f for f in [*enf["fuentes"], *est["fuentes"], *glo["fuentes"]]}
usadas = set(enf["estructuras"])
L = [f"# Citas para verificar: {enf['nombre']}", "",
     "Para cada cita: abre el enlace, busca el fragmento en la ubicación indicada y comprueba que respalda el dato. "
     "Si está bien, cambia su `verificada` a `true` en un commit propio (RN-12). Ninguna está verificada todavía.", ""]
n = 0
def bloque(titulo, dato, citas):
    global n
    L.extend([f"### {titulo}", "", f"**Dato:** {dato}", ""])
    for c in citas:
        n += 1
        f = fuentes[c["fuente"]]
        L.append(f"{n}. [ ] **{c['campo']}** · {f['cita']} · {c['ubicacion']} · [abrir]({f['url']})")
        L.append(f"   > {c['fragmento']}")
        if c.get("traduccion"): L.append(f"   > *Traducción:* {c['traduccion']}")
        L.append("")
L += ["## Diagnóstico típico", ""]
d = enf["diagnostico"]; bloque("Diagnóstico", f"fase {d['fase']}, de {d['desde']} a {d['hasta']}", d["citas"])
L += ["## Etapas", ""]
for e in enf["etapas"]:
    dato = f"{e['descripcion']} · Rango: {e['rango']} · Tiempos: {e['inicio']}–{e['fin']} ({e['fase']}) · Síntomas: {e['nivelSintomas']}" + (f" ({'; '.join(e['sintomas'])})" if e['sintomas'] else "") + f" · Condicional: {'sí' if e['condicional'] else 'no'}"
    bloque(e["nombre"], dato, e["citas"])
L += ["## Preguntas", ""]
for p in enf["preguntas"]:
    bloque(f"{p['id']}: {p['enunciado']}", f"Correcta: {p['opciones'][p['correcta']]} · Explicación: {p['explicacion']}", p["citas"])
L += ["## Estructuras", ""]
for s in est["estructuras"]:
    if s["id"] in usadas: bloque(s["nombre"], s["descripcion"], s["citas"])
L += ["## Glosario", ""]
for t in glo["terminos"]:
    bloque(t["termino"], t["definicion"], t["citas"])
print("\n".join(L))
print(f"\n---\nTotal: {n} citas.", file=sys.stderr)
