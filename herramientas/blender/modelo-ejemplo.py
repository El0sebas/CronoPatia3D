"""T-11: modelo sencillo para la enfermedad de ejemplo ficticia (pruebas).

Crea dos nodos (`nodo_a` con una deformación "crecer" y una animación no
cíclica "girar"; `nodo_b` con una animación cíclica "latir"), un camino de puntos vacíos `camino_00` a `camino_03`
(glTF no exporta curvas) y lo exporta como GLB con Draco.

Uso: blender -b -P modelo-ejemplo.py -- <salida.glb>
"""
import sys

import bpy

salida = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)

bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, location=(-1, 0, 0))
nodo_a = bpy.context.object
nodo_a.name = "nodo_a"
nodo_a.shape_key_add(name="Basis")
crecer = nodo_a.shape_key_add(name="crecer")
for v in crecer.data:
    v.co *= 1.6
nodo_a.animation_data_create()
nodo_a.animation_data.action = bpy.data.actions.new("girar")
for cuadro, angulo in ((1, 0.0), (24, 1.5708)):
    nodo_a.rotation_euler = (0, 0, angulo)
    nodo_a.keyframe_insert(data_path="rotation_euler", frame=cuadro)

bpy.ops.mesh.primitive_cube_add(size=0.8, location=(1, 0, 0))
nodo_b = bpy.context.object
nodo_b.name = "nodo_b"
nodo_b.animation_data_create()
nodo_b.animation_data.action = bpy.data.actions.new("latir")
for cuadro, escala in ((1, 1.0), (12, 1.3), (24, 1.0)):
    nodo_b.scale = (escala,) * 3
    nodo_b.keyframe_insert(data_path="scale", frame=cuadro)

for i, x in enumerate((-1.5, -0.5, 0.5, 1.5)):
    bpy.ops.object.empty_add(location=(x, 0.8, 0))
    bpy.context.object.name = f"camino_{i:02d}"

bpy.ops.export_scene.gltf(
    filepath=salida,
    export_format="GLB",
    export_animations=True,
    export_morph=True,
    export_draco_mesh_compression_enable=True,
)
print(f"GLB: {salida}")
