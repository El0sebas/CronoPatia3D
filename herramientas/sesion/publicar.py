"""Para el responsable (RN-12), después de verificar: devuelve a la versión publicada las enfermedades en preparación
que ya tienen todas sus citas verificadas.

Mira cada enfermedad de pruebas/en-preparacion.json: si todas las citas de su JSON tienen `verificada: true`, y también
las de los términos del glosario que aparecen en sus etapas, la pasa a public/datos/indice.json. Las que tienen
citas sin verificar se quedan donde están, y el script dice cuántas les faltan. No marca nada como verificado.
Después corre `npx vitest run` (la prueba de datos reales revisa la versión publicada) y sube el cambio en un commit tuyo.

Uso: python3 herramientas/sesion/publicar.py [--probar]
"""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
INDICE = RAIZ / "public/datos/indice.json"
PREPARACION = RAIZ / "pruebas/en-preparacion.json"
GLOSARIO = RAIZ / "public/datos/glosario.json"


def citas(nodo):
    if isinstance(nodo, dict):
        if "fragmento" in nodo and "verificada" in nodo:
            yield nodo
        for v in nodo.values():
            yield from citas(v)
    elif isinstance(nodo, list):
        for v in nodo:
            yield from citas(v)


def sin_verificar(entrada, glosario):
    datos = json.loads((RAIZ / "public/datos" / entrada["archivo"]).read_text(encoding="utf-8"))
    faltan = sum(not c["verificada"] for c in citas(datos))
    texto = " ".join(" ".join([e["nombre"], e["descripcion"], *e["sintomas"]]) for e in datos["etapas"]).lower()
    for t in glosario["terminos"]:
        if any(n.lower() in texto for n in [t["termino"], *t.get("variantes", [])]):
            faltan += sum(not c["verificada"] for c in t["citas"])
    return faltan


def main(probar: bool) -> int:
    indice = json.loads(INDICE.read_text(encoding="utf-8"))
    preparacion = json.loads(PREPARACION.read_text(encoding="utf-8"))
    glosario = json.loads(GLOSARIO.read_text(encoding="utf-8"))
    quedan = []
    for entrada in preparacion:
        faltan = sin_verificar(entrada, glosario)
        if faltan:
            print(f"{entrada['nombre']}: faltan {faltan} citas por verificar; sigue en preparación")
            quedan.append(entrada)
        else:
            print(f"{entrada['nombre']}: todas sus citas están verificadas; pasa a la versión publicada")
            indice = [x for x in indice if x["id"] != entrada["id"]] + [entrada]
    if not probar:
        for ruta, valor in ((INDICE, indice), (PREPARACION, quedan)):
            ruta.write_text(json.dumps(valor, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main("--probar" in sys.argv))
