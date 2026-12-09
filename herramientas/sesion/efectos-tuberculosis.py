"""T-85: modelos, efectos, sonidos y encuadres de tuberculosis (un solo mundo, sin nivel tejido).

El cuerpo es el mismo de cáncer de pulmón (sin pulmones, con cerebro, riñones y columna como nodos propios):
se reutilizan sus archivos para no duplicar 2 MB. Los pulmones y lo propio de la tuberculosis van en organo.glb.

Uso: python3 efectos-tuberculosis.py <tuberculosis.json> <encuadres.json de organo-tuberculosis.py>
"""
import json
import sys

ruta, ruta_encuadres = sys.argv[1:3]
d = json.load(open(ruta))
enc = json.load(open(ruta_encuadres))
CUERPO, M = "modelos/cancer-pulmon/", "modelos/tuberculosis/"

d["niveles"] = [
    dict(id="cuerpo", modelos=[CUERPO + f"cuerpo-{c}.glb" for c in ("piel", "musculos", "esqueleto", "organos", "vasos")],
         camara=dict(posicion=[0, 1.05, 2.7], objetivo=[0, 1.05, 0]), capasIniciales=["piel", "esqueleto", "organos", "vasos"],
         etapas=[], ambiente=["respiracion", "latido"]),
    dict(id="organo", modelos=[M + "organo.glb"], camara=enc["organo"], capasIniciales=["piel", "organos", "vasos"],
         etapas=[], ambiente=["respiracion"]),
]

MICROBIOS, MORADO = "#c8f7a8", "#8e5bd0"
d["efectos"] = [
    dict(clave="respirar", nodo="respirar", tipo="animacion", inicial=1, ciclico=True, frecuencia="respiracion.ritmo", parametros=dict(clip="respirar")),
    dict(clave="microbios_aire", nodo="aire", tipo="particulas", parametros=dict(camino="aire", color=MICROBIOS, cantidadMax=30, velocidad=0.2, tamano=0.6)),
    dict(clave="granuloma", nodo="granuloma", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="lesion_activa", nodo="lesion_activa", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="cavidad", nodo="cavidad", tipo="morph", parametros=dict(morph="crecer")),
    # La lesión se vuelve translúcida cuando hay cavidad, para que se vea el hueco oscuro de dentro.
    dict(clave="lesion_opaca", nodo="lesion_activa", tipo="opacidad", inicial=1),
    dict(clave="ganglios", nodo="ganglios_traqueobronquiales_inferiores", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="ganglios_color", nodo="ganglios_traqueobronquiales_inferiores", tipo="color", parametros=dict(color=MORADO)),
    dict(clave="miliar", nodo="miliar", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="foco_cerebro", nodo="foco_cerebro", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="foco_rinon", nodo="foco_rinon", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="foco_columna", nodo="foco_columna", tipo="morph", parametros=dict(morph="crecer")),
    dict(clave="microbios_cerebro", nodo="sangre_cerebro", tipo="particulas", parametros=dict(camino="sangre_cerebro", color=MICROBIOS, cantidadMax=24, velocidad=0.1)),
    dict(clave="microbios_rinon", nodo="sangre_rinon", tipo="particulas", parametros=dict(camino="sangre_rinon", color=MICROBIOS, cantidadMax=24, velocidad=0.1)),
]
CERO = {e["clave"]: 0 for e in d["efectos"] if e["clave"] != "respirar"} | {"lesion_opaca": 1}
ACTIVA = dict(CERO, granuloma=1, lesion_activa=1, ganglios=1, ganglios_color=1)
VISUAL = {
    "contagio": dict(CERO, microbios_aire=1),
    "infeccion-latente": dict(CERO, granuloma=1, ganglios=0.4, ganglios_color=0.3),
    "enfermedad-activa": ACTIVA,
    "cavitacion": dict(ACTIVA, cavidad=1, lesion_opaca=0.35),
    "diseminacion": dict(ACTIVA, cavidad=1, lesion_opaca=0.35, miliar=1, foco_cerebro=1, foco_rinon=1, foco_columna=1, microbios_cerebro=0.7, microbios_rinon=0.7),
}
for e in d["etapas"]:
    e["estadoVisual"] = VISUAL[e["id"]]

torso = dict(posicion=[0, 1.36, 1.35], objetivo=[0, 1.36, 0])
CAMARA = {"n1": ("organo", enc["aire"]), "n2": ("organo", enc["lesion"]), "n3": ("organo", enc["lesion"]), "n4": ("organo", enc["lesion"]),
          "n5": ("cuerpo", torso)}
for n in d["narraciones"]:
    nivel, c = CAMARA[n["id"]]
    n["camara"] = dict(nivel=nivel, **c)
open(ruta, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print([e["clave"] for e in d["efectos"]])
