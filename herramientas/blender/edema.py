"""Edema de las piernas: el líquido que se acumula en la parte inferior del cuerpo en la insuficiencia cardíaca.

Toma la piel del cuerpo de una enfermedad (cuerpo-piel.glb), se queda con la parte de debajo de las rodillas y la
infla hacia fuera, más cerca de los tobillos que arriba, como una capa azul translúcida. Sale en un GLB aparte
(`edema.glb`, nodo `edema`, capa piel) para el nivel cuerpo; el JSON lo muestra con un efecto de opacidad.

Uso:
    blender -b -P edema.py -- <cuerpo-piel.glb> <salida.glb> [--sin-draco]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import bmesh  # noqa: E402

import comun  # noqa: E402

RODILLA = 0.50  # m sobre el suelo: desde aquí hacia abajo
TOBILLO = 0.10
GROSOR_ARRIBA, GROSOR_TOBILLO = 0.003, 0.014  # m de hinchazón


def suave(a, b, x):
    t = min(max((x - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


def main():
    args = comun.argumentos()
    draco = "--sin-draco" not in args
    entrada, salida = [a for a in args if a != "--sin-draco"]
    escena = bpy.data.scenes.new(comun.ESCENA)
    bpy.context.window.scene = escena if bpy.context.window else escena
    with bpy.context.temp_override(scene=escena):
        bpy.ops.import_scene.gltf(filepath=entrada)
    piel = next(o for o in escena.objects if o.type == "MESH")
    bm = bmesh.new()
    bm.from_mesh(piel.data)
    bm.transform(piel.matrix_world)
    bm.normal_update()
    fuera = [f for f in bm.faces if max(v.co.z for v in f.verts) > RODILLA]
    bmesh.ops.delete(bm, geom=fuera, context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    for v in bm.verts:
        # Más hinchado abajo (tobillos) que cerca de la rodilla, y nada en el borde de arriba para que no se vea el corte.
        abajo = 1 - suave(TOBILLO, RODILLA, v.co.z)
        borde = suave(RODILLA, RODILLA - 0.06, v.co.z)
        v.co += v.normal * (GROSOR_ARRIBA + (GROSOR_TOBILLO - GROSOR_ARRIBA) * abajo) * borde
    malla = bpy.data.meshes.new("edema")
    bm.to_mesh(malla)
    bm.free()
    for p in malla.polygons:
        p.use_smooth = True
    m = bpy.data.materials.new("edema")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*map(comun.lineal, (0.55, 0.75, 1.0)), 1)
    bsdf.inputs["Alpha"].default_value = 0.55
    bsdf.inputs["Roughness"].default_value = 0.25
    m.surface_render_method = "BLENDED"
    malla.materials.append(m)
    obj = bpy.data.objects.new("edema", malla)
    escena.collection.objects.link(obj)
    obj["capa"], obj["nombreOriginal"] = "piel", comun.PROPIO + ": edema de las piernas (a partir de la piel del cuerpo)"
    for o in list(escena.objects):
        if o is not obj:
            bpy.data.objects.remove(o)
    comun.exportar(salida, [obj], draco)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB) · {len(malla.polygons)} caras")


main()
