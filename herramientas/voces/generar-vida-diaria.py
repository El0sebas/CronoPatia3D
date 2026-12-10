"""Voces de las historias «En su día a día» y de la despedida del final del viaje (RF-19, RF-04).

Lee public/datos/historias/<id>.json: cada etapa tiene sus frases, que solo cuentan lo que dice el panel de esa etapa
(síntomas y descripción citados, RN-10). Pide a Piper cada frase por separado con la misma voz alegre de las
narraciones, las une con 0,25 s de silencio, escribe en ese JSON `desde` y `hasta` de cada frase (la animación y
los subtítulos van con esos tiempos) y guarda `public/audio/<id>/dia-<etapa>.mp3`. Comprueba, como
generar-voces.py, que cada corte cae en un silencio del MP3 y que la historia dura 30 s o menos.
La despedida (`final.mp3`) no tiene datos médicos.

Uso: python3 herramientas/voces/generar-vida-diaria.py [id de enfermedad …] [--etapas id,id] [--sin-final]
     (sin ids: todas; con --etapas solo esas historias, para no rehacer voces ya escuchadas)
"""
import importlib.util, json, sys
from pathlib import Path

spec = importlib.util.spec_from_file_location("voces", Path(__file__).with_name("generar-voces.py"))
voces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voces)

RAIZ = Path(__file__).resolve().parents[2]
HISTORIAS = RAIZ / "public/datos/historias"


def nombre_corto(nombre: str) -> str:
    """«la aterosclerosis», «el cáncer de pulmón», «la diabetes tipo 2»…"""
    corto = nombre.split(" e ")[0].lower()
    return ("el " if corto.startswith("cáncer") else "la ") + corto


def main() -> int:
    args = sys.argv[1:]
    solo = set(args[args.index("--etapas") + 1].split(",")) if "--etapas" in args else None
    sin_final = "--sin-final" in args
    args = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or args[i - 1] != "--etapas")]
    elegidas = args or sorted(p.stem for p in HISTORIAS.glob("*.json"))
    voz = voces.PiperVoice.load(str(voces.MODELO))
    errores = 0
    for id_ in elegidas:
        archivo = HISTORIAS / f"{id_}.json"
        historias = json.loads(archivo.read_text(encoding="utf-8"))
        carpeta = RAIZ / "public/audio" / id_
        datos = json.loads((RAIZ / f"public/datos/enfermedades/{id_}.json").read_text(encoding="utf-8"))
        for etapa, historia in historias["etapas"].items():
            if solo and etapa not in solo:
                continue
            pcm, frecuencia, tiempos = voces.armar(voz, {"subtitulos": historia["frases"]})
            for frase, (desde, hasta) in zip(historia["frases"], tiempos):
                frase["desde"], frase["hasta"] = desde, hasta
            ruta = carpeta / f"dia-{etapa}.mp3"
            voces.a_mp3(pcm, frecuencia, ruta)
            dura = voces.duracion_mp3(ruta)
            avisos = voces.comprobar(ruta, tiempos)
            errores += len(avisos)
            print(f"{id_}/{ruta.name} · {dura:.1f} s{' · ' + '; '.join(avisos) if avisos else ''}")
        if sin_final:
            archivo.write_text(json.dumps(historias, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            continue
        # El viaje termina en el peor caso (condicional, RN-11): una despedida tranquila, sin celebrar.
        final = (f"Llegaste al final del viaje. Viste cómo puede avanzar {nombre_corto(datos['nombre'])} hasta su peor caso, "
                 "que no le pasa a todas las personas. Puedes verlo otra vez, o elegir otra enfermedad.")
        pcm, frecuencia = voces.sintetizar(voz, final)
        voces.a_mp3(pcm, frecuencia, carpeta / "final.mp3")
        archivo.write_text(json.dumps(historias, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
