"""T-08: prueba técnica de Z-Anatomy.

Abre Startup.blend de Z-Anatomy, toma el corazón y las arterias coronarias
(curvas: el exportador las convierte en mallas con su grosor) y exporta un
GLB comprimido con Draco.

Uso, con Blender 5.2 LTS completo (el módulo bpy de pip no trae Draco):
    blender -b -P prueba-z-anatomy.py -- <Startup.blend> <salida.glb>
"""
import os
import sys

import bpy

ESTRUCTURAS = [
    "Left ventricle", "Right ventricle", "Left atrium", "Right atrium",
    "Left coronary artery", "Right coronary artery", "Circumflex artery of heart",
]

args = sys.argv[sys.argv.index("--") + 1:]
entrada, salida = args[0], args[1]

bpy.ops.wm.open_mainfile(filepath=entrada)
faltan = [n for n in ESTRUCTURAS if n not in bpy.data.objects]
if faltan:
    sys.exit(f"No están en el archivo: {faltan}")

bpy.ops.object.select_all(action="DESELECT")
for nombre in ESTRUCTURAS:
    objeto = bpy.data.objects[nombre]
    objeto.hide_set(False)
    objeto.hide_viewport = False
    objeto.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=salida,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_draco_mesh_compression_enable=True,
)
print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB, {len(ESTRUCTURAS)} estructuras)")
