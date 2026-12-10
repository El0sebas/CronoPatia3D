"""Aterosclerosis hasta el peor caso: insuficiencia cardíaca y paro cardíaco (pedido del responsable, 2026-12-09).

Agrega al JSON dos fases y dos etapas condicionales después de la cicatriz, con sus narraciones, preguntas, efectos
y sonidos, y suma al glosario «insuficiencia cardíaca», «fibrilación ventricular» y «paro cardíaco». Todo sale de
fuentes leídas (NHLBI y Cahill y Kharbanda 2017), con fragmentos textuales y sin marcar nada como verificado (RN-12).
Los tiempos de los subtítulos los escribe generar-voces.py. Se puede correr otra vez: reemplaza lo que agregó.

Uso: python3 peor-caso-aterosclerosis.py <enfermedades/aterosclerosis-iam.json> <glosario.json>
"""
import json
import sys

HOY = "2026-12-09"
ruta_enf, ruta_glos = sys.argv[1:3]


def C(campo, fuente, ubicacion, fragmento, traduccion=None):
    c = dict(campo=campo, fuente=fuente, ubicacion=ubicacion, fragmento=fragmento)
    if traduccion:
        c["traduccion"] = traduccion
    c["verificada"] = False
    return c


FUENTES = [
    dict(id="nhlbi-insuficiencia", tipo="cdc-nih", cita="National Heart, Lung, and Blood Institute (NHLBI), NIH. ¿Qué es la insuficiencia cardíaca? Actualizado el 14 de agosto de 2024", anio=2024,
         url="https://www.nhlbi.nih.gov/es/salud/insuficiencia-cardiaca", consultada=HOY),
    dict(id="nhlbi-paro-cardiaco", tipo="cdc-nih", cita="National Heart, Lung, and Blood Institute (NHLBI), NIH. ¿Qué es un paro cardíaco? Actualizado el 27 de mayo de 2022", anio=2022,
         url="https://www.nhlbi.nih.gov/es/salud/paro-cardiaco", consultada=HOY),
    dict(id="cahill-2017", tipo="articulo", cita="Cahill TJ, Kharbanda RK. Heart failure after myocardial infarction in the era of primary percutaneous coronary intervention: Mechanisms, incidence and identification of patients at risk. World J Cardiol. 2017;9(5):407–415", anio=2017,
         url="https://pmc.ncbi.nlm.nih.gov/articles/PMC5442408/", doi="10.4330/wjc.v9.i5.407", consultada=HOY),
]

# Fragmentos (textuales, de las páginas leídas).
REC_LISTA = ("nhlbi-ataque-recuperacion", "Sección «¿Qué tipo de problemas de salud puede causar un ataque cardíaco?»",
             "Un ataque cardíaco puede causar problemas cardíacos graves, como los que se enumeran a continuación.")
REC_IC = ("nhlbi-ataque-recuperacion", "Sección «¿Qué tipo de problemas de salud puede causar un ataque cardíaco?», lista", "Insuficiencia cardíaca")
REC_PARO = ("nhlbi-ataque-recuperacion", "Sección «¿Qué tipo de problemas de salud puede causar un ataque cardíaco?», lista", "Paro cardíaco súbito")
IC_QUE = ("nhlbi-insuficiencia", "Sección «¿Qué es la insuficiencia cardíaca?»",
          "es una afección que se presenta cuando el corazón no bombea la sangre suficiente que el cuerpo necesita.")
IC_TIEMPO = ("nhlbi-insuficiencia", "Sección «¿Qué es la insuficiencia cardíaca?»", "con el tiempo a medida que el corazón se debilita (la crónica).")
IC_SINT = ("nhlbi-insuficiencia", "Sección «¿Qué es la insuficiencia cardíaca?»", "es posible que se sienta cansado y con dificultad respiratoria")
IC_LIQ = ("nhlbi-insuficiencia", "Sección «¿Qué es la insuficiencia cardíaca?»", "acumulación de líquido en la parte inferior del cuerpo")
CAH_REMO = ("cahill-2017", "Sección «Pathophysiology of HF after MI»",
            "pathological remodelling, with changes to the ventricular geometry, wall thinning, ischaemic mitral regurgitation",
            "remodelado patológico, con cambios en la forma del ventrículo, adelgazamiento de la pared, insuficiencia mitral isquémica")
CAH_TARDIA = ("cahill-2017", "Sección «Pathophysiology of HF after MI»",
              "Late HF reflects the consequences of cardiomyocyte death and scar formation occurring alongside ventricular remodelling.",
              "La insuficiencia cardíaca tardía refleja las consecuencias de la muerte de células del músculo cardíaco y la formación de la cicatriz, junto con el remodelado del ventrículo.")
CAH_5 = ("cahill-2017", "Sección «Temporal trends in HF after MI»", "Over the study period the 5-year incidence of HF decreased from 40% to 33%.",
         "Durante el período del estudio, la incidencia de insuficiencia cardíaca a 5 años bajó del 40 % al 33 %.")
PARO_QUE = ("nhlbi-paro-cardiaco", "Sección «¿Qué es un paro cardíaco?»", "El paro cardíaco ocurre cuando el corazón deja de bombear en forma súbita e imprevista.")
PARO_ARR = ("nhlbi-paro-cardiaco", "Sección «¿Qué es un paro cardíaco?»", "Los paros cardíacos son causados por determinados tipos de arritmias que impiden que el corazón bombee sangre.")
PARO_FV = ("nhlbi-paro-cardiaco", "Sección «¿Qué es un paro cardíaco?»", "La principal causa de paro cardíaco es la fibrilación ventricular o la taquicardia ventricular")
PARO_CEREBRO = ("nhlbi-paro-cardiaco", "Sección «¿Qué es un paro cardíaco?»", "Si eso pasa, la sangre deja de fluir al cerebro y otros órganos vitales.")
PARO_MUERTE = ("nhlbi-paro-cardiaco", "Sección «¿Qué es un paro cardíaco?»",
               "Nueve de cada 10 personas que tienen un paro cardíaco fuera del hospital mueren, a menudo en cuestión de minutos.")
PARO_S1 = ("nhlbi-paro-cardiaco", "Sección «Síntomas»", "cae de repente y queda inconsciente (se desmaya)")
PARO_S2 = ("nhlbi-paro-cardiaco", "Sección «Síntomas»", "no respira, o su respiración es ineficaz o respira agitadamente")
PARO_S3 = ("nhlbi-paro-cardiaco", "Sección «Síntomas»", "no tiene pulso")

FASES = [
    {"id": "anios-despues", "nombre": "Años después", "unidad": "anio", "duracion": 5,
     "velocidades": [{"valor": 1, "unidad": "mes"}, {"valor": 1, "unidad": "anio"}], "velocidadInicial": {"valor": 1, "unidad": "anio"}},
    {"id": "paro", "nombre": "Paro cardíaco", "unidad": "minuto", "duracion": 10,
     "velocidades": [{"valor": 10, "unidad": "segundo"}, {"valor": 1, "unidad": "minuto"}], "velocidadInicial": {"valor": 1, "unidad": "minuto"}},
]

ANTES = {"estria": 1, "placa": 1, "ruptura": 1, "coagulo": 1, "necrosis": 1, "cicatriz": 1, "lesion_arteria": 1}
ETAPAS = [
    {
        "id": "insuficiencia-cardiaca", "fase": "anios-despues", "inicio": 0, "fin": 5, "nombre": "Insuficiencia cardíaca",
        "descripcion": "Más tarde, la muerte de células del músculo y la cicatriz, junto con cambios en la forma del ventrículo y una pared más delgada (remodelado), "
                       "pueden hacer que el corazón ya no bombee la sangre suficiente que el cuerpo necesita. Es la insuficiencia cardíaca, que avanza con el tiempo "
                       "a medida que el corazón se debilita.",
        "rango": "En los 5 años después del infarto, en cerca de 1 de cada 3 personas (aprox.)",
        "sintomas": ["Cansancio y dificultad para respirar", "Acumulación de líquido en la parte inferior del cuerpo"],
        "nivelSintomas": "evidentes", "condicional": True, "estructuras": ["ventriculo_izquierdo"],
        "estadoVisual": {**ANTES, "sangre": 0.3, "dilatacion": 1, "edema": 1, "latido": 0.6, "pulso": 0.6},
        "estadoSonoro": {"latido.ritmo": 95, "latido.volumen": 0.45, "flujo.intensidad": 0.3, "respiracion.ritmo": 24, "respiracion.volumen": 0.35},
        "citas": [C("descripcion", *CAH_TARDIA), C("descripcion", *CAH_REMO), C("descripcion", *IC_QUE), C("descripcion", *IC_TIEMPO),
                  C("tiempos", *CAH_5), C("rango", *CAH_5), C("sintomas", *IC_SINT), C("sintomas", *IC_LIQ), C("nivelSintomas", *IC_SINT),
                  C("condicional", *REC_LISTA), C("condicional", *REC_IC), C("condicional", *CAH_5)],
    },
    {
        "id": "paro-cardiaco", "fase": "paro", "inicio": 0, "fin": 10, "nombre": "Paro cardíaco",
        "descripcion": "Puede llegar de repente: un tipo de arritmia, como la fibrilación ventricular, impide que el corazón bombee sangre, y este deja de bombear "
                       "en forma súbita. La sangre deja de fluir al cerebro y a otros órganos vitales. Nueve de cada 10 personas que tienen un paro cardíaco fuera "
                       "del hospital mueren, a menudo en cuestión de minutos.",
        "rango": "Llega de repente; la muerte puede llegar en cuestión de minutos (aprox.)",
        "sintomas": ["Cae de repente y queda inconsciente", "No respira, o respira de forma ineficaz o agitada", "No tiene pulso"],
        "nivelSintomas": "graves", "condicional": True, "estructuras": ["ventriculo_izquierdo", "ventriculo_derecho"],
        "estadoVisual": {**ANTES, "sangre": 0, "dilatacion": 1, "edema": 1, "latido": 0, "pulso": 0, "cianosis": 1, "apagado": 1},
        "estadoSonoro": {"latido.ritmo": 180, "latido.volumen": 0, "flujo.intensidad": 0, "flujo.volumen": 0, "respiracion.ritmo": 8, "respiracion.volumen": 0, "zumbido.volumen": 0.22},
        "citas": [C("descripcion", *PARO_ARR), C("descripcion", *PARO_FV), C("descripcion", *PARO_QUE), C("descripcion", *PARO_CEREBRO), C("descripcion", *PARO_MUERTE),
                  C("tiempos", *PARO_MUERTE), C("rango", *PARO_QUE), C("rango", *PARO_MUERTE),
                  C("sintomas", *PARO_S1), C("sintomas", *PARO_S2), C("sintomas", *PARO_S3), C("nivelSintomas", *PARO_S1),
                  C("condicional", *REC_LISTA), C("condicional", *REC_PARO)],
    },
]

ORGANO_LEJOS = {"nivel": "organo", "posicion": [0.17, 1.335, 0.39], "objetivo": [0.036, 1.278, 0.0401]}
PIERNAS = {"nivel": "cuerpo", "posicion": [0.32, 0.42, 1.25], "objetivo": [0.0, 0.32, 0.0]}
CUERPO = {"nivel": "cuerpo", "posicion": [0, 1.0, 2.6], "objetivo": [0, 0.98, 0]}


def N(id, fase, momento, frases, camara):
    subt = [dict(desde=0, hasta=0, **({"texto": f[0], "voz": f[1]} if isinstance(f, tuple) else {"texto": f})) for f in frases]
    return {"id": id, "fase": fase, "momento": momento, "audio": f"audio/aterosclerosis-iam/{id}.mp3", "subtitulos": subt, "camara": camara}


NARRACIONES = [
    N("n7", "anios-despues", 0, [
        "Puede ocurrir en el peor caso: con los años, el ventrículo cambia de forma y su pared se adelgaza.",
        "El corazón se debilita y ya no bombea la sangre suficiente que el cuerpo necesita.",
        "Es la insuficiencia cardíaca.",
    ], ORGANO_LEJOS),
    N("n8", "anios-despues", 2, [
        "La persona se cansa y le cuesta respirar.",
        "Y se le acumula líquido en la parte de abajo del cuerpo, como en las piernas.",
    ], PIERNAS),
    N("n9", "paro", 0, [
        "Puede ocurrir en el peor caso: una arritmia, como la fibrilación ventricular, impide que el corazón bombee.",
        "El corazón deja de bombear de golpe, y la sangre ya no llega al cerebro ni a los demás órganos.",
    ], ORGANO_LEJOS),
    N("n10", "paro", 1, [
        "La persona se desmaya, no respira y no tiene pulso.",
        ("Nueve de cada diez personas que tienen un paro cardíaco fuera del hospital mueren, a menudo en minutos.",
         "Nueve de cada diez personas que tienen un paro cardíaco fuera del hospital mueren, a menudo en minutos."),
    ], CUERPO),
]

PREGUNTAS = [
    {"id": "p6", "etapa": "insuficiencia-cardiaca", "enunciado": "Con los años, ¿qué crees que le puede pasar a un corazón que tuvo un infarto?",
     "opciones": ["Se debilita y no bombea la sangre que el cuerpo necesita", "Se vuelve más fuerte que antes", "Vuelve a ser como era antes del infarto"], "correcta": 0,
     "explicacion": "La cicatriz y los cambios de forma del ventrículo pueden debilitarlo: en 5 años, cerca de 1 de cada 3 personas tiene insuficiencia cardíaca.",
     "citas": [C("correcta", *IC_QUE), C("correcta", *CAH_TARDIA), C("explicacion", *CAH_TARDIA), C("explicacion", *CAH_5)]},
    {"id": "p7", "etapa": "paro-cardiaco", "enunciado": "Si el corazón deja de bombear de golpe, ¿qué crees que pasa primero?",
     "opciones": ["La sangre deja de llegar al cerebro y a otros órganos", "Nada, el cuerpo sigue igual unas horas", "Solo duele el pecho"], "correcta": 0,
     "explicacion": "Sin bombeo, la sangre deja de fluir al cerebro y a otros órganos vitales; por eso un paro cardíaco puede causar la muerte en minutos.",
     "citas": [C("correcta", *PARO_CEREBRO), C("explicacion", *PARO_CEREBRO), C("explicacion", *PARO_MUERTE)]},
]

EFECTOS = [
    # El corazón dilatado (remodelado): todo el corazón crece un poco, latiendo igual.
    {"clave": "dilatacion", "nodo": "latido", "tipo": "escala", "parametros": {"max": 1.16}},
    # El líquido que se acumula en las piernas: una capa azul translúcida (edema.glb).
    {"clave": "edema", "nodo": "edema", "tipo": "opacidad"},
    # Sin sangre que llegue, la piel se ve gris azulada; sin imágenes crudas.
    {"clave": "cianosis", "nodo": "piel", "tipo": "color", "parametros": {"color": "#8f9cc4"}},
    # Sin bombeo, el corazón y las arterias se apagan: pierden el rojo y quedan en un violeta gris.
    *[{"clave": "apagado", "nodo": n, "tipo": "color", "parametros": {"color": "#a99bc4"}}
      for n in ("ventriculo_izquierdo", "ventriculo_derecho", "auricula_izquierda", "auricula_derecha", "aorta_ascendente",
                "aorta", "arterias_cuello", "arterias_piernas")],
]

TERMINOS = [
    {"id": "insuficiencia_cardiaca", "termino": "insuficiencia cardíaca", "variantes": [],
     "definicion": "Afección en la que el corazón no bombea la sangre suficiente que el cuerpo necesita.",
     "citas": [C("definicion", *IC_QUE)]},
    {"id": "fibrilacion_ventricular", "termino": "fibrilación ventricular", "variantes": [],
     "definicion": "Tipo de arritmia que impide que el corazón bombee sangre; es la principal causa de paro cardíaco.",
     "citas": [C("definicion", *PARO_ARR), C("definicion", *PARO_FV)]},
    {"id": "paro_cardiaco", "termino": "paro cardíaco", "variantes": ["paros cardíacos"],
     "definicion": "Cuando el corazón deja de bombear en forma súbita e imprevista.",
     "citas": [C("definicion", *PARO_QUE)]},
]


def reemplazar(lista, nuevos, clave="id"):
    ids = {n[clave] for n in nuevos}
    return [x for x in lista if x[clave] not in ids] + nuevos


d = json.load(open(ruta_enf, encoding="utf-8"))
d["fuentes"] = reemplazar(d["fuentes"], FUENTES)
d["fases"] = reemplazar(d["fases"], FASES)
d["etapas"] = reemplazar(d["etapas"], ETAPAS)
# Conserva los tiempos de los subtítulos que ya generó generar-voces.py si el texto no cambió.
viejas = {n["id"]: n for n in d["narraciones"]}
for n in NARRACIONES:
    for s_nuevo, s_viejo in zip(n["subtitulos"], viejas.get(n["id"], {}).get("subtitulos", [])):
        if s_nuevo["texto"] == s_viejo["texto"]:
            s_nuevo["desde"], s_nuevo["hasta"] = s_viejo["desde"], s_viejo["hasta"]
d["narraciones"] = reemplazar(d["narraciones"], NARRACIONES)
d["preguntas"] = reemplazar(d["preguntas"], PREGUNTAS)
claves = {e["clave"] for e in EFECTOS}
d["efectos"] = [e for e in d["efectos"] if e["clave"] not in claves] + EFECTOS
if not any(s["id"] == "zumbido" for s in d["sonidos"]):
    d["sonidos"].append({"id": "zumbido", "tipo": "zumbido", "parametros": {"tono": 55, "volumen": 0}})
d["eventosSonoros"] = [e for e in d["eventosSonoros"] if e["fase"] != "paro"] + [{"fase": "paro", "momento": 0, "sonido": "impacto"}]
for nivel in d["niveles"]:
    if nivel["id"] == "cuerpo" and "modelos/aterosclerosis-iam/edema.glb" not in nivel["modelos"]:
        nivel["modelos"].append("modelos/aterosclerosis-iam/edema.glb")
    if "zumbido" not in nivel["ambiente"]:
        nivel["ambiente"].append("zumbido")
json.dump(d, open(ruta_enf, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(ruta_enf, "a").write("\n")

g = json.load(open(ruta_glos, encoding="utf-8"))
nuevas = [f for f in FUENTES if f["id"] in {"nhlbi-insuficiencia", "nhlbi-paro-cardiaco"}]
g["fuentes"] = reemplazar(g["fuentes"], nuevas)
g["terminos"] = reemplazar(g["terminos"], TERMINOS)
json.dump(g, open(ruta_glos, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(ruta_glos, "a").write("\n")
print(f"aterosclerosis: {len(d['etapas'])} etapas, {len(d['narraciones'])} narraciones, {len(d['preguntas'])} preguntas; glosario: {len(g['terminos'])} términos")
