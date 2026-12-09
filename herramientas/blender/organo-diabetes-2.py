"""Partes que daña la diabetes tipo 2, en su lugar real, en un solo GLB (organo.glb). Mínimo aceptable: sin tejido.

  - Nodos unidos de Z-Anatomy: "pancreas", "rinones", "retinas", "nervios_ciaticos" (ciático, tibial, peroneos,
    sural y plantares) y "pies" (los huesos de los dos pies). No están en los modelos del cuerpo, para que de
    cerca no se atenúen con el resto del cuerpo.
  - "ulcera": modelo propio bajo la cabeza del primer metatarsiano del pie izquierdo, con la deformación "crecer".
  - Camino "glucosa" (puntos vacíos): del arco de la aorta por la aorta y la arteria femoral izquierda hasta el pie.
Escribe también los encuadres (coordenadas glTF, Y arriba) para el JSON.

Uso:
    blender -b -P organo-diabetes-2.py -- <Startup.blend> <salida.glb> <encuadres.json> [--sin-draco]
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

import comun  # noqa: E402

LADOS = "lr"
ORDINAL = ["first", "second", "third", "fourth", "fifth"]
PIES = [n for s in LADOS for n in (
    [f"Talus.{s}", f"Calcaneus.{s}", f"Navicular bone.{s}", f"Cuboid bone.{s}"]
    + [f"{p} cuneiform bone.{s}" for p in ("Medial", "Intermediate", "Lateral")]
    + [f"{o.capitalize()} metatarsal bone.{s}" for o in ORDINAL]
    + [f"Proximal phalanx of {o} finger of foot.{s}" for o in ORDINAL]
    + [f"Middle phalanx of {o} finger of foot.{s}" for o in ORDINAL[1:]]
    + [f"Distal phalanx of {o} finger of foot.{s}" for o in ORDINAL])]
NERVIOS = [f"{n}.{s}" for s in LADOS for n in ("Sciatic nerve", "Tibial nerve", "Common fibular nerve", "Deep fibular nerve",
                                                 "Superficial fibular nerve", "Sural nerve", "Medial plantar nerve", "Lateral plantar nerve")]
NODOS = [
    ("pancreas", "organos", ["Pancreas"]),
    ("rinones", "organos", ["Kidney.l", "Kidney.r"]),
    ("retinas", "organos", ["Retina.l", "Retina.r"]),
    ("nervios_ciaticos", "vasos", NERVIOS),
    ("pies", "esqueleto", PIES),
]
COLOR_ULCERA = (0.70, 0.16, 0.14)


def a_gltf(v):
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def unir(id, capa, nombres, escena):
    """Une las formas de varios objetos (curvas con grosor incluidas) en una malla, en coordenadas del mundo."""
    faltan = [n for n in nombres if n not in bpy.data.objects]
    if faltan:
        sys.exit(f"No están en Z-Anatomy: {faltan}")
    grafo = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for n in nombres:
        o = bpy.data.objects[n]
        malla = bpy.data.meshes.new_from_object(o.evaluated_get(grafo), depsgraph=grafo)
        malla.transform(o.matrix_world)
        bm.from_mesh(malla)
        bpy.data.meshes.remove(malla)
    malla = bpy.data.meshes.new(id)
    bm.to_mesh(malla)
    bm.free()
    malla.materials.append(comun.material_capa(capa))
    for p in malla.polygons:
        p.use_smooth = True
        p.material_index = 0
    obj = bpy.data.objects.new(id, malla)
    escena.collection.objects.link(obj)
    obj["capa"], obj["nombreOriginal"] = capa, ", ".join(nombres)
    return obj


def vertices_mundo(nombre):
    o = bpy.data.objects[nombre]
    if o.type == "MESH":
        return [o.matrix_world @ v.co for v in o.data.vertices]
    grafo = bpy.context.evaluated_depsgraph_get()
    m = o.evaluated_get(grafo).to_mesh()
    vs = [o.matrix_world @ v.co for v in m.vertices]
    o.evaluated_get(grafo).to_mesh_clear()
    return vs


def puntos_curva(nombre):
    curva = bpy.data.objects[nombre]
    tramo = max(curva.data.splines, key=lambda s: len(s.bezier_points) or len(s.points))
    pts = [p.co for p in tramo.bezier_points] if len(tramo.bezier_points) else [p.co.xyz for p in tramo.points]
    return [curva.matrix_world @ Vector(p) for p in pts]


def centro(vs):
    return sum(vs, Vector()) / len(vs)


def ulcera(sitio, escena):
    """Llaga ovalada y aplanada, con la deformación "crecer" (de casi nada a unos 2 cm de largo, tamaño visual)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * 0.010, v.co.y * 0.007, v.co.z * 0.0018 * (1 + 0.15 * math.sin(6 * v.co.x))))
    malla = bpy.data.meshes.new("ulcera")
    bm.to_mesh(malla)
    bm.free()
    m = bpy.data.materials.new("ulcera")
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*map(comun.lineal, COLOR_ULCERA), 1)
    malla.materials.append(m)
    for p in malla.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new("ulcera", malla)
    escena.collection.objects.link(obj)
    obj.location = sitio
    final = [v.co.copy() for v in malla.vertices]
    for v in malla.vertices:
        v.co = v.co * 0.05
    obj.shape_key_add(name="Basis")
    sk = obj.shape_key_add(name="crecer")
    for i, co in enumerate(final):
        sk.data[i].co = co
    obj["capa"], obj["nombreOriginal"] = "organos", comun.PROPIO + ": úlcera del pie"
    return obj


def camino(nombre, puntos, n, escena):
    largos = [0.0]
    for a, b in zip(puntos, puntos[1:]):
        largos.append(largos[-1] + (b - a).length)
    raiz = bpy.data.objects.new(nombre, None)
    escena.collection.objects.link(raiz)
    vacios = [raiz]
    for i in range(n):
        meta = largos[-1] * i / (n - 1)
        j = next(k for k in range(1, len(puntos)) if largos[k] >= meta - 1e-9)
        u = (meta - largos[j - 1]) / max(largos[j] - largos[j - 1], 1e-9)
        e = bpy.data.objects.new(f"{nombre}_{i:02d}", None)
        escena.collection.objects.link(e)
        e.parent = raiz
        e.location = puntos[j - 1].lerp(puntos[j], u)
        vacios.append(e)
    return vacios


def main():
    args = comun.argumentos()
    draco = "--sin-draco" not in args
    entrada, salida, encuadres_ruta = [a for a in args if a != "--sin-draco"]
    comun.abrir(entrada)
    escena = bpy.data.scenes.get(comun.ESCENA) or bpy.data.scenes.new(comun.ESCENA)
    nodos = {id: unir(id, capa, nombres, escena) for id, capa, nombres in NODOS}

    # Úlcera: bajo la cabeza (el extremo de delante, −Y) del primer metatarsiano izquierdo, a la altura de la planta.
    meta = vertices_mundo("First metatarsal bone.l")
    cabeza = min(meta, key=lambda v: v.y)
    planta = min(v.z for v in vertices_mundo("Calcaneus.l") + meta)
    sitio = Vector((cabeza.x, cabeza.y + 0.012, planta - 0.004))
    llaga = ulcera(sitio, escena)

    # Camino de la glucosa por la sangre: aorta → ilíaca y femoral izquierdas → poplítea → pie.
    tramo = []
    for nombre in ("Aortic arch", "Thoracic aorta", "Abdominal aorta", "Common iliac artery.l", "External iliac artery.l", "Femoral artery.l", "Popliteal artery.l"):
        pts = puntos_curva(nombre)
        if tramo and (pts[-1] - tramo[-1]).length < (pts[0] - tramo[-1]).length:
            pts = pts[::-1]
        tramo += pts
    tramo.append(sitio + Vector((0, 0.03, 0.03)))
    vacios = camino("glucosa", tramo, 60, escena)

    comun.exportar(salida, [*nodos.values(), llaga, *vacios], draco)

    def encuadre(objetivo, direccion, distancia):
        return {"posicion": a_gltf(objetivo + direccion.normalized() * distancia), "objetivo": a_gltf(objetivo)}

    pancreas = centro(vertices_mundo("Pancreas"))
    rinones = centro(vertices_mundo("Kidney.l") + vertices_mundo("Kidney.r"))
    ojo = centro(vertices_mundo("Retina.l"))
    pies = centro([v for n in PIES for v in vertices_mundo(n)])
    encuadres = {
        "organo": encuadre(pancreas, Vector((0.25, -1, 0.2)), 0.32),
        "pancreas": encuadre(pancreas, Vector((0.25, -1, 0.2)), 0.22),
        "torso": encuadre(Vector((0, 0, (pancreas.z + 1.4) / 2)), Vector((0, -1, 0)), 1.6),
        "ojo": encuadre(ojo, Vector((0.35, -1, 0.05)), 0.07),
        "rinones": encuadre(rinones, Vector((0, 1, 0.15)), 0.34),  # desde la espalda
        "pies": encuadre(pies, Vector((0.2, -1, 0.55)), 0.42),
        "ulcera": encuadre(sitio, Vector((0.35, -0.85, -0.45)), 0.2),  # de delante y de abajo, para ver la planta
    }
    json.dump(encuadres, open(encuadres_ruta, "w"), indent=2)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    print(f"  úlcera en {a_gltf(sitio)} · páncreas {a_gltf(pancreas)} · retina izq. {a_gltf(ojo)}")
    print(f"  encuadres: {json.dumps(encuadres)}")


main()
