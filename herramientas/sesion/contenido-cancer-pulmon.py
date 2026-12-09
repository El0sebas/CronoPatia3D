"""T-78: contenido de cáncer de pulmón (mínimo aceptable: cuerpo y órgano, sin nivel tejido).

Escribe el JSON de la enfermedad (fuentes, fases, etapas, diagnóstico, guion, preguntas), añade sus estructuras
al catálogo y sus términos al glosario. Fragmentos textuales de fuentes leídas; nada marcado como verificado.
Los modelos, efectos, sonidos por etapa y encuadres los completa T-79.

Uso: python3 contenido-cancer-pulmon.py <enfermedades/cancer-pulmon.json> <estructuras.json> <glosario.json>
"""
import json
import sys

HOY = "2026-12-09"
ruta_enf, ruta_est, ruta_glos = sys.argv[1:4]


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


# ---------- Fuentes ----------
FUENTES = [
    F("nci-pdq-cpcnp", "cdc-nih", "PDQ® sobre el tratamiento para adultos. Tratamiento del cáncer de pulmón de células no pequeñas (PDQ®)–Versión para pacientes. Instituto Nacional del Cáncer (NCI), NIH. Publicada el 28 de octubre de 2026", 2026,
      "https://www.cancer.gov/espanol/tipos/pulmon/paciente/tratamiento-pulmon-celulas-no-pequenas-pdq"),
    F("acs-sintomas-pulmon", "guia", "American Cancer Society. Signos y síntomas del cáncer de pulmón. Actualización más reciente: 27 de febrero de 2025", 2025,
      "https://www.cancer.org/es/cancer/cancer-de-pulmon-microcitico/deteccion-diagnostico-clasificacion-por-etapas/senales-sintomas.html"),
    F("acs-causas-pulmon", "guia", "American Cancer Society. ¿Cuáles son las causas del cáncer de pulmón? Actualización más reciente: 1 de abril de 2025", 2025,
      "https://www.cancer.org/es/cancer/cancer-de-pulmon-microcitico/causas-riesgos-prevencion/que-lo-causa.html"),
    F("acs-ganglios", "guia", "American Cancer Society. Lymph Nodes and Cancer. Last revised: August 5, 2023", 2023,
      "https://www.cancer.org/cancer/cancer-basics/lymph-nodes-and-cancer.html"),
    F("nih-cancer-disemina", "cdc-nih", "Institutos Nacionales de la Salud (NIH). Noticias de Salud del NIH: Cuando el cáncer se disemina. Septiembre de 2024", 2024,
      "https://salud.nih.gov/recursos-de-salud/nih-noticias-de-salud/cuando-el-cancer-se-disemina"),
    F("nci-diccionario-metastasis", "cdc-nih", "Instituto Nacional del Cáncer (NCI), NIH. Diccionario de cáncer del NCI: metástasis (sin fecha de publicación)", 2026,
      "https://www.cancer.gov/espanol/publicaciones/diccionarios/diccionario-cancer/def/metastasis"),
    F("ishizumi-2010", "articulo", "Ishizumi T, McWilliams A, MacAulay C, Gazdar A, Lam S. Natural history of bronchial preinvasive lesions. Cancer Metastasis Rev. 2010;29(1):5–14", 2010,
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC3417071", "10.1007/s10555-010-9214-7"),
    F("benbassat-2021", "articulo", "Benbassat J. Duration of lead time in screening for lung cancer. BMC Pulm Med. 2021;21:4", 2021,
      "https://bmcpulmmed.biomedcentral.com/articles/10.1186/s12890-020-01385-3", "10.1186/s12890-020-01385-3"),
]

# ---------- Fragmentos ----------
PDQ_SINTOMAS = "Sección «Tener tos y quedarse sin aliento son signos y síntomas de cáncer de pulmón de células no pequeñas»"
SIN_SINTOMAS = ("nci-pdq-cpcnp", PDQ_SINTOMAS, "A veces, el cáncer de pulmón no causa ningún signo ni síntoma.")
P_TOS = ("nci-pdq-cpcnp", PDQ_SINTOMAS, "Tos que no se va o que empeora con el tiempo.")
P_RESPIRAR = ("nci-pdq-cpcnp", PDQ_SINTOMAS, "Dificultad para respirar.")
P_TORAX = ("nci-pdq-cpcnp", PDQ_SINTOMAS, "Molestia o dolor en el tórax.")
P_PESO = ("nci-pdq-cpcnp", PDQ_SINTOMAS, "Pérdida de peso sin razón conocida.")
ESTADIO0 = ("nci-pdq-cpcnp", "Sección «Estadio 0 (carcinoma in situ)»", "En el estadio 0, se encuentran células anormales en el revestimiento de las vías respiratorias.")
PUEDEN_VOLVERSE = ("nci-pdq-cpcnp", "Sección «Estadio 0 (carcinoma in situ)»", "Es posible que estas células anormales se vuelvan cancerosas y se diseminen al tejido normal cercano.")
SIN_GANGLIOS = ("nci-pdq-cpcnp", "Sección «Estadio IA»", "El cáncer no se diseminó a los ganglios linfáticos.")
GANGLIOS_LADO = ("nci-pdq-cpcnp", "Sección «Estadio IIIA»", "El cáncer se diseminó a los ganglios linfáticos del mismo lado del tórax que el tumor primario.")
ORGANOS_LEJOS = ("nci-pdq-cpcnp", "Sección «Estadio IVB»", "En el estadio IVB, el cáncer se diseminó a muchas partes de uno o más órganos alejados del pulmón.")
ORGANOS_IVB = ("nci-pdq-cpcnp", "Sección «Estadio IVB»", "el encéfalo, la glándula suprarrenal, el riñón, el hígado, los ganglios linfáticos distantes o el hueso.")
SANGRE_LINFA = ("nci-pdq-cpcnp", "Pie de la imagen del estadio IVB", "células cancerosas que se diseminan desde el pulmón, a través de la sangre y el sistema linfático")

ACS_SINT = "Sección de síntomas más comunes"
ACS_PROP = "Sección sobre los síntomas cuando el cáncer se propaga a otros órganos"
HASTA_PROPAGARSE = ("acs-sintomas-pulmon", "Sección inicial", "La mayoría del cáncer de pulmón no causa síntomas hasta que se ha propagado")
A_TOS = ("acs-sintomas-pulmon", ACS_SINT, "Una tos que no desaparece o que empeora")
A_SANGRE = ("acs-sintomas-pulmon", ACS_SINT, "Tos con sangre o esputo (saliva o flema) de un color óxido")
A_PECHO = ("acs-sintomas-pulmon", ACS_SINT, "Dolor en el pecho que a menudo empeora con la respiración profunda, la tos o la risa")
A_RONQUERA = ("acs-sintomas-pulmon", ACS_SINT, "Ronquera")
A_AIRE = ("acs-sintomas-pulmon", ACS_SINT, "Dificultad para respirar o falta de aliento")
A_CANSANCIO = ("acs-sintomas-pulmon", ACS_SINT, "Cansancio o debilidad")
A_PESO = ("acs-sintomas-pulmon", ACS_SINT, "Pérdida de peso inexplicable")
A_HUESOS = ("acs-sintomas-pulmon", ACS_PROP, "Dolor en los huesos (como dolor en la espalda o las caderas)")
A_NERVIOS = ("acs-sintomas-pulmon", ACS_PROP, "Cambios en el sistema nervioso (como dolor de cabeza, debilidad o adormecimiento de un brazo o de una pierna")
A_ICTERICIA = ("acs-sintomas-pulmon", ACS_PROP, "Coloración amarillenta de la piel y los ojos (ictericia)")
A_GANGLIOS = ("acs-sintomas-pulmon", ACS_PROP, "Hinchazón de los ganglios linfáticos (grupos de células del sistema inmunitario), tales como los del cuello")

MUCHOS_GENES = ("acs-causas-pulmon", "Sección sobre los cambios en los genes", "Normalmente los cambios en muchos genes diferentes son necesarios para que comience el cáncer de pulmón.")

VIAJAN = ("acs-ganglios", "Sección «What is the lymph system?»", "they can travel to other areas through either the bloodstream or the lymph system.",
          "(las células cancerosas) pueden viajar a otras zonas por la sangre o por el sistema linfático.")
LLEGAN_GANGLIOS = ("acs-ganglios", "Sección «What is the lymph system?»", "If they travel through the lymph system, the cancer cells may end up in lymph nodes.",
                   "Si viajan por el sistema linfático, las células cancerosas pueden terminar en los ganglios linfáticos.")
ENTRE_PULMONES = ("acs-ganglios", "Sección «What is the lymph system?»", "Some lymph nodes are deep inside the body, such as between the lungs or around the bowel",
                  "Algunos ganglios linfáticos están en lo profundo del cuerpo, como entre los pulmones o alrededor del intestino")

MORTALES = ("nih-cancer-disemina", "Sección inicial", "Cuando el cáncer se extiende a otros órganos, puede alterar sus funcionamientos y causar problemas potencialmente mortales.")
ETAPA4 = ("nih-cancer-disemina", "Sección inicial", "Cuando esto ocurre, se denomina cáncer metastásico o metástasis. A veces se denomina cáncer en etapa 4 o etapa IV.")
MISMO_TIPO = ("nci-diccionario-metastasis", "Definición", "El nuevo tumor metastásico es el mismo tipo de cáncer que el tumor primario.")

PASO_A_PASO = ("ishizumi-2010", "Sección 2",
               "Squamous cell carcinoma is thought to develop through a stepwise process where the epithelium changes from normal to hyperplasia, metaplasia, mild, moderate, and severe dysplasia and then carcinoma in situ.",
               "Se cree que el carcinoma de células escamosas se desarrolla paso a paso: el epitelio pasa de normal a hiperplasia, metaplasia, displasia leve, moderada y grave, y luego a carcinoma in situ.")
CIS_30_MESES = ("ishizumi-2010", "Sección 4", "Over 50% of patients with CIS were found to progress to invasive cancer within 30 months",
                "En más del 50 % de los pacientes con carcinoma in situ, este avanzó a cáncer invasor en 30 meses")
DOS_ANIOS = ("ishizumi-2010", "Sección 5", "Although some lesions appear to progress from hyperplasia/metaplasia to CIS/invasive cancer within 2 years",
             "Aunque algunas lesiones parecen avanzar de hiperplasia o metaplasia a carcinoma in situ o cáncer invasor en 2 años")
DISPLASIA_REGRESA = ("ishizumi-2010", "Sección 4", "Overall, 59% of the lesions with severe dysplasia regressed spontaneously",
                     "En total, el 59 % de las lesiones con displasia grave desaparecieron solas")
CIS_REGRESA = ("ishizumi-2010", "Sección 4", "Overall, only 13% of the CIS lesions regressed spontaneously without treatment",
               "En total, solo el 13 % de los carcinomas in situ desaparecieron solos, sin tratamiento")

ADELANTO = ("benbassat-2021", "Resumen, Resultados", "LT since detection by LDCT was 1.1–3.5 if derived from prevalence / incidence ratios",
            "El tiempo de adelanto desde la detección con tomografía de baja dosis fue de 1,1 a 3,5 (años), calculado con la razón entre prevalencia e incidencia")
DUPLICA_CLINICO = ("benbassat-2021", "Sección «Tumor doubling time»", "clinically detected lung cancers had an average DT of 136 days",
                   "los cánceres de pulmón detectados por sus síntomas duplicaron su volumen en 136 días en promedio")
DUPLICA_TAC = ("benbassat-2021", "Sección «Tumor doubling time»", "lung cancers detected by screening by LDCT had average DT of 480 days",
               "los cánceres de pulmón detectados con tomografía de baja dosis duplicaron su volumen en 480 días en promedio")

# ---------- Enfermedad ----------
V = lambda valor, unidad: dict(valor=valor, unidad=unidad)
FASES = [
    dict(id="formacion", nombre="Formación", unidad="anio", duracion=6,
         velocidades=[V(1, "mes"), V(3, "mes"), V(1, "anio")], velocidadInicial=V(3, "mes")),
    dict(id="diseminacion", nombre="Diseminación", unidad="mes", duracion=12,
         velocidades=[V(1, "semana"), V(1, "mes")], velocidadInicial=V(1, "mes")),
]


def etapa(id, fase, inicio, fin, nombre, texto, texto_rango, lista_sintomas, nivel, es_condicional, estructuras, sonoro, **cs):
    """Los argumentos con nombre (descripcion=…, tiempos=…) son las citas de cada campo."""
    return dict(id=id, fase=fase, inicio=inicio, fin=fin, nombre=nombre, descripcion=texto, rango=texto_rango, sintomas=lista_sintomas,
                nivelSintomas=nivel, condicional=es_condicional, estructuras=estructuras, estadoVisual={}, estadoSonoro=sonoro, citas=citas(**cs))


ETAPAS = [
    etapa("lesion-precursora", "formacion", 0, 2, "Lesión precursora",
          "En el revestimiento de un bronquio, las células cambian paso a paso: displasia y después carcinoma in situ, células anormales que todavía no invaden el tejido cercano. "
          "Hacen falta cambios en muchos genes. Muchas displasias graves desaparecen solas; el carcinoma in situ, pocas veces.",
          "Meses a años: más de la mitad de los carcinomas in situ avanzan a cáncer invasor en unos 30 meses (aprox.)",
          [], "ninguno", False, ["bronquio_lobar_superior_derecho"], {"respiracion.ritmo": 14, "latido.ritmo": 70},
          descripcion=[PASO_A_PASO, ESTADIO0, PUEDEN_VOLVERSE, MUCHOS_GENES, DISPLASIA_REGRESA, CIS_REGRESA],
          tiempos=[CIS_30_MESES, DOS_ANIOS], rango=[CIS_30_MESES], sintomas=[SIN_SINTOMAS], nivelSintomas=[SIN_SINTOMAS],
          condicional=[PASO_A_PASO]),
    etapa("tumor-localizado", "formacion", 2, 6, "Tumor localizado",
          "Las células se vuelven cancerosas y forman un tumor en el pulmón que crece, pero todavía no llega a los ganglios linfáticos. "
          "A veces no causa ningún síntoma: una tomografía de baja dosis puede encontrarlo años antes de que aparezcan.",
          "Años: una tomografía de baja dosis puede verlo de 1 a 3,5 años antes de que dé síntomas (aprox.)",
          [], "ninguno", False, ["lobulo_superior_pulmon_derecho", "bronquio_lobar_superior_derecho"], {"respiracion.ritmo": 14, "latido.ritmo": 70},
          descripcion=[PUEDEN_VOLVERSE, SIN_GANGLIOS, SIN_SINTOMAS, ADELANTO], tiempos=[ADELANTO, DUPLICA_TAC], rango=[ADELANTO],
          sintomas=[SIN_SINTOMAS, HASTA_PROPAGARSE], nivelSintomas=[SIN_SINTOMAS, HASTA_PROPAGARSE], condicional=[PUEDEN_VOLVERSE]),
    etapa("ganglios", "diseminacion", 0, 6, "Ganglios linfáticos",
          "Puede ocurrir: algunas células se desprenden del tumor y viajan por el sistema linfático hasta los ganglios del tórax, del mismo lado del tumor, entre los pulmones. "
          "Muchas veces los síntomas aparecen cuando el cáncer ya se propagó: tos que no se va, falta de aire o dolor en el pecho.",
          "Meses: un cáncer que ya da síntomas duplica su volumen en unos 4 a 5 meses en promedio (aprox.)",
          ["Tos que no se va o que empeora", "Tos con sangre o esputo de color óxido", "Falta de aire, dolor en el pecho o ronquera", "Cansancio y pérdida de peso sin razón conocida"],
          "evidentes", True, ["ganglios_traqueobronquiales_inferiores", "lobulo_superior_pulmon_derecho"], {"respiracion.ritmo": 18, "latido.ritmo": 80},
          descripcion=[VIAJAN, LLEGAN_GANGLIOS, GANGLIOS_LADO, ENTRE_PULMONES, HASTA_PROPAGARSE], tiempos=[DUPLICA_CLINICO], rango=[DUPLICA_CLINICO],
          sintomas=[A_TOS, P_TOS, A_SANGRE, A_AIRE, P_RESPIRAR, A_PECHO, P_TORAX, A_RONQUERA, A_CANSANCIO, A_PESO, P_PESO],
          nivelSintomas=[HASTA_PROPAGARSE], condicional=[LLEGAN_GANGLIOS]),
    etapa("metastasis", "diseminacion", 6, 12, "Metástasis",
          "Puede ocurrir: por la sangre y el sistema linfático, las células llegan a órganos alejados del pulmón, como el encéfalo, los huesos o el hígado, "
          "y forman tumores nuevos del mismo tipo de cáncer. Allí pueden alterar cómo funciona el órgano.",
          "Meses: un cáncer que ya da síntomas duplica su volumen en unos 4 a 5 meses en promedio (aprox.)",
          ["Dolor en los huesos, como en la espalda o las caderas", "Dolor de cabeza, debilidad o adormecimiento de un brazo o una pierna",
           "Color amarillento de la piel y los ojos (ictericia)", "Ganglios hinchados, como los del cuello"],
          "graves", True, ["cerebro", "columna_vertebral", "higado", "lobulo_superior_pulmon_derecho"], {"respiracion.ritmo": 22, "latido.ritmo": 88},
          descripcion=[SANGRE_LINFA, ORGANOS_LEJOS, ORGANOS_IVB, MISMO_TIPO, MORTALES], tiempos=[DUPLICA_CLINICO], rango=[DUPLICA_CLINICO],
          sintomas=[A_HUESOS, A_NERVIOS, A_ICTERICIA, A_GANGLIOS], nivelSintomas=[MORTALES, ETAPA4], condicional=[VIAJAN]),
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
    return dict(id=id, fase=fase, momento=momento, audio=f"audio/cancer-pulmon/{id}.mp3", subtitulos=subs)


NARRACIONES = [
    narracion("n1", "formacion", 0, [
        "En el revestimiento de un bronquio, las células empiezan a cambiar paso a paso.",
        "Aparece la displasia y luego el carcinoma in situ: células anormales que todavía no invaden el tejido cercano.",
        "Muchas displasias graves desaparecen solas."]),
    narracion("n2", "formacion", 2, [
        "Las células se vuelven cancerosas y forman un tumor en el pulmón.",
        ("A veces no causa ningún síntoma: una tomografía de baja dosis puede encontrarlo de 1 a 3,5 años antes.",
         "A veces no causa ningún síntoma: una tomografía de baja dosis puede encontrarlo de uno a tres años y medio antes.")]),
    narracion("n3", "diseminacion", 0, [
        "Puede ocurrir; no sucede en todas las personas.",
        "Algunas células se desprenden y viajan por el sistema linfático hasta los ganglios del tórax.",
        "Muchas veces los síntomas aparecen ahora: tos que no se va, falta de aire o dolor en el pecho."]),
    narracion("n4", "diseminacion", 6, [
        "Puede ocurrir: por la sangre y el sistema linfático, las células llegan a órganos alejados, como el encéfalo, los huesos o el hígado.",
        "Allí forman tumores nuevos del mismo tipo de cáncer: son las metástasis."]),
]
for n in NARRACIONES:
    assert n["subtitulos"][-1]["hasta"] <= 30, (n["id"], n["subtitulos"][-1]["hasta"])


def P(id, etapa_id, enunciado, opciones, explicacion, *frs):
    assert len(explicacion.split()) <= 30, (id, len(explicacion.split()))
    return dict(id=id, etapa=etapa_id, enunciado=enunciado, opciones=opciones, correcta=0, explicacion=explicacion,
                citas=[C("correcta", *f) for f in frs] + [C("explicacion", *f) for f in frs])


PREGUNTAS = [
    P("p1", "tumor-localizado", "Un tumor pequeño crece en el pulmón. ¿Qué crees que nota la persona?",
      ["Puede no notar nada", "Siempre tiene fiebre", "Le duele todo el cuerpo"],
      "A veces el cáncer de pulmón no causa ningún síntoma; la mayoría no los causa hasta que se ha propagado.", SIN_SINTOMAS, HASTA_PROPAGARSE),
    P("p2", "ganglios", "¿Por dónde crees que pueden viajar las células que se desprenden del tumor?",
      ["Por la sangre o el sistema linfático", "Por el aire que respiramos", "Por la piel"],
      "Las células cancerosas pueden viajar por la sangre o por el sistema linfático; si van por el linfático, pueden llegar a los ganglios.", VIAJAN, LLEGAN_GANGLIOS),
    P("p3", "metastasis", "Si las células llegan al hígado y forman un tumor, ¿de qué tipo crees que es?",
      ["Es cáncer de pulmón", "Es cáncer de hígado", "No es cáncer"],
      "El tumor metastásico es el mismo tipo de cáncer que el tumor primario: en el hígado sigue siendo cáncer de pulmón.", MISMO_TIPO),
]

MODELOS = "modelos/cancer-pulmon/"
enfermedad = dict(
    id="cancer-pulmon",
    nombre="Cáncer de pulmón",
    estructuras=["bronquio_lobar_superior_derecho", "lobulo_superior_pulmon_derecho", "ganglios_traqueobronquiales_inferiores", "cerebro", "columna_vertebral", "higado"],
    diagnostico=dict(fase="diseminacion", desde=0, hasta=12, citas=[C("diagnostico", *HASTA_PROPAGARSE), C("diagnostico", *ADELANTO)]),
    niveles=[  # provisional: T-79 pone los modelos reales y los encuadres
        dict(id="cuerpo", modelos=[MODELOS + f"cuerpo-{c}.glb" for c in ("piel", "musculos", "esqueleto", "organos", "vasos")],
             camara=dict(posicion=[0, 1.0, 2.6], objetivo=[0, 0.98, 0]), capasIniciales=["piel", "esqueleto", "organos", "vasos"], etapas=[], ambiente=["respiracion", "latido"]),
        dict(id="organo", modelos=[MODELOS + "organo.glb"], camara=dict(posicion=[-0.25, 1.4, 0.45], objetivo=[-0.07, 1.36, 0]),
             capasIniciales=["piel", "organos", "vasos"], etapas=[], ambiente=["respiracion"]),
    ],
    efectos=[],
    sonidos=[dict(id="latido", tipo="latido", parametros=dict(ritmo=70, volumen=0.4)),
             dict(id="respiracion", tipo="respiracion", parametros=dict(ritmo=14, volumen=0.45))],
    fases=FASES, etapas=ETAPAS, narraciones=NARRACIONES, preguntas=PREGUNTAS, eventosSonoros=[], fuentes=FUENTES,
)
open(ruta_enf, "w").write(json.dumps(enfermedad, ensure_ascii=False, indent=2) + "\n")

# ---------- Catálogo de estructuras ----------
cat = json.load(open(ruta_est))
FUENTES_CAT = [
    F("seer-pulmon", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Review: Anatomy of the Lung (sin fecha de publicación)", 2026, "https://training.seer.cancer.gov/lung/anatomy/review.html"),
    F("seer-bronquios", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Bronchi, Bronchial Tree, & Lungs (sin fecha de publicación)", 2026, "https://www.training.seer.cancer.gov/anatomy/respiratory/passages/bronchi.html"),
    F("seer-ganglios", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Lymph Nodes (sin fecha de publicación)", 2026, "https://training.seer.cancer.gov/anatomy/lymphatic/components/nodes.html"),
    F("seer-cerebro", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Brain (sin fecha de publicación)", 2026, "https://training.seer.cancer.gov/brain/tumors/anatomy/brain.html"),
    F("seer-esqueleto", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Introduction to the Skeletal System (sin fecha de publicación)", 2026, "https://www.training.seer.cancer.gov/anatomy/skeletal/"),
    F("seer-higado", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Anatomy of the Liver & Gallbladder (sin fecha de publicación)", 2026, "https://www.training.seer.cancer.gov/biliary/anatomy/liver.html"),
]
LOBULOS = ("seer-pulmon", "Repaso", "The lungs, the major organs of the respiratory system, are divided into sections, or lobes. The right lung has three lobes and is slightly larger than the left lung, which has two lobes.",
           "Los pulmones, los órganos principales del aparato respiratorio, se dividen en secciones o lóbulos. El pulmón derecho tiene tres lóbulos y es algo más grande que el izquierdo, que tiene dos.")


def E(id, original, nombre, capa, descripcion, *frs):
    assert len(descripcion.split()) <= 30, (id, len(descripcion.split()))
    return dict(id=id, nombreOriginal=original, nombre=nombre, capa=capa, descripcion=descripcion, citas=[C("descripcion", *f) for f in frs])


NUEVAS = [
    E("lobulo_superior_pulmon_derecho", "Superior lobe of right lung", "Lóbulo superior del pulmón derecho", "organos",
      "Parte de arriba del pulmón derecho, que tiene tres lóbulos y es algo más grande que el izquierdo, de dos lóbulos.", LOBULOS),
    E("bronquio_lobar_superior_derecho", "Right superior lobar bronchus", "Bronquio del lóbulo superior derecho", "organos",
      "Conducto que lleva el aire al lóbulo superior del pulmón derecho: cada lóbulo recibe uno de los bronquios secundarios.",
      ("seer-bronquios", "Sección sobre los pulmones", "It is divided into three lobes and each lobe is supplied by one of the secondary bronchi.",
       "(El pulmón derecho) se divide en tres lóbulos, y cada lóbulo recibe uno de los bronquios secundarios.")),
    E("ganglios_traqueobronquiales_inferiores", "Inferior tracheobronchial nodes", "Ganglios linfáticos entre los pulmones", "vasos",
      "Ganglios del mediastino, entre los pulmones: estructuras pequeñas con forma de frijol que filtran la linfa antes de que vuelva a la sangre.",
      ("seer-pulmon", "Repaso", "The lungs are separated by the mediastinum. This area contains the heart, trachea, esophagus, and many lymph nodes.",
       "Los pulmones están separados por el mediastino. Esta zona contiene el corazón, la tráquea, el esófago y muchos ganglios linfáticos."),
      ("seer-ganglios", "Sección inicial", "Lymph nodes are small bean-shaped structures that are usually less than 2.5 cm in length.",
       "Los ganglios linfáticos son estructuras pequeñas con forma de frijol que suelen medir menos de 2,5 cm de largo."),
      ("seer-ganglios", "Sección inicial", "They are widely distributed throughout the body along the lymphatic pathways where they filter the lymph before it is returned to the blood.",
       "Están repartidos por todo el cuerpo a lo largo de las vías linfáticas, donde filtran la linfa antes de que vuelva a la sangre.")),
    E("cerebro", "Cerebrum", "Cerebro", "organos",
      "La parte más alta y más grande del encéfalo: recibe y procesa las sensaciones conscientes, genera el pensamiento y controla la actividad consciente.",
      ("seer-cerebro", "Sección «Cerebrum»", "The cerebrum is the part of the brain that receives and processes conscious sensation, generates thought, and controls conscious activity.",
       "El cerebro es la parte del encéfalo que recibe y procesa las sensaciones conscientes, genera el pensamiento y controla la actividad consciente."),
      ("seer-cerebro", "Sección «Cerebrum»", "It is the uppermost and largest part of the brain", "Es la parte más alta y más grande del encéfalo")),
    E("columna_vertebral", "Vertebral column", "Columna vertebral", "esqueleto",
      "Las vértebras rodean y protegen la médula espinal; como el resto del esqueleto, forman un armazón rígido que sostiene y protege los órganos blandos.",
      ("seer-esqueleto", "Sección inicial", "Bones provide a rigid framework, known as the skeleton, that support and protect the soft organs of the body.",
       "Los huesos forman un armazón rígido, el esqueleto, que sostiene y protege los órganos blandos del cuerpo."),
      ("seer-esqueleto", "Sección inicial", "Vertebrae surround and protect the spinal cord", "Las vértebras rodean y protegen la médula espinal")),
    E("higado", "Liver", "Hígado", "organos",
      "El órgano interno más grande del cuerpo, con dos lóbulos: el derecho, más grande, y el izquierdo. La mayoría de los tumores del hígado son metástasis.",
      ("seer-higado", "Sección «Liver»", "The liver is the largest internal organ in the body.", "El hígado es el órgano interno más grande del cuerpo."),
      ("seer-higado", "Sección «Liver»", "The liver is divided into two lobes, right (larger) and left.", "El hígado se divide en dos lóbulos: el derecho (más grande) y el izquierdo."),
      ("seer-higado", "Sección «Liver»", "A primary liver cancer is uncommon; most liver tumors are metastatic.",
       "El cáncer que empieza en el hígado es poco común; la mayoría de los tumores del hígado son metástasis.")),
]
ids = {e["id"] for e in NUEVAS}
cat["estructuras"] = [e for e in cat["estructuras"] if e["id"] not in ids] + NUEVAS
fids = {f["id"] for f in FUENTES_CAT}
cat["fuentes"] = [f for f in cat["fuentes"] if f["id"] not in fids] + FUENTES_CAT
open(ruta_est, "w").write(json.dumps(cat, ensure_ascii=False, indent=2) + "\n")

# ---------- Glosario ----------
glos = json.load(open(ruta_glos))
FUENTES_GLOS = [
    F("nci-diccionario-metastasis", "cdc-nih", "Instituto Nacional del Cáncer (NCI), NIH. Diccionario de cáncer del NCI: metástasis (sin fecha de publicación)", 2026,
      "https://www.cancer.gov/espanol/publicaciones/diccionarios/diccionario-cancer/def/metastasis"),
    F("nci-diccionario-carcinoma-in-situ", "cdc-nih", "Instituto Nacional del Cáncer (NCI), NIH. Diccionario de cáncer del NCI: carcinoma in situ (sin fecha de publicación)", 2026,
      "https://www.cancer.gov/espanol/publicaciones/diccionario?cdrid=46488"),
    F("nci-diccionario-ganglio", "cdc-nih", "Instituto Nacional del Cáncer (NCI), NIH. Diccionario de cáncer del NCI: ganglio linfático (sin fecha de publicación)", 2026,
      "https://www.cancer.gov/espanol/publicaciones/diccionario?CdrID=45762"),
    F("nci-diccionario-displasia", "cdc-nih", "National Cancer Institute (NCI), NIH. NCI Dictionary of Cancer Terms: dysplasia (sin fecha de publicación)", 2026,
      "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/dysplasia"),
]


def T(id, termino, variantes, definicion, *frs):
    assert len(definicion.split()) <= 25, (id, len(definicion.split()))
    return dict(id=id, termino=termino, variantes=variantes, definicion=definicion, citas=[C("definicion", *f) for f in frs])


TERMINOS = [
    T("metastasis", "metástasis", ["metástasis cancerosa"], "Diseminación de células cancerosas desde el lugar donde se formó el cáncer hasta otra parte del cuerpo.",
      ("nci-diccionario-metastasis", "Definición", "Diseminación de células cancerosas desde el lugar donde se formó el cáncer por primera vez hasta otra parte del cuerpo.")),
    T("carcinoma-in-situ", "carcinoma in situ", ["estadio 0"], "Células anormales, parecidas a las cancerosas, que están solo donde se formaron y todavía no se diseminaron al tejido cercano.",
      ("nci-diccionario-carcinoma-in-situ", "Definición", "Afección por la que se encuentran células anormales, que parecen células cancerosas, al microscopio solo en el lugar donde se formaron y que todavía no se diseminaron al tejido cercano.")),
    T("ganglio-linfatico", "ganglio linfático", ["ganglios linfáticos", "ganglios"], "Estructura que filtra lo que transporta la linfa y contiene glóbulos blancos que ayudan a combatir infecciones y enfermedades.",
      ("nci-diccionario-ganglio", "Definición", "Los ganglios linfáticos filtran las sustancias que el líquido linfático transporta y contienen linfocitos (glóbulos blancos) que ayudan a combatir infecciones y enfermedades.")),
    T("displasia", "displasia", ["displasias"], "Presencia de células anormales en un tejido u órgano. No es cáncer, pero a veces puede convertirse en cáncer.",
      ("nci-diccionario-displasia", "Definición", "A term used to describe the presence of abnormal cells within a tissue or organ.", "Término que describe la presencia de células anormales en un tejido u órgano."),
      ("nci-diccionario-displasia", "Definición", "Dysplasia is not cancer, but it may sometimes become cancer.", "La displasia no es cáncer, pero a veces puede convertirse en cáncer.")),
]
tids = {t["id"] for t in TERMINOS}
glos["terminos"] = [t for t in glos["terminos"] if t["id"] not in tids] + TERMINOS
gids = {f["id"] for f in FUENTES_GLOS}
glos["fuentes"] = [f for f in glos["fuentes"] if f["id"] not in gids] + FUENTES_GLOS
open(ruta_glos, "w").write(json.dumps(glos, ensure_ascii=False, indent=2) + "\n")
print(f"{len(ETAPAS)} etapas, {len(NARRACIONES)} narraciones, {len(PREGUNTAS)} preguntas; {len(NUEVAS)} estructuras; {len(TERMINOS)} términos")
print({n["id"]: n["subtitulos"][-1]["hasta"] for n in NARRACIONES})
