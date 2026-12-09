"""T-84: contenido de tuberculosis pulmonar (mínimo aceptable: cuerpo y órgano, sin nivel tejido).

Escribe el JSON de la enfermedad (fuentes, fases, etapas, diagnóstico, guion, preguntas) y añade sus términos al
glosario. Las estructuras ya están en el catálogo (pulmón, ganglios, cerebro, columna, riñones). Fragmentos textuales
de fuentes leídas; nada marcado como verificado. Los modelos, efectos y encuadres los completa T-85.

Uso: python3 contenido-tuberculosis.py <enfermedades/tuberculosis.json> <glosario.json>
"""
import json
import sys

HOY = "2026-12-09"
ruta_enf, ruta_glos = sys.argv[1:3]


def F(id, tipo, cita, anio, url, doi=None):
    return {k: v for k, v in dict(id=id, tipo=tipo, cita=cita, anio=anio, url=url, doi=doi, consultada=HOY).items() if v is not None}


def C(campo, fuente, ubicacion, fragmento, traduccion=None):
    c = dict(campo=campo, fuente=fuente, ubicacion=ubicacion, fragmento=fragmento)
    if traduccion:
        c["traduccion"] = traduccion
    c["verificada"] = False
    return c


def citas(**por_campo):
    return [C(campo, *f) for campo, frs in por_campo.items() for f in frs]


CDC = "Centros para el Control y la Prevención de Enfermedades (CDC)."
FUENTES = [
    F("cdc-modulo-1", "cdc-nih", "Centers for Disease Control and Prevention (CDC), Division of Tuberculosis Elimination. Self-Study Modules on Tuberculosis, Module 1: Transmission and Pathogenesis of Tuberculosis. Atlanta, 2019", 2019,
      "https://stacks.cdc.gov/view/cdc/80807/cdc_80807_DS1.pdf"),
    F("cdc-tb-latente-2012", "cdc-nih", f"{CDC} Diferencias entre la infección de tuberculosis latente y la enfermedad de tuberculosis. Abril de 2012", 2012,
      "https://stacks.cdc.gov/view/cdc/75874/cdc_75874_DS1.pdf"),
    F("cdc-acerca-tb", "cdc-nih", f"{CDC} Acerca de la tuberculosis. Revisada el 7 de febrero de 2025", 2025, "https://cdc.gov/tb/es/about/la-tuberculosis.html"),
    F("cdc-tb-activa", "cdc-nih", f"{CDC} Acerca de la enfermedad de tuberculosis activa. Revisada el 7 de febrero de 2025", 2025,
      "https://cdc.gov/tb/esp/topic/basics/tbinfectiondisease.htm"),
    F("cdc-tb-sintomas", "cdc-nih", f"{CDC} Signos y síntomas de la tuberculosis. Revisada el 11 de febrero de 2025", 2025,
      "https://www.cdc.gov/tb/esp/topic/basics/signsandsymptoms.htm"),
    F("urbanowski-2020", "articulo", "Urbanowski ME, Ordonez AA, Ruiz-Bedoya CA, Jain SK, Bishai WR. Cavitary tuberculosis: the gateway of disease transmission. Lancet Infect Dis. 2020;20(6):e117–e128", 2020,
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC7357333", "10.1016/S1473-3099(20)30148-1"),
]

M1 = "cdc-modulo-1"
ALVEOLOS = (M1, "p. 11", "smaller droplet nuclei may reach the small air sacs of the lung (the alveoli), where infection may begin",
            "los núcleos de gotitas más pequeños pueden llegar a los sacos de aire pequeños del pulmón (los alvéolos), donde puede empezar la infección")
A_LA_SANGRE = (M1, "p. 11", "a few multiply in the alveoli and enter the lymph nodes and bloodstream and spread throughout the body",
               "unos pocos se multiplican en los alvéolos, entran en los ganglios linfáticos y en la sangre y se diseminan por todo el cuerpo")
DOS_OCHO = (M1, "p. 11", "Within 2 to 8 weeks, however, the body's immune system usually intervenes",
            "Sin embargo, en un plazo de 2 a 8 semanas, el sistema inmunitario del cuerpo suele intervenir")
FRENA = (M1, "p. 11", "halting multiplication and preventing further spread.", "deteniendo la multiplicación e impidiendo que se disemine más.")
MACROFAGOS = (M1, "p. 17, figura 1.4", "the immune system produces special immune cells called macrophages that surround the tubercle bacilli.",
              "el sistema inmunitario produce células especiales llamadas macrófagos que rodean a los bacilos de la tuberculosis.")
BARRERA = (M1, "p. 17, figura 1.4", "The cells form a barrier shell that keeps the bacilli contained and under control (LTBI).",
           "Las células forman una barrera que mantiene a los bacilos encerrados y bajo control (infección latente).")
CINCO_PRIMEROS = (M1, "p. 16", "unless treated, about 5% of the people who have recently been infected with M. tuberculosis will develop TB disease in the first year or two after infection.",
                  "si no se tratan, alrededor del 5 % de las personas que se infectaron hace poco con M. tuberculosis enfermarán de tuberculosis en el primer o segundo año después de la infección.")
OTRO_CINCO = (M1, "p. 16", "Another 5% will develop TB disease later in their lives.", "Otro 5 % enfermará de tuberculosis más adelante en su vida.")
MITAD_RIESGO = (M1, "p. 18", "Because about half the risk of developing TB disease is concentrated in the first 2 years after infection",
                "Como alrededor de la mitad del riesgo de enfermar de tuberculosis se concentra en los 2 primeros años después de la infección")
EXTRAPULMONAR = (M1, "p. 22", "Extrapulmonary TB occurs in places other than the lungs, such as the larynx, the lymph nodes, the pleura (the membrane surrounding each lung), the brain, the kidneys, or the bones and joints.",
                 "La tuberculosis extrapulmonar ocurre fuera de los pulmones, por ejemplo en la laringe, los ganglios linfáticos, la pleura (la membrana que rodea cada pulmón), el cerebro, los riñones o los huesos y las articulaciones.")
MILIAR = (M1, "p. 22", "Miliary TB is a type of disseminated TB.", "La tuberculosis miliar es un tipo de tuberculosis diseminada.")
MIJO = (M1, "p. 22", "It is called miliary TB because the chest x-ray has the appearance of millet seeds scattered throughout the lung.",
        "Se llama tuberculosis miliar porque la radiografía de tórax parece tener semillas de mijo esparcidas por todo el pulmón.")

L12 = "cdc-tb-latente-2012"
CINCO_DIEZ = (L12, "Sección «¿Qué es la enfermedad de tuberculosis?»", "En general, si no reciben tratamiento, entre el 5 y el 10% […] enfermarán de tuberculosis en algún momento de su vida.")
DOS_ANIOS = (L12, "Sección «¿Qué es la enfermedad de tuberculosis?»", "Cerca de la mitad de las personas que contraen la enfermedad […] la enfermedad en los dos años siguientes a la infección.")
LATENTE_SIN = (L12, "Sección «¿Qué es la infección de tuberculosis latente?»", "Las personas con infección de tuberculosis latente no se sienten mal ni tienen síntomas.")
UNICO_SIGNO = (L12, "Sección «¿Qué es la infección de tuberculosis latente?»", "El único signo de infección por tuberculosis es una reacción […] o a una prueba de sangre para detectar la tuberculosis.")

VIVIR_SIN = ("cdc-acerca-tb", "Sección inicial", "Los microbios de la tuberculosis pueden vivir en el cuerpo sin enfermarlo.")
INACTIVA = ("cdc-acerca-tb", "Sección inicial", "Esto se llama tuberculosis inactiva o infección de tuberculosis latente.")
INACTIVA_DEF = ("cdc-acerca-tb", "Sección inicial", "Las personas con tuberculosis inactiva están infectadas con […] pero no tienen la enfermedad de tuberculosis activa.")
MORTAL = ("cdc-acerca-tb", "Sección inicial", "Si no se trata, la enfermedad de tuberculosis activa puede ser mortal.")

ACT = "cdc-tb-activa"
SE_MULTIPLICAN = (ACT, "Sección inicial", "La enfermedad de tuberculosis activa ocurre cuando el sistema inmunitario no puede impedir que los microbios de la tuberculosis se multipliquen en el cuerpo.")
SIENTE_ENFERMA = (ACT, "Sección «Una persona con la enfermedad de tuberculosis activa»", "Tiene síntomas y se siente enferma.")
TRANSMITE = (ACT, "Sección «Una persona con la enfermedad de tuberculosis activa»", "Puede transmitir los microbios de la tuberculosis a los demás.")
POR_EL_AIRE = (ACT, "Sección «Cómo se propaga»", "Los microbios de la tuberculosis se propagan al aire cuando una persona con la enfermedad de tuberculosis activa de pulmón o garganta tose, habla o canta.")
OTRAS_PARTES = (ACT, "Sección inicial", "La enfermedad de tuberculosis generalmente afecta los pulmones, pero también puede afectar otras partes del cuerpo, como el cerebro, los riñones o la columna vertebral.")

SIN = "cdc-tb-sintomas"
S_TOS = (SIN, "Sección de síntomas en los pulmones", "Tos intensa que dura 3 semanas o más")
S_PECHO = (SIN, "Sección de síntomas en los pulmones", "Dolor en el pecho")
S_SANGRE = (SIN, "Sección de síntomas en los pulmones", "Tos con sangre o esputo (flema) desde el fondo de los pulmones")
S_FATIGA = (SIN, "Sección de otros síntomas", "debilidad o fatiga,")
S_PESO = (SIN, "Sección de otros síntomas", "pérdida de peso,")
S_FIEBRE = (SIN, "Sección de otros síntomas", "fiebre y")
S_SUDOR = (SIN, "Sección de otros síntomas", "sudor durante la noche.")
S_DONDE = (SIN, "Sección inicial", "Los síntomas de la enfermedad de tuberculosis activa dependen de dónde se estén multiplicando los microbios en el cuerpo.")
S_INACTIVA = (SIN, "Sección inicial", "Las personas con tuberculosis inactiva, también llamada infección de tuberculosis latente, no presentan síntomas")

UR = "urbanowski-2020"
MODELO_CAVIDAD = (UR, "Sección sobre la formación de cavidades",
                  "In the most accepted model for TB cavity formation, the necrotic center of a granulomatous lung abscess erodes into an airway while some necrotic debris remains inside the newly formed cavity.",
                  "En el modelo más aceptado, el centro muerto (necrótico) de un absceso pulmonar con granulomas se abre hacia una vía aérea, y algo del material necrótico queda dentro de la cavidad recién formada.")
CAVIDAD_29_87 = (UR, "Sección de epidemiología", "Estimated rates of cavitary TB at the time of diagnosis range from 29 to 87%.",
                 "Se estima que, al diagnóstico, entre el 29 y el 87 % de los casos tiene tuberculosis con cavidades.")
CARGA = (UR, "Sección sobre la transmisión", "Therefore, cavitary TB patients with higher bacterial burden are more likely to aerosolize and release M. tuberculosis leading to more transmission events.",
         "Por eso, los pacientes con cavidades y más bacterias tienen más probabilidad de expulsar M. tuberculosis al aire, lo que lleva a más contagios.")
LOBULO_SUPERIOR = (UR, "Sección de presentación clínica", "Most TB cavities occur in the apical or posterior segments of the superior lobes.",
                   "La mayoría de las cavidades de la tuberculosis aparecen en los segmentos apicales o posteriores de los lóbulos superiores.")

V = lambda valor, unidad: dict(valor=valor, unidad=unidad)
FASES = [
    dict(id="primeras-semanas", nombre="Primeras semanas", unidad="semana", duracion=8, velocidades=[V(1, "dia"), V(1, "semana")], velocidadInicial=V(1, "semana")),
    dict(id="despues", nombre="Meses después", unidad="mes", duracion=24, velocidades=[V(1, "semana"), V(1, "mes"), V(2, "mes")], velocidadInicial=V(1, "mes")),
]


def etapa(id, fase, inicio, fin, nombre, texto, texto_rango, lista_sintomas, nivel, es_condicional, estructuras, sonoro, **cs):
    """Los argumentos con nombre (descripcion=…, tiempos=…) son las citas de cada campo."""
    return dict(id=id, fase=fase, inicio=inicio, fin=fin, nombre=nombre, descripcion=texto, rango=texto_rango, sintomas=lista_sintomas,
                nivelSintomas=nivel, condicional=es_condicional, estructuras=estructuras, estadoVisual={}, estadoSonoro=sonoro, citas=citas(**cs))


SANO = {"respiracion.ritmo": 14, "latido.ritmo": 70}
ETAPAS = [
    etapa("contagio", "primeras-semanas", 0, 2, "Contagio",
          "Una persona con tuberculosis activa en los pulmones tose, habla o canta y los microbios quedan en el aire. Quien los respira puede infectarse: "
          "los más pequeños llegan a los alvéolos, se multiplican y unos pocos pasan a los ganglios y a la sangre.",
          "Días a semanas (aprox.)",
          [], "ninguno", False, ["lobulo_superior_pulmon_derecho"], SANO,
          descripcion=[POR_EL_AIRE, ALVEOLOS, A_LA_SANGRE], tiempos=[DOS_OCHO], rango=[DOS_OCHO],
          sintomas=[S_INACTIVA, LATENTE_SIN], nivelSintomas=[LATENTE_SIN], condicional=[ALVEOLOS]),
    etapa("infeccion-latente", "primeras-semanas", 2, 8, "Infección latente",
          "En 2 a 8 semanas, el sistema inmunitario rodea a los microbios con células llamadas macrófagos y forma una barrera que los mantiene encerrados. "
          "Es la tuberculosis inactiva: no hay síntomas ni se contagia; el único signo es una prueba positiva. Puede durar toda la vida.",
          "De 2 a 8 semanas para formarse; puede durar años o toda la vida (aprox.)",
          [], "ninguno", False, ["lobulo_superior_pulmon_derecho", "ganglios_traqueobronquiales_inferiores"], SANO,
          descripcion=[DOS_OCHO, MACROFAGOS, BARRERA, INACTIVA, LATENTE_SIN, UNICO_SIGNO], tiempos=[DOS_OCHO, OTRO_CINCO], rango=[DOS_OCHO, OTRO_CINCO],
          sintomas=[LATENTE_SIN, S_INACTIVA], nivelSintomas=[LATENTE_SIN], condicional=[VIVIR_SIN]),
    etapa("enfermedad-activa", "despues", 0, 10, "Enfermedad activa",
          "Puede ocurrir: entre el 5 y el 10 % de las personas infectadas que no se tratan enferman. El sistema inmunitario ya no impide que los microbios se multipliquen; "
          "la persona se siente enferma y puede contagiar a otras. La mitad del riesgo está en los dos primeros años.",
          "Meses a años: cerca de la mitad de los casos aparece en los dos años siguientes a la infección (aprox.)",
          ["Tos intensa que dura 3 semanas o más", "Dolor en el pecho", "Fiebre y sudor durante la noche", "Cansancio y pérdida de peso"],
          "evidentes", True, ["lobulo_superior_pulmon_derecho"], {"respiracion.ritmo": 20, "latido.ritmo": 84},
          descripcion=[CINCO_DIEZ, SE_MULTIPLICAN, SIENTE_ENFERMA, TRANSMITE, MITAD_RIESGO], tiempos=[DOS_ANIOS, CINCO_PRIMEROS, MITAD_RIESGO], rango=[DOS_ANIOS],
          sintomas=[S_TOS, S_PECHO, S_FIEBRE, S_SUDOR, S_FATIGA, S_PESO], nivelSintomas=[SIENTE_ENFERMA, S_DONDE], condicional=[CINCO_DIEZ]),
    etapa("cavitacion", "despues", 10, 18, "Cavidades en el pulmón",
          "Puede ocurrir: el centro muerto de una zona infectada del pulmón se abre hacia un bronquio y deja una cavidad, casi siempre en la parte alta del pulmón. "
          "Allí hay muchísimas bacterias, que salen al toser: contagia más. Puede haber tos con sangre.",
          "Durante la enfermedad activa sin tratar; al diagnóstico, entre el 29 y el 87 % ya tiene cavidades (aprox.)",
          ["Tos con sangre o esputo desde el fondo de los pulmones", "Tos intensa y dolor en el pecho", "Fiebre, sudor nocturno y pérdida de peso"],
          "graves", True, ["lobulo_superior_pulmon_derecho"], {"respiracion.ritmo": 24, "latido.ritmo": 90},
          descripcion=[MODELO_CAVIDAD, LOBULO_SUPERIOR, CARGA, S_SANGRE], tiempos=[CAVIDAD_29_87], rango=[CAVIDAD_29_87],
          sintomas=[S_SANGRE, S_TOS, S_PECHO, S_FIEBRE, S_SUDOR, S_PESO], nivelSintomas=[MORTAL], condicional=[CAVIDAD_29_87]),
    etapa("diseminacion", "despues", 18, 24, "Diseminación",
          "Puede ocurrir: por la sangre y los ganglios, los microbios llegan a otras partes del cuerpo, como los ganglios linfáticos, el cerebro, los riñones o la columna. "
          "En la tuberculosis miliar se esparcen por todo el pulmón como semillas pequeñas. Sin tratamiento, puede ser mortal.",
          "Puede ocurrir en cualquier momento de la enfermedad sin tratar (aprox.)",
          ["Síntomas según el órgano afectado", "Fiebre, cansancio y pérdida de peso"],
          "graves", True, ["ganglios_traqueobronquiales_inferiores", "cerebro", "rinones", "columna_vertebral"], {"respiracion.ritmo": 24, "latido.ritmo": 92},
          descripcion=[A_LA_SANGRE, OTRAS_PARTES, EXTRAPULMONAR, MILIAR, MIJO, MORTAL], tiempos=[A_LA_SANGRE], rango=[A_LA_SANGRE],
          sintomas=[S_DONDE, S_FIEBRE, S_FATIGA, S_PESO], nivelSintomas=[MORTAL], condicional=[OTRAS_PARTES]),
]
for e in ETAPAS:
    assert len(e["descripcion"].split()) <= 65, (e["id"], len(e["descripcion"].split()))

PALABRAS_POR_SEGUNDO = 2.5


def narracion(id, fase, momento, segmentos):
    t, subs = 0.0, []
    for s in segmentos:
        texto, voz = (s, None) if isinstance(s, str) else s
        dur = round(len((voz or texto).split()) / PALABRAS_POR_SEGUNDO, 2)
        sub = dict(desde=round(t, 2), hasta=round(t + dur, 2), texto=texto)
        if voz:
            sub["voz"] = voz
        subs.append(sub)
        t += dur + 0.25
    return dict(id=id, fase=fase, momento=momento, audio=f"audio/tuberculosis/{id}.mp3", subtitulos=subs)


NARRACIONES = [
    narracion("n1", "primeras-semanas", 0, [
        "Una persona con tuberculosis activa tose y los microbios quedan en el aire.",
        "Quien los respira puede infectarse: llegan hasta los alvéolos, en lo profundo del pulmón."]),
    narracion("n2", "primeras-semanas", 2, [
        ("En 2 a 8 semanas, el sistema inmunitario rodea a los microbios y los encierra.", "En dos a ocho semanas, el sistema inmunitario rodea a los microbios y los encierra."),
        "Es la tuberculosis inactiva: no hay síntomas ni se contagia."]),
    narracion("n3", "despues", 0, [
        "Puede ocurrir; no sucede en todas las personas.",
        "Si el sistema inmunitario ya no puede contener a los microbios, se multiplican: es la enfermedad activa.",
        "Hay tos de semanas, fiebre y sudor por la noche."]),
    narracion("n4", "despues", 10, [
        "Puede ocurrir: una zona del pulmón se deshace y deja una cavidad llena de bacterias.",
        "Al toser, salen al aire: la persona contagia más."]),
    narracion("n5", "despues", 18, [
        "Puede ocurrir: por la sangre, los microbios llegan a otras partes del cuerpo, como el cerebro, los riñones o la columna.",
        "Sin tratamiento, la tuberculosis activa puede ser mortal."]),
]
for n in NARRACIONES:
    assert n["subtitulos"][-1]["hasta"] <= 30, (n["id"], n["subtitulos"][-1]["hasta"])


def P(id, etapa_id, enunciado, opciones, explicacion, *frs):
    assert len(explicacion.split()) <= 30, (id, len(explicacion.split()))
    return dict(id=id, etapa=etapa_id, enunciado=enunciado, opciones=opciones, correcta=0, explicacion=explicacion,
                citas=[C("correcta", *f) for f in frs] + [C("explicacion", *f) for f in frs])


PREGUNTAS = [
    P("p1", "infeccion-latente", "Los microbios quedaron encerrados en el pulmón. ¿Crees que la persona puede contagiar a otros?",
      ["No: no tiene síntomas ni contagia", "Sí, a todo el que esté cerca", "Solo si tiene fiebre"],
      "Las personas con tuberculosis inactiva no presentan síntomas ni pueden transmitir la enfermedad a otras personas.", S_INACTIVA, LATENTE_SIN),
    P("p2", "enfermedad-activa", "¿Cuántas personas infectadas crees que llegan a enfermar si no se tratan?",
      ["Entre 5 y 10 de cada 100", "Todas", "Ninguna"],
      "Sin tratamiento, entre el 5 y el 10 % de las personas infectadas enferman de tuberculosis en algún momento de su vida.", CINCO_DIEZ),
    P("p3", "cavitacion", "Se formó una cavidad llena de bacterias en el pulmón. ¿Qué crees que pasa al toser?",
      ["Salen más bacterias al aire", "No pasa nada", "La cavidad se cierra"],
      "Las personas con cavidades y más bacterias tienen más probabilidad de expulsarlas al aire, lo que lleva a más contagios.", CARGA),
]

M = "modelos/tuberculosis/"
enfermedad = dict(
    id="tuberculosis",
    nombre="Tuberculosis pulmonar",
    estructuras=["lobulo_superior_pulmon_derecho", "ganglios_traqueobronquiales_inferiores", "cerebro", "rinones", "columna_vertebral"],
    diagnostico=dict(fase="despues", desde=0, hasta=18, citas=[C("diagnostico", *SIENTE_ENFERMA), C("diagnostico", *CAVIDAD_29_87)]),
    niveles=[  # provisional: T-85 pone los modelos reales y los encuadres
        dict(id="cuerpo", modelos=[M + f"cuerpo-{c}.glb" for c in ("piel", "musculos", "esqueleto", "organos", "vasos")],
             camara=dict(posicion=[0, 1.05, 2.7], objetivo=[0, 1.05, 0]), capasIniciales=["piel", "esqueleto", "organos", "vasos"], etapas=[], ambiente=["respiracion", "latido"]),
        dict(id="organo", modelos=[M + "organo.glb"], camara=dict(posicion=[-0.25, 1.42, 0.45], objetivo=[-0.07, 1.38, 0]),
             capasIniciales=["piel", "organos", "vasos"], etapas=[], ambiente=["respiracion"]),
    ],
    efectos=[],
    sonidos=[dict(id="latido", tipo="latido", parametros=dict(ritmo=70, volumen=0.35)),
             dict(id="respiracion", tipo="respiracion", parametros=dict(ritmo=14, volumen=0.5))],
    fases=FASES, etapas=ETAPAS, narraciones=NARRACIONES, preguntas=PREGUNTAS, eventosSonoros=[], fuentes=FUENTES,
)
open(ruta_enf, "w").write(json.dumps(enfermedad, ensure_ascii=False, indent=2) + "\n")

glos = json.load(open(ruta_glos))
FUENTES_GLOS = [
    F("cdc-acerca-tb", "cdc-nih", f"{CDC} Acerca de la tuberculosis. Revisada el 7 de febrero de 2025", 2025, "https://cdc.gov/tb/es/about/la-tuberculosis.html"),
    F("cdc-modulo-1", "cdc-nih", "Centers for Disease Control and Prevention (CDC), Division of Tuberculosis Elimination. Self-Study Modules on Tuberculosis, Module 1: Transmission and Pathogenesis of Tuberculosis. Atlanta, 2019", 2019,
      "https://stacks.cdc.gov/view/cdc/80807/cdc_80807_DS1.pdf"),
]


def T(id, termino, variantes, definicion, *frs):
    assert len(definicion.split()) <= 25, (id, len(definicion.split()))
    return dict(id=id, termino=termino, variantes=variantes, definicion=definicion, citas=[C("definicion", *f) for f in frs])


TERMINOS = [
    T("tuberculosis-inactiva", "tuberculosis inactiva", ["infección latente", "infección de tuberculosis latente"],
      "Los microbios de la tuberculosis viven en el cuerpo sin enfermarlo: la persona está infectada pero no tiene la enfermedad activa.", VIVIR_SIN, INACTIVA, INACTIVA_DEF),
    T("macrofagos", "macrófagos", ["macrófago"], "Células especiales del sistema inmunitario que rodean a los bacilos de la tuberculosis y forman una barrera que los encierra.", MACROFAGOS, BARRERA),
    T("tuberculosis-miliar", "tuberculosis miliar", [], "Tipo de tuberculosis diseminada; en la radiografía de tórax parece haber semillas de mijo esparcidas por todo el pulmón.", MILIAR, MIJO),
    T("tuberculosis-extrapulmonar", "tuberculosis extrapulmonar", [], "Tuberculosis fuera de los pulmones: por ejemplo en los ganglios linfáticos, la pleura, el cerebro, los riñones o los huesos.", EXTRAPULMONAR),
]
tids = {t["id"] for t in TERMINOS}
glos["terminos"] = [t for t in glos["terminos"] if t["id"] not in tids] + TERMINOS
gids = {f["id"] for f in FUENTES_GLOS}
glos["fuentes"] = [f for f in glos["fuentes"] if f["id"] not in gids] + FUENTES_GLOS
open(ruta_glos, "w").write(json.dumps(glos, ensure_ascii=False, indent=2) + "\n")
print(f"{len(ETAPAS)} etapas, {len(NARRACIONES)} narraciones, {len(PREGUNTAS)} preguntas; {len(TERMINOS)} términos")
print({n["id"]: n["subtitulos"][-1]["hasta"] for n in NARRACIONES})
