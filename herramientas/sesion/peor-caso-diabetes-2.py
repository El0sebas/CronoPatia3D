"""Diabetes tipo 2 hasta el peor caso, y con nivel tejido (pedido del responsable, 2026-12-09).

Agrega al JSON:
  - el nivel tejido (el capilar sobre una fila de células de organo.glb) con sus efectos, y la narración n1 en ese nivel;
  - dos fases y dos etapas condicionales después de la neuropatía: «Insuficiencia renal» (las toxinas y el agua que
    se acumulan, la hinchazón de pies y manos) y «Sin diálisis ni trasplante» (la enfermedad renal terminal que lleva
    a la muerte), con sus narraciones, preguntas, efectos y sonidos.
Todo sale de fuentes leídas (NIDDK, MedlinePlus, National Kidney Foundation y OMS), con fragmentos textuales y sin
marcar nada como verificado (RN-12). Los tiempos de los subtítulos los escribe generar-voces.py. Se puede correr otra
vez: reemplaza lo que agregó.

Uso: python3 peor-caso-diabetes-2.py <enfermedades/diabetes-2.json> <encuadres.json>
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
    dict(id="niddk-insuficiencia-renal", tipo="cdc-nih",
         cita="Instituto Nacional de la Diabetes y las Enfermedades Digestivas y Renales (NIDDK), NIH. ¿Qué es la insuficiencia renal? Última revisión: enero de 2018",
         anio=2018, url="https://www.niddk.nih.gov/health-information/informacion-de-la-salud/enfermedades-rinones/insuficiencia-renal/que-es", consultada=HOY),
    dict(id="medlineplus-ert", tipo="cdc-nih",
         cita="MedlinePlus, Biblioteca Nacional de Medicina de los EE. UU. (NLM), NIH. Enciclopedia médica: Enfermedad renal terminal. Última revisión: 5 de febrero de 2026",
         anio=2026, url="https://medlineplus.gov/spanish/ency/article/000500.htm", consultada=HOY),
    dict(id="nkf-conservador", tipo="guia",
         cita="National Kidney Foundation. Comprender el tratamiento conservador para la falla renal. 6 de mayo de 2025",
         anio=2025, url="https://www.kidney.org/es/news-stories/comprender-la-atencion-conservadora-para-la-insuficiencia-renal", consultada=HOY),
    dict(id="oms-diabetes", tipo="oms-ops",
         cita="Organización Mundial de la Salud (OMS). Diabetes: nota descriptiva. 11 de noviembre de 2026",
         anio=2026, url="https://www.who.int/es/news-room/fact-sheets/detail/diabetes", consultada=HOY),
]

SEC_QUE = "Sección «¿Qué es la insuficiencia renal?»"
SEC_SINT = "Sección «¿Cuáles son los síntomas de la insuficiencia renal?»"
IR_15 = ("niddk-insuficiencia-renal", SEC_QUE, "Se dice que una persona tiene insuficiencia renal si la función renal disminuye a menos de un 15 por ciento de lo normal.")
IR_TOX = ("niddk-insuficiencia-renal", SEC_QUE, "Es posible sentir síntomas por la acumulación de toxinas y el exceso de agua en el organismo.")
IR_CAUSA = ("niddk-insuficiencia-renal", "Sección sobre la enfermedad renal y la enfermedad cardíaca",
            "La enfermedad renal y la enfermedad cardíaca comparten dos de las mismas causas principales: la diabetes y la presión arterial alta.")
IR_HINCH = ("niddk-insuficiencia-renal", SEC_SINT, "presentar hinchazón")
IR_CANS = ("niddk-insuficiencia-renal", SEC_SINT, "sentirse cansada durante el día")
IR_TRATA = ("niddk-insuficiencia-renal", "Sección sobre el tratamiento", "se trata con diálisis o trasplante de riñón")
IR_MEJOR = ("niddk-insuficiencia-renal", "Sección sobre el tratamiento", "le ayudará a sentirse mejor y a vivir más tiempo")
SEC_M = "Sección «Síntomas»"
M_FATIGA = ("medlineplus-ert", SEC_M, "Sensación de malestar general (falta de bienestar) y fatiga")
M_PICA = ("medlineplus-ert", SEC_M, "Picazón (prurito) y piel seca")
M_CABEZA = ("medlineplus-ert", SEC_M, "Dolor de cabeza")
M_NAUSEAS = ("medlineplus-ert", SEC_M, "Náuseas")
M_EDEMA = ("medlineplus-ert", SEC_M, "Hinchazón de pies y manos (edema)")
M_SUENO = ("medlineplus-ert", SEC_M, "Somnolencia y confusión")
M_PENSAR = ("medlineplus-ert", SEC_M, "Problemas para concentrarse o pensar")
M_PIEL = ("medlineplus-ert", SEC_M, "Piel anormalmente clara u oscura")
M_VOMITO = ("medlineplus-ert", SEC_M, "Vómitos, con frecuencia en la mañana")
M_RINONES = ("medlineplus-ert", "Sección «Causas»", "Los riñones eliminan los desechos y el exceso de agua del cuerpo.")
M_MUERTE = ("medlineplus-ert", "Texto del artículo", "La enfermedad renal terminal lleva a la muerte si no recibe diálisis o un trasplante de riñón.")
NKF_MUERTE = ("nkf-conservador", "Texto del artículo", "no someterse a diálisis ni a un trasplante en caso de falla renal conduce a la muerte")
NKF_14 = ("nkf-conservador", "Cita de Christine Corbett", "Muchas personas que optan por los cuidados conservadores viven más de 14 meses")
OMS_NEFRO = ("oms-diabetes", "Sección «Datos y cifras»", "otras 390 000 personas fallecieron por nefropatía diabética")
OMS_TOTAL = ("oms-diabetes", "Sección «Datos y cifras»", "En 2023 murieron cerca de 2,4 millones de personas por diabetes o por nefropatía diabética.")
NK_ANIOS = ("nkudic-2009", "Sección «Curso de la enfermedad renal»",
            "En general, el daño renal rara vez ocurre durante los primeros 10 años de padecer diabetes, y normalmente pasan entre 15 y 25 años antes de que se presente la insuficiencia renal.")

FASES = [
    {"id": "falla-renal", "nombre": "Insuficiencia renal", "unidad": "anio", "duracion": 3,
     "velocidades": [{"valor": 1, "unidad": "mes"}, {"valor": 1, "unidad": "anio"}], "velocidadInicial": {"valor": 1, "unidad": "anio"}},
    {"id": "sin-tratamiento", "nombre": "Sin diálisis ni trasplante", "unidad": "mes", "duracion": 18,
     "velocidades": [{"valor": 1, "unidad": "semana"}, {"valor": 1, "unidad": "mes"}], "velocidadInicial": {"valor": 1, "unidad": "mes"}},
]

ANTES = {"pancreas_esfuerzo": 0.6, "glucosa": 0.9, "retina": 1, "rinones": 1, "nervios": 1, "ulcera": 1, "resistencia": 1, "glucosa_entra": 0.2, "dano_vasos": 1}
ETAPAS = [
    {
        "id": "insuficiencia-renal", "fase": "falla-renal", "inicio": 0, "fin": 3, "nombre": "Insuficiencia renal",
        "descripcion": "Puede ocurrir en el peor caso: los riñones funcionan a menos del 15 % de lo normal. Es la insuficiencia renal: "
                       "las toxinas y el exceso de agua se acumulan en el cuerpo. Aparecen cansancio, picazón, dolor de cabeza, náuseas e hinchazón "
                       "de pies y manos. Se trata con diálisis o un trasplante de riñón, que ayudan a sentirse mejor y a vivir más tiempo.",
        "rango": "Suele llegar entre 15 y 25 años después de empezar la diabetes (aprox.)",
        "sintomas": ["Cansancio y malestar general", "Picazón y piel seca", "Dolor de cabeza y náuseas", "Hinchazón de pies y manos"],
        "nivelSintomas": "graves", "condicional": True, "estructuras": ["rinones"],
        "estadoVisual": {**ANTES, "rinones_falla": 1, "edema": 1, "toxinas": 1},
        "estadoSonoro": {"latido.ritmo": 84, "respiracion.ritmo": 17},
        "citas": [C("descripcion", *IR_15), C("descripcion", *IR_TOX), C("descripcion", *IR_CAUSA), C("descripcion", *M_FATIGA), C("descripcion", *M_PICA),
                  C("descripcion", *M_CABEZA), C("descripcion", *M_NAUSEAS), C("descripcion", *M_EDEMA), C("descripcion", *IR_TRATA), C("descripcion", *IR_MEJOR),
                  C("tiempos", *NK_ANIOS), C("rango", *NK_ANIOS),
                  C("sintomas", *M_FATIGA), C("sintomas", *IR_CANS), C("sintomas", *M_PICA), C("sintomas", *M_CABEZA), C("sintomas", *M_NAUSEAS),
                  C("sintomas", *M_EDEMA), C("sintomas", *IR_HINCH), C("nivelSintomas", *IR_TOX),
                  C("condicional", *IR_CAUSA), C("condicional", *NK_ANIOS)],
    },
    {
        "id": "final-renal", "fase": "sin-tratamiento", "inicio": 0, "fin": 18, "nombre": "Sin diálisis ni trasplante",
        "descripcion": "En el peor caso, si la persona no recibe diálisis ni un trasplante de riñón, la enfermedad renal terminal lleva a la muerte. "
                       "Las toxinas se siguen acumulando: aparecen somnolencia y confusión, y cuesta concentrarse o pensar. En 2023, unas 390 000 "
                       "personas en el mundo murieron por la enfermedad de los riñones causada por la diabetes.",
        "rango": "Varía: muchas personas que eligen no hacer diálisis viven más de 14 meses (aprox.)",
        "sintomas": ["Somnolencia y confusión", "Problemas para concentrarse o pensar", "Náuseas y vómitos", "Piel más clara u oscura de lo normal"],
        "nivelSintomas": "graves", "condicional": True, "estructuras": ["rinones"],
        "estadoVisual": {**ANTES, "rinones_falla": 1, "edema": 1, "toxinas": 1, "glucosa": 0, "glucosa_entra": 0, "sangre_tejido": 0,
                         "pancreas_esfuerzo": 0, "apagado": 1, "piel_palida": 1},
        "estadoSonoro": {"latido.ritmo": 50, "latido.volumen": 0, "respiracion.ritmo": 8, "respiracion.volumen": 0, "zumbido.volumen": 0.2},
        "citas": [C("descripcion", *M_MUERTE), C("descripcion", *NKF_MUERTE), C("descripcion", *M_SUENO), C("descripcion", *M_PENSAR), C("descripcion", *OMS_NEFRO),
                  C("tiempos", *NKF_14), C("tiempos", *M_MUERTE), C("rango", *NKF_14),
                  C("sintomas", *M_SUENO), C("sintomas", *M_PENSAR), C("sintomas", *M_NAUSEAS), C("sintomas", *M_VOMITO), C("sintomas", *M_PIEL),
                  C("nivelSintomas", *M_MUERTE), C("condicional", *M_MUERTE), C("condicional", *IR_TRATA)],
    },
]

TEJIDO = {"nivel": "tejido", **ENC["tejido"]}
RINONES = {"nivel": "organo", **ENC["rinones"]}
PIERNAS = {"nivel": "cuerpo", "posicion": [0.3, 0.42, 1.3], "objetivo": [0.0, 0.34, 0.0]}
CUERPO = {"nivel": "cuerpo", "posicion": [0, 1.0, 2.6], "objetivo": [0, 0.98, 0]}
TORSO = {"nivel": "cuerpo", **ENC["torso"]}


def N(id, fase, momento, frases, camara):
    subt = [dict(desde=0, hasta=0, **({"texto": f[0], "voz": f[1]} if isinstance(f, tuple) else {"texto": f})) for f in frases]
    return {"id": id, "fase": fase, "momento": momento, "audio": f"audio/diabetes-2/{id}.mp3", "subtitulos": subt, "camara": camara}


NARRACIONES = [
    N("n7", "falla-renal", 0, [
        ("Puede ocurrir en el peor caso: los riñones ya funcionan a menos del 15 % de lo normal.",
         "Puede ocurrir en el peor caso: los riñones ya funcionan a menos del quince por ciento de lo normal."),
        "Es la insuficiencia renal: las toxinas y el exceso de agua se acumulan en el cuerpo.",
    ], RINONES),
    N("n8", "falla-renal", 1.5, [
        "La persona se siente muy cansada, le pica la piel y se le hinchan los pies y las manos.",
        "La diálisis o un trasplante de riñón ayudan a sentirse mejor y a vivir más tiempo.",
    ], PIERNAS),
    N("n9", "sin-tratamiento", 0, [
        "Si no recibe diálisis ni un trasplante, la enfermedad renal terminal lleva a la muerte.",
        "Las toxinas se siguen acumulando, y aparecen somnolencia y confusión.",
    ], CUERPO),
    N("n10", "sin-tratamiento", 15, [
        ("En 2023, unas 390 000 personas en el mundo murieron por la enfermedad de los riñones causada por la diabetes.",
         "En dos mil veintitrés, unas trescientas noventa mil personas en el mundo murieron por la enfermedad de los riñones causada por la diabetes."),
    ], TORSO),
]

PREGUNTAS = [
    {"id": "p4", "etapa": "insuficiencia-renal", "enunciado": "¿Qué crees que hacen los riñones sanos?",
     "opciones": ["Eliminan los desechos y el exceso de agua del cuerpo", "Producen la glucosa", "Bombean la sangre"], "correcta": 0,
     "explicacion": "Los riñones eliminan los desechos y el exceso de agua; cuando funcionan a menos del 15 %, las toxinas y el agua se acumulan.",
     "citas": [C("correcta", *M_RINONES), C("explicacion", *M_RINONES), C("explicacion", *IR_15), C("explicacion", *IR_TOX)]},
    {"id": "p5", "etapa": "final-renal", "enunciado": "Si los riñones fallan y la persona no recibe diálisis ni un trasplante, ¿qué crees que pasa?",
     "opciones": ["La enfermedad lleva a la muerte", "Los riñones se curan solos", "No cambia nada"], "correcta": 0,
     "explicacion": "Sin diálisis ni trasplante, la enfermedad renal terminal lleva a la muerte; con ellos, la persona se siente mejor y vive más tiempo.",
     "citas": [C("correcta", *M_MUERTE), C("explicacion", *M_MUERTE), C("explicacion", *IR_MEJOR)]},
]

APAGAR = ("pancreas", "rinones", "retinas", "nervios_ciaticos", "pared_capilar", "celulas_cuerpo")
GLUCOSA = "#fff3b0"
EFECTOS = [
    # Nivel tejido (organo.glb, tejido_glucosa.py).
    {"clave": "dano_vasos", "nodo": "pared_capilar", "tipo": "morph", "parametros": {"morph": "engrosar"}},
    {"clave": "resistencia", "nodo": "receptores", "tipo": "color", "parametros": {"color": "#9a94b8"}},
    {"clave": "sangre_tejido", "nodo": "capilar", "tipo": "particulas", "inicial": 1,
     "parametros": {"camino": "capilar", "color": "#c0392b", "cantidadMax": 28, "velocidad": 0.2, "tamano": 2.4}},
    {"clave": "glucosa", "nodo": "capilar", "tipo": "particulas", "inicial": 0.15,
     "parametros": {"camino": "capilar", "color": GLUCOSA, "cantidadMax": 60, "velocidad": 0.16, "tamano": 1.3}},
    {"clave": "pancreas_esfuerzo", "nodo": "capilar", "tipo": "particulas", "inicial": 0.3,
     "parametros": {"camino": "capilar", "color": "#5fd3c0", "cantidadMax": 30, "velocidad": 0.18, "tamano": 1.0}},
    {"clave": "glucosa_entra", "nodo": "entrada_a", "tipo": "particulas", "inicial": 1,
     "parametros": {"camino": "entrada_a", "color": GLUCOSA, "cantidadMax": 8, "velocidad": 0.35, "tamano": 3.2}},
    {"clave": "glucosa_entra", "nodo": "entrada_b", "tipo": "particulas", "inicial": 1,
     "parametros": {"camino": "entrada_b", "color": GLUCOSA, "cantidadMax": 8, "velocidad": 0.3, "tamano": 3.2}},
    # Peor caso: los riñones que fallan, las toxinas en la sangre y la hinchazón (edema.glb, del nivel cuerpo).
    {"clave": "rinones_falla", "nodo": "rinones", "tipo": "color", "parametros": {"color": "#6f6880"}},
    {"clave": "toxinas", "nodo": "glucosa", "tipo": "particulas",
     "parametros": {"camino": "glucosa", "color": "#9bbf6a", "cantidadMax": 60, "velocidad": 0.035, "tamano": 0.16}},
    {"clave": "toxinas", "nodo": "capilar", "tipo": "particulas",
     "parametros": {"camino": "capilar", "color": "#9bbf6a", "cantidadMax": 30, "velocidad": 0.14, "tamano": 1.2}},
    {"clave": "edema", "nodo": "edema", "tipo": "opacidad"},
    # Al final: la piel más clara y todo apagado, en un violeta gris; sin imágenes crudas.
    {"clave": "piel_palida", "nodo": "piel", "tipo": "color", "parametros": {"color": "#ddd3e8"}},
    *[{"clave": "apagado", "nodo": n, "tipo": "color", "parametros": {"color": "#b4abcf"}} for n in APAGAR],
]

# Lo que el tejido muestra en las etapas de antes: la resistencia a la insulina, la glucosa que entra a las células y el daño de los vasos.
TEJIDO_ANTES = {
    "resistencia-insulina": {"resistencia": 0.7, "glucosa_entra": 0.5, "dano_vasos": 0},
    "prediabetes": {"resistencia": 1, "glucosa_entra": 0.3, "dano_vasos": 0},
    "diabetes": {"resistencia": 1, "glucosa_entra": 0.2, "dano_vasos": 0},
    "retinopatia": {"resistencia": 1, "glucosa_entra": 0.2, "dano_vasos": 0.5},
    "nefropatia": {"resistencia": 1, "glucosa_entra": 0.2, "dano_vasos": 1},
    "neuropatia": {"resistencia": 1, "glucosa_entra": 0.2, "dano_vasos": 1},
}


def reemplazar(lista, nuevos, clave="id"):
    ids = {n[clave] for n in nuevos}
    return [x for x in lista if x[clave] not in ids] + nuevos


d = json.load(open(ruta_enf, encoding="utf-8"))
d["fuentes"] = reemplazar(d["fuentes"], FUENTES)
d["fases"] = reemplazar(d["fases"], FASES)
for e in d["etapas"]:
    e["estadoVisual"].update(TEJIDO_ANTES.get(e["id"], {}))
d["etapas"] = reemplazar(d["etapas"], ETAPAS)
viejas = {n["id"]: n for n in d["narraciones"]}
for n in NARRACIONES:
    for s_nuevo, s_viejo in zip(n["subtitulos"], viejas.get(n["id"], {}).get("subtitulos", [])):
        if s_nuevo["texto"] == s_viejo["texto"]:
            s_nuevo["desde"], s_nuevo["hasta"] = s_viejo["desde"], s_viejo["hasta"]
d["narraciones"] = reemplazar(d["narraciones"], NARRACIONES)
for n in d["narraciones"]:
    if n["id"] == "n1":
        n["camara"] = TEJIDO  # «Mira estas células…»: ahora se ven de cerca, en el tejido
d["preguntas"] = reemplazar(d["preguntas"], PREGUNTAS)
nuevas = {(e["clave"], e["nodo"], e["tipo"]) for e in EFECTOS}
d["efectos"] = [e for e in d["efectos"] if (e["clave"], e["nodo"], e["tipo"]) not in nuevas] + EFECTOS
if not any(s["id"] == "zumbido" for s in d["sonidos"]):
    d["sonidos"].append({"id": "zumbido", "tipo": "zumbido", "parametros": {"tono": 55, "volumen": 0}})
tejido = {"id": "tejido", "modelos": ["modelos/diabetes-2/organo.glb"], "camara": ENC["tejido"], "capasIniciales": ["piel", "esqueleto", "organos", "vasos"],
          "etapas": [], "ambiente": ["latido", "zumbido"]}
d["niveles"] = reemplazar(d["niveles"], [tejido])
for nivel in d["niveles"]:
    if nivel["id"] == "cuerpo" and "modelos/diabetes-2/edema.glb" not in nivel["modelos"]:
        nivel["modelos"].append("modelos/diabetes-2/edema.glb")
    if "zumbido" not in nivel["ambiente"]:
        nivel["ambiente"].append("zumbido")
json.dump(d, open(ruta_enf, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(ruta_enf, "a").write("\n")
print(f"diabetes tipo 2: {len(d['etapas'])} etapas, {len(d['narraciones'])} narraciones, {len(d['preguntas'])} preguntas")
