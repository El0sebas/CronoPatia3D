"""Para el responsable (RN-12): pasa a los JSON las casillas que marcó con [x] en una lista de verificacion/.

Pone `verificada: true` en cada cita marcada y `false` en las que desmarcó; no toca nada más. Antes de cambiar una cita
comprueba que su fragmento sigue siendo el de la lista (si el JSON cambió después de generar la lista, avisa y no la
toca). Al final dice cuántas cambió; revisa el cambio con `git diff` y súbelo en un commit tuyo.

Uso: python3 herramientas/sesion/aplicar-verificacion.py verificacion/citas-<id>.md [...] [--probar] [--todas]
     --probar  muestra lo que cambiaría sin escribir nada
     --todas   para el responsable que ya revisó todas las citas de esas listas: las toma como marcadas sin
               editar las casillas una por una
"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
ITEM = re.compile(r"^\d+\. \[([ xX])\] .*<!-- cita (\S+) (\S+) -->$")


def main(lista: Path, probar: bool, todas: bool = False) -> int:
    lineas = lista.read_text(encoding="utf-8").splitlines()
    archivos: dict[str, dict] = {}
    cambios, avisos = 0, []
    for i, linea in enumerate(lineas):
        m = ITEM.match(linea)
        if not m: continue
        marcada, archivo, ruta = todas or m.group(1).lower() == "x", m.group(2), m.group(3)
        datos = archivos.setdefault(archivo, json.loads((RAIZ / archivo).read_text(encoding="utf-8")))
        nodo = datos
        try:
            for parte in ruta.split("."):
                nodo = nodo[int(parte)] if parte.isdigit() else nodo[parte]
        except (KeyError, IndexError):
            avisos.append(f"línea {i + 1}: la cita {ruta} ya no existe en {archivo}")
            continue
        fragmento = lineas[i + 1].removeprefix("   > ") if i + 1 < len(lineas) else ""
        if nodo["fragmento"] != fragmento:
            avisos.append(f"línea {i + 1}: el fragmento de {ruta} cambió desde que se generó la lista; vuelve a generarla")
            continue
        if bool(nodo.get("verificada")) != marcada:
            nodo["verificada"] = marcada
            cambios += 1
    for aviso in avisos: print("AVISO:", aviso)
    if not probar:
        for archivo, datos in archivos.items():
            (RAIZ / archivo).write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{'Cambiarían' if probar else 'Cambiaron'} {cambios} citas.")
    return 1 if avisos else 0


if __name__ == "__main__":
    opciones = {a for a in sys.argv[1:] if a.startswith("--")}
    listas = [Path(a) for a in sys.argv[1:] if not a.startswith("--")]
    sys.exit(max(main(l, "--probar" in opciones, "--todas" in opciones) for l in listas))
