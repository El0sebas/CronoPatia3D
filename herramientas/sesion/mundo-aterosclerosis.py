"""Un solo mundo para aterosclerosis (cambios pedidos tras T-76): todo el cuerpo se ve siempre y la cámara
se acerca al lugar. El corazón, los parches del infarto y el tramo de arteria en corte van en organo.glb,
en su sitio real; el nivel tejido usa ese mismo archivo y solo cambia el encuadre.

Uso: python3 mundo-aterosclerosis.py <aterosclerosis-iam.json> <encuadres.json de organo-aterosclerosis.py>
"""
import json
import sys

ruta, ruta_encuadres = sys.argv[1:3]
d = json.load(open(ruta))
encuadres = json.load(open(ruta_encuadres))
ORGANO = "modelos/aterosclerosis-iam/organo.glb"
CAPAS = {"cuerpo": ["piel", "esqueleto", "organos", "vasos"], "organo": ["piel", "organos", "vasos"], "tejido": ["piel", "organos", "vasos"]}
for n in d["niveles"]:
    if n["id"] == "cuerpo":
        n["camara"] = {"posicion": [0, 1.0, 2.6], "objetivo": [0, 0.98, 0]}
    else:
        n["camara"] = encuadres[n["id"]]
    if n["id"] == "tejido":
        n["modelos"] = [ORGANO]
    n["capasIniciales"] = CAPAS[n["id"]]

# El ventrículo ya no se tiñe entero: el daño se ve en la zona del infarto (parche de su pared).
d["efectos"] = [e for e in d["efectos"] if e["clave"] != "lesion_ventriculo"]
for e in d["efectos"]:
    if e["clave"] == "pulso":
        e["parametros"]["clip"] = "pulso"
for e in d["etapas"]:
    e["estadoVisual"].pop("lesion_ventriculo", None)

camara = {n["id"]: n["camara"] for n in d["niveles"]}
# La cicatriz es un parche de la pared del ventrículo: se ve desde el órgano, no desde el tramo de arteria.
NIVEL_NARRACION = {"n6": "organo"}
for n in d["narraciones"]:
    nivel = NIVEL_NARRACION.get(n["id"], n["camara"]["nivel"])
    n["camara"] = dict(nivel=nivel, **camara[nivel])
open(ruta, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print("niveles:", {n["id"]: (n["modelos"], n["capasIniciales"]) for n in d["niveles"]})
print("efectos:", [e["clave"] for e in d["efectos"]])
