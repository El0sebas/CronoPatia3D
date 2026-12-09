"""Voces de las escenas «En su día a día» y del final del viaje (cambios pedidos tras T-76).

Por cada etapa con síntomas, la voz lee el síntoma principal tal como está en el JSON (verificado por el
responsable), con una entrada que no añade datos: «En su día a día: <síntoma>.». Las etapas sin síntomas
comparten una frase: «Por ahora, la persona hace su vida normal y no nota nada.» (es lo que dice su nivel de
síntomas). Al final del viaje, una despedida sin datos médicos. Misma voz alegre que las narraciones.

La regla del síntoma principal es la misma de src/interfaz/vida-diaria.ts: el primero que no empiece por
«Al principio» ni por «Síntomas según».

Uso: python3 herramientas/voces/generar-vida-diaria.py public/datos/enfermedades/<id>.json public/audio/<id>/
"""
import importlib.util, json, sys
from pathlib import Path

spec = importlib.util.spec_from_file_location("voces", Path(__file__).with_name("generar-voces.py"))
voces = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voces)

NADA = "Por ahora, la persona hace su vida normal y no nota nada."


def sintoma_principal(etapa: dict) -> str | None:
    for s in etapa["sintomas"]:
        if not s.startswith(("Al principio", "Síntomas según")):
            return s
    return None


def texto_de(etapa: dict) -> str:
    s = sintoma_principal(etapa)
    if etapa["nivelSintomas"] == "ninguno" or not s:
        return NADA
    return f"En su día a día: {s[0].lower() + s[1:]}."


def nombre_corto(nombre: str) -> str:
    """«la aterosclerosis», «el cáncer de pulmón», «la diabetes tipo 2»…"""
    corto = nombre.split(" e ")[0].lower()
    return ("el " if corto.startswith("cáncer") else "la ") + corto


def main() -> None:
    datos = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    carpeta = Path(sys.argv[2])
    voz = voces.PiperVoice.load(str(voces.MODELO))
    textos = {f"dia-{e['id']}": texto_de(e) for e in datos["etapas"]}
    textos["final"] = (f"¡Muy bien, llegaste al final del viaje! Ya viste cómo avanza {nombre_corto(datos['nombre'])}. "
                       "Puedes verlo otra vez, o elegir otra enfermedad.")
    for nombre, texto in textos.items():
        pcm, frecuencia = voces.sintetizar(voz, texto)
        voces.a_mp3(pcm, frecuencia, carpeta / f"{nombre}.mp3")
        print(f"{nombre}.mp3 · {voces.duracion_mp3(carpeta / f'{nombre}.mp3'):.1f} s · {texto}")


if __name__ == "__main__":
    main()
