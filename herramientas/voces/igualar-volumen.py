"""Iguala el volumen de todas las voces (narraciones, bienvenidas, historias y despedidas) a -16 LUFS.

Las voces salen de Piper con volúmenes distintos (de -14,5 a -18,6 LUFS): al pasar de una narración a una
historia se notaba el salto. Este script mide cada MP3 y le aplica una ganancia fija (loudnorm lineal, en dos
pasadas, con pico real ≤ -1,5 dBTP): no cambia la voz ni la duración, así que los tiempos de los subtítulos siguen
valiendo. Solo toca los archivos que se alejan más de 0,5 LU del objetivo, así que se puede correr varias veces.

Uso: python3 herramientas/voces/igualar-volumen.py public/audio/<id>/*.mp3   (o sin argumentos: todas)
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path

OBJETIVO = -16.0  # LUFS integrados
PICO = -1.5  # dBTP
MARGEN = 0.5  # LU


def medir(ruta: Path) -> dict:
    salida = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(ruta), "-af", f"loudnorm=I={OBJETIVO}:TP={PICO}:LRA=20:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    return json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", salida, re.S).group(0))


def igualar(ruta: Path) -> str:
    m = medir(ruta)
    antes = float(m["input_i"])
    if abs(antes - OBJETIVO) <= MARGEN:
        return f"{ruta} · {antes:.1f} LUFS (sin cambios)"
    filtro = (f"loudnorm=I={OBJETIVO}:TP={PICO}:LRA=20:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    with tempfile.NamedTemporaryFile(suffix=".mp3", dir=ruta.parent, delete=False) as tmp:
        destino = Path(tmp.name)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ruta), "-af", filtro, "-ar", "22050", "-codec:a", "libmp3lame", "-q:a", "4", str(destino)], check=True)
    destino.replace(ruta)
    return f"{ruta} · {antes:.1f} → {float(medir(ruta)['input_i']):.1f} LUFS"


def main() -> None:
    rutas = [Path(a) for a in sys.argv[1:]] or sorted(Path(__file__).resolve().parents[2].glob("public/audio/*/*.mp3"))
    for ruta in rutas:
        print(igualar(ruta))


if __name__ == "__main__":
    main()
