"""Tuberculosis hasta el peor caso, y con nivel tejido (pedido del responsable, 2026-12-09).

Agrega al JSON:
  - el nivel tejido (tres alvéolos en corte de organo.glb: el aire que trae las bacterias, los macrófagos que las
    encierran en un granuloma, el centro muerto y la cavidad) con sus efectos, y la narración n2 en ese nivel;
  - una fase y una etapa condicional después de la diseminación: «Sin tratamiento», hasta la muerte, con sus
    narraciones, pregunta, efectos y sonidos.
Todo sale de fuentes leídas (OMS, CDC y Tiemersma y colaboradores 2011), con fragmentos textuales y sin marcar nada
como verificado (RN-12). Los tiempos de los subtítulos los escribe generar-voces.py. Se puede correr otra vez:
reemplaza lo que agregó.

Uso: python3 peor-caso-tuberculosis.py <enfermedades/tuberculosis.json> <encuadres.json>
"""
import json
import sys

HOY = "2026-12-10"
ruta_enf, ruta_enc = sys.argv[1:3]
ENC = json.load(open(ruta_enc))


def C(campo, fuente, ubicacion, fragmento, traduccion=None):
    c = dict(campo=campo, fuente=fuente, ubicacion=ubicacion, fragmento=fragmento)
    if traduccion:
        c["traduccion"] = traduccion
    c["verificada"] = False
    return c


FUENTES = [
    dict(id="oms-tuberculosis", tipo="oms-ops", cita="Organización Mundial de la Salud (OMS). Tuberculosis: nota descriptiva. 12 de noviembre de 2026",
         anio=2026, url="https://www.who.int/es/news-room/fact-sheets/detail/tuberculosis", consultada=HOY),
    dict(id="tiemersma-2011", tipo="articulo",
         cita="Tiemersma EW, van der Werf MJ, Borgdorff MW, Williams BG, Nagelkerke NJD. Natural history of tuberculosis: duration and fatality of "
              "untreated pulmonary tuberculosis in HIV negative patients: a systematic review. PLoS ONE. 2011;6(4):e17601",
         anio=2011, url="https://pubmed.ncbi.nlm.nih.gov/21483732/", doi="10.1371/journal.pone.0017601", consultada=HOY),
]

OMS_MORTAL = ("oms-tuberculosis", "Sección inicial", "puede ser mortal si no se trata.")
OMS_CURABLE = ("oms-tuberculosis", "Sección inicial", "Es una enfermedad prevenible y curable.")
OMS_MUERTES = ("oms-tuberculosis", "Sección «Datos y cifras»",
               "En 2025, 1,13 millones de personas murieron de tuberculosis, entre ellas 137 000 personas con infección por el VIH.")
OMS_PRIMERA = ("oms-tuberculosis", "Sección «Datos y cifras»", "A escala mundial, la tuberculosis es la principal causa de muerte por un patógeno infeccioso.")
TIE_70 = ("tiemersma-2011", "Resumen, «Methodology and Principal Findings»",
          "Untreated smear-positive tuberculosis among HIV negative individuals has a 10-year case fatality variously reported between 53% and 86%, with a weighted mean of 70%.",
          "La tuberculosis con baciloscopia positiva (la forma con más bacterias en el esputo) no tratada, en personas sin VIH, tiene una mortalidad a 10 años "
          "descrita entre el 53 % y el 86 %, con una media ponderada del 70 %.")
TIE_3 = ("tiemersma-2011", "Resumen, «Methodology and Principal Findings»", "The duration of tuberculosis from onset to cure or death is approximately 3 years",
         "La duración de la tuberculosis desde que empieza hasta la curación o la muerte es de unos 3 años")
CDC_MORTAL = ("cdc-acerca-tb", "Sección inicial", "Si no se trata, la enfermedad de tuberculosis activa puede ser mortal.")
S_FIEBRE = ("cdc-tb-sintomas", "Sección de otros síntomas", "fiebre y")
S_SUDOR = ("cdc-tb-sintomas", "Sección de otros síntomas", "sudor durante la noche.")
S_DEBIL = ("cdc-tb-sintomas", "Sección de otros síntomas", "debilidad o fatiga,")
S_PESO = ("cdc-tb-sintomas", "Sección de otros síntomas", "pérdida de peso,")
S_TOS = ("cdc-tb-sintomas", "Sección de síntomas en los pulmones", "Tos intensa que dura 3 semanas o más")
CDC_ACTIVA = ("cdc-tb-activa", "Sección inicial",
              "La enfermedad de tuberculosis activa ocurre cuando el sistema inmunitario no puede impedir que los microbios de la tuberculosis se multipliquen en el cuerpo.")

FASES = [
    {"id": "sin-tratamiento", "nombre": "Sin tratamiento", "unidad": "anio", "duracion": 3,
     "velocidades": [{"valor": 1, "unidad": "mes"}, {"valor": 1, "unidad": "anio"}], "velocidadInicial": {"valor": 1, "unidad": "anio"}},
]

ANTES = {"microbios_aire": 0, "granuloma": 1, "lesion_activa": 1, "cavidad": 1, "lesion_opaca": 0.35, "ganglios": 1, "ganglios_color": 1, "miliar": 1,
         "foco_cerebro": 1, "foco_rinon": 1, "foco_columna": 1, "microbios_cerebro": 0.7, "microbios_rinon": 0.7}
ETAPAS = [
    {
        "id": "tb-sin-tratamiento", "fase": "sin-tratamiento", "inicio": 0, "fin": 3, "nombre": "Sin tratamiento",
        "descripcion": "En el peor caso, sin tratamiento, los microbios se siguen multiplicando y la enfermedad avanza: la persona está cada vez más "
                       "débil, con tos, fiebre, sudor por la noche y pérdida de peso. Puede ser mortal: de las personas con la forma más contagiosa "
                       "que no se tratan, unas 7 de cada 10 mueren en 10 años. Con tratamiento, se cura.",
        "rango": "Unos 3 años desde que empieza la enfermedad hasta que se cura sola o causa la muerte (aprox.)",
        "sintomas": ["Debilidad o cansancio cada vez mayor", "Tos intensa", "Fiebre y sudor durante la noche", "Pérdida de peso"],
        "nivelSintomas": "graves", "condicional": True, "estructuras": ["lobulo_superior_pulmon_derecho"],
        "estadoVisual": {**ANTES, "cavidad_grande": 1, "lesion_grande": 1, "respirar": 0, "sangre_tejido": 0, "apagado": 1},
        "estadoSonoro": {"respiracion.ritmo": 8, "respiracion.volumen": 0, "latido.ritmo": 50, "latido.volumen": 0, "zumbido.volumen": 0.2},
        "citas": [C("descripcion", *CDC_ACTIVA), C("descripcion", *CDC_MORTAL), C("descripcion", *OMS_MORTAL), C("descripcion", *TIE_70), C("descripcion", *OMS_CURABLE),
                  C("tiempos", *TIE_3), C("rango", *TIE_3),
                  C("sintomas", *S_DEBIL), C("sintomas", *S_TOS), C("sintomas", *S_FIEBRE), C("sintomas", *S_SUDOR), C("sintomas", *S_PESO),
                  C("nivelSintomas", *CDC_MORTAL), C("condicional", *TIE_70), C("condicional", *OMS_CURABLE)],
    },
]

TEJIDO = {"nivel": "tejido", **ENC["tejido"]}
LESION = {"nivel": "organo", **ENC["lesion"]}
CUERPO = {"nivel": "cuerpo", "posicion": [0, 1.15, 2.2], "objetivo": [0, 1.1, 0]}


def N(id, fase, momento, frases, camara):
    subt = [dict(desde=0, hasta=0, texto=f) for f in frases]
    return {"id": id, "fase": fase, "momento": momento, "audio": f"audio/tuberculosis/{id}.mp3", "subtitulos": subt, "camara": camara}


NARRACIONES = [
    N("n6", "sin-tratamiento", 0, [
        "Puede ocurrir en el peor caso: sin tratamiento, los microbios se siguen multiplicando.",
        "La persona está cada vez más débil, con tos, fiebre, sudor por la noche y pérdida de peso.",
    ], LESION),
    N("n7", "sin-tratamiento", 2.4, [
        "Sin tratamiento, la tuberculosis puede ser mortal: de las personas con la forma más contagiosa, unas 7 de cada 10 mueren en 10 años.",
        "Por eso es tan importante: la tuberculosis se puede prevenir y curar.",
    ], CUERPO),
]

PREGUNTAS = [
    {"id": "p4", "etapa": "tb-sin-tratamiento", "enunciado": "Si una persona con tuberculosis activa recibe el tratamiento completo, ¿qué crees que pasa?",
     "opciones": ["Se puede curar", "Nada, no tiene cura", "Se vuelve más contagiosa"], "correcta": 0,
     "explicacion": "La tuberculosis se puede prevenir y curar; sin tratamiento, en cambio, puede ser mortal.",
     "citas": [C("correcta", *OMS_CURABLE), C("explicacion", *OMS_CURABLE), C("explicacion", *CDC_MORTAL)]},
]

APAGAR = ("lobulo_superior_pulmon_derecho", "lobulo_medio_pulmon_derecho", "lobulo_inferior_pulmon_derecho", "lobulo_superior_pulmon_izquierdo",
          "lobulo_inferior_pulmon_izquierdo", "traquea", "bronquio_principal_derecho", "bronquio_principal_izquierdo", "alveolos", "capilar_alveolar", "macrofagos")
MICROBIO = "#c8f7a8"
EFECTOS = [
    # Nivel tejido (organo.glb, tejido_alveolo.py).
    {"clave": "microbios_aire", "nodo": "aire_tejido", "tipo": "particulas",
     "parametros": {"camino": "aire_tejido", "color": MICROBIO, "cantidadMax": 12, "velocidad": 0.3, "tamano": 2.6}},
    {"clave": "granuloma", "nodo": "macrofagos", "tipo": "morph", "parametros": {"morph": "rodear"}},
    {"clave": "granuloma", "nodo": "barrera_granuloma", "tipo": "morph", "parametros": {"morph": "crecer"}},
    {"clave": "lesion_activa", "nodo": "microbios_tejido", "tipo": "morph", "parametros": {"morph": "multiplicar"}},
    {"clave": "lesion_activa", "nodo": "caseum", "tipo": "morph", "parametros": {"morph": "crecer"}},
    {"clave": "cavidad", "nodo": "cavidad_tejido", "tipo": "morph", "parametros": {"morph": "crecer"}},
    {"clave": "cavidad", "nodo": "salida_tejido", "tipo": "particulas",
     "parametros": {"camino": "salida_tejido", "color": MICROBIO, "cantidadMax": 14, "velocidad": 0.25, "tamano": 2.6}},
    {"clave": "microbios_rinon", "nodo": "capilar", "tipo": "particulas",
     "parametros": {"camino": "capilar", "color": MICROBIO, "cantidadMax": 10, "velocidad": 0.16, "tamano": 2.0}},
    {"clave": "sangre_tejido", "nodo": "capilar", "tipo": "particulas", "inicial": 1,
     "parametros": {"camino": "capilar", "color": "#c0392b", "cantidadMax": 30, "velocidad": 0.2, "tamano": 2.2}},
    # Peor caso: la lesión y la cavidad crecen; al final, los pulmones sin aire, en un violeta gris (sin imágenes crudas).
    {"clave": "cavidad_grande", "nodo": "cavidad", "tipo": "escala", "parametros": {"max": 1.4}},
    {"clave": "lesion_grande", "nodo": "lesion_activa", "tipo": "escala", "parametros": {"max": 1.25}},
    *[{"clave": "apagado", "nodo": n, "tipo": "color", "parametros": {"color": "#b4abcf"}} for n in APAGAR],
]

# Lo que el tejido muestra en las etapas de antes ya sale de las claves que existían (microbios_aire, granuloma, lesion_activa, cavidad…).


def reemplazar(lista, nuevos, clave="id"):
    ids = {n[clave] for n in nuevos}
    return [x for x in lista if x[clave] not in ids] + nuevos


d = json.load(open(ruta_enf, encoding="utf-8"))
d["fuentes"] = reemplazar(d["fuentes"], FUENTES)
d["fases"] = reemplazar(d["fases"], FASES)
d["etapas"] = reemplazar(d["etapas"], ETAPAS)
viejas = {n["id"]: n for n in d["narraciones"]}
for n in NARRACIONES:
    for s_nuevo, s_viejo in zip(n["subtitulos"], viejas.get(n["id"], {}).get("subtitulos", [])):
        if s_nuevo["texto"] == s_viejo["texto"]:
            s_nuevo["desde"], s_nuevo["hasta"] = s_viejo["desde"], s_viejo["hasta"]
d["narraciones"] = reemplazar(d["narraciones"], NARRACIONES)
for n in d["narraciones"]:
    if n["id"] == "n2":
        n["camara"] = TEJIDO  # «el sistema inmunitario rodea a los microbios y los encierra»: se ve de cerca, en el tejido
d["preguntas"] = reemplazar(d["preguntas"], PREGUNTAS)
nuevas = {(e["clave"], e["nodo"], e["tipo"]) for e in EFECTOS}
d["efectos"] = [e for e in d["efectos"] if (e["clave"], e["nodo"], e["tipo"]) not in nuevas] + EFECTOS
if not any(s["id"] == "zumbido" for s in d["sonidos"]):
    d["sonidos"].append({"id": "zumbido", "tipo": "zumbido", "parametros": {"tono": 55, "volumen": 0}})
tejido = {"id": "tejido", "modelos": ["modelos/tuberculosis/organo.glb"], "camara": ENC["tejido"], "capasIniciales": ["piel", "organos", "vasos"],
          "etapas": [], "ambiente": ["respiracion", "zumbido"]}
d["niveles"] = reemplazar(d["niveles"], [tejido])
for nivel in d["niveles"]:
    if "zumbido" not in nivel["ambiente"]:
        nivel["ambiente"].append("zumbido")
json.dump(d, open(ruta_enf, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(ruta_enf, "a").write("\n")
print(f"tuberculosis: {len(d['etapas'])} etapas, {len(d['narraciones'])} narraciones, {len(d['preguntas'])} preguntas")
