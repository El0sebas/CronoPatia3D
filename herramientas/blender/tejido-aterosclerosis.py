"""T-71: vista previa del tramo de arteria del nivel tejido, solo (para revisar formas y morphs).

En la app el tramo va dentro de organo.glb, en su lugar sobre la arteria descendente anterior
(organo-aterosclerosis.py). Este script lo exporta aparte, a escala del modelo.

Uso:
    blender -b -P tejido-aterosclerosis.py -- <salida.glb> [--sin-draco]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import arteria  # noqa: E402
import comun  # noqa: E402

args = comun.argumentos()
salida, draco = args[0], "--sin-draco" not in args
bpy.ops.wm.read_factory_settings(use_empty=True)
arteria.construir()
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(salida), export_format="GLB", export_animations=True, export_morph=True,
    export_extras=True, export_yup=True, export_draco_mesh_compression_enable=draco,
)
print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB)")
