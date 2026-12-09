"""Bienvenida de cada enfermedad y narraciones en tono amigable (cambios pedidos tras T-76).

Escribe `presentacion` (qué es, para imaginarla, subtítulos de la voz de bienvenida y citas) y reescribe el texto
de las narraciones con un tono más cercano, sin cambiar ningún dato. Solo usa fragmentos leídos en las fuentes
(los mismos que ya respaldan las etapas, más dos de la página «¿Qué es la diabetes?» del NIDDK y uno del NHLBI).
Ninguna cita queda verificada. Después hay que regenerar las voces (herramientas/voces/generar-voces.py).

Uso: python3 herramientas/sesion/presentaciones.py public/datos/enfermedades
"""
import json, sys
from pathlib import Path

HOY = "2026-12-09"
C = lambda fuente, ubicacion, fragmento, traduccion=None: {k: v for k, v in dict(campo="presentacion", fuente=fuente, ubicacion=ubicacion, fragmento=fragmento, traduccion=traduccion, verificada=False).items() if v is not None}
palabras = lambda t: len(t.split())

P = {
  "aterosclerosis-iam": dict(
    queEs="La aterosclerosis aparece cuando una sustancia pegajosa, la placa, hecha de grasa, colesterol, calcio y otras sustancias, se acumula por dentro de las arterias. Empieza a formarse en la infancia, empeora con la edad y muchas veces no se nota hasta causar un problema grave.",
    paraImaginar="Imagina una manguera a la que, por dentro, se le pega barro poco a poco: el paso del agua se hace cada vez más estrecho.",
    voz=["¡Hola! Hoy vas a viajar por dentro del cuerpo para conocer la aterosclerosis.",
         "Es una placa pegajosa, de grasa, colesterol y calcio, que se acumula por dentro de las arterias.",
         "Empieza en la infancia y crece muy despacio, sin que se note.",
         "¿Listo? ¡Vamos a ver qué pasa!"],
    citas=[C("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "La aterosclerosis es una enfermedad común que aparece cuando una sustancia pegajosa llamada placa se acumula en las arterias"),
           C("nhlbi-aterosclerosis", "Definición emergente del término «placa»", "Sustancia compuesta de grasa, colesterol, calcio y otras sustancias que se acumula y endurece en las arterias"),
           C("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "La placa suele comenzar a formarse durante la infancia y empeora con la edad."),
           C("nhlbi-aterosclerosis", "Sección «¿Qué es la aterosclerosis?»", "Cuando la placa se acumula, las arterias se estrechan."),
           C("nhlbi-aterosclerosis-sintomas", "Sección inicial", "Algunas personas pueden no notar los síntomas hasta que la acumulación de placa causa problemas graves.")]),
  "cancer-pulmon": dict(
    queEs="El cáncer de pulmón empieza cuando células de las vías respiratorias acumulan cambios en sus genes y, paso a paso, se vuelven anormales. Forman un tumor, y algunas células pueden viajar por la sangre y la linfa. Al principio casi nunca se nota.",
    paraImaginar="Imagina una fotocopia de una fotocopia: cada copia suma un pequeño error, hasta que la célula ya no sigue sus reglas.",
    voz=["¡Hola! Hoy vas a viajar por dentro del pulmón para conocer el cáncer de pulmón.",
         "Empieza cuando unas células de las vías respiratorias acumulan cambios en sus genes y, paso a paso, se vuelven anormales.",
         "Al principio casi nunca se nota.",
         "¿Listo? ¡Vamos a ver qué pasa!"],
    citas=[C("acs-causas-pulmon", "Sección sobre los cambios en los genes", "Normalmente los cambios en muchos genes diferentes son necesarios para que comience el cáncer de pulmón."),
           C("ishizumi-2010", "Sección 2", "Squamous cell carcinoma is thought to develop through a stepwise process where the epithelium changes from normal to hyperplasia, metaplasia, mild, moderate, and severe dysplasia and then carcinoma in situ",
             "Se piensa que el carcinoma escamoso se desarrolla en un proceso por pasos, en el que el epitelio cambia de normal a hiperplasia, metaplasia, displasia leve, moderada y grave, y luego carcinoma in situ"),
           C("nci-pdq-cpcnp", "Sección «Estadio 0 (carcinoma in situ)»", "En el estadio 0, se encuentran células anormales en el revestimiento de las vías respiratorias."),
           C("nci-pdq-cpcnp", "Pie de la imagen del estadio IVB", "células cancerosas que se diseminan desde el pulmón, a través de la sangre y el sistema linfático"),
           C("acs-sintomas-pulmon", "Sección inicial", "La mayoría del cáncer de pulmón no causa síntomas hasta que se ha propagado")]),
  "diabetes-2": dict(
    queEs="La glucosa, el azúcar de la sangre, es la principal fuente de energía del cuerpo. En la diabetes tipo 2, las células no usan bien la insulina y la glucosa sube demasiado. Si sigue alta mucho tiempo, puede dañar ojos, riñones y nervios.",
    paraImaginar="Imagina que la insulina es la llave que abre las células para que entre la glucosa. Si la cerradura falla, la glucosa se queda en la sangre.",
    voz=["¡Hola! Hoy vas a viajar por dentro del cuerpo para conocer la diabetes tipo 2.",
         "La glucosa, el azúcar de la sangre, es la energía principal del cuerpo.",
         "En la diabetes tipo 2, las células no usan bien la insulina, y la glucosa sube demasiado.",
         "¿Listo? ¡Vamos a ver qué pasa!"],
    citas=[C("niddk-que-es", "Sección «¿Qué es la diabetes?»", "La glucosa es la principal fuente de energía del cuerpo."),
           C("niddk-que-es", "Sección «¿Qué es la diabetes?»", "La insulina es una hormona producida por el páncreas que ayuda a que la glucosa entre en las células"),
           C("niddk-que-es", "Sección sobre los tipos de diabetes", "Si tiene diabetes tipo 2, las células del cuerpo no usan la insulina correctamente."),
           C("niddk-diabetes-2", "Sección «¿Qué es la diabetes tipo 2?»", "La diabetes tipo 2, el tipo más común de diabetes, es una enfermedad que ocurre cuando el nivel de glucosa en la sangre, también llamado azúcar en la sangre, es demasiado alto."),
           C("niddk-resistencia", "Sección «¿Qué causa la resistencia a la insulina y la prediabetes?»", "Sin suficiente insulina, la glucosa adicional permanece en el torrente sanguíneo en lugar de entrar a las células."),
           C("niddk-ojos", "Sección «¿Qué son las enfermedades diabéticas del ojo?»", "Si el nivel de glucosa en la sangre permanece alto por mucho tiempo, puede dañar los pequeños vasos sanguíneos en la parte posterior de los ojos."),
           C("niddk-rinones", "Sección «¿Qué causa la enfermedad de los riñones causada por la diabetes?»", "Un nivel alto de azúcar en la sangre, también conocida como glucosa en la sangre, puede dañar los vasos sanguíneos de los riñones."),
           C("niddk-neuropatia", "Sección «¿Qué causa la neuropatía diabética?»", "Con el tiempo, las concentraciones altas de glucosa en la sangre, o azúcar en la sangre, y de grasas en la sangre, pueden dañar los nervios.")]),
  "tuberculosis": dict(
    queEs="La tuberculosis la causa un microbio que pasa al aire cuando una persona enferma tose, habla o canta. Por lo general afecta los pulmones. A veces el cuerpo lo encierra y no enferma; si el microbio se multiplica, aparece la enfermedad activa.",
    paraImaginar="Imagina que el cuerpo construye una pequeña cárcel alrededor del microbio. Mientras la cárcel aguanta, no pasa nada; si cede, el microbio se multiplica.",
    voz=["¡Hola! Hoy vas a viajar por dentro del pulmón para conocer la tuberculosis.",
         "La causa un microbio que pasa al aire cuando una persona enferma tose, habla o canta.",
         "A veces el cuerpo lo encierra y no enferma. Pero si se multiplica, aparece la enfermedad.",
         "¿Listo? ¡Vamos a ver qué pasa!"],
    citas=[C("cdc-tb-activa", "Sección «Cómo se propaga»", "Los microbios de la tuberculosis se propagan al aire cuando una persona con la enfermedad de tuberculosis activa de pulmón o garganta tose, habla o canta."),
           C("cdc-tb-activa", "Sección inicial", "La enfermedad de tuberculosis generalmente afecta los pulmones, pero también puede afectar otras partes del cuerpo, como el cerebro, los riñones o la columna vertebral."),
           C("cdc-acerca-tb", "Sección inicial", "Los microbios de la tuberculosis pueden vivir en el cuerpo sin enfermarlo."),
           C("cdc-modulo-1", "p. 17, figura 1.4", "The cells form a barrier shell that keeps the bacilli contained and under control (LTBI).",
             "Las células forman una barrera que mantiene a los bacilos encerrados y bajo control (infección latente)."),
           C("cdc-tb-activa", "Sección inicial", "La enfermedad de tuberculosis activa ocurre cuando el sistema inmunitario no puede impedir que los microbios de la tuberculosis se multipliquen en el cuerpo.")]),
}

FUENTES_NUEVAS = {
  "diabetes-2": [dict(id="niddk-que-es", tipo="cdc-nih", cita="National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK), NIH. ¿Qué es la diabetes?", anio=2026,
                      url="https://www.niddk.nih.gov/health-information/informacion-de-la-salud/diabetes/informacion-general/que-es", consultada=HOY)],
}

# Narraciones con un tono más cercano. Mismos datos; «voz» solo donde hace falta leer números.
N = {
  "aterosclerosis-iam": {
    "n1": [("Mira: esta es una arteria coronaria sana.",), ("Su pared tiene tres capas, y la sangre corre sin obstáculos llevando oxígeno al músculo del corazón.",)],
    "n2": [("Hacia la segunda década de la vida aparecen las estrías grasas.",), ("Grasas y células se van juntando en la capa interna de la arteria, la íntima. Por ahora, la persona no siente nada.",)],
    "n3": [("Desde la tercera década, en algunos puntos se forma una placa cubierta por una capa fibromuscular.",), ("Año tras año crece y estrecha la arteria.",),
           ("Según el NHLBI, algunas personas no notan nada hasta que la placa causa un problema grave.", "Según el Instituto Nacional del Corazón, los Pulmones y la Sangre de Estados Unidos, algunas personas no notan nada hasta que la placa causa un problema grave.")],
    "n4": [("Puede ocurrir; no sucede en todas las personas.",), ("¡Atención! La placa se rompe y encima se forma un coágulo que tapa la arteria.",),
           ("El músculo se queda sin oxígeno, y a los 10–15 minutos ya hay cambios en sus células.", "El músculo se queda sin oxígeno, y a los diez o quince minutos ya hay cambios en sus células.")],
    "n5": [("Puede ocurrir: si la sangre no vuelve a pasar rápido, el músculo del corazón empieza a morir.",), ("Es el infarto de miocardio.",), ("La lesión avanza durante varias horas. Por eso cada minuto cuenta.",)],
    "n6": [("Puede ocurrir tras un infarto: el músculo dañado se cambia poco a poco por una cicatriz, que se completa a los 2 o 3 meses.", "Puede ocurrir tras un infarto: el músculo dañado se cambia poco a poco por una cicatriz, que se completa a los dos o tres meses."),
           ("La buena noticia: muchas personas retoman sus actividades normales en unas pocas semanas.",)],
  },
  "cancer-pulmon": {
    "n1": [("Fíjate en el revestimiento de este bronquio: las células empiezan a cambiar, paso a paso.",), ("Aparece la displasia y luego el carcinoma in situ: células anormales que todavía no invaden el tejido de al lado.",), ("Y algo curioso: muchas displasias graves desaparecen solas.",)],
    "n2": [("Ahora las células se vuelven cancerosas y forman un tumor en el pulmón.",),
           ("A veces no da ningún síntoma: una tomografía de baja dosis puede encontrarlo de 1 a 3,5 años antes.", "A veces no da ningún síntoma: una tomografía de baja dosis puede encontrarlo de uno a tres años y medio antes.")],
    "n3": [("Puede ocurrir; no sucede en todas las personas.",), ("Algunas células se sueltan y viajan por el sistema linfático hasta los ganglios del tórax.",), ("Muchas veces es ahora cuando aparecen los síntomas: tos que no se va, falta de aire o dolor en el pecho.",)],
    "n4": [("Puede ocurrir: por la sangre y el sistema linfático, las células llegan a órganos lejanos, como el encéfalo, los huesos o el hígado.",), ("Allí forman tumores nuevos del mismo tipo de cáncer: son las metástasis.",)],
  },
  "diabetes-2": {
    "n1": [("Mira estas células de los músculos, la grasa y el hígado: dejan de responder bien a la insulina.",), ("El páncreas se esfuerza y produce más insulina. Por lo general no hay síntomas.",)],
    "n2": [("Con el tiempo, el páncreas ya no da abasto y la glucosa en la sangre sube: es la prediabetes.",), ("¿Sabías que más de 8 de cada 10 personas que la tienen no lo saben?", "¿Sabías que más de ocho de cada diez personas que la tienen no lo saben?")],
    "n3": [("Ahora la glucosa queda demasiado alta: es la diabetes tipo 2.",), ("Los síntomas avanzan muy despacio y a veces ni se notan.",)],
    "n4": [("Puede ocurrir; no sucede en todas las personas.",), ("Si la glucosa sigue alta mucho tiempo, daña los vasos pequeñitos de la retina, en el fondo del ojo.",), ("Al principio no hay síntomas.",)],
    "n5": [("Puede ocurrir: la glucosa alta también daña los vasos de los riñones, que filtran peor la sangre.",), ("La mayoría de las personas no tiene síntomas.",)],
    "n6": [("Puede ocurrir: se dañan los nervios de los pies.",), ("Sin sensibilidad, una herida puede pasar sin que la persona la note, infectarse y sanar mal.",)],
  },
  "tuberculosis": {
    "n1": [("Una persona con tuberculosis activa tose, y los microbios quedan flotando en el aire.",), ("Quien los respira puede infectarse: llegan hasta los alvéolos, en lo más profundo del pulmón.",)],
    "n2": [("En 2 a 8 semanas, el sistema inmunitario rodea a los microbios y los encierra.", "En dos a ocho semanas, el sistema inmunitario rodea a los microbios y los encierra."), ("Es la tuberculosis inactiva: no hay síntomas y no se contagia.",)],
    "n3": [("Puede ocurrir; no sucede en todas las personas.",), ("Si el sistema inmunitario ya no puede contener a los microbios, se multiplican: es la enfermedad activa.",), ("Llegan la tos de semanas, la fiebre y el sudor por la noche.",)],
    "n4": [("Puede ocurrir: una zona del pulmón se deshace y deja una cavidad llena de bacterias.",), ("Al toser, salen al aire: la persona contagia más.",)],
    "n5": [("Puede ocurrir: por la sangre, los microbios llegan a otras partes del cuerpo, como el cerebro, los riñones o la columna.",), ("Por eso es tan importante el tratamiento: sin él, la tuberculosis activa puede ser mortal.",)],
  },
}


def main(carpeta: Path) -> None:
    for id_, p in P.items():
        ruta = carpeta / f"{id_}.json"
        d = json.loads(ruta.read_text(encoding="utf-8"))
        assert palabras(p["queEs"]) <= 45, (id_, palabras(p["queEs"]))
        assert palabras(p["paraImaginar"]) <= 30, (id_, palabras(p["paraImaginar"]))
        ids = {f["id"] for f in d["fuentes"]}
        d["fuentes"] += [f for f in FUENTES_NUEVAS.get(id_, []) if f["id"] not in ids]
        ids = {f["id"] for f in d["fuentes"]}
        faltan = {c["fuente"] for c in p["citas"]} - ids
        assert not faltan, (id_, faltan)
        anterior = {s["texto"]: s for s in (d.get("presentacion") or {}).get("subtitulos", [])}
        d["presentacion"] = dict(
            queEs=p["queEs"], paraImaginar=p["paraImaginar"], audio=f"audio/{id_}/bienvenida.mp3",
            subtitulos=[dict(desde=anterior.get(t, {}).get("desde", 0), hasta=anterior.get(t, {}).get("hasta", 0), texto=t) for t in p["voz"]],
            citas=p["citas"])
        for n in d["narraciones"]:
            nuevos = N[id_][n["id"]]
            assert len(nuevos) == len(n["subtitulos"]), (id_, n["id"])
            for s, nuevo in zip(n["subtitulos"], nuevos):
                s["texto"] = nuevo[0]
                if len(nuevo) > 1: s["voz"] = nuevo[1]
                else: s.pop("voz", None)
        ruta.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(id_, "· qué es:", palabras(p["queEs"]), "palabras · imaginar:", palabras(p["paraImaginar"]), "· citas:", len(p["citas"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
