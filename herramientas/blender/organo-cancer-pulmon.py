"""Pulmones de cáncer de pulmón con todo en su lugar real, en un solo GLB (organo.glb). Mínimo aceptable: sin tejido.

  - Los cinco lóbulos, la tráquea, los bronquios y los ganglios traqueobronquiales de Z-Anatomy, bajo el nodo
    "respirar" con el clip cíclico "respirar" (los pulmones se inflan un poco en cada respiración).
  - "tumor": modelo propio en el lóbulo superior derecho, al final de su bronquio; la deformación "crecer" lo
    lleva de casi nada a unos 4 cm (tamaño visual).
  - Los ganglios traqueobronquiales inferiores con la deformación "crecer" (se hinchan).
  - Metástasis (modelos propios, deformación "crecer"): "met_cerebro", "met_columna" y "met_higado", en la
    superficie de esos órganos, que están en los modelos del cuerpo.
  - Caminos de las células (puntos vacíos): "linfa" (del tumor a los ganglios), "sangre_higado" y
    "sangre_cerebro" (del tumor al corazón y de ahí a cada órgano).
Escribe también los encuadres (coordenadas glTF, Y arriba) para el JSON.

Uso:
    blender -b -P organo-cancer-pulmon.py -- <Startup.blend> <lista.json> <salida.glb> <encuadres.json> [--sin-draco]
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

import comun  # noqa: E402

COLOR_TUMOR = (0.93, 0.87, 0.74)
RADIO_TUMOR = 0.019  # m, tamaño final (visual, no es una medida clínica)
RESPIRAR = (1.0, 1.025, 1.0)  # escala de los pulmones en los cuadros 1, 12 y 24


def a_gltf(v):
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def puntos_curva(nombre):
    curva = bpy.data.objects[nombre]
    tramo = max(curva.data.splines, key=lambda s: len(s.bezier_points) or len(s.points))
    pts = [p.co for p in tramo.bezier_points] if len(tramo.bezier_points) else [p.co.xyz for p in tramo.points]
    return [curva.matrix_world @ Vector(p) for p in pts]


def vertices_mundo(nombre):
    o = bpy.data.objects[nombre]
    if o.type == "MESH":
        return [o.matrix_world @ v.co for v in o.data.vertices]
    grafo = bpy.context.evaluated_depsgraph_get()
    malla = o.evaluated_get(grafo).to_mesh()
    vs = [o.matrix_world @ v.co for v in malla.vertices]
    o.evaluated_get(grafo).to_mesh_clear()
    return vs


def centro(vs):
    return sum(vs, Vector()) / len(vs)


def arbol(nombre):
    o = bpy.data.objects[nombre]
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.transform(o.matrix_world)
    a = BVHTree.FromBMesh(bm)
    bm.free()
    return a


def en_superficie(nombre, desde, hacia):
    """Punto de la superficie de un órgano en la dirección `desde` → `hacia` (el primer choque del rayo)."""
    a = arbol(nombre)
    d = (hacia - desde).normalized()
    p, *_ = a.ray_cast(desde, d, 2.0)
    if p is None:
        p, *_ = a.find_nearest(hacia)
    return p


def material(nombre, color, rugosidad=0.5):
    m = bpy.data.materials.new(nombre)
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*map(comun.lineal, color), 1)
    bsdf.inputs["Roughness"].default_value = rugosidad
    return m


def bulto(nombre, centro_, radio, escena, semilla, color=COLOR_TUMOR, minimo=0.04):
    """Esfera irregular (tumor) con la deformación "crecer": de `minimo` del tamaño a su tamaño final."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    for v in bm.verts:
        n = v.co.normalized()
        ruido = 0.16 * math.sin(5.1 * n.x + semilla) * math.sin(4.3 * n.y + 2 * semilla) + 0.1 * math.sin(7.7 * n.z + 3 * semilla)
        v.co = n * (1 + ruido)
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    for p in malla.polygons:
        p.use_smooth = True
    malla.materials.append(material(nombre, color, 0.55))
    obj = bpy.data.objects.new(nombre, malla)
    escena.collection.objects.link(obj)
    obj.location = centro_
    obj.scale = (radio,) * 3
    final = [v.co.copy() for v in malla.vertices]
    for v in malla.vertices:
        v.co = v.co * minimo
    obj.shape_key_add(name="Basis")
    sk = obj.shape_key_add(name="crecer")
    for i, co in enumerate(final):
        sk.data[i].co = co
    obj["capa"], obj["nombreOriginal"] = "organos", comun.PROPIO + ": " + nombre.replace("_", " ")
    return obj


def hinchar(obj, factor):
    """Deformación "crecer" de una malla de Z-Anatomy: crece `factor` veces alrededor de su centro."""
    c = centro([v.co for v in obj.data.vertices])
    obj.shape_key_add(name="Basis")
    sk = obj.shape_key_add(name="crecer")
    for i, v in enumerate(obj.data.vertices):
        sk.data[i].co = c + (v.co - c) * factor


def camino(nombre, puntos, n, escena, padre=None):
    """Puntos vacíos `<nombre>_00…` repartidos por una línea quebrada (glTF no exporta curvas)."""
    largos = [0.0]
    for a, b in zip(puntos, puntos[1:]):
        largos.append(largos[-1] + (b - a).length)
    raiz = bpy.data.objects.new(nombre, None)
    escena.collection.objects.link(raiz)
    if padre:
        raiz.parent = padre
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
    entrada, lista_ruta, salida, encuadres_ruta = [a for a in args if a != "--sin-draco"]
    comun.abrir(entrada)
    copias = comun.recortar_y_renombrar(comun.leer_lista(lista_ruta))
    escena = bpy.data.scenes[comun.ESCENA]
    por_id = {c.name: c for c in copias}

    # Tumor: más allá del final del bronquio del lóbulo superior derecho, dentro del lóbulo.
    bronquio = puntos_curva("Right superior lobar bronchus")
    inicio, fin = bronquio[0], bronquio[-1]
    lobulo = arbol("Superior lobe of right lung")
    dir_b = (fin - inicio).normalized()
    sitio = fin + dir_b * 0.012
    cerca, *_ = lobulo.find_nearest(sitio)
    if (cerca - sitio).length < RADIO_TUMOR * 0.8:  # muy cerca del borde: lo mete hacia el centro del lóbulo
        sitio = sitio.lerp(centro(vertices_mundo("Superior lobe of right lung")), 0.35)
    tumor = bulto("tumor", sitio, RADIO_TUMOR, escena, 1.3)

    hinchar(por_id["ganglios_traqueobronquiales_inferiores"], 1.35)
    ganglios = centro(vertices_mundo("Inferior tracheobronchial nodes"))
    principal = puntos_curva("Right main bronchus")

    # Metástasis: en la superficie del órgano, mirando hacia donde lo ve la cámara.
    cerebro_c = centro(vertices_mundo("Supramarginal gyrus.r"))
    p_cerebro = en_superficie("Supramarginal gyrus.r", cerebro_c + Vector((-0.08, -0.02, 0.03)), cerebro_c)
    t8 = vertices_mundo("Vertebra T8")
    t8_c = centro(t8)
    p_columna = en_superficie("Vertebra T8", t8_c + Vector((0, -0.12, 0)), t8_c)
    higado = vertices_mundo("Liver")
    higado_c = centro(higado)
    derecho = centro([v for v in higado if v.x < higado_c.x])  # el lóbulo derecho del paciente está hacia −X
    p_higado = en_superficie("Liver", derecho + Vector((-0.02, -0.15, 0.01)), derecho)
    mets = [bulto("met_cerebro", p_cerebro, 0.016, escena, 2.1), bulto("met_columna", p_columna, 0.013, escena, 3.4),
            bulto("met_higado", p_higado, 0.02, escena, 4.7)]

    # Respiración: los pulmones, la vía aérea, los ganglios y el tumor se inflan alrededor del centro de los pulmones.
    lobulos = [c for c in copias if c.name.startswith("lobulo")]
    pecho = centro([v for o in lobulos for v in (o.matrix_world @ w.co for w in o.data.vertices)])
    respirar = bpy.data.objects.new("respirar", None)
    escena.collection.objects.link(respirar)
    respirar.location = pecho
    escena.view_layers[0].update()
    for o in [*copias, tumor]:
        mundo = o.matrix_world.copy()
        o.parent = respirar
        o.matrix_parent_inverse = Matrix.Translation(-pecho)
        o.matrix_world = mundo
    respirar.animation_data_create()
    respirar.animation_data.action = bpy.data.actions.new("respirar")
    for cuadro, e in zip((1, 12, 24), RESPIRAR):
        respirar.scale = (e,) * 3
        respirar.keyframe_insert(data_path="scale", frame=cuadro)
    respirar.scale = (1, 1, 1)

    # Caminos de las células.
    corazon = centro(vertices_mundo("Left atrium"))
    arco = max(puntos_curva("Aortic arch") if bpy.data.objects["Aortic arch"].type == "CURVE" else vertices_mundo("Aortic arch"), key=lambda v: v.z)
    carotida = vertices_mundo("Right common carotid artery")
    carotida_alta = max(carotida, key=lambda v: v.z)
    diafragma = Vector((t8_c.x + 0.01, t8_c.y - 0.05, (t8_c.z + higado_c.z) / 2))
    vacios = []
    vacios += camino("linfa", [sitio, fin, inicio, principal[0].lerp(principal[-1], 0.5), ganglios], 14, escena)
    vacios += camino("sangre_higado", [sitio, corazon, diafragma, p_higado], 16, escena)
    vacios += camino("sangre_cerebro", [sitio, corazon, arco, carotida_alta, p_cerebro], 18, escena)

    objetos = [*copias, tumor, respirar, *mets, *vacios]
    comun.exportar(salida, objetos, draco)

    def encuadre(objetivo, direccion, distancia):
        return {"posicion": a_gltf(objetivo + direccion.normalized() * distancia), "objetivo": a_gltf(objetivo)}

    delante_derecha = Vector((-0.45, -1, 0.12))  # delante del paciente y hacia su derecha
    encuadres = {
        "organo": encuadre(pecho.lerp(sitio, 0.35), delante_derecha, 0.46),
        "tumor": encuadre(sitio, delante_derecha, 0.11),
        "ganglios": encuadre(sitio.lerp(ganglios, 0.5), Vector((-0.3, -1, 0.1)), 0.2),
    }
    json.dump(encuadres, open(encuadres_ruta, "w"), indent=2)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    print(f"  tumor en {a_gltf(sitio)} · ganglios {a_gltf(ganglios)} · metástasis {[a_gltf(m.location) for m in mets]}")
    print(f"  encuadres: {json.dumps(encuadres)}")


if __name__ == "__main__":
    main()
