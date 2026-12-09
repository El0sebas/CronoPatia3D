"""T-68: guion de aterosclerosis. Los tiempos de los subtítulos son estimados; T-73 los reemplaza con los del audio."""
import json, sys
ruta = sys.argv[1]
d = json.load(open(ruta))
PALABRAS_POR_SEGUNDO = 2.5
def narracion(id, fase, momento, segmentos):
    t, subs = 0.0, []
    for s in segmentos:
        texto, voz = (s, None) if isinstance(s, str) else s
        dur = round(len((voz or texto).split()) / PALABRAS_POR_SEGUNDO, 2)
        sub = dict(desde=round(t, 2), hasta=round(t + dur, 2), texto=texto)
        if voz: sub["voz"] = voz
        subs.append(sub); t += dur + 0.25
    return dict(id=id, fase=fase, momento=momento, audio=f"audio/aterosclerosis-iam/{id}.mp3", subtitulos=subs)
d["narraciones"] = [
  narracion("n1", "cronica", 0, [
    "Esta es una arteria coronaria sana.",
    "Su pared tiene tres capas, y la sangre pasa sin obstáculos llevando oxígeno al músculo del corazón."]),
  narracion("n2", "cronica", 10, [
    "Aproximadamente en la segunda década aparecen las estrías grasas.",
    "Grasas y células se acumulan en la capa interna de la arteria, la íntima. Todavía no producen síntomas."]),
  narracion("n3", "cronica", 20, [
    "Desde la tercera década, en algunos puntos se forma una placa cubierta por una capa fibromuscular.",
    "Con los años crece y estrecha la arteria.",
    ("Según el NHLBI, algunas personas no notan nada hasta que la placa causa un problema grave.",
     "Según el Instituto Nacional del Corazón, los Pulmones y la Sangre de Estados Unidos, algunas personas no notan nada hasta que la placa causa un problema grave.")]),
  narracion("n4", "aguda", 0, [
    "Puede ocurrir; no sucede en todas las personas.",
    "La placa se rompe y sobre ella se forma un coágulo que bloquea la arteria.",
    ("El músculo deja de recibir oxígeno, y a los 10–15 minutos ya hay cambios en sus células.",
     "El músculo deja de recibir oxígeno, y a los diez o quince minutos ya hay cambios en sus células.")]),
  narracion("n5", "aguda", 15, [
    "Puede ocurrir: si el flujo de sangre no se restablece con rapidez, el músculo del corazón empieza a morir.",
    ("Es el infarto de miocardio.", "Es el infarto de miocardio."),
    "La lesión avanza durante varias horas. Por eso cada minuto cuenta."]),
  narracion("n6", "recuperacion", 0, [
    ("Puede ocurrir tras un infarto: el músculo dañado se reemplaza poco a poco por una cicatriz, que se completa a los 2 o 3 meses.",
     "Puede ocurrir tras un infarto: el músculo dañado se reemplaza poco a poco por una cicatriz, que se completa a los dos o tres meses."),
    "Muchas personas retoman sus actividades normales en unas pocas semanas."]),
]
for n in d["narraciones"]:
    s = n["subtitulos"][-1]["hasta"]
    assert s <= 30, (n["id"], s)
open(ruta, "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
print({n["id"]: n["subtitulos"][-1]["hasta"] for n in d["narraciones"]})
