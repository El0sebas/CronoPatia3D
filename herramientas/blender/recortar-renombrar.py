"""T-63: recorta Z-Anatomy a una lista de estructuras y renombra sus nodos al español.

Cada estructura de la lista ({"id", "nombreOriginal", "capa"}, o el catálogo estructuras.json) se copia
a una escena aparte como malla, con su `id` en español sin tildes como nombre y el nombre de Z-Anatomy
guardado en `nombreOriginal`. Exporta un GLB (o guarda un .blend) y lista los nodos que quedaron.

Uso:
    blender -b -P recortar-renombrar.py -- <Startup.blend> <lista.json> <salida.glb|.blend> [--draco] [--latido]

Con --latido, todo queda bajo un nodo vacío "latido" con el clip cíclico "latir" (un pulso de escala en el
que la fase 0 es el golpe), para que el órgano lata al ritmo del sonido.
    python recortar-renombrar.py <Startup.blend> <lista.json> <salida.glb|.blend>    (bpy de pip, sin Draco)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import comun  # noqa: E402

args = comun.argumentos()
draco = "--draco" in args
latido = "--latido" in args
entrada, lista_ruta, salida = [a for a in args if a not in ("--draco", "--latido")]

lista = comun.leer_lista(lista_ruta)
comun.abrir(entrada)
copias = comun.recortar_y_renombrar(lista)
if latido:
    from mathutils import Matrix, Vector

    escena = bpy.data.scenes[comun.ESCENA]
    puntos = [c.matrix_world @ Vector(v) for c in copias for v in c.bound_box]
    centro = sum(puntos, Vector()) / len(puntos)
    padre = bpy.data.objects.new("latido", None)
    escena.collection.objects.link(padre)
    padre.location = centro
    escena.view_layers[0].update()
    for c in copias:
        mundo = c.matrix_world.copy()
        c.parent = padre
        c.matrix_parent_inverse = Matrix.Translation(-centro)
        c.matrix_world = mundo
    padre.animation_data_create()
    padre.animation_data.action = bpy.data.actions.new("latir")
    for cuadro, escala in ((1, 1.045), (5, 1.015), (12, 1.0), (24, 1.0)):
        padre.scale = (escala,) * 3
        padre.keyframe_insert(data_path="scale", frame=cuadro)
    copias.append(padre)
if salida.endswith(".blend"):
    bpy.ops.wm.save_as_mainfile(filepath=salida)
    print(f"Guardado: {salida}")
else:
    comun.exportar(salida, copias, draco)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    for n in comun.nodos_glb(salida):
        print(f"  {n['nombre']:<32} ← {n['extras'].get('nombreOriginal', '?'):<30} capa {n['extras'].get('capa', '-')}")
