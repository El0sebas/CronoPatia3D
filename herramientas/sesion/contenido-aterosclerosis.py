"""Genera el contenido médico de aterosclerosis (T-67). Solo fragmentos leídos en las fuentes; nada marcado como verificado."""
import json, sys
HOY = "2026-12-08"
F = lambda id, tipo, cita, anio, url, doi=None: {k: v for k, v in dict(id=id, tipo=tipo, cita=cita, anio=anio, url=url, doi=doi, consultada=HOY).items() if v is not None}
fuentes = [
  F("nhlbi-aterosclerosis", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI), NIH. ¿Qué es la aterosclerosis? Actualizado el 30 de octubre de 2024", 2024, "https://www.nhlbi.nih.gov/es/salud/aterosclerosis"),
  F("nhlbi-aterosclerosis-sintomas", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI), NIH. Aterosclerosis: síntomas. Actualizado el 30 de octubre de 2024", 2024, "https://www.nhlbi.nih.gov/es/salud/aterosclerosis/sintomas"),
  F("nhlbi-flujo-sanguineo", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI), NIH. Cómo funciona el corazón: cómo fluye la sangre por el corazón. Actualizado el 24 de marzo de 2022", 2022, "https://www.nhlbi.nih.gov/es/salud/corazon/flujo-sanguineo"),
  F("nhlbi-ataque-cardiaco", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI), NIH. ¿Qué es un ataque cardíaco? Actualizado el 24 de marzo de 2022", 2022, "https://www.nhlbi.nih.gov/es/salud/ataque-cardiaco"),
  F("nhlbi-ataque-sintomas", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI), NIH. Ataque cardíaco: síntomas. Actualizado el 24 de marzo de 2022", 2022, "https://www.nhlbi.nih.gov/es/salud/ataque-cardiaco/sintomas"),
  F("nhlbi-ataque-recuperacion", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI), NIH. Ataque cardíaco: recuperación. Actualizado el 24 de marzo de 2022", 2022, "https://www.nhlbi.nih.gov/es/salud/ataque-cardiaco/recuperacion"),
  F("seer-vasos", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Classification & Structure of Blood Vessels (sin fecha de publicación)", 2026, "https://training.seer.cancer.gov/anatomy/cardiovascular/blood/classification.html"),
  F("luca-2023", "articulo", "Luca AC, David SG, David AG, Țarcă V, Pădureț IA, Mîndru DE, Roșu ST, Roșu EV, Adumitrăchioaiei H, Bernic J, Cojocaru E, Țarcă E. Atherosclerosis from Newborn to Adult: Epidemiology, Pathological Aspects, and Risk Factors. Life. 2023;13(10):2056", 2023, "https://www.mdpi.com/2075-1729/13/10/2056", "10.3390/life13102056"),
  F("origen-infancia-2000", "articulo", "Origin of atherosclerosis in childhood and adolescence. Am J Clin Nutr. 2000;72(5 Suppl):1307S–1315S (resumen en PubMed)", 2000, "https://pubmed.ncbi.nlm.nih.gov/11063473/", "10.1093/ajcn/72.5.1307s"),
  F("pday-registro", "cdc-nih", "National Heart, Lung, and Blood Institute (NHLBI). Pathobiological Determinants of Atherosclerosis in Youth (PDAY). ClinicalTrials.gov NCT00005679, actualizado el 17 de febrero de 2016", 2016, "https://clinicaltrials.gov/study/NCT00005679"),
  F("udmi-2018", "guia", "Thygesen K, Alpert JS, Jaffe AS, Chaitman BR, Bax JJ, Morrow DA, White HD; Executive Group on behalf of the Joint ESC/ACC/AHA/WHF Task Force for the Universal Definition of Myocardial Infarction. Fourth Universal Definition of Myocardial Infarction (2018). Circulation. 2018;138:e618–e651", 2018, "https://doi.org/10.1161/CIR.0000000000000617", "10.1161/CIR.0000000000000617"),
  F("michaud-2020", "articulo", "Michaud K, Basso C, d'Amati G, Giordano C, Kholová I, Preston SD, Rizzo S, Sabatasso S, Sheppard MN, Vink A, van der Wal AC; AECVP. Diagnosis of myocardial infarction at autopsy: AECVP reappraisal in the light of the current clinical classification. Virchows Arch. 2020;476(2):179–194", 2020, "https://doi.org/10.1007/s00428-019-02662-1", "10.1007/s00428-019-02662-1"),
]
def C(campo, fuente, ubicacion, fragmento, traduccion=None):
    c = dict(campo=campo, fuente=fuente, ubicacion=ubicacion, fragmento=fragmento)
    if traduccion: c["traduccion"] = traduccion
    c["verificada"] = False
    return c
# Fragmentos (textuales, tal como aparecen en las fuentes)
SIN_SINTOMAS = ("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Las primeras etapas de la aterosclerosis suelen no causar síntomas.")
NO_NOTAN = ("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Algunas personas pueden no notar los síntomas hasta que la acumulación de placa causa problemas graves.")
INFANCIA = ("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "La placa suele comenzar a formarse durante la infancia y empeora con la edad.")
SE_ESTRECHAN = ("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "Cuando la placa se acumula, las arterias se estrechan.")
SE_ROMPE = ("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "Si una placa se rompe, se pueden formar coágulos sanguíneos que bloquean la arteria o se desplazan a otras partes del cuerpo.")
TRES_CAPAS = ("seer-vasos", "Sección «Arteries»", "The wall of an artery consists of three layers.", "La pared de una arteria tiene tres capas.")
CORONARIAS = ("nhlbi-flujo-sanguineo", "Sección «Suministrar oxígeno al músculo cardíaco»", "Al igual que otros músculos del cuerpo, el corazón necesita sangre para recibir oxígeno y nutrientes. Las arterias coronarias suministran sangre al corazón.")
DECADAS = ("luca-2023", "Texto del artículo, sobre la edad de aparición de las estrías grasas", "can usually be found in the aorta in the first decade of life and in the coronary arteries in the second decade",
           "(las estrías grasas) suelen encontrarse en la aorta en la primera década de la vida y en las arterias coronarias en la segunda década")
ESTRIAS_LUCA = ("luca-2023", "Resumen", "The process of atherosclerosis begins in childhood as fatty streaks—an accumulation of lipids, inflammatory cells, and smooth muscle cells in the arterial wall.",
           "La aterosclerosis comienza en la infancia como estrías grasas: una acumulación de lípidos, células inflamatorias y células de músculo liso en la pared arterial.")
ESTRIAS_INTIMA = ("origen-infancia-2000", "Resumen", "Atherosclerosis begins in childhood as deposits of cholesterol and its esters, referred to as fatty streaks, in the intima of large muscular arteries.",
           "La aterosclerosis comienza en la infancia como depósitos de colesterol y sus ésteres, llamados estrías grasas, en la íntima de las grandes arterias musculares.")
SIN_EXPRESION = ("luca-2023", "Texto del artículo, sobre las lesiones iniciales", "have no initial clinical expression", "(estas lesiones) no tienen expresión clínica al principio")
PLACA_FIBROSA = ("origen-infancia-2000", "Resumen", "In some persons and at certain arterial sites, more lipid accumulates and is covered by a fibromuscular cap to form a fibrous plaque.",
           "En algunas personas y en ciertos lugares de las arterias se acumula más lípido, que queda cubierto por una capa fibromuscular y forma una placa fibrosa.")
PDAY_20_30 = ("pday-registro", "Descripción detallada del estudio", "Fibrous plaques generally first appeared between the ages of 20 and 30 and in proportion to the prevalence of ischemic disease in the adult population.",
           "Las placas fibrosas aparecían por primera vez, en general, entre los 20 y los 30 años, en proporción a la frecuencia de enfermedad isquémica en la población adulta.")
AVANZADA = ("luca-2023", "Texto del artículo", "The advanced lesion appears in the fifth to sixth decades of life", "La lesión avanzada aparece en la quinta a sexta década de la vida")
MEDIANA_EDAD = ("luca-2023", "Texto del artículo", "Although atherosclerosis manifests clinically in middle and late adulthood", "Aunque la aterosclerosis se manifiesta clínicamente en la adultez media y tardía")
TROMBOSIS = ("luca-2023", "Resumen", "plaque rupture represents the most common cause of coronary thrombosis.", "la ruptura de la placa es la causa más frecuente de trombosis coronaria.")
SIN_OXIGENO = ("nhlbi-ataque-cardiaco", "Sección «¿Qué es un ataque cardíaco?»", "El corazón no recibe suficiente oxígeno.")
EMPIEZA_MORIR = ("nhlbi-ataque-cardiaco", "Sección «¿Qué es un ataque cardíaco?»", "Si el flujo de sangre no se restaura con rapidez, el músculo cardíaco empezará a morir.")
MIN_10_15 = ("udmi-2018", "Sección 4 (definición patológica), p. e622", "are seen as early as 10–15 minutes after the onset of ischemia", "(los primeros cambios en las células) se ven ya a los 10–15 minutos del inicio de la isquemia")
HORAS = ("udmi-2018", "Sección 4 (definición patológica), p. e622", "Experimentally, necrosis progresses from the subendocardium to the subepicardium over several hours.",
         "En estudios experimentales, la necrosis avanza desde el subendocardio hasta el subepicardio a lo largo de varias horas.")
HORAS_AUTOPSIA = ("udmi-2018", "Sección 4 (definición patológica), p. e622", "It can take hours before myocyte necrosis can be identified by postmortem examination in humans",
         "Pueden pasar horas antes de que la necrosis de los miocitos pueda identificarse en el examen post mortem en humanos")
CADA_MINUTO = ("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Cada minuto cuenta.")
S_PECHO = ("nhlbi-ataque-sintomas", "Sección de síntomas", "dolor en el pecho, opresión o molestia en el centro o en el lado izquierdo del pecho")
S_REPOSO = ("nhlbi-ataque-sintomas", "Sección de síntomas", "no desaparece con el reposo o al tomar un medicamento.")
S_IRRADIA = ("nhlbi-ataque-sintomas", "Sección de síntomas", "dolor o molestias en uno o los dos brazos, la espalda, los hombros, el cuello, la mandíbula o sobre el ombligo")
S_AIRE = ("nhlbi-ataque-sintomas", "Sección de síntomas", "falta de aire en reposo o al hacer apenas un poco de actividad física")
S_OTROS = ("nhlbi-ataque-sintomas", "Sección de síntomas", "sudoración sin motivo")
S_NAUSEAS = ("nhlbi-ataque-sintomas", "Sección de síntomas", "náuseas (sensación de malestar estomacal) y vómitos")
S_MAREO = ("nhlbi-ataque-sintomas", "Sección de síntomas", "vahídos o mareo repentino")
S_HORAS = ("nhlbi-ataque-sintomas", "Sección de síntomas", "Los síntomas también pueden aparecer y desaparecer durante varias horas.")
S_EMERGENCIA = ("nhlbi-ataque-cardiaco", "Sección «¿Qué es un ataque cardíaco?»", "Un ataque cardíaco es una emergencia médica potencialmente mortal que requiere tratamiento inmediato.")
FIBRO_JOVEN = ("michaud-2020", "Tabla 4 (sin reperfusión): fila de fibroblastos y colágeno joven", "Fibroblast and young collagen | 5–10 days | 2–4 weeks", "Fibroblastos y colágeno joven: aparecen a los 5–10 días; desarrollo completo a las 2–4 semanas")
FIBROSIS_DENSA = ("michaud-2020", "Tabla 4 (sin reperfusión): fila de fibrosis densa", "Dense fibrosis | 4 weeks | 2–3 months | No", "Fibrosis densa: aparece a las 4 semanas; desarrollo completo a los 2–3 meses; no desaparece")
TABLA_TITULO = ("michaud-2020", "Título de la tabla 4", "Histologic parameters of tissue damage and repair overtime in myocardial infarction (without reperfusion)",
         "Parámetros histológicos del daño y la reparación del tejido a lo largo del tiempo en el infarto de miocardio (sin reperfusión)")
R_PREOCUPA = ("nhlbi-ataque-recuperacion", "Sección sobre los sentimientos después del ataque", "Después de un ataque cardíaco, es posible que le preocupe tener otro.")
R_DEPRESION = ("nhlbi-ataque-recuperacion", "Sección sobre los sentimientos después del ataque", "También puede ser que sienta depresión y que le cueste ajustarse a los nuevos cambios en el estilo de vida.")
R_SEMANAS = ("nhlbi-ataque-recuperacion", "Sección sobre la recuperación", "Es posible que pueda retomar sus actividades normales en unas pocas semanas")
DIAG_3H = ("udmi-2018", "Sección 26, p. e636", "hs-cTn assays shorten the time to diagnosis in many patients to within 3 hours of onset of symptoms",
           "las pruebas de troponina cardíaca de alta sensibilidad acortan el tiempo de diagnóstico, en muchos pacientes, a menos de 3 horas desde el inicio de los síntomas")
c = lambda campo, *frs: [C(campo, *f) for f in frs]

def etapa(id, fase, inicio, fin, nombre, descripcion, rango, sintomas, nivel, condicional, estructuras, citas):
    return dict(id=id, fase=fase, inicio=inicio, fin=fin, nombre=nombre, descripcion=descripcion, rango=rango, sintomas=sintomas,
                nivelSintomas=nivel, condicional=condicional, estructuras=estructuras, estadoVisual={}, estadoSonoro={}, citas=citas)
SINT_INFARTO = ["Dolor, opresión o molestia en el centro o en el lado izquierdo del pecho, que no desaparece con el reposo",
                "Dolor o molestias en uno o los dos brazos, la espalda, los hombros, el cuello, la mandíbula o sobre el ombligo",
                "Falta de aire, sudoración sin motivo, náuseas o vómitos, o mareo repentino"]
CITAS_SINT_INFARTO = c("sintomas", S_PECHO, S_REPOSO, S_IRRADIA, S_AIRE, S_OTROS, S_NAUSEAS, S_MAREO)
etapas = [
  etapa("arteria-sana", "cronica", 0, 10, "Arteria sana",
    "La arteria coronaria está sana. Su pared tiene tres capas —íntima, media y adventicia— y la sangre pasa sin obstáculos, llevando oxígeno y nutrientes al músculo del corazón.",
    "Aproximadamente la primera década, antes de que aparezcan estrías grasas en las arterias coronarias",
    [], "ninguno", False, [],
    c("descripcion", TRES_CAPAS, CORONARIAS) + c("tiempos", DECADAS) + c("rango", DECADAS) + c("sintomas", SIN_SINTOMAS) + c("nivelSintomas", SIN_SINTOMAS) + c("condicional", INFANCIA)),
  etapa("estria-grasa", "cronica", 10, 20, "Estría grasa",
    "En la capa interna de la arteria, la íntima, empiezan a acumularse grasas, células inflamatorias y células de músculo liso: son las estrías grasas. Todavía no producen síntomas.",
    "En las arterias coronarias, aproximadamente durante la segunda década",
    [], "ninguno", False, ["arteria_interventricular_anterior", "intima_arterial"],
    c("descripcion", ESTRIAS_LUCA, ESTRIAS_INTIMA, SIN_EXPRESION) + c("tiempos", DECADAS) + c("rango", DECADAS) + c("sintomas", SIN_SINTOMAS, SIN_EXPRESION) + c("nivelSintomas", SIN_SINTOMAS) + c("condicional", ESTRIAS_LUCA, INFANCIA)),
  etapa("placa", "cronica", 20, 55, "Placa",
    "En algunos puntos de la arteria se acumula más grasa, que queda cubierta por una capa fibromuscular: es la placa. Con los años crece y estrecha la arteria. Puede pasar décadas sin dar síntomas: algunas personas no notan nada hasta que la placa causa un problema grave.",
    "Desde la tercera década; las lesiones avanzadas aparecen hacia la quinta o sexta década (aprox.)",
    [], "ninguno", False, ["arteria_interventricular_anterior", "intima_arterial"],
    c("descripcion", PLACA_FIBROSA, SE_ESTRECHAN, NO_NOTAN) + c("tiempos", PDAY_20_30, AVANZADA, MEDIANA_EDAD) + c("rango", PDAY_20_30, AVANZADA) + c("sintomas", NO_NOTAN) + c("nivelSintomas", NO_NOTAN) + c("condicional", INFANCIA)),
  etapa("ruptura-coagulo", "aguda", 0, 15, "Ruptura de la placa y coágulo",
    "La placa se rompe y sobre ella se forma un coágulo que bloquea la arteria; la ruptura de la placa es la causa más frecuente de trombosis coronaria. El músculo que dependía de esa arteria deja de recibir oxígeno, y los primeros cambios en sus células se ven a los 10–15 minutos.",
    "Minutos: los primeros cambios en las células del músculo aparecen a los 10–15 minutos de faltar la sangre",
    SINT_INFARTO, "graves", True, ["arteria_interventricular_anterior", "intima_arterial"],
    c("descripcion", SE_ROMPE, TROMBOSIS, SIN_OXIGENO, MIN_10_15) + c("tiempos", MIN_10_15) + c("rango", MIN_10_15) + CITAS_SINT_INFARTO + c("nivelSintomas", S_EMERGENCIA, S_PECHO) + c("condicional", SE_ROMPE)),
  etapa("infarto", "aguda", 15, 360, "Infarto de miocardio",
    "Si el flujo de sangre no se restablece con rapidez, el músculo del corazón empieza a morir: es el infarto de miocardio. En estudios experimentales, la lesión avanza desde la capa interna de la pared del corazón hacia la externa a lo largo de varias horas. Por eso cada minuto cuenta.",
    "Desde unos minutos hasta varias horas después del bloqueo (aprox.)",
    SINT_INFARTO + ["Los síntomas pueden aparecer y desaparecer durante varias horas"], "graves", True, ["ventriculo_izquierdo", "arteria_interventricular_anterior"],
    c("descripcion", EMPIEZA_MORIR, HORAS, CADA_MINUTO) + c("tiempos", MIN_10_15, HORAS, HORAS_AUTOPSIA) + c("rango", HORAS, HORAS_AUTOPSIA) + CITAS_SINT_INFARTO + c("sintomas", S_HORAS) + c("nivelSintomas", S_EMERGENCIA, S_PECHO) + c("condicional", EMPIEZA_MORIR)),
  etapa("cicatriz", "recuperacion", 0, 12, "Cicatriz",
    "El músculo dañado se reemplaza poco a poco por tejido de reparación: entre los 5 y los 10 días aparecen fibroblastos y colágeno joven, y desde la cuarta semana se forma una cicatriz densa, que se completa a los 2 o 3 meses. Muchas personas retoman sus actividades normales en unas pocas semanas.",
    "Semanas a meses: la cicatriz densa se completa a los 2–3 meses (aprox.)",
    ["Preocupación por tener otro ataque cardíaco", "Depresión en algunas personas"], "leves", True, ["ventriculo_izquierdo"],
    c("descripcion", FIBRO_JOVEN, FIBROSIS_DENSA, R_SEMANAS) + c("tiempos", FIBRO_JOVEN, FIBROSIS_DENSA) + c("rango", FIBROSIS_DENSA) + c("sintomas", R_PREOCUPA, R_DEPRESION) + c("nivelSintomas", R_SEMANAS) + c("condicional", TABLA_TITULO)),
]
V = lambda valor, unidad: dict(valor=valor, unidad=unidad)
enfermedad = dict(
  id="aterosclerosis-iam", nombre="Aterosclerosis e infarto de miocardio",
  estructuras=["arteria_coronaria_izquierda", "arteria_interventricular_anterior", "arteria_circunfleja", "arteria_coronaria_derecha", "aorta_ascendente",
               "ventriculo_izquierdo", "ventriculo_derecho", "auricula_izquierda", "auricula_derecha", "intima_arterial", "media_arterial", "adventicia_arterial"],
  diagnostico=dict(fase="aguda", desde=0, hasta=180, citas=[C("diagnostico", *DIAG_3H)]),
  # Niveles, efectos y sonidos: provisionales hasta T-70 a T-72.
  niveles=[
    dict(id="cuerpo", modelos=[f"modelos/aterosclerosis-iam/cuerpo-{c}.glb" for c in ("piel", "esqueleto", "organos", "vasos")], camara=dict(posicion=[0, 1.3, 2.2], objetivo=[0, 1.3, 0]), capasIniciales=["piel", "organos", "vasos"], etapas=[], ambiente=["respiracion", "latido"]),
    dict(id="organo", modelos=["modelos/aterosclerosis-iam/organo.glb"], camara=dict(posicion=[0, 0, 0.35], objetivo=[0, 0, 0]), capasIniciales=["organos", "vasos"], etapas=[], ambiente=["latido"]),
    dict(id="tejido", modelos=["modelos/aterosclerosis-iam/tejido.glb"], camara=dict(posicion=[0, 0, 3], objetivo=[0, 0, 0]), capasIniciales=["vasos"], etapas=[], ambiente=["latido", "flujo"]),
  ],
  efectos=[],
  sonidos=[dict(id="latido", tipo="latido", parametros=dict(ritmo=70, volumen=0.6)), dict(id="flujo", tipo="flujo", parametros=dict(intensidad=0.6, volumen=0.4)),
           dict(id="respiracion", tipo="respiracion", parametros=dict(ritmo=14, volumen=0.25))],
  fases=[
    dict(id="cronica", nombre="Fase crónica", unidad="anio", duracion=55, velocidades=[V(1, "mes"), V(1, "anio"), V(5, "anio")], velocidadInicial=V(1, "anio")),
    dict(id="aguda", nombre="Fase aguda", unidad="minuto", duracion=360, velocidades=[V(10, "segundo"), V(1, "minuto"), V(10, "minuto"), V(1, "hora")], velocidadInicial=V(10, "minuto")),
    dict(id="recuperacion", nombre="Recuperación", unidad="semana", duracion=12, velocidades=[V(1, "dia"), V(1, "semana")], velocidadInicial=V(1, "semana")),
  ],
  etapas=etapas, narraciones=[], preguntas=[], eventosSonoros=[], fuentes=fuentes)
problemas = []
for e in etapas:
    n = len(e["descripcion"].split())
    if n > 65: problemas.append(f"{e['id']}: descripción de {n} palabras")
    for x in e["citas"]:
        if len(x["fragmento"].split()) > 50: problemas.append(f"{e['id']}: fragmento largo")
if problemas: sys.exit("\n".join(problemas))
open(sys.argv[1], "w").write(json.dumps(enfermedad, ensure_ascii=False, indent=2) + "\n")
print("descripciones:", [len(e["descripcion"].split()) for e in etapas], "| citas:", sum(len(e["citas"]) for e in etapas), "| fuentes:", len(fuentes))
