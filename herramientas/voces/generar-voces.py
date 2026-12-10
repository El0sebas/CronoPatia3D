"""T-62: genera las narraciones de una enfermedad con Piper y escribe los tiempos de sus subtítulos.

Cada narración se arma segmento por segmento (PLAN, módulo 8): Piper lee el campo `voz` del segmento
(la forma de pronunciarlo, RN-13) o, si no tiene, su `texto`; entre segmentos van 0,25 s de silencio.
Así `desde` y `hasta` salen exactos y se escriben en el JSON. Luego ffmpeg convierte el audio a MP3
y el script comprueba que el MP3 coincide con los subtítulos (spec §13: ± 250 ms) y dura ≤ 30 s (RN-10).

Uso (desde la raíz del repositorio, con el entorno de herramientas/voces activo):
    python3 herramientas/voces/generar-voces.py <enfermedad.json> <carpeta-audio> [--solo n1,n2] [--sin-escribir]

    <carpeta-audio>  donde se guardan los MP3, p. ej. public/audio/aterosclerosis-iam/
    --solo           genera solo esas narraciones
    --sin-escribir   no cambia el JSON (solo informa los tiempos)
"""
import argparse
import importlib.util
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig

AQUI = Path(__file__).resolve().parent
MODELO = AQUI / "modelos" / "es_MX-claude-high.onnx"
_spec = importlib.util.spec_from_file_location("igualar", AQUI / "igualar-volumen.py")
IGUALAR = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(IGUALAR)
SILENCIO_ENTRE_SEGMENTOS = 0.25  # s (PLAN, módulo 8)
SILENCIO_ENTRE_FRASES = 0.15  # s, dentro de un mismo segmento: sin él las frases se pegan
DURACION_MAXIMA = 30.0  # s (RN-10)
TOLERANCIA = 0.25  # s (spec §13, CA-05)
# Voz más alegre (cambio pedido tras T-76): un poco más rápida, con más variación de entonación, y 7 % más aguda.
# rubberband sube el tono sin cambiar la duración, así que los tiempos de los subtítulos no se mueven.
RAPIDEZ = 0.9  # length_scale de Piper (< 1 = más rápido)
EXPRESION = 0.85  # noise_scale: variación de entonación
RITMO = 0.95  # noise_w_scale: variación de duración de los sonidos
TONO = 1.07


def sintetizar(voz: PiperVoice, texto: str) -> tuple[bytes, int]:
    """Audio PCM de 16 bits mono de un texto, y su frecuencia de muestreo."""
    config = SynthesisConfig(length_scale=RAPIDEZ, noise_scale=EXPRESION, noise_w_scale=RITMO, sentence_silence=SILENCIO_ENTRE_FRASES)
    trozos = list(voz.synthesize(texto, syn_config=config))
    if not trozos:
        raise ValueError(f"Piper no devolvió audio para: {texto!r}")
    return b"".join(t.audio_int16_bytes for t in trozos), trozos[0].sample_rate


def armar(voz: PiperVoice, narracion: dict) -> tuple[bytes, int, list[tuple[float, float]]]:
    """Une los segmentos con su silencio y devuelve el audio y los tiempos (desde, hasta) de cada uno."""
    audio, tiempos, frecuencia = b"", [], None
    for i, segmento in enumerate(narracion["subtitulos"]):
        pcm, f = sintetizar(voz, segmento.get("voz") or segmento["texto"])
        frecuencia = frecuencia or f
        if i:
            audio += b"\x00\x00" * round(SILENCIO_ENTRE_SEGMENTOS * frecuencia)
        desde = len(audio) / 2 / frecuencia
        audio += pcm
        tiempos.append((round(desde, 2), round(len(audio) / 2 / frecuencia, 2)))
    return audio, frecuencia, tiempos


def a_mp3(pcm: bytes, frecuencia: int, destino: Path) -> None:
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        with wave.open(tmp.name, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(frecuencia)
            w.writeframes(pcm)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-af", f"rubberband=pitch={TONO}", "-codec:a", "libmp3lame", "-q:a", "4", str(destino)],
            check=True,
        )
    IGUALAR.igualar(destino)  # todas las voces a -16 LUFS (igualar-volumen.py)


def duracion_mp3(ruta: Path) -> float:
    salida = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ruta)],
        capture_output=True, text=True, check=True,
    ).stdout
    return float(salida)


def silencios(ruta: Path) -> list[tuple[float, float]]:
    """Silencios de ≥ 0,2 s que encuentra ffmpeg en el MP3 (para comprobar los cortes entre segmentos)."""
    salida = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(ruta), "-af", "silencedetect=noise=-40dB:d=0.2", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    inicios = [float(l.split("silence_start: ")[1]) for l in salida.splitlines() if "silence_start" in l]
    finales = [float(l.split("silence_end: ")[1].split()[0]) for l in salida.splitlines() if "silence_end" in l]
    return list(zip(inicios, finales))


def comprobar(ruta: Path, tiempos: list[tuple[float, float]]) -> list[str]:
    """Avisos si el MP3 no coincide con los subtítulos o pasa de 30 s."""
    avisos = []
    total = duracion_mp3(ruta)
    if abs(total - tiempos[-1][1]) > TOLERANCIA:
        avisos.append(f"el MP3 dura {total:.2f} s y el último subtítulo termina en {tiempos[-1][1]:.2f} s")
    if total > DURACION_MAXIMA:
        avisos.append(f"dura {total:.1f} s: pasa de {DURACION_MAXIMA:.0f} s (RN-10)")
    huecos = silencios(ruta)
    for (_, hasta), (desde, _) in zip(tiempos, tiempos[1:]):
        # Cada corte entre segmentos tiene que caer dentro de un silencio real del MP3.
        if not any(a - TOLERANCIA <= hasta and desde <= b + TOLERANCIA for a, b in huecos):
            avisos.append(f"no hay silencio entre {hasta:.2f} s y {desde:.2f} s")
    return avisos


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("enfermedad", type=Path)
    p.add_argument("carpeta_audio", type=Path)
    p.add_argument("--solo", default="", help="ids de narraciones separados por comas")
    p.add_argument("--sin-escribir", action="store_true")
    a = p.parse_args()

    if not MODELO.exists():
        sys.exit(f"Falta la voz: {MODELO} (ver README, «Voces»)")
    datos = json.loads(a.enfermedad.read_text(encoding="utf-8"))
    solo = {x for x in a.solo.split(",") if x}
    todas = list(datos["narraciones"])
    if datos.get("presentacion", {}).get("subtitulos"):
        # La bienvenida (pantalla de inicio de la enfermedad) se genera igual que una narración, con id «bienvenida».
        todas.append(dict(datos["presentacion"], id="bienvenida"))
    narraciones = [n for n in todas if not solo or n["id"] in solo]
    if solo - {n["id"] for n in narraciones}:
        sys.exit(f"No existen: {sorted(solo - {n['id'] for n in narraciones})}")

    a.carpeta_audio.mkdir(parents=True, exist_ok=True)
    voz = PiperVoice.load(str(MODELO))
    problemas = 0
    for n in narraciones:
        pcm, frecuencia, tiempos = armar(voz, n)
        destino = a.carpeta_audio / Path(n["audio"]).name  # en el JSON la ruta va desde public/
        a_mp3(pcm, frecuencia, destino)
        for segmento, (desde, hasta) in zip(n["subtitulos"], tiempos):
            segmento["desde"], segmento["hasta"] = desde, hasta
        avisos = comprobar(destino, tiempos)
        problemas += len(avisos)
        tramos = ", ".join(f"{d:.2f}–{h:.2f}" for d, h in tiempos)
        print(f"{n['id']}: {destino} · {duracion_mp3(destino):.2f} s · segmentos {tramos}" + "".join(f"\n  AVISO: {x}" for x in avisos))

    if not a.sin_escribir:
        a.enfermedad.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Tiempos escritos en {a.enfermedad}")
    return 1 if problemas else 0


if __name__ == "__main__":
    sys.exit(main())
