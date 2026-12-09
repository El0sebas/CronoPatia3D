"""T-79: modelos, efectos, sonidos y encuadres de cáncer de pulmón (un solo mundo, sin nivel tejido).

Uso: python3 efectos-cancer-pulmon.py <cancer-pulmon.json> <encuadres.json de organo-cancer-pulmon.py>
"""
import json
import sys

ruta, ruta_encuadres = sys.argv[1:3]
d = json.load(open(ruta))
enc = json.load(open(ruta_encuadres))
M = "modelos/cancer-pulmon/"

d["niveles"] = [
    dict(id="cuerpo", modelos=[M + f"cuerpo-{c}.glb" for c in ("piel", "musculos", "esqueleto", "organos", "vasos")],
         camara=dict(posicion=[0, 1.05, 2.7], objetivo=[0, 1.05, 0]), capasIniciales=["piel", "esqueleto", "organos", "vasos"],
         etapas=[], ambiente=["respiracion", "latido"]),
    dict(id="organo", modelos=[M + "organo.glb"], camara=enc["organo"], capasIniciales=["piel", "organos", "vasos"],
         etapas=[], ambiente=["respiracion"]),
]

AMBAR, MORADO, CELULAS = "#f5b942", "#8e5bd0", "#ffd166"
d["efectos"] = [
    dict(clave="respirar", nodo="respirar", tipo="animacion", inicial=1, ciclico=True, frecuencia="respiracion.ritmo", parametros=dict(clip="respirar")),
    dict(clave="displasia", nodo="bronquio_lobar_superior_derecho", tipo="color", parametros=dict(color=AMBAR)),
    dict(clave="tumor", nodo="tumor", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="ganglios", nodo="ganglios_traqueobronquiales_inferiores", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="ganglios_color", nodo="ganglios_traqueobronquiales_inferiores", tipo="color", parametros=dict(color=MORADO)),
    dict(clave="celulas_linfa", nodo="linfa", tipo="particulas", parametros=dict(camino="linfa", color=CELULAS, cantidadMax=24, velocidad=0.12)),
    dict(clave="celulas_higado", nodo="sangre_higado", tipo="particulas", parametros=dict(camino="sangre_higado", color=CELULAS, cantidadMax=24, velocidad=0.1)),
    dict(clave="celulas_cerebro", nodo="sangre_cerebro", tipo="particulas", parametros=dict(camino="sangre_cerebro", color=CELULAS, cantidadMax=24, velocidad=0.1)),
    dict(clave="met_cerebro", nodo="met_cerebro", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="met_columna", nodo="met_columna", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="met_higado", nodo="met_higado", tipo="morph", parametros=dict(morph="crecer")),
]
CERO = {e["clave"]: 0 for e in d["efectos"] if e["clave"] != "respirar"}
VISUAL = {
    "lesion-precursora": dict(CERO, displasia=1),
    "tumor-localizado": dict(CERO, displasia=1, tumor=0.55),
    "ganglios": dict(CERO, displasia=1, tumor=0.8, ganglios=1, ganglios_color=1, celulas_linfa=0.7),
    "metastasis": dict(CERO, displasia=1, tumor=1, ganglios=1, ganglios_color=1, celulas_linfa=0.3, celulas_higado=0.7, celulas_cerebro=0.7,
                       met_cerebro=1, met_columna=1, met_higado=1),
}
for e in d["etapas"]:
    e["estadoVisual"] = VISUAL[e["id"]]

# Encuadres de la narración: el tumor de cerca, el camino a los ganglios y, para las metástasis, el cuerpo entero.
torso = dict(posicion=[0, 1.36, 1.3], objetivo=[0, 1.38, 0])  # de la cabeza al hígado
CAMARA = {"n1": ("organo", enc["tumor"]), "n2": ("organo", enc["tumor"]), "n3": ("organo", enc["ganglios"]), "n4": ("cuerpo", torso)}
for n in d["narraciones"]:
    nivel, c = CAMARA[n["id"]]
    n["camara"] = dict(nivel=nivel, **c)
open(ruta, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print([e["clave"] for e in d["efectos"]])
