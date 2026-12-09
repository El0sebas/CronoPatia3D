"""Corazón de aterosclerosis con todo en su lugar real, en un solo GLB (organo.glb).

  - El corazón y sus arterias (catálogo de estructuras), bajo el nodo "latido" con el clip cíclico "latir".
  - El tramo de arteria en corte del nivel tejido (arteria.py), a escala real sobre la arteria descendente
    anterior, en su tercio proximal; la arteria se corta ahí para que el tramo ocupe su lugar.
  - "zona_infarto" y "cicatriz": parches de la pared del ventrículo izquierdo alrededor de la parte media y
    distal de esa misma arteria, la zona que se queda sin sangre cuando se tapa.
Escribe también los encuadres de cámara del órgano y del tejido (en coordenadas glTF, Y arriba) para el JSON.

Uso:
    blender -b -P organo-aterosclerosis.py -- <Startup.blend> <estructuras.json> <salida.glb> <encuadres.json> [--sin-draco]
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402

import arteria  # noqa: E402
import comun  # noqa: E402

ARTERIA = "arteria_interventricular_anterior"
ORIGINAL_ARTERIA = "Anterior interventricular artery"
LUGARES_TEJIDO = [0.30 + 0.02 * i for i in range(16)]  # dónde puede ir el tramo en corte (fracción del largo); el primero que se ve desde fuera
LUGAR_INFARTO = 0.66  # centro de la zona del infarto, más abajo en la misma arteria
RADIO_INFARTO, RADIO_CICATRIZ = 0.022, 0.017  # m
LATIDO = (1.03, 1.01, 1.0, 1.0)  # escala del corazón en los cuadros 1, 5, 12 y 24 (la fase 0 es el golpe)


def a_gltf(v):
    """Blender (Z arriba) → glTF (Y arriba)."""
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def eje_de_la_arteria():
    """Puntos de la línea central de la arteria (la curva de Z-Anatomy), en coordenadas del mundo."""
    curva = bpy.data.objects[ORIGINAL_ARTERIA]
    tramo = max(curva.data.splines, key=lambda s: len(s.bezier_points) or len(s.points))
    puntos = [p.co for p in tramo.bezier_points] if len(tramo.bezier_points) else [p.co.xyz for p in tramo.points]
    puntos = [curva.matrix_world @ Vector(p) for p in puntos]
    largos = [0.0]
    for a, b in zip(puntos, puntos[1:]):
        largos.append(largos[-1] + (b - a).length)
    return puntos, largos


def en_fraccion(puntos, largos, f):
    meta = largos[-1] * f
    for i in range(1, len(puntos)):
        if largos[i] >= meta:
            u = (meta - largos[i - 1]) / max(largos[i] - largos[i - 1], 1e-9)
            return puntos[i - 1].lerp(puntos[i], u), (puntos[i] - puntos[i - 1]).normalized()
    return puntos[-1], (puntos[-1] - puntos[-2]).normalized()


def vertices_mundo(obj):
    return [obj.matrix_world @ v.co for v in obj.data.vertices]


def radio_cerca(obj, p, t):
    cerca = [v for v in vertices_mundo(obj) if abs((v - p).dot(t)) < 0.0015]
    distancias = [((v - p) - t * (v - p).dot(t)).length for v in cerca]
    return sorted(distancias)[len(distancias) // 2] if distancias else 0.0015


def cortar(obj, p, t, medio_largo, radio):
    """Quita de la arteria el trozo que ocupa el tramo en corte."""
    inv = obj.matrix_world.inverted()
    pl, tl = inv @ p, (inv.to_3x3() @ t).normalized()
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    fuera = [v for v in bm.verts if abs((v.co - pl).dot(tl)) < medio_largo and ((v.co - pl) - tl * (v.co - pl).dot(tl)).length < radio * 4]
    bmesh.ops.delete(bm, geom=fuera, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    return len(fuera)


def parche(fuente, nombre, centro, corazon, radio, separacion, color, escena):
    """Copia de las caras de la pared exterior del ventrículo cerca de `centro`, un poco por fuera."""
    bm = bmesh.new()
    bm.from_mesh(fuente.data)
    bm.transform(fuente.matrix_world)
    bm.normal_update()
    dentro = {f for f in bm.faces if (f.calc_center_median() - centro).length < radio and f.normal.dot(f.calc_center_median() - corazon) > 0}
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f not in dentro], context="FACES")
    for v in bm.verts:
        v.co += v.normal * separacion
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*map(comun.lineal, color), 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.4
    malla.materials.append(m)
    for p in malla.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(nombre, malla)
    escena.collection.objects.link(obj)
    obj["capa"], obj["nombreOriginal"] = "organos", comun.PROPIO + ": parche del ventrículo izquierdo"
    return obj, len(malla.polygons)


def lugar_visible(puntos, largos, corazon, piezas):
    """Primer lugar de la arteria que la cámara del tejido ve sin que lo tape otra parte del corazón (p. ej. la orejuela)."""
    arboles = []
    for o in piezas:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.transform(o.matrix_world)
        arboles.append(BVHTree.FromBMesh(bm))
        bm.free()
    for f in LUGARES_TEJIDO:
        p, t = en_fraccion(puntos, largos, f)
        n = (p - corazon) - t * (p - corazon).dot(t)
        n.normalize()
        camara = p + n * DISTANCIA_TEJIDO
        tapado = False
        for lado in (-1, 0, 1):  # el centro y los dos extremos del tramo
            meta = p + t * lado * 0.004
            dirn = (meta - camara).normalized()
            largo = (meta - camara).length - 0.0025
            if any(a.ray_cast(camara, dirn, largo)[0] is not None for a in arboles):
                tapado = True
        if not tapado:
            return f, p, t, n
    raise SystemExit("ningún lugar de la arteria se ve desde fuera")


DISTANCIA_TEJIDO = 0.013


def main():
    args = comun.argumentos()
    draco = "--sin-draco" not in args
    entrada, lista_ruta, salida, encuadres_ruta = [a for a in args if a != "--sin-draco"]
    comun.abrir(entrada)
    copias = comun.recortar_y_renombrar(comun.leer_lista(lista_ruta))
    escena = bpy.data.scenes[comun.ESCENA]
    por_nombre = {c.name: c for c in copias}

    puntos, largos = eje_de_la_arteria()
    q, _ = en_fraccion(puntos, largos, LUGAR_INFARTO)
    ventriculos = [por_nombre[n] for n in ("ventriculo_izquierdo", "ventriculo_derecho")]
    todos = [v for o in ventriculos for v in vertices_mundo(o)]
    corazon = sum(todos, Vector()) / len(todos)
    otras = [c for c in copias if c.name != ARTERIA and c.type == "MESH"]
    lugar_f, p, t, n = lugar_visible(puntos, largos, corazon, otras)  # n: hacia fuera del corazón, perpendicular a la arteria
    radio = radio_cerca(por_nombre[ARTERIA], p, t)
    escala = radio / arteria.R_ADVENTICIA
    medio_largo = arteria.LARGO / 2 * escala
    quitados = cortar(por_nombre[ARTERIA], p, t, medio_largo * 0.97, radio)

    # Latido: todo el corazón (y lo que va sobre él) bajo un nodo que late alrededor de su centro.
    latido = bpy.data.objects.new("latido", None)
    escena.collection.objects.link(latido)
    latido.location = corazon
    escena.view_layers[0].update()
    zona, caras_zona = parche(por_nombre["ventriculo_izquierdo"], "zona_infarto", q, corazon, RADIO_INFARTO, 0.0006, (0.85, 0.50, 0.53), escena)
    cicatriz, caras_cic = parche(por_nombre["ventriculo_izquierdo"], "cicatriz", q, corazon, RADIO_CICATRIZ, 0.0012, (0.95, 0.91, 0.84), escena)

    # El tramo en corte: X local a lo largo de la arteria, su lado abierto (−Y local) mirando hacia fuera.
    lugar = bpy.data.objects.new("tejido_lugar", None)
    escena.collection.objects.link(lugar)
    ex, ey = t, -n
    ez = ex.cross(ey).normalized()
    lugar.matrix_world = Matrix.Translation(p) @ Matrix((ex, ey, ez)).transposed().to_4x4() @ Matrix.Scale(escala, 4)
    escena.view_layers[0].update()
    with bpy.context.temp_override(scene=escena):
        _, piezas_tejido = arteria.construir(lugar)
    for o in piezas_tejido:
        if o.users_collection and escena.collection not in o.users_collection:
            for c in list(o.users_collection):
                c.objects.unlink(o)
            escena.collection.objects.link(o)

    for o in [*copias, zona, cicatriz, lugar]:
        mundo = o.matrix_world.copy()
        o.parent = latido
        o.matrix_parent_inverse = Matrix.Translation(-corazon)
        o.matrix_world = mundo
    latido.animation_data_create()
    latido.animation_data.action = bpy.data.actions.new("latir")
    for cuadro, e in zip((1, 5, 12, 24), LATIDO):
        latido.scale = (e,) * 3
        latido.keyframe_insert(data_path="scale", frame=cuadro)
    latido.scale = (1, 1, 1)

    objetos = [*copias, zona, cicatriz, lugar, latido, *piezas_tejido]
    comun.exportar(salida, objetos, draco)

    # Encuadres: el órgano desde delante y a la izquierda del paciente; el tejido desde fuera del corazón.
    hacia_camara = (Vector((0.35, -1, 0.15))).normalized()
    encuadres = {
        "organo": {"posicion": a_gltf(corazon + hacia_camara * 0.26), "objetivo": a_gltf(corazon)},
        "tejido": {"posicion": a_gltf(p + n * DISTANCIA_TEJIDO + t * 0.0015 + ez * 0.003), "objetivo": a_gltf(p)},
    }
    json.dump(encuadres, open(encuadres_ruta, "w"), indent=2)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    print(f"  tramo en corte al {lugar_f:.0%} del largo de la arteria")
    print(f"  arteria: radio {radio * 1000:.2f} mm · tramo de {2 * medio_largo * 1000:.1f} mm (escala {escala:.5f}) · {quitados} vértices quitados")
    print(f"  zona del infarto: {caras_zona} caras · cicatriz: {caras_cic} caras · centro del corazón {a_gltf(corazon)}")
    print(f"  encuadres: {json.dumps(encuadres)}")


main()
