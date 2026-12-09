"""T-72: efectos visuales y sonoros de aterosclerosis, estado por etapa, eventos y encuadres de narración."""
import json, sys
ruta = sys.argv[1]
d = json.load(open(ruta))
d["efectos"] = [
  dict(clave="estria", nodo="estria_grasa", tipo="opacidad"),
  dict(clave="placa", nodo="placa", tipo="morph", parametros=dict(morph="crecer")),
  dict(clave="ruptura", nodo="placa", tipo="morph", parametros=dict(morph="romper")),
  dict(clave="coagulo", nodo="coagulo", tipo="morph", parametros=dict(morph="crecer")),
  dict(clave="necrosis", nodo="zona_infarto", tipo="color", parametros=dict(color="#f5b942")),
  dict(clave="cicatriz", nodo="cicatriz", tipo="opacidad"),
  dict(clave="sangre", nodo="sangre", tipo="particulas", inicial=1, parametros=dict(camino="sangre", color="#c0392b", cantidadMax=70, velocidad="flujo.intensidad")),
  dict(clave="pulso", nodo="tejido", tipo="animacion", inicial=1, ciclico=True, frecuencia="latido.ritmo", parametros=dict(clip="latir")),
  dict(clave="latido", nodo="latido", tipo="animacion", inicial=1, ciclico=True, frecuencia="latido.ritmo", parametros=dict(clip="latir")),
  dict(clave="lesion_arteria", nodo="arteria_interventricular_anterior", tipo="color", parametros=dict(color="#f5b942")),
  dict(clave="lesion_ventriculo", nodo="ventriculo_izquierdo", tipo="color", parametros=dict(color="#f5b942")),
]
d["sonidos"] = [
  dict(id="latido", tipo="latido", parametros=dict(ritmo=70, volumen=0.6)),
  dict(id="flujo", tipo="flujo", parametros=dict(intensidad=0.6, volumen=0.4)),
  dict(id="respiracion", tipo="respiracion", parametros=dict(ritmo=14, volumen=0.25)),
  dict(id="impacto", tipo="impacto", parametros=dict(intensidad=0.6, volumen=0.7)),
]
amb = {"cuerpo": ["respiracion", "latido"], "organo": ["latido", "flujo"], "tejido": ["latido", "flujo"]}
for n in d["niveles"]:
    n["ambiente"] = amb[n["id"]]
# Valores al final de cada etapa (desde la anterior, cambian poco a poco; spec §8).
VISUAL = {
  "arteria-sana":    dict(estria=0, placa=0, ruptura=0, coagulo=0, necrosis=0, cicatriz=0, sangre=1, lesion_arteria=0, lesion_ventriculo=0),
  "estria-grasa":    dict(estria=1, placa=0, ruptura=0, coagulo=0, necrosis=0, cicatriz=0, sangre=1, lesion_arteria=0.2, lesion_ventriculo=0),
  "placa":           dict(estria=1, placa=1, ruptura=0, coagulo=0, necrosis=0, cicatriz=0, sangre=0.6, lesion_arteria=0.7, lesion_ventriculo=0),
  "ruptura-coagulo": dict(estria=1, placa=1, ruptura=1, coagulo=1, necrosis=0.2, cicatriz=0, sangre=0.08, lesion_arteria=1, lesion_ventriculo=0.15),
  "infarto":         dict(estria=1, placa=1, ruptura=1, coagulo=1, necrosis=1, cicatriz=0, sangre=0.05, lesion_arteria=1, lesion_ventriculo=0.6),
  "cicatriz":        dict(estria=1, placa=1, ruptura=1, coagulo=1, necrosis=1, cicatriz=1, sangre=0.05, lesion_arteria=1, lesion_ventriculo=0.6),
}
SONORO = {
  "arteria-sana":    {"latido.ritmo": 70, "flujo.intensidad": 0.6, "respiracion.ritmo": 14},
  "estria-grasa":    {"latido.ritmo": 70, "flujo.intensidad": 0.6, "respiracion.ritmo": 14},
  "placa":           {"latido.ritmo": 72, "flujo.intensidad": 0.4, "respiracion.ritmo": 14},
  "ruptura-coagulo": {"latido.ritmo": 100, "flujo.intensidad": 0.1, "respiracion.ritmo": 20},
  "infarto":         {"latido.ritmo": 110, "flujo.intensidad": 0.05, "respiracion.ritmo": 22},
  "cicatriz":        {"latido.ritmo": 78, "flujo.intensidad": 0.1, "respiracion.ritmo": 15},
}
LATIDOS = ("nhlbi-ataque-sintomas", "Sección de síntomas", "latidos rápidos o irregulares")
for e in d["etapas"]:
    e["estadoVisual"], e["estadoSonoro"] = VISUAL[e["id"]], SONORO[e["id"]]
    if e["id"] in ("ruptura-coagulo", "infarto") and "Latidos rápidos o irregulares" not in e["sintomas"]:
        e["sintomas"].insert(3, "Latidos rápidos o irregulares")
        e["citas"].append(dict(campo="sintomas", fuente=LATIDOS[0], ubicacion=LATIDOS[1], fragmento=LATIDOS[2], verificada=False))
d["eventosSonoros"] = [dict(fase="aguda", momento=0, sonido="impacto")]
camara = {n["id"]: n["camara"] for n in d["niveles"]}
ENCUADRE = {"n1": "tejido", "n2": "tejido", "n3": "tejido", "n4": "tejido", "n5": "organo", "n6": "tejido"}
for n in d["narraciones"]:
    n["camara"] = dict(nivel=ENCUADRE[n["id"]], **camara[ENCUADRE[n["id"]]])
open(ruta, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print(len(d["efectos"]), "efectos;", len(d["sonidos"]), "sonidos; encuadres:", ENCUADRE)
