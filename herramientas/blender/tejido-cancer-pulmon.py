"""Vista previa del bloque de pared de bronquio del nivel tejido de cáncer de pulmón, solo (para revisar formas y morphs).

En la app el bloque va dentro de organo.glb, junto al bronquio del lóbulo superior derecho (organo-cancer-pulmon.py).
Con --png <ruta> además dibuja una imagen de prueba, con las deformaciones en el valor que se pase con --valor.

Uso:
    blender -b -P tejido-cancer-pulmon.py -- <salida.glb> [--sin-draco] [--png <ruta> --valor 0..1]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import comun  # noqa: E402
import tejido_bronquial  # noqa: E402

args = comun.argumentos()
salida, draco = args[0], "--sin-draco" not in args
bpy.ops.wm.read_factory_settings(use_empty=True)
_, objetos = tejido_bronquial.construir()
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(salida), export_format="GLB", export_animations=True, export_morph=True,
    export_extras=True, export_yup=True, export_draco_mesh_compression_enable=draco,
)
print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB)")
if "--png" in args:
    valor = float(args[args.index("--valor") + 1]) if "--valor" in args else 1.0
    for o in objetos:
        if o.type == "MESH" and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = valor
    escena = bpy.context.scene
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    escena.collection.objects.link(cam)
    cam.location = (0.35, -2.6, 0.55)
    cam.rotation_euler = (math.radians(83), 0, math.radians(7))
    escena.camera = cam
    luz = bpy.data.objects.new("luz", bpy.data.lights.new("luz", "SUN"))
    escena.collection.objects.link(luz)
    luz.rotation_euler = (0.6, 0.3, 0.4)
    escena.render.engine = "BLENDER_WORKBENCH"
    escena.display.shading.color_type = "MATERIAL"
    escena.render.resolution_x, escena.render.resolution_y = 900, 600
    escena.render.filepath = args[args.index("--png") + 1]
    bpy.ops.render.render(write_still=True)
