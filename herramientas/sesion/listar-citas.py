"""Listas en Markdown de las citas que el responsable debe verificar (RN-12): una por enfermedad y otra para los
catálogos comunes (estructuras y glosario), que se verifican una sola vez.

Cada cita lleva una casilla y una marca oculta con su lugar en el JSON. El responsable abre el enlace, busca el
fragmento, y si respalda el dato marca la casilla con [x]. Después, `aplicar-verificacion.py` pone `verificada: true`
solo en las citas marcadas (la IA nunca lo hace por él).

Uso: python3 herramientas/sesion/listar-citas.py public/datos verificacion
     (escribe verificacion/citas-<id>.md por cada enfermedad del índice de desarrollo y verificacion/citas-catalogos.md)
"""
import json, sys
from pathlib import Path

INSTRUCCIONES = ("Para cada cita: abre el enlace, busca el fragmento en la ubicación indicada y comprueba que respalda el dato. "
                 "Si está bien, cambia `[ ]` por `[x]`. Cuando termines (o cuando quieras guardar el avance), ejecuta "
                 "`python3 herramientas/sesion/aplicar-verificacion.py <este archivo>`: pone `verificada: true` solo en las citas "
                 "marcadas. Revisa el cambio y súbelo en un commit tuyo (RN-12). Las casillas que ya estaban verificadas salen con [x].")


class Lista:
    def __init__(self, titulo, archivo, fuentes):
        self.L, self.n, self.archivo, self.fuentes = [f"# Citas para verificar: {titulo}", "", INSTRUCCIONES, ""], 0, archivo, fuentes
        self.hechas = 0

    def seccion(self, titulo):
        self.L += [f"## {titulo}", ""]

    def bloque(self, titulo, dato, citas, ruta):
        self.L += [f"### {titulo}", "", f"**Dato:** {dato}", ""]
        for i, c in enumerate(citas):
            self.n += 1
            self.hechas += bool(c.get("verificada"))
            f = self.fuentes[c["fuente"]]
            marca = "x" if c.get("verificada") else " "
            self.L.append(f"{self.n}. [{marca}] **{c['campo']}** · {f['cita']} · {c['ubicacion']} · [abrir]({f['url']}) <!-- cita {self.archivo} {ruta}.{i} -->")
            self.L.append(f"   > {c['fragmento']}")
            if c.get("traduccion"): self.L.append(f"   > *Traducción:* {c['traduccion']}")
            self.L.append("")

    def texto(self):
        return "\n".join(self.L + ["---", f"Total: {self.n} citas · verificadas: {self.hechas}.", ""])


def de_enfermedad(ruta_json: str, enf: dict, catalogo_fuentes: dict) -> Lista:
    lista = Lista(enf["nombre"], ruta_json, {**catalogo_fuentes, **{f["id"]: f for f in enf["fuentes"]}})
    # Audios: se escuchan en la app o abriendo el MP3 (estas casillas son solo para llevar la cuenta).
    lista.seccion("Audios para escuchar")
    voces = ([dict(enf["presentacion"], id="bienvenida")] if enf.get("presentacion", {}).get("audio") else []) + enf["narraciones"]
    for n in voces:
        lista.L.append(f"- [ ] **{n['id']}** · `public/{n['audio']}` · " + " / ".join(x["texto"] for x in n["subtitulos"]))
    lista.L.append("")
    if enf.get("presentacion"):
        pr = enf["presentacion"]
        lista.seccion("Bienvenida (qué es)")
        lista.bloque("Qué es y para imaginarla", pr["queEs"] + (f" · Para imaginarla: {pr['paraImaginar']}" if pr.get("paraImaginar") else ""), pr["citas"], "presentacion.citas")
    lista.seccion("Diagnóstico típico")
    d = enf["diagnostico"]
    lista.bloque("Diagnóstico", f"fase {d['fase']}, de {d['desde']} a {d['hasta']}", d["citas"], "diagnostico.citas")
    lista.seccion("Etapas")
    for i, e in enumerate(enf["etapas"]):
        dato = (f"{e['descripcion']} · Rango: {e['rango']} · Tiempos: {e['inicio']}–{e['fin']} ({e['fase']}) · Síntomas: {e['nivelSintomas']}"
                + (f" ({'; '.join(e['sintomas'])})" if e["sintomas"] else "") + f" · Condicional: {'sí' if e['condicional'] else 'no'}")
        lista.bloque(e["nombre"], dato, e["citas"], f"etapas.{i}.citas")
    if enf["preguntas"]:
        lista.seccion("Preguntas")
        for i, p in enumerate(enf["preguntas"]):
            lista.bloque(f"{p['id']}: {p['enunciado']}", f"Correcta: {p['opciones'][p['correcta']]} · Explicación: {p['explicacion']}", p["citas"], f"preguntas.{i}.citas")
    return lista


def main(datos: Path, salida: Path) -> None:
    salida.mkdir(parents=True, exist_ok=True)
    est = json.loads((datos / "estructuras.json").read_text(encoding="utf-8"))
    glo = json.loads((datos / "glosario.json").read_text(encoding="utf-8"))
    fuentes_cat = {f["id"]: f for f in [*est["fuentes"], *glo["fuentes"]]}
    cat = Lista("estructuras y glosario (comunes a todas las enfermedades)", "public/datos/estructuras.json", fuentes_cat)
    cat.seccion("Estructuras")
    for i, s in enumerate(est["estructuras"]):
        cat.bloque(s["nombre"], s["descripcion"], s["citas"], f"estructuras.{i}.citas")
    cat.archivo = "public/datos/glosario.json"
    cat.seccion("Glosario")
    for i, t in enumerate(glo["terminos"]):
        cat.bloque(t["termino"], t["definicion"], t["citas"], f"terminos.{i}.citas")
    (salida / "citas-catalogos.md").write_text(cat.texto(), encoding="utf-8")
    print(f"citas-catalogos.md: {cat.n} citas")
    for ruta in sorted((datos / "enfermedades").glob("*.json")):
        enf = json.loads(ruta.read_text(encoding="utf-8"))
        if enf["id"] == "ejemplo": continue
        lista = de_enfermedad(f"public/datos/enfermedades/{ruta.name}", enf, fuentes_cat)
        (salida / f"citas-{enf['id']}.md").write_text(lista.texto(), encoding="utf-8")
        print(f"citas-{enf['id']}.md: {lista.n} citas")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
