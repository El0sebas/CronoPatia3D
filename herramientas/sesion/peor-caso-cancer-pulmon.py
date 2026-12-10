"""Cáncer de pulmón hasta el peor caso, y con nivel tejido (pedido del responsable, 2026-12-09).

Agrega al JSON:
  - el nivel tejido (el bloque de pared de bronquio de organo.glb) con sus efectos, y la narración n1 en ese nivel;
  - dos fases y dos etapas condicionales después de la metástasis: «Cáncer avanzado» (el líquido alrededor del
    pulmón y la vía respiratoria bloqueada) y «Final de la vida» (hasta que la respiración cesa y el pulso se
    detiene), con sus narraciones, preguntas, efectos y sonidos;
  - al glosario, «derrame pleural».
Todo sale de fuentes leídas (ACS, SEER y NCI), con fragmentos textuales y sin marcar nada como verificado (RN-12).
Los tiempos de los subtítulos los escribe generar-voces.py. Se puede correr otra vez: reemplaza lo que agregó.

Uso: python3 peor-caso-cancer-pulmon.py <enfermedades/cancer-pulmon.json> <glosario.json> <encuadres.json>
"""
import json
import sys

HOY = "2026-12-10"
ruta_enf, ruta_glos, ruta_enc = sys.argv[1:4]
ENC = json.load(open(ruta_enc))


def C(campo, fuente, ubicacion, fragmento, traduccion=None):
    c = dict(campo=campo, fuente=fuente, ubicacion=ubicacion, fragmento=fragmento)
    if traduccion:
        c["traduccion"] = traduccion
    c["verificada"] = False
    return c


FUENTES = [
    dict(id="acs-paliativo-pulmon", tipo="guia",
         cita="American Cancer Society. Procedimientos paliativos para el cáncer de pulmón no microcítico. Actualización más reciente: 1 de octubre de 2019",
         anio=2019, url="https://www.cancer.org/es/cancer/tipos/cancer-de-pulmon/tratamiento-no-microcitico/paliativo.html", consultada=HOY),
    dict(id="seer-pulmon", tipo="cdc-nih",
         cita="Surveillance, Epidemiology, and End Results Program (SEER), Instituto Nacional del Cáncer (NCI). Cancer Stat Facts: Lung and Bronchus Cancer (SEER 21, 2016–2022)",
         anio=2026, url="https://seer.cancer.gov/statfacts/html/lungb.html", consultada=HOY),
    dict(id="acs-final-vida", tipo="guia",
         cita="American Cancer Society. Qué se puede esperar cuando una persona con cáncer está a punto de morir. Actualización más reciente: 19 de diciembre de 2023",
         anio=2023, url="https://www.cancer.org/es/cancer/atencion-en-la-etapa-final-de-la-vida/cuando-el-final-de-la-vida-esta-cerca/sintomas-fisicos.html", consultada=HOY),
    dict(id="nci-ultimos-dias", tipo="cdc-nih",
         cita="Instituto Nacional del Cáncer (NCI), NIH. Last Days of Life (PDQ®)–Patient Version. Updated October 15, 2024",
         anio=2024, url="https://www.cancer.gov/about-cancer/advanced-cancer/caregivers/planning/last-days-pdq", consultada=HOY),
]

# Fragmentos (textuales, de las páginas leídas).
SEC_LIQ = "Sección «Tratamiento de la acumulación de líquido en el área que rodea al pulmón»"
PAL_DERRAME = ("acs-paliativo-pulmon", SEC_LIQ, "En ocasiones, se puede acumular líquido en la cavidad torácica fuera de los pulmones. A esto se le denomina derrame pleural.")
PAL_PRESIONA = ("acs-paliativo-pulmon", SEC_LIQ, "Esta acumulación de líquido puede presionar los pulmones y causar dificultad para respirar.")
PAL_BLOQUEA = ("acs-paliativo-pulmon", "Sección sobre las vías respiratorias bloqueadas", "El cáncer puede a veces crecer hacia una vía respiratoria y bloquearla.")
PAL_NEUMONIA = ("acs-paliativo-pulmon", "Sección sobre las vías respiratorias bloqueadas", "Esto también puede causar problemas, como neumonía o dificultad respiratoria.")
SEER_ANTES = ("seer-pulmon", "Sección «Survival by Stage»",
              "The earlier lung and bronchus cancer is caught, the better chance a person has of surviving five years after being diagnosed.",
              "Cuanto antes se detecta el cáncer de pulmón y bronquio, más probabilidades tiene una persona de sobrevivir cinco años después del diagnóstico.")
SEER_DISTANTE = ("seer-pulmon", "Sección «Survival by Stage», fila «Distant (cancer has metastasized)», supervivencia relativa a 5 años", "10.5%",
                 "En el cáncer que ya hizo metástasis a partes lejanas del cuerpo, la supervivencia relativa a 5 años es del 10,5 %.")
SEER_LOCAL = ("seer-pulmon", "Sección «Survival by Stage», fila «Localized (confined to primary site)», supervivencia relativa a 5 años", "65.5%",
              "En el cáncer que sigue solo en el lugar donde empezó, la supervivencia relativa a 5 años es del 65,5 %.")
SEC_FIS = "Sección sobre los cambios físicos cuando se acerca la muerte"
FV_DUERME = ("acs-final-vida", SEC_FIS, "Duerme más tiempo durante el día")
FV_DESPERTAR = ("acs-final-vida", SEC_FIS, "Dificultad para despertarlo")
FV_COMIDA = ("acs-final-vida", SEC_FIS, "Puede que su ser querido tenga menos interés por la comida")
FV_FRIO = ("acs-final-vida", SEC_FIS, "Los brazos y las piernas pueden sentirse algo fríos al tacto conforme la circulación se hace más lenta")
FV_PIEL = ("acs-final-vida", SEC_FIS, "La piel de los brazos, piernas, manos y pies se oscurece y luce azul o moteada (manchada)")
FV_CORAZON = ("acs-final-vida", SEC_FIS, "El ritmo cardiaco podría acelerarse, desacelerarse o estar irregular")
FV_RESP = ("acs-final-vida", SEC_FIS, "La respiración se puede acelerar y luego ponerse más lenta")
FV_PAUSAS = ("acs-final-vida", SEC_FIS, "Su ser querido puede tener períodos de hasta 30 segundos cuando no respira, para luego empezar a respirar de nuevo")
FV_VARIA = ("acs-final-vida", SEC_FIS, "Algunas veces la muerte llega rápidamente. Otras veces el proceso se demora más y la persona puede sobrevivir más tiempo.")
FV_CESA = ("acs-final-vida", "Sección sobre las señales de que la muerte ocurrió", "La respiración cesa")
FV_PULSO = ("acs-final-vida", "Sección sobre las señales de que la muerte ocurrió", "El pulso se detiene")
NCI_DURA = ("nci-ultimos-dias", "Sección inicial", "The end of life may be months, weeks, days, or hours.",
            "El final de la vida puede durar meses, semanas, días u horas.")

FASES = [
    {"id": "avanzado", "nombre": "Cáncer avanzado", "unidad": "anio", "duracion": 5,
     "velocidades": [{"valor": 1, "unidad": "mes"}, {"valor": 1, "unidad": "anio"}], "velocidadInicial": {"valor": 1, "unidad": "anio"}},
    {"id": "final", "nombre": "Final de la vida", "unidad": "dia", "duracion": 14,
     "velocidades": [{"valor": 1, "unidad": "hora"}, {"valor": 1, "unidad": "dia"}], "velocidadInicial": {"valor": 1, "unidad": "dia"}},
]

ANTES = {"displasia": 1, "invasion": 1, "tumor": 1, "ganglios": 1, "ganglios_color": 1, "celulas_linfa": 0.3, "celulas_higado": 0.7,
         "celulas_cerebro": 0.7, "met_cerebro": 1, "met_columna": 1, "met_higado": 1}
ETAPAS = [
    {
        "id": "cancer-avanzado", "fase": "avanzado", "inicio": 0, "fin": 5, "nombre": "Cáncer avanzado",
        "descripcion": "En el peor caso, el cáncer sigue avanzando. Se puede acumular líquido en el tórax, fuera del pulmón (derrame pleural), que "
                       "presiona el pulmón y causa dificultad para respirar. El tumor también puede crecer hacia una vía respiratoria y bloquearla, "
                       "lo que puede causar problemas como neumonía.",
        "rango": "Años: cuando ya hay metástasis lejanas, cerca de 1 de cada 10 personas sigue viva 5 años después del diagnóstico (aprox.)",
        "sintomas": ["Dificultad para respirar, por el líquido que presiona el pulmón", "Problemas como neumonía, si el tumor bloquea una vía respiratoria"],
        "nivelSintomas": "graves", "condicional": True, "estructuras": ["lobulo_superior_pulmon_derecho"],
        "estadoVisual": {**ANTES, "derrame": 1, "tumor_avanzado": 1},
        "estadoSonoro": {"respiracion.ritmo": 28, "respiracion.volumen": 0.55, "latido.ritmo": 96},
        "citas": [C("descripcion", *PAL_DERRAME), C("descripcion", *PAL_PRESIONA), C("descripcion", *PAL_BLOQUEA), C("descripcion", *PAL_NEUMONIA),
                  C("tiempos", *SEER_DISTANTE), C("rango", *SEER_DISTANTE), C("rango", *SEER_ANTES),
                  C("sintomas", *PAL_PRESIONA), C("sintomas", *PAL_NEUMONIA), C("nivelSintomas", *PAL_PRESIONA),
                  C("condicional", *PAL_DERRAME), C("condicional", *PAL_BLOQUEA), C("condicional", *SEER_ANTES)],
    },
    {
        "id": "final-vida", "fase": "final", "inicio": 0, "fin": 14, "nombre": "Final de la vida",
        "descripcion": "Cuando se acerca el final, la persona duerme más tiempo, cuesta despertarla y tiene menos interés por la comida. "
                       "La circulación se hace más lenta: los brazos y las piernas se sienten fríos y la piel puede verse azulada o manchada. "
                       "La respiración se acelera y luego se pone más lenta, con pausas. Al final, la respiración cesa y el pulso se detiene.",
        "rango": "Puede durar meses, semanas, días u horas (aprox.)",
        "sintomas": ["Duerme más y cuesta despertarla", "Menos interés por la comida", "Brazos y piernas fríos, piel azulada o manchada",
                     "Respiración que se acelera y luego se hace lenta, con pausas"],
        "nivelSintomas": "graves", "condicional": True,
        "estructuras": ["lobulo_superior_pulmon_derecho"],
        "estadoVisual": {**ANTES, "derrame": 1, "tumor_avanzado": 1, "respirar": 0, "cilios": 0, "sangre_tejido": 0, "cianosis": 1, "apagado": 1},
        "estadoSonoro": {"respiracion.ritmo": 8, "respiracion.volumen": 0, "latido.ritmo": 50, "latido.volumen": 0, "zumbido.volumen": 0.2},
        "citas": [C("descripcion", *FV_DUERME), C("descripcion", *FV_DESPERTAR), C("descripcion", *FV_COMIDA), C("descripcion", *FV_FRIO),
                  C("descripcion", *FV_PIEL), C("descripcion", *FV_RESP), C("descripcion", *FV_PAUSAS), C("descripcion", *FV_CESA), C("descripcion", *FV_PULSO),
                  C("tiempos", *NCI_DURA), C("tiempos", *FV_VARIA), C("rango", *NCI_DURA),
                  C("sintomas", *FV_DUERME), C("sintomas", *FV_DESPERTAR), C("sintomas", *FV_COMIDA), C("sintomas", *FV_FRIO), C("sintomas", *FV_PIEL),
                  C("sintomas", *FV_RESP), C("sintomas", *FV_PAUSAS), C("nivelSintomas", *FV_PAUSAS),
                  C("condicional", *SEER_ANTES), C("condicional", *SEER_LOCAL)],
    },
]

TEJIDO = {"nivel": "tejido", **ENC["tejido"]}
DERRAME = {"nivel": "organo", **ENC["derrame"]}
TUMOR = {"nivel": "organo", **ENC["tumor"]}
CUERPO = {"nivel": "cuerpo", "posicion": [0, 1.15, 2.2], "objetivo": [0, 1.1, 0]}
MANOS = {"nivel": "cuerpo", "posicion": [-0.55, 0.85, 1.1], "objetivo": [-0.15, 0.85, 0]}
PECHO = {"nivel": "organo", **ENC["organo"]}


def N(id, fase, momento, frases, camara):
    subt = [dict(desde=0, hasta=0, texto=f) for f in frases]
    return {"id": id, "fase": fase, "momento": momento, "audio": f"audio/cancer-pulmon/{id}.mp3", "subtitulos": subt, "camara": camara}


NARRACIONES = [
    N("n5", "avanzado", 0, [
        "Puede ocurrir en el peor caso: el cáncer sigue avanzando.",
        "Se acumula líquido en el tórax, fuera del pulmón: es el derrame pleural.",
        "El líquido presiona el pulmón, y a la persona le cuesta respirar.",
    ], DERRAME),
    N("n6", "avanzado", 1.5, [
        "El tumor también puede crecer hacia una vía respiratoria y bloquearla, y causar problemas como una neumonía.",
        "Cuando el cáncer ya llegó a órganos lejanos, solo cerca de 1 de cada 10 personas sigue viva 5 años después.",
    ], TUMOR),
    N("n7", "final", 0, [
        "Al final de la vida, la persona duerme más tiempo, cuesta despertarla y tiene menos interés por la comida.",
    ], CUERPO),
    N("n8", "final", 8, [
        "La circulación se hace más lenta: los brazos y las piernas se enfrían, y la piel se ve azulada.",
        "La respiración se acelera y luego se pone más lenta, con pausas.",
    ], MANOS),
    N("n9", "final", 13, [
        "Al final, la respiración cesa y el pulso se detiene.",
    ], PECHO),
]

PREGUNTAS = [
    {"id": "p4", "etapa": "cancer-avanzado", "enunciado": "Si se acumula líquido en el tórax, alrededor del pulmón, ¿qué crees que pasa?",
     "opciones": ["Presiona el pulmón y cuesta respirar", "El pulmón respira mejor", "No pasa nada"], "correcta": 0,
     "explicacion": "Ese líquido, el derrame pleural, puede presionar los pulmones y causar dificultad para respirar.",
     "citas": [C("correcta", *PAL_PRESIONA), C("explicacion", *PAL_DERRAME), C("explicacion", *PAL_PRESIONA)]},
    {"id": "p5", "etapa": "final-vida", "enunciado": "Al final de la vida, la circulación se hace más lenta. ¿Qué crees que se nota?",
     "opciones": ["Los brazos y las piernas se sienten fríos", "La piel se pone muy caliente", "Nada, todo sigue igual"], "correcta": 0,
     "explicacion": "Con la circulación más lenta, los brazos y las piernas pueden sentirse fríos al tacto, y la piel puede verse azulada o manchada.",
     "citas": [C("correcta", *FV_FRIO), C("explicacion", *FV_FRIO), C("explicacion", *FV_PIEL)]},
]

APAGAR = ("lobulo_superior_pulmon_derecho", "lobulo_medio_pulmon_derecho", "lobulo_inferior_pulmon_derecho", "lobulo_superior_pulmon_izquierdo",
          "lobulo_inferior_pulmon_izquierdo", "traquea", "bronquio_principal_derecho", "bronquio_principal_izquierdo", "capilar_bronquial", "epitelio_bronquial")
EFECTOS = [
    # Nivel tejido (organo.glb, tejido_bronquial.py).
    {"clave": "displasia", "nodo": "celulas_anormales", "tipo": "color", "parametros": {"color": "#f5b942"}},
    {"clave": "displasia", "nodo": "celulas_anormales", "tipo": "morph", "parametros": {"morph": "desordenar"}},
    {"clave": "invasion", "nodo": "membrana_basal", "tipo": "morph", "parametros": {"morph": "romper"}},
    {"clave": "invasion", "nodo": "tumor_tejido", "tipo": "morph", "parametros": {"morph": "crecer"}},
    {"clave": "cilios", "nodo": "cilios", "tipo": "animacion", "inicial": 1, "ciclico": True, "frecuencia": 2.2, "parametros": {"clip": "batir"}},
    {"clave": "sangre_tejido", "nodo": "capilar", "tipo": "particulas", "inicial": 1,
     "parametros": {"camino": "capilar", "color": "#c0392b", "cantidadMax": 40, "velocidad": 0.22, "tamano": 2.6}},
    {"clave": "celulas_higado", "nodo": "capilar", "tipo": "particulas",
     "parametros": {"camino": "capilar", "color": "#ffd166", "cantidadMax": 10, "velocidad": 0.16, "tamano": 3.4}},
    # Peor caso: el líquido alrededor del pulmón, que lo presiona; el tumor que crece hacia la vía respiratoria.
    {"clave": "derrame", "nodo": "derrame", "tipo": "opacidad"},
    {"clave": "derrame", "nodo": "derrame", "tipo": "morph", "parametros": {"morph": "crecer"}},
    {"clave": "derrame", "nodo": "lobulo_inferior_pulmon_derecho", "tipo": "morph", "parametros": {"morph": "comprimir"}},
    {"clave": "tumor_avanzado", "nodo": "tumor", "tipo": "escala", "parametros": {"max": 1.3}},
    # Al final: la piel azulada y los pulmones sin aire, en un violeta gris; sin imágenes crudas.
    {"clave": "cianosis", "nodo": "piel", "tipo": "color", "parametros": {"color": "#8f9cc4"}},
    *[{"clave": "apagado", "nodo": n, "tipo": "color", "parametros": {"color": "#b4abcf"}} for n in APAGAR],
]

TERMINOS = [
    {"id": "derrame_pleural", "termino": "derrame pleural", "variantes": [],
     "definicion": "Líquido que se acumula en la cavidad del tórax, fuera de los pulmones.",
     "citas": [C("definicion", *PAL_DERRAME)]},
]


def reemplazar(lista, nuevos, clave="id"):
    ids = {n[clave] for n in nuevos}
    return [x for x in lista if x[clave] not in ids] + nuevos


d = json.load(open(ruta_enf, encoding="utf-8"))
d["fuentes"] = reemplazar(d["fuentes"], FUENTES)
d["fases"] = reemplazar(d["fases"], FASES)
# Las etapas de antes también dicen cuánto invadió el tumor en el tejido (0 antes del tumor, 1 desde que se forma).
for e in d["etapas"]:
    e["estadoVisual"]["invasion"] = 0 if e["id"] == "lesion-precursora" else 1
d["etapas"] = reemplazar(d["etapas"], ETAPAS)
viejas = {n["id"]: n for n in d["narraciones"]}
for n in NARRACIONES:
    for s_nuevo, s_viejo in zip(n["subtitulos"], viejas.get(n["id"], {}).get("subtitulos", [])):
        if s_nuevo["texto"] == s_viejo["texto"]:
            s_nuevo["desde"], s_nuevo["hasta"] = s_viejo["desde"], s_viejo["hasta"]
d["narraciones"] = reemplazar(d["narraciones"], NARRACIONES)
for n in d["narraciones"]:
    if n["id"] == "n1":
        n["camara"] = TEJIDO  # «Fíjate en el revestimiento de este bronquio»: ahora se ve de cerca, en el tejido
d["preguntas"] = reemplazar(d["preguntas"], PREGUNTAS)
nuevas = {(e["clave"], e["nodo"], e["tipo"]) for e in EFECTOS}
d["efectos"] = [e for e in d["efectos"] if (e["clave"], e["nodo"], e["tipo"]) not in nuevas] + EFECTOS
if not any(s["id"] == "zumbido" for s in d["sonidos"]):
    d["sonidos"].append({"id": "zumbido", "tipo": "zumbido", "parametros": {"tono": 55, "volumen": 0}})
tejido = {"id": "tejido", "modelos": ["modelos/cancer-pulmon/organo.glb"], "camara": ENC["tejido"], "capasIniciales": ["piel", "organos", "vasos"],
          "etapas": [], "ambiente": ["respiracion", "zumbido"]}
d["niveles"] = reemplazar(d["niveles"], [tejido])
for nivel in d["niveles"]:
    if "zumbido" not in nivel["ambiente"]:
        nivel["ambiente"].append("zumbido")
json.dump(d, open(ruta_enf, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(ruta_enf, "a").write("\n")

g = json.load(open(ruta_glos, encoding="utf-8"))
g["fuentes"] = reemplazar(g["fuentes"], [f for f in FUENTES if f["id"] == "acs-paliativo-pulmon"])
g["terminos"] = reemplazar(g["terminos"], TERMINOS)
json.dump(g, open(ruta_glos, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(ruta_glos, "a").write("\n")
print(f"cáncer de pulmón: {len(d['etapas'])} etapas, {len(d['narraciones'])} narraciones, {len(d['preguntas'])} preguntas; glosario: {len(g['terminos'])} términos")
