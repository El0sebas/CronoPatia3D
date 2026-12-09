"""T-82: modelos, efectos, sonidos y encuadres de diabetes tipo 2 (un solo mundo, sin nivel tejido).

Uso: python3 efectos-diabetes-2.py <diabetes-2.json> <encuadres.json de organo-diabetes-2.py>
"""
import json
import sys

ruta, ruta_encuadres = sys.argv[1:3]
d = json.load(open(ruta))
enc = json.load(open(ruta_encuadres))
M = "modelos/diabetes-2/"

d["niveles"] = [
    dict(id="cuerpo", modelos=[M + f"cuerpo-{c}.glb" for c in ("piel", "musculos", "esqueleto", "organos", "vasos")],
         camara=dict(posicion=[0, 1.0, 2.7], objetivo=[0, 0.95, 0]), capasIniciales=["piel", "esqueleto", "organos", "vasos"],
         etapas=[], ambiente=["latido", "respiracion"]),
    dict(id="organo", modelos=[M + "organo.glb"], camara=enc["organo"], capasIniciales=["piel", "esqueleto", "organos", "vasos"],
         etapas=[], ambiente=["latido"]),
]

d["efectos"] = [
    dict(clave="pancreas_esfuerzo", nodo="pancreas", tipo="color", parametros=dict(color="#ff9f43")),
    dict(clave="glucosa", nodo="glucosa", tipo="particulas", inicial=0.15,
         parametros=dict(camino="glucosa", color="#fff3b0", cantidadMax=120, velocidad=0.04, tamano=0.18)),
    dict(clave="retina", nodo="retinas", tipo="color", parametros=dict(color="#8b1e2d")),
    dict(clave="rinones", nodo="rinones", tipo="color", parametros=dict(color="#8c7a99")),
    dict(clave="nervios", nodo="nervios_ciaticos", tipo="color", parametros=dict(color="#f5b942")),
    dict(clave="ulcera", nodo="ulcera", tipo="morph", parametros=dict(morph="crecer")),
]
CERO = dict(pancreas_esfuerzo=0, glucosa=0.15, retina=0, rinones=0, nervios=0, ulcera=0)
VISUAL = {
    "resistencia-insulina": dict(CERO, pancreas_esfuerzo=0.7, glucosa=0.2),
    "prediabetes": dict(CERO, pancreas_esfuerzo=1, glucosa=0.45),
    "diabetes": dict(CERO, pancreas_esfuerzo=0.6, glucosa=0.85),
    "retinopatia": dict(CERO, pancreas_esfuerzo=0.6, glucosa=0.9, retina=1),
    "nefropatia": dict(CERO, pancreas_esfuerzo=0.6, glucosa=0.9, retina=1, rinones=1),
    "neuropatia": dict(CERO, pancreas_esfuerzo=0.6, glucosa=0.9, retina=1, rinones=1, nervios=1, ulcera=1),
}
for e in d["etapas"]:
    e["estadoVisual"] = VISUAL[e["id"]]

CAMARA = {"n1": ("organo", "pancreas"), "n2": ("organo", "pancreas"), "n3": ("cuerpo", "torso"), "n4": ("organo", "ojo"),
          "n5": ("organo", "rinones"), "n6": ("organo", "ulcera")}
for n in d["narraciones"]:
    nivel, clave = CAMARA[n["id"]]
    n["camara"] = dict(nivel=nivel, **enc[clave])
open(ruta, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print([e["clave"] for e in d["efectos"]])
