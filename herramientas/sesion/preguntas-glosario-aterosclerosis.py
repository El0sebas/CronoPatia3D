"""T-69: preguntas de aterosclerosis y glosario común. Fragmentos textuales; nada marcado como verificado."""
import json, sys
HOY = "2026-12-08"
ruta_enf, ruta_glos = sys.argv[1], sys.argv[2]
def C(campo, fuente, ubicacion, fragmento, traduccion=None):
    c = dict(campo=campo, fuente=fuente, ubicacion=ubicacion, fragmento=fragmento)
    if traduccion: c["traduccion"] = traduccion
    c["verificada"] = False
    return c
# ---------- Preguntas (las fuentes ya están en el JSON de la enfermedad) ----------
d = json.load(open(ruta_enf))
ESTRIAS_LUCA = ("luca-2023", "Resumen", "The process of atherosclerosis begins in childhood as fatty streaks—an accumulation of lipids, inflammatory cells, and smooth muscle cells in the arterial wall.",
                "La aterosclerosis comienza en la infancia como estrías grasas: una acumulación de lípidos, células inflamatorias y células de músculo liso en la pared arterial.")
SIN_SINTOMAS = ("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Las primeras etapas de la aterosclerosis suelen no causar síntomas.")
NO_NOTAN = ("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Algunas personas pueden no notar los síntomas hasta que la acumulación de placa causa problemas graves.")
SE_ROMPE = ("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "Si una placa se rompe, se pueden formar coágulos sanguíneos que bloquean la arteria o se desplazan a otras partes del cuerpo.")
TROMBOSIS = ("luca-2023", "Resumen", "plaque rupture represents the most common cause of coronary thrombosis.", "la ruptura de la placa es la causa más frecuente de trombosis coronaria.")
EMPIEZA_MORIR = ("nhlbi-ataque-cardiaco", "Sección «¿Qué es un ataque cardíaco?»", "Si el flujo de sangre no se restaura con rapidez, el músculo cardíaco empezará a morir.")
CADA_MINUTO = ("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Cada minuto cuenta.")
FIBROSIS_DENSA = ("michaud-2020", "Tabla 4 (sin reperfusión): fila de fibrosis densa", "Dense fibrosis | 4 weeks | 2–3 months | No", "Fibrosis densa: aparece a las 4 semanas; desarrollo completo a los 2–3 meses; no desaparece")
FIBRO_JOVEN = ("michaud-2020", "Tabla 4 (sin reperfusión): fila de fibroblastos y colágeno joven", "Fibroblast and young collagen | 5–10 days | 2–4 weeks", "Fibroblastos y colágeno joven: aparecen a los 5–10 días; desarrollo completo a las 2–4 semanas")
def P(id, etapa, enunciado, opciones, correcta, explicacion, *frs):
    return dict(id=id, etapa=etapa, enunciado=enunciado, opciones=opciones, correcta=correcta, explicacion=explicacion,
                citas=[C("correcta", *f) for f in frs] + [C("explicacion", *f) for f in frs])
d["preguntas"] = [
  P("p1", "estria-grasa", "¿Qué crees que empieza a acumularse en la pared de la arteria?",
    ["Grasas y células", "Hueso", "Aire"], 0,
    "En la capa interna de la arteria se acumulan grasas, células inflamatorias y células de músculo liso: son las estrías grasas.", ESTRIAS_LUCA),
  P("p2", "placa", "La placa crece y estrecha la arteria durante años. ¿Qué crees que nota la persona?",
    ["Puede no notar nada", "Siempre siente un dolor fuerte", "Tiene fiebre todo el tiempo"], 0,
    "Las primeras etapas suelen no causar síntomas, y algunas personas no notan nada hasta que la placa causa un problema grave.", SIN_SINTOMAS, NO_NOTAN),
  P("p3", "ruptura-coagulo", "¿Qué crees que pasa si la placa se rompe?",
    ["Se forma un coágulo que puede bloquear la arteria", "La arteria se limpia sola", "No pasa nada"], 0,
    "Si una placa se rompe, se pueden formar coágulos que bloquean la arteria; es la causa más frecuente de trombosis coronaria.", SE_ROMPE, TROMBOSIS),
  P("p4", "infarto", "La arteria sigue bloqueada. ¿Qué crees que le pasa al músculo del corazón?",
    ["Empieza a morir si la sangre no vuelve pronto", "Se vuelve más fuerte", "No cambia"], 0,
    "Si el flujo de sangre no se restablece con rapidez, el músculo del corazón empieza a morir. Por eso cada minuto cuenta.", EMPIEZA_MORIR, CADA_MINUTO),
  P("p5", "cicatriz", "¿Qué crees que ocupa el lugar del músculo dañado?",
    ["Una cicatriz, en semanas o meses", "Músculo nuevo en un día", "Grasa"], 0,
    "Primero aparecen fibroblastos y colágeno joven; desde la cuarta semana se forma una cicatriz densa, completa a los 2 o 3 meses.", FIBRO_JOVEN, FIBROSIS_DENSA),
]
for p in d["preguntas"]:
    assert len(p["explicacion"].split()) <= 30, (p["id"], len(p["explicacion"].split()))
open(ruta_enf, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
# ---------- Glosario común ----------
fuentes = [
  dict(id="seer-vasos", tipo="cdc-nih", cita="National Cancer Institute (NCI), NIH. SEER Training Modules: Classification & Structure of Blood Vessels (sin fecha de publicación)", anio=2026, url="https://training.seer.cancer.gov/anatomy/cardiovascular/blood/classification.html", consultada=HOY),
  dict(id="nhlbi-aterosclerosis", tipo="cdc-nih", cita="National Heart, Lung, and Blood Institute (NHLBI), NIH. ¿Qué es la aterosclerosis? Actualizado el 30 de octubre de 2024", anio=2024, url="https://www.nhlbi.nih.gov/es/salud/aterosclerosis", consultada=HOY),
  dict(id="nhlbi-ataque-cardiaco", tipo="cdc-nih", cita="National Heart, Lung, and Blood Institute (NHLBI), NIH. ¿Qué es un ataque cardíaco? Actualizado el 24 de marzo de 2022", anio=2022, url="https://www.nhlbi.nih.gov/es/salud/ataque-cardiaco", consultada=HOY),
  dict(id="luca-2023", tipo="articulo", cita="Luca AC, David SG, David AG, Țarcă V, Pădureț IA, Mîndru DE, Roșu ST, Roșu EV, Adumitrăchioaiei H, Bernic J, Cojocaru E, Țarcă E. Atherosclerosis from Newborn to Adult: Epidemiology, Pathological Aspects, and Risk Factors. Life. 2023;13(10):2056", anio=2023, url="https://www.mdpi.com/2075-1729/13/10/2056", doi="10.3390/life13102056", consultada=HOY),
  dict(id="nci-diccionario-trombosis", tipo="cdc-nih", cita="National Cancer Institute (NCI), NIH. NCI Dictionary of Cancer Terms: thrombosis (sin fecha de publicación)", anio=2026, url="https://www.cancer.gov/publications/dictionaries/cancer-terms/def/thrombosis", consultada=HOY),
  dict(id="nhgri-fibroblasto", tipo="cdc-nih", cita="National Human Genome Research Institute (NHGRI), NIH. Glosario de términos genéticos: Fibroblasto (sin fecha de publicación)", anio=2026, url="https://www.genome.gov/es/genetics-glossary/Fibroblasto", consultada=HOY),
]
def T(id, termino, variantes, definicion, *frs):
    assert len(definicion.split()) <= 25, (id, len(definicion.split()))
    return dict(id=id, termino=termino, variantes=variantes, definicion=definicion, citas=[C("definicion", *f) for f in frs])
FIBRO_NHGRI = ("nhgri-fibroblasto", "Definición", "Los fibroblastos secretan colágeno, una proteína que ayuda a mantener el marco estructural de los tejidos. También tienen un rol importante en la cicatrización de heridas.")
terminos = [
  T("intima", "íntima", ["túnica íntima"], "Capa más interna de la pared de una arteria: una sola capa de células planas sobre una membrana de tejido conectivo.",
    ("seer-vasos", "Sección «Arteries»", "The innermost layer, the tunica intima (also called tunica interna), is simple squamous epithelium surrounded by a connective tissue basement membrane with elastic fibers.",
     "La capa más interna, la túnica íntima (también llamada túnica interna), es un epitelio plano simple rodeado por una membrana basal de tejido conectivo con fibras elásticas.")),
  T("estrias-grasas", "estrías grasas", ["estría grasa"], "Acumulación de grasas, células inflamatorias y células de músculo liso en la pared de una arteria; así comienza la aterosclerosis.", ESTRIAS_LUCA),
  T("placa", "placa", ["placas"], "Sustancia pegajosa que se acumula en las arterias y las estrecha.",
    ("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "La aterosclerosis es una enfermedad común que aparece cuando una sustancia pegajosa llamada placa se acumula en las arterias"),
    ("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "Cuando la placa se acumula, las arterias se estrechan.")),
  T("trombosis", "trombosis", [], "Formación o presencia de un trombo, es decir, un coágulo de sangre, dentro de un vaso sanguíneo.",
    ("nci-diccionario-trombosis", "Definición", "The formation or presence of a thrombus (blood clot) inside a blood vessel.", "La formación o presencia de un trombo (coágulo de sangre) dentro de un vaso sanguíneo.")),
  T("infarto-de-miocardio", "infarto de miocardio", ["ataque cardíaco"], "Ataque cardíaco: se bloquea de repente el flujo de sangre que lleva oxígeno a una parte del músculo del corazón.",
    ("nhlbi-ataque-cardiaco", "Sección «¿Qué es un ataque cardíaco?»", "El ataque cardíaco, también conocido como infarto de miocardio, ocurre cuando el flujo de sangre que transporta oxígeno a una parte del músculo cardíaco se bloquea repentinamente.")),
  T("fibroblastos", "fibroblastos", ["fibroblasto"], "Células que producen colágeno y tienen un papel importante en la cicatrización de heridas.", FIBRO_NHGRI),
  T("colageno", "colágeno", [], "Proteína que ayuda a mantener el armazón de los tejidos; la producen los fibroblastos.", FIBRO_NHGRI),
]
open(ruta_glos, "w").write(json.dumps(dict(fuentes=fuentes, terminos=terminos), ensure_ascii=False, indent=2) + "\n")
print(len(d["preguntas"]), "preguntas;", len(terminos), "términos")
