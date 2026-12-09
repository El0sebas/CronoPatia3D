"""T-63: recorta Z-Anatomy a una lista de estructuras y renombra sus nodos al español.

Cada estructura de la lista ({"id", "nombreOriginal", "capa"}, o el catálogo estructuras.json) se copia
a una escena aparte como malla, con su `id` en español sin tildes como nombre y el nombre de Z-Anatomy
guardado en `nombreOriginal`. Exporta un GLB (o guarda un .blend) y lista los nodos que quedaron.

Uso:
    blender -b -P recortar-renombrar.py -- <Startup.blend> <lista.json> <salida.glb|.blend> [--draco]
    python recortar-renombrar.py <Startup.blend> <lista.json> <salida.glb|.blend>    (bpy de pip, sin Draco)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import comun  # noqa: E402

args = comun.argumentos()
draco = "--draco" in args
entrada, lista_ruta, salida = [a for a in args if a != "--draco"]

lista = comun.leer_lista(lista_ruta)
comun.abrir(entrada)
copias = comun.recortar_y_renombrar(lista)
if salida.endswith(".blend"):
    bpy.ops.wm.save_as_mainfile(filepath=salida)
    print(f"Guardado: {salida}")
else:
    comun.exportar(salida, copias, draco)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    for n in comun.nodos_glb(salida):
        print(f"  {n['nombre']:<32} ← {n['extras'].get('nombreOriginal', '?'):<30} capa {n['extras'].get('capa', '-')}")
