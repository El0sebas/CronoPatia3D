"""T-81: contenido de diabetes tipo 2 (mínimo aceptable: cuerpo y órgano, sin nivel tejido).

Escribe el JSON de la enfermedad (fuentes, fases, etapas, diagnóstico, guion, preguntas), añade sus estructuras
al catálogo y sus términos al glosario. Fragmentos textuales de fuentes leídas; nada marcado como verificado.
Los modelos, efectos, sonidos por etapa y encuadres los completa T-82.

Uso: python3 contenido-diabetes-2.py <enfermedades/diabetes-2.json> <estructuras.json> <glosario.json>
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


NIDDK = "Instituto Nacional de la Diabetes y las Enfermedades Digestivas y Renales (NIDDK), NIH."
FUENTES = [
    F("niddk-resistencia", "cdc-nih", f"{NIDDK} Resistencia a la insulina y la prediabetes. Última revisión: mayo de 2018", 2018,
      "https://niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/que-es/resistencia-insulina-prediabetes"),
    F("cdc-resistencia", "cdc-nih", "Centros para el Control y la Prevención de Enfermedades (CDC). Acerca de la resistencia a la insulina y la diabetes tipo 2. Revisada el 26 de abril de 2024", 2024,
      "https://www.cdc.gov/diabetes/spanish/basics/diabetes-insulin-resistance.html"),
    F("cdc-prediabetes", "cdc-nih", "Centros para el Control y la Prevención de Enfermedades (CDC). Acerca de la prediabetes y la diabetes tipo 2. Revisada el 8 de mayo de 2024", 2024,
      "https://cdc.gov/diabetes-prevention/es/about-prediabetes-type-2/prediabetes-y-diabetes-tipo-2.html"),
    F("niddk-sintomas", "cdc-nih", f"{NIDDK} Síntomas y causas de la diabetes. Última revisión: noviembre de 2016", 2016,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/sintomas-causas"),
    F("niddk-diabetes-2", "cdc-nih", f"{NIDDK} Diabetes tipo 2. Última revisión: mayo de 2017", 2017,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/que-es/diabetes-tipo-2"),
    F("niddk-ojos", "cdc-nih", f"{NIDDK} Las enfermedades diabéticas del ojo. Última revisión: diciembre de 2017", 2017,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/prevenir-problemas/ojos"),
    F("nei-retinopatia", "cdc-nih", "Instituto Nacional del Ojo (NEI), NIH. ¿Qué es la retinopatía diabética? Actualización más reciente: 11 de septiembre de 2025", 2025,
      "https://nei.nih.gov/learn-about-eye-health/en-espanol/la-retinopatia-diabetica"),
    F("fong-2003", "guia", "Fong DS, Aiello L, Gardner TW, King GL, Blankenship G, Cavallerano JD, Ferris FL III, Klein R; American Diabetes Association. Diabetic retinopathy (Position Statement). Diabetes Care. 2003;26(1):226–229", 2003,
      "https://ada.silverchair.com/care/article-pdf/26/1/226/648059/dc0103000226.pdf", "10.2337/diacare.26.1.226"),
    F("niddk-rinones", "cdc-nih", f"{NIDDK} La enfermedad de los riñones causada por la diabetes. Última revisión: febrero de 2017", 2017,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/prevenir-problemas/rinones"),
    F("nkudic-2009", "cdc-nih", "National Kidney and Urologic Diseases Information Clearinghouse (NKUDIC), NIDDK, NIH. La enfermedad renal en personas con diabetes. Publicación NIH n.º 09–3925S, junio de 2009", 2009,
      "https://www.govinfo.gov/content/pkg/GOVPUB-HE20-PURL-gpo29116/pdf/GOVPUB-HE20-PURL-gpo29116.pdf"),
    F("niddk-neuropatia", "cdc-nih", f"{NIDDK} ¿Qué es la neuropatía diabética? Última revisión: febrero de 2018", 2018,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/prevenir-problemas/neuropatias-diabeticas/que-es"),
    F("niddk-periferica", "cdc-nih", f"{NIDDK} Neuropatía periférica. Última revisión: febrero de 2018", 2018,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/prevenir-problemas/neuropatias-diabeticas/periferica"),
]

# ---------- Fragmentos ----------
RES = "Sección «¿Qué es la resistencia a la insulina?»"
RESISTENCIA = ("niddk-resistencia", RES, "La resistencia a la insulina se produce cuando las células de los músculos, grasa e hígado no responden bien a la insulina y no pueden absorber la glucosa de la sangre fácilmente.")
MAS_INSULINA = ("niddk-resistencia", RES, "Como resultado, el páncreas produce más insulina para ayudar a que la glucosa entre a las células.")
SIN_SUFICIENTE = ("niddk-resistencia", "Sección «¿Qué causa la resistencia a la insulina y la prediabetes?»", "Sin suficiente insulina, la glucosa adicional permanece en el torrente sanguíneo en lugar de entrar a las células.")
CON_EL_TIEMPO_DM = ("niddk-resistencia", "Sección «¿Qué causa la resistencia a la insulina y la prediabetes?»", "Con el tiempo, una persona podría desarrollar diabetes tipo 2.")
PREDIABETES = ("niddk-resistencia", "Sección «¿Qué es la prediabetes?»", "La prediabetes significa que los niveles de glucosa en la sangre son más altos de lo normal pero no lo suficientemente altos para ser diagnosticados como diabetes.")
SIN_SINT_RES = ("niddk-resistencia", "Sección «¿Cuáles son los síntomas de la resistencia a la insulina y la prediabetes?»", "La resistencia a la insulina y la prediabetes usualmente no presentan síntomas.")
CDC_DEJAN = ("cdc-resistencia", "Sección «¿Qué es la resistencia a la insulina?», paso 3", "Con el tiempo, las células dejan de responder bien a la insulina, lo cual se conoce como resistencia.")
CDC_NO_PUEDE = ("cdc-resistencia", "Sección «¿Qué es la resistencia a la insulina?», paso 5", "Con el tiempo, el páncreas no puede mantener el ritmo y los niveles de azúcar en la sangre siguen aumentando.")
CDC_CAUSA = ("cdc-resistencia", "Puntos clave", "La resistencia a la insulina causa prediabetes y diabetes tipo 2.")
CINCO_ANIOS = ("cdc-prediabetes", "Sección inicial", "Si no toman medidas, muchas personas con prediabetes podrían tener diabetes tipo 2 dentro de los próximos 5 años.")
NO_SABEN = ("cdc-prediabetes", "Sección inicial", "más de 8 de cada 10 de ellos no saben que la tienen.")

SINT = "Sección «¿Cuáles son los síntomas de la diabetes?»"
S_SED = ("niddk-sintomas", SINT, "aumento de la sed y de las ganas de orinar")
S_APETITO = ("niddk-sintomas", SINT, "aumento del apetito")
S_FATIGA = ("niddk-sintomas", SINT, "fatiga")
S_VISION = ("niddk-sintomas", SINT, "visión borrosa")
S_PESO = ("niddk-sintomas", SINT, "pérdida de peso sin razón aparente")
DESPACIO = ("niddk-sintomas", SINT, "En cambio, los síntomas de la diabetes tipo 2 suelen progresar muy despacio, a lo largo de varios años, y pueden ser tan leves que a veces ni siquiera se notan.")
SIN_SINT_DM = ("niddk-sintomas", SINT, "Muchas personas con diabetes tipo 2 no tienen síntomas.")
SE_ENTERAN = ("niddk-sintomas", SINT, "Algunas solo se enteran de que tienen la enfermedad cuando surgen problemas de salud relacionados con la diabetes, como visión borrosa o problemas del corazón.")
DM_DEF = ("niddk-diabetes-2", "Sección «¿Qué es la diabetes tipo 2?»", "La diabetes tipo 2, el tipo más común de diabetes, es una enfermedad que ocurre cuando el nivel de glucosa en la sangre, también llamado azúcar en la sangre, es demasiado alto.")
DM_CAUSA = ("niddk-diabetes-2", "Sección «¿Qué causa la diabetes tipo 2?»", "En la diabetes tipo 2, el cuerpo no produce suficiente insulina o no la usa bien.")

OJOS_DANO = ("niddk-ojos", "Sección «¿Qué son las enfermedades diabéticas del ojo?»", "Si el nivel de glucosa en la sangre permanece alto por mucho tiempo, puede dañar los pequeños vasos sanguíneos en la parte posterior de los ojos.")
OJOS_TEMPRANA = ("niddk-ojos", "Sección «La retinopatía diabética»", "Durante la etapa temprana de la retinopatía diabética, los vasos sanguíneos pueden debilitarse, abultarse o filtrar líquido hacia la retina.")
OJOS_SIN_SINT = ("niddk-ojos", "Sección sobre los síntomas", "Con frecuencia, cuando estas enfermedades están en etapa temprana no presentan síntomas.")
NEI_DEF = ("nei-retinopatia", "Sección «¿Qué es la retinopatía diabética?»", "La retinopatía diabética es una afección del ojo que puede causar pérdida de visión y ceguera en personas con diabetes.")
NEI_RETINA = ("nei-retinopatia", "Sección «¿Qué es la retinopatía diabética?»", "Afecta los vasos sanguíneos de la retina (la capa de tejido sensible a la luz en la parte de atrás del ojo).")
NEI_SIN_SINT = ("nei-retinopatia", "Sección sobre los síntomas", "Las primeras etapas de la retinopatía diabética por lo general no presentan síntomas.")
DOS_DECADAS = ("fong-2003", "Sección inicial", "During the first two decades of disease, nearly all patients with type 1 diabetes and",
               "Durante las dos primeras décadas de la enfermedad, casi todos los pacientes con diabetes tipo 1 y")
SESENTA = ("fong-2003", "Sección inicial (continuación de la frase anterior; el signo antes de 60 % no se lee bien en el PDF)", "60% of patients with type 2 diabetes have retinopathy.",
           "60 % de los pacientes con diabetes tipo 2 tienen retinopatía.")
AL_DIAGNOSTICO = ("fong-2003", "Sección inicial", "Up to 21% of patients with type 2 diabetes have retinopathy at the time of first diagnosis of diabetes, and most develop some degree of retinopathy over time.",
                  "Hasta el 21 % de los pacientes con diabetes tipo 2 ya tienen retinopatía cuando se les diagnostica la diabetes, y la mayoría desarrolla algún grado de retinopatía con el tiempo.")

RIN_DEF = ("niddk-rinones", "Sección «¿Qué es la enfermedad de los riñones causada por la diabetes?»", "La enfermedad de los riñones significa que los riñones están dañados y no pueden filtrar la sangre como deberían.")
RIN_DANO = ("niddk-rinones", "Sección «¿Qué causa la enfermedad de los riñones causada por la diabetes?»", "Un nivel alto de azúcar en la sangre, también conocida como glucosa en la sangre, puede dañar los vasos sanguíneos de los riñones.")
RIN_SIN_SINT = ("niddk-rinones", "Sección «¿Cómo puedo saber si tengo la enfermedad de los riñones causada por la diabetes?»", "La mayoría de las personas con la enfermedad de los riñones causada por la diabetes no tienen síntomas.")
RIN_UNO_CUATRO = ("niddk-rinones", "Sección inicial", "Alrededor de uno de cada cuatro adultos con diabetes tiene la enfermedad de los riñones.")
RIN_ANIOS = ("nkudic-2009", "Sección «Curso de la enfermedad renal»", "La enfermedad renal diabética toma años en desarrollarse.")
RIN_15_25 = ("nkudic-2009", "Sección «Curso de la enfermedad renal»", "En general, el daño renal rara vez ocurre durante los primeros 10 años de padecer diabetes, y normalmente pasan entre 15 y 25 años antes de que se presente la insuficiencia renal.")
RIN_ALBUMINA = ("nkudic-2009", "Sección «Curso de la enfermedad renal»", "Con el paso de los años, en las personas que padecen la enfermedad renal, pequeñas cantidades de albúmina (una proteína de la sangre) empiezan a pasar a la orina.")

NEU_DEF = ("niddk-neuropatia", "Sección inicial", "La neuropatía diabética es un daño en los nervios causado por la diabetes.")
NEU_TIEMPO = ("niddk-neuropatia", "Sección inicial", "Si una persona tiene diabetes, su probabilidad de desarrollar daños en los nervios causados por la diabetes aumenta a medida que envejece y mientras más tiempo tenga diabetes.")
NEU_MITAD = ("niddk-neuropatia", "Sección inicial", "hasta la mitad de las personas con diabetes tienen neuropatía periférica")
NEU_PIES = ("niddk-neuropatia", "Sección inicial", "La neuropatía periférica es un daño en los nervios que generalmente afecta los pies y las piernas, y a veces afecta las manos y los brazos.")
NEU_GLUCOSA = ("niddk-neuropatia", "Sección «¿Qué causa la neuropatía diabética?»", "Con el tiempo, las concentraciones altas de glucosa en la sangre, o azúcar en la sangre, y de grasas en la sangre, pueden dañar los nervios.")
NERVIOS = ("niddk-neuropatia", "Sección inicial", "Los nervios son grupos de tejidos especiales que transportan señales entre el cerebro y otras partes del cuerpo.")
PER = "Sección «¿Cuáles son los síntomas de la neuropatía periférica?»"
P_ARDOR = ("niddk-periferica", PER, "ardor")
P_HORMIGUEO = ("niddk-periferica", PER, "hormigueo, como punzadas de \"alfileres y agujas\"")
P_ENTUME = ("niddk-periferica", PER, "entumecimiento")
P_DOLOR = ("niddk-periferica", PER, "dolor")
P_DEBIL = ("niddk-periferica", PER, "debilidad")
AMPOLLAS = ("niddk-periferica", "Sección «¿Qué problemas causa la neuropatía periférica?»", "La neuropatía periférica puede causar problemas en los pies que ocasionan ampollas y llagas.")
NO_NOTA = ("niddk-periferica", "Sección «¿Qué problemas causa la neuropatía periférica?»", "Si la neuropatía periférica hace que la persona pierda sensibilidad en los pies, es posible que no note la presión o las lesiones que resultan en ampollas y llagas.")
INFECCIONES = ("niddk-periferica", "Sección «¿Qué problemas causa la neuropatía periférica?»", "La diabetes puede hacer que estas heridas sean difíciles de curar y puede aumentar la probabilidad de que se presenten infecciones.")
PERDIDA = ("niddk-periferica", "Sección «¿Qué problemas causa la neuropatía periférica?»", "Estas llagas e infecciones pueden ocasionar la pérdida de un dedo del pie, de todo el pie o de una parte de la pierna.")

# ---------- Enfermedad ----------
V = lambda valor, unidad: dict(valor=valor, unidad=unidad)
FASES = [
    dict(id="antes", nombre="Antes de la diabetes", unidad="anio", duracion=10, velocidades=[V(3, "mes"), V(1, "anio")], velocidadInicial=V(1, "anio")),
    dict(id="con-diabetes", nombre="Con diabetes", unidad="anio", duracion=25, velocidades=[V(3, "mes"), V(1, "anio"), V(2, "anio")], velocidadInicial=V(1, "anio")),
]


def etapa(id, fase, inicio, fin, nombre, texto, texto_rango, lista_sintomas, nivel, es_condicional, estructuras, sonoro, **cs):
    """Los argumentos con nombre (descripcion=…, tiempos=…) son las citas de cada campo."""
    return dict(id=id, fase=fase, inicio=inicio, fin=fin, nombre=nombre, descripcion=texto, rango=texto_rango, sintomas=lista_sintomas,
                nivelSintomas=nivel, condicional=es_condicional, estructuras=estructuras, estadoVisual={}, estadoSonoro=sonoro, citas=citas(**cs))


SANO = {"latido.ritmo": 70, "respiracion.ritmo": 14}
ETAPAS = [
    etapa("resistencia-insulina", "antes", 0, 4, "Resistencia a la insulina",
          "Las células de los músculos, la grasa y el hígado dejan de responder bien a la insulina y les cuesta absorber la glucosa de la sangre. "
          "El páncreas compensa produciendo más insulina, así que la glucosa todavía se mantiene. Por lo general no hay síntomas.",
          "Con el tiempo: la duración varía mucho entre personas (aprox.)",
          [], "ninguno", False, ["pancreas"], SANO,
          descripcion=[RESISTENCIA, MAS_INSULINA, CDC_DEJAN, SIN_SINT_RES], tiempos=[CDC_DEJAN, CON_EL_TIEMPO_DM], rango=[CDC_DEJAN],
          sintomas=[SIN_SINT_RES], nivelSintomas=[SIN_SINT_RES], condicional=[CDC_CAUSA]),
    etapa("prediabetes", "antes", 4, 10, "Prediabetes",
          "El páncreas ya no puede mantener el ritmo: la glucosa en la sangre queda más alta de lo normal, aunque todavía no tanto como en la diabetes. "
          "Suele no dar síntomas: más de 8 de cada 10 personas con prediabetes no saben que la tienen.",
          "Años: sin cambios, muchas personas con prediabetes llegan a la diabetes tipo 2 en unos 5 años (aprox.)",
          [], "ninguno", False, ["pancreas"], SANO,
          descripcion=[CDC_NO_PUEDE, PREDIABETES, SIN_SINT_RES, NO_SABEN], tiempos=[CINCO_ANIOS], rango=[CINCO_ANIOS],
          sintomas=[SIN_SINT_RES], nivelSintomas=[SIN_SINT_RES, NO_SABEN], condicional=[CDC_CAUSA]),
    etapa("diabetes", "con-diabetes", 0, 8, "Diabetes tipo 2",
          "El cuerpo no produce suficiente insulina o no la usa bien, y la glucosa en la sangre queda demasiado alta. "
          "Los síntomas avanzan muy despacio, a lo largo de varios años, y pueden ser tan leves que no se notan: algunas personas solo se enteran cuando aparecen otros problemas de salud.",
          "Años: los síntomas avanzan muy despacio, a lo largo de varios años (aprox.)",
          ["Más sed y más ganas de orinar", "Más apetito y cansancio", "Visión borrosa", "Pérdida de peso sin razón aparente"],
          "leves", False, ["pancreas"], {"latido.ritmo": 74, "respiracion.ritmo": 14},
          descripcion=[DM_CAUSA, DM_DEF, SIN_SUFICIENTE, DESPACIO, SE_ENTERAN], tiempos=[DESPACIO], rango=[DESPACIO],
          sintomas=[S_SED, S_APETITO, S_FATIGA, S_VISION, S_PESO], nivelSintomas=[DESPACIO, SIN_SINT_DM], condicional=[CON_EL_TIEMPO_DM]),
    etapa("retinopatia", "con-diabetes", 8, 13, "Daño en los ojos",
          "Puede ocurrir: si la glucosa sigue alta mucho tiempo, daña los vasos sanguíneos pequeños de la retina, en el fondo del ojo. "
          "Al principio se debilitan, se abultan o filtran líquido, y no hay síntomas; con los años puede perderse visión.",
          "Años a décadas: en las dos primeras décadas, alrededor del 60 % o más de las personas con diabetes tipo 2 tienen retinopatía (aprox.)",
          ["Al principio, ningún síntoma", "Más adelante, visión borrosa o pérdida de visión"],
          "leves", True, ["retinas"], {"latido.ritmo": 74, "respiracion.ritmo": 14},
          descripcion=[OJOS_DANO, NEI_RETINA, OJOS_TEMPRANA, NEI_SIN_SINT, NEI_DEF], tiempos=[DOS_DECADAS, SESENTA, AL_DIAGNOSTICO], rango=[DOS_DECADAS, SESENTA],
          sintomas=[NEI_SIN_SINT, NEI_DEF, S_VISION], nivelSintomas=[OJOS_SIN_SINT, NEI_SIN_SINT], condicional=[OJOS_DANO]),
    etapa("nefropatia", "con-diabetes", 13, 19, "Daño en los riñones",
          "Puede ocurrir: la glucosa alta daña los vasos sanguíneos de los riñones, que dejan de filtrar la sangre como deberían. "
          "Con los años, una proteína de la sangre, la albúmina, empieza a pasar a la orina. La mayoría de las personas no tiene síntomas.",
          "Décadas: rara vez en los primeros 10 años; la falla de los riñones suele llegar entre los 15 y 25 años (aprox.)",
          [], "ninguno", True, ["rinones"], {"latido.ritmo": 76, "respiracion.ritmo": 15},
          descripcion=[RIN_DANO, RIN_DEF, RIN_ALBUMINA, RIN_SIN_SINT, RIN_UNO_CUATRO], tiempos=[RIN_ANIOS, RIN_15_25], rango=[RIN_15_25],
          sintomas=[RIN_SIN_SINT], nivelSintomas=[RIN_SIN_SINT], condicional=[RIN_UNO_CUATRO]),
    etapa("neuropatia", "con-diabetes", 19, 25, "Daño en los nervios y los pies",
          "Puede ocurrir: con el tiempo, la glucosa alta daña los nervios, sobre todo los de los pies y las piernas. "
          "Si se pierde la sensibilidad, la persona puede no notar heridas que se vuelven ampollas y llagas, sanan mal y se infectan; "
          "a veces se llega a perder un dedo, el pie o parte de la pierna.",
          "Años: es más probable cuanto más tiempo se tiene diabetes; hasta la mitad de las personas la tienen (aprox.)",
          ["Ardor, hormigueo o entumecimiento en los pies", "Dolor o debilidad en las piernas", "Ampollas y llagas que no se notan y sanan mal"],
          "graves", True, ["nervios_ciaticos", "pies", "arterias_piernas"], {"latido.ritmo": 78, "respiracion.ritmo": 15},
          descripcion=[NEU_GLUCOSA, NEU_PIES, NO_NOTA, AMPOLLAS, INFECCIONES, PERDIDA], tiempos=[NEU_TIEMPO], rango=[NEU_TIEMPO, NEU_MITAD],
          sintomas=[P_ARDOR, P_HORMIGUEO, P_ENTUME, P_DOLOR, P_DEBIL, AMPOLLAS, INFECCIONES], nivelSintomas=[PERDIDA], condicional=[NEU_MITAD]),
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
    return dict(id=id, fase=fase, momento=momento, audio=f"audio/diabetes-2/{id}.mp3", subtitulos=subs)


NARRACIONES = [
    narracion("n1", "antes", 0, [
        "Las células de los músculos, la grasa y el hígado dejan de responder bien a la insulina.",
        "El páncreas compensa produciendo más insulina. Por lo general no hay síntomas."]),
    narracion("n2", "antes", 4, [
        "Con el tiempo, el páncreas no puede mantener el ritmo y la glucosa en la sangre sube: es la prediabetes.",
        "Más de 8 de cada 10 personas que la tienen no lo saben."]),
    narracion("n3", "con-diabetes", 0, [
        "La glucosa queda demasiado alta: es la diabetes tipo 2.",
        "Los síntomas avanzan muy despacio y a veces ni se notan."]),
    narracion("n4", "con-diabetes", 8, [
        "Puede ocurrir; no sucede en todas las personas.",
        "Si la glucosa sigue alta mucho tiempo, daña los vasos pequeños de la retina, en el fondo del ojo.",
        "Al principio no hay síntomas."]),
    narracion("n5", "con-diabetes", 13, [
        "Puede ocurrir: la glucosa alta daña también los vasos de los riñones, que filtran peor la sangre.",
        "La mayoría de las personas no tiene síntomas."]),
    narracion("n6", "con-diabetes", 19, [
        "Puede ocurrir: se dañan los nervios de los pies.",
        "Sin sensibilidad, una herida puede pasar inadvertida, infectarse y sanar mal."]),
]
for n in NARRACIONES:
    assert n["subtitulos"][-1]["hasta"] <= 30, (n["id"], n["subtitulos"][-1]["hasta"])


def P(id, etapa_id, enunciado, opciones, explicacion, *frs):
    assert len(explicacion.split()) <= 30, (id, len(explicacion.split()))
    return dict(id=id, etapa=etapa_id, enunciado=enunciado, opciones=opciones, correcta=0, explicacion=explicacion,
                citas=[C("correcta", *f) for f in frs] + [C("explicacion", *f) for f in frs])


PREGUNTAS = [
    P("p1", "prediabetes", "La glucosa empieza a subir un poco. ¿Qué crees que nota la persona?",
      ["Por lo general, nada", "Mucho dolor", "Fiebre"],
      "La prediabetes usualmente no presenta síntomas: más de 8 de cada 10 personas que la tienen no lo saben.", SIN_SINT_RES, NO_SABEN),
    P("p2", "retinopatia", "Si la glucosa sigue alta durante años, ¿qué crees que se daña en los ojos?",
      ["Los vasos sanguíneos pequeños de la retina", "Las pestañas", "Nada"],
      "La glucosa alta por mucho tiempo puede dañar los vasos sanguíneos pequeños del fondo del ojo, en la retina.", OJOS_DANO, NEI_RETINA),
    P("p3", "neuropatia", "Si los nervios de los pies pierden sensibilidad, ¿qué crees que puede pasar con una herida?",
      ["Puede pasar inadvertida e infectarse", "Duele más que antes", "Sana más rápido"],
      "Sin sensibilidad, la persona puede no notar lesiones que se vuelven ampollas y llagas; la diabetes las hace difíciles de curar.", NO_NOTA, INFECCIONES),
]

M = "modelos/diabetes-2/"
enfermedad = dict(
    id="diabetes-2",
    nombre="Diabetes tipo 2",
    estructuras=["pancreas", "retinas", "rinones", "nervios_ciaticos", "pies", "arterias_piernas"],
    diagnostico=dict(fase="con-diabetes", desde=0, hasta=10, citas=[C("diagnostico", *DESPACIO), C("diagnostico", *SE_ENTERAN), C("diagnostico", *AL_DIAGNOSTICO)]),
    niveles=[  # provisional: T-82 pone los modelos reales y los encuadres
        dict(id="cuerpo", modelos=[M + f"cuerpo-{c}.glb" for c in ("piel", "musculos", "esqueleto", "organos", "vasos")],
             camara=dict(posicion=[0, 1.0, 2.6], objetivo=[0, 0.98, 0]), capasIniciales=["piel", "esqueleto", "organos", "vasos"], etapas=[], ambiente=["latido"]),
        dict(id="organo", modelos=[M + "organo.glb"], camara=dict(posicion=[0.1, 1.1, 0.45], objetivo=[0.02, 1.08, 0]),
             capasIniciales=["piel", "organos", "vasos"], etapas=[], ambiente=["latido"]),
    ],
    efectos=[],
    sonidos=[dict(id="latido", tipo="latido", parametros=dict(ritmo=70, volumen=0.4)),
             dict(id="respiracion", tipo="respiracion", parametros=dict(ritmo=14, volumen=0.2))],
    fases=FASES, etapas=ETAPAS, narraciones=NARRACIONES, preguntas=PREGUNTAS, eventosSonoros=[], fuentes=FUENTES,
)
open(ruta_enf, "w").write(json.dumps(enfermedad, ensure_ascii=False, indent=2) + "\n")

# ---------- Catálogo ----------
cat = json.load(open(ruta_est))
FUENTES_CAT = [
    F("seer-pancreas", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Anatomy of the Pancreas & Duodenum (sin fecha de publicación)", 2026, "https://www.training.seer.cancer.gov/biliary/anatomy"),
    F("seer-rinones", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Kidneys (sin fecha de publicación)", 2026, "https://training.seer.cancer.gov/anatomy/urinary/components/kidney.html"),
    F("nei-retinopatia", "cdc-nih", "Instituto Nacional del Ojo (NEI), NIH. ¿Qué es la retinopatía diabética? Actualización más reciente: 11 de septiembre de 2025", 2025, "https://nei.nih.gov/learn-about-eye-health/en-espanol/la-retinopatia-diabetica"),
    F("niddk-neuropatia", "cdc-nih", f"{NIDDK} ¿Qué es la neuropatía diabética? Última revisión: febrero de 2018", 2018,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/prevenir-problemas/neuropatias-diabeticas/que-es"),
    F("seer-apendicular", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Appendicular Skeleton (126 bones) (sin fecha de publicación)", 2026, "https://www.training.seer.cancer.gov/anatomy/skeletal/divisions/appendicular.html"),
    F("seer-vasos-catalogo", "cdc-nih", "National Cancer Institute (NCI), NIH. SEER Training Modules: Classification & Structure of Blood Vessels (sin fecha de publicación)", 2026, "https://training.seer.cancer.gov/anatomy/cardiovascular/blood/classification.html"),
]


def E(id, original, nombre, capa, descripcion, *frs):
    assert len(descripcion.split()) <= 30, (id, len(descripcion.split()))
    return dict(id=id, nombreOriginal=original, nombre=nombre, capa=capa, descripcion=descripcion, citas=[C("descripcion", *f) for f in frs])


NUEVAS = [
    E("pancreas", "Pancreas", "Páncreas", "organos",
      "Órgano detrás del estómago con dos funciones: produce insulina y otras hormonas, y jugos para la digestión.",
      ("seer-pancreas", "Sección «Pancreas»", "The pancreas has two functional components: endocrine, to produce insulin and other hormones, and exocrine, to produce pancreatic juices for digestion.",
       "El páncreas tiene dos componentes: el endocrino, que produce insulina y otras hormonas, y el exocrino, que produce jugos pancreáticos para la digestión."),
      ("seer-pancreas", "Sección «Pancreas»", "The pancreas is in direct contact with the stomach, duodenum, spleen, and major vessels of the abdomen.",
       "El páncreas está en contacto directo con el estómago, el duodeno, el bazo y los grandes vasos del abdomen.")),
    E("rinones", "Kidney", "Riñones", "organos",
      "Dos órganos a los lados de la columna que filtran la sangre y eliminan los desechos en la orina; cada uno tiene más de un millón de nefronas.",
      ("seer-rinones", "Sección «Kidneys»", "The kidneys are the organs that filter the blood, remove the wastes, and excrete the wastes in the urine.",
       "Los riñones son los órganos que filtran la sangre, retiran los desechos y los eliminan en la orina."),
      ("seer-rinones", "Sección «Kidneys»", "The paired kidneys are located between the twelfth thoracic and third lumbar vertebrae, one on each side of the vertebral column.",
       "Los dos riñones están entre la duodécima vértebra torácica y la tercera lumbar, uno a cada lado de la columna vertebral."),
      ("seer-rinones", "Sección «Kidneys»", "Each kidney contains over a million functional units, called nephrons, in the parenchyma (cortex and medulla).",
       "Cada riñón contiene más de un millón de unidades funcionales, llamadas nefronas, en el parénquima (corteza y médula).")),
    E("retinas", "Retina", "Retinas", "organos",
      "La capa de tejido sensible a la luz en la parte de atrás del ojo, con vasos sanguíneos muy pequeños.",
      ("nei-retinopatia", "Sección «¿Qué es la retinopatía diabética?»", "Afecta los vasos sanguíneos de la retina (la capa de tejido sensible a la luz en la parte de atrás del ojo).")),
    E("nervios_ciaticos", "Sciatic nerve", "Nervios de las piernas", "vasos",
      "Los nervios llevan señales entre el cerebro y el resto del cuerpo; estos recorren las piernas hasta los pies.",
      ("niddk-neuropatia", "Sección inicial", "Los nervios son grupos de tejidos especiales que transportan señales entre el cerebro y otras partes del cuerpo.")),
    E("pies", "Foot bones", "Pies", "esqueleto",
      "Cada pie tiene huesos del tarso, metatarsianos y falanges (los dedos).",
      ("seer-apendicular", "Sección «Lower Extremity»", "Tarsals (14)", "Tarsos (14)"),
      ("seer-apendicular", "Sección «Lower Extremity»", "Metatarsals (10)", "Metatarsianos (10)"),
      ("seer-apendicular", "Sección «Lower Extremity»", "Phalanges (28)", "Falanges (28)")),
    E("arterias_piernas", "Femoral artery", "Arterias de las piernas", "vasos",
      "Arterias que llevan la sangre desde el corazón hacia las piernas y los pies.",
      ("seer-vasos-catalogo", "Sección «Arteries»", "Arteries carry blood away from the heart.", "Las arterias llevan la sangre desde el corazón.")),
]
ids = {e["id"] for e in NUEVAS}
cat["estructuras"] = [e for e in cat["estructuras"] if e["id"] not in ids] + NUEVAS
fids = {f["id"] for f in FUENTES_CAT}
cat["fuentes"] = [f for f in cat["fuentes"] if f["id"] not in fids] + FUENTES_CAT
open(ruta_est, "w").write(json.dumps(cat, ensure_ascii=False, indent=2) + "\n")

# ---------- Glosario ----------
glos = json.load(open(ruta_glos))
FUENTES_GLOS = [
    F("niddk-informacion-general", "cdc-nih", f"{NIDDK} Información general sobre la diabetes (sin fecha visible)", 2026,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/ver-todo-contenido"),
    F("niddk-diccionario-resistencia", "cdc-nih", f"{NIDDK} Diccionario: resistencia a la insulina (sin fecha visible)", 2026,
      "https://www.niddk.nih.gov/Spanish-Dictionary/r/resistencia-a-la-insulina"),
    F("niddk-resistencia", "cdc-nih", f"{NIDDK} Resistencia a la insulina y la prediabetes. Última revisión: mayo de 2018", 2018,
      "https://niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/que-es/resistencia-insulina-prediabetes"),
    F("nei-retinopatia", "cdc-nih", "Instituto Nacional del Ojo (NEI), NIH. ¿Qué es la retinopatía diabética? Actualización más reciente: 11 de septiembre de 2025", 2025,
      "https://nei.nih.gov/learn-about-eye-health/en-espanol/la-retinopatia-diabetica"),
    F("niddk-neuropatia", "cdc-nih", f"{NIDDK} ¿Qué es la neuropatía diabética? Última revisión: febrero de 2018", 2018,
      "https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/prevenir-problemas/neuropatias-diabeticas/que-es"),
]


def T(id, termino, variantes, definicion, *frs):
    assert len(definicion.split()) <= 25, (id, len(definicion.split()))
    return dict(id=id, termino=termino, variantes=variantes, definicion=definicion, citas=[C("definicion", *f) for f in frs])


TERMINOS = [
    T("insulina", "insulina", [], "Hormona que produce el páncreas y que ayuda a que la glucosa entre en las células para usarla como energía.",
      ("niddk-informacion-general", "Sección «¿Qué es la diabetes?»", "La insulina es una hormona producida por el páncreas que ayuda a que la glucosa entre en las células para ser utilizada como energía.")),
    T("glucosa", "glucosa", ["azúcar en la sangre"], "La principal fuente de energía del cuerpo; en la sangre también se llama azúcar en la sangre.",
      ("niddk-informacion-general", "Sección «¿Qué es la diabetes?»", "La glucosa es la principal fuente de energía del cuerpo.")),
    T("resistencia-a-la-insulina", "resistencia a la insulina", [], "Afección en la que el cuerpo produce insulina pero no la usa de manera eficaz.",
      ("niddk-diccionario-resistencia", "Definición", "Afección en la que el cuerpo produce insulina pero no la usa de manera eficaz.")),
    T("prediabetes", "prediabetes", [], "Glucosa en la sangre más alta de lo normal, pero no tanto como para diagnosticar diabetes.",
      ("niddk-resistencia", "Sección «¿Qué es la prediabetes?»", "La prediabetes significa que los niveles de glucosa en la sangre son más altos de lo normal pero no lo suficientemente altos para ser diagnosticados como diabetes.")),
    T("retinopatia-diabetica", "retinopatía diabética", ["retinopatía"], "Afección del ojo por la diabetes que daña los vasos sanguíneos de la retina y puede causar pérdida de visión.",
      ("nei-retinopatia", "Sección «¿Qué es la retinopatía diabética?»", "La retinopatía diabética es una afección del ojo que puede causar pérdida de visión y ceguera en personas con diabetes."),
      ("nei-retinopatia", "Sección «¿Qué es la retinopatía diabética?»", "Afecta los vasos sanguíneos de la retina (la capa de tejido sensible a la luz en la parte de atrás del ojo).")),
    T("neuropatia-diabetica", "neuropatía diabética", ["neuropatía"], "Daño en los nervios causado por la diabetes.",
      ("niddk-neuropatia", "Sección inicial", "La neuropatía diabética es un daño en los nervios causado por la diabetes.")),
]
tids = {t["id"] for t in TERMINOS}
glos["terminos"] = [t for t in glos["terminos"] if t["id"] not in tids] + TERMINOS
gids = {f["id"] for f in FUENTES_GLOS}
glos["fuentes"] = [f for f in glos["fuentes"] if f["id"] not in gids] + FUENTES_GLOS
open(ruta_glos, "w").write(json.dumps(glos, ensure_ascii=False, indent=2) + "\n")
print(f"{len(ETAPAS)} etapas, {len(NARRACIONES)} narraciones, {len(PREGUNTAS)} preguntas; {len(NUEVAS)} estructuras; {len(TERMINOS)} términos")
print({n["id"]: n["subtitulos"][-1]["hasta"] for n in NARRACIONES})
