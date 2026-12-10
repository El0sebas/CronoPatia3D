"""Pulmones de cáncer de pulmón con todo en su lugar real, en un solo GLB (organo.glb), con el nivel tejido.

  - Los cinco lóbulos, la tráquea, los bronquios y los ganglios traqueobronquiales de Z-Anatomy, bajo el nodo
    "respirar" con el clip cíclico "respirar" (los pulmones se inflan un poco en cada respiración).
  - "tumor": modelo propio en el lóbulo superior derecho, al final de su bronquio; la deformación "crecer" lo
    lleva de casi nada a unos 4 cm (tamaño visual).
  - Los ganglios traqueobronquiales inferiores con la deformación "crecer" (se hinchan).
  - Metástasis (modelos propios, deformación "crecer"): "met_cerebro", "met_columna" y "met_higado", en la
    superficie de esos órganos, que están en los modelos del cuerpo.
  - Caminos de las células (puntos vacíos): "linfa" (del tumor a los ganglios), "sangre_higado" y
    "sangre_cerebro" (del tumor al corazón y de ahí a cada órgano).
  - Peor caso: "derrame", el líquido entre el lóbulo inferior derecho y la pared del tórax (deformación "crecer"),
    y la deformación "comprimir" del lóbulo inferior derecho, que se achica cuando el líquido lo presiona.
  - El nivel tejido: un bloque de pared de bronquio en corte (tejido_bronquial.py) junto al bronquio del lóbulo
    superior derecho, que respira con los pulmones.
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
import tejido_bronquial  # noqa: E402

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


def derrame(lobulo, escena, espesor=0.011, alto=0.55):
    """Líquido pleural: copia la parte de abajo y de fuera del lóbulo, separada de él hacia fuera (más abajo, más grueso).

    La deformación "crecer" lo lleva de una capa casi pegada al lóbulo a su espesor final. Además le pone al lóbulo
    la deformación "comprimir": su parte de abajo se achica hacia el centro, como si el líquido lo presionara.
    """
    vs = [lobulo.matrix_world @ v.co for v in lobulo.data.vertices]
    z0, z1 = min(v.z for v in vs), max(v.z for v in vs)
    corte = z0 + (z1 - z0) * alto
    c = centro(vs)
    bm = bmesh.new()
    bm.from_mesh(lobulo.data)
    bm.transform(lobulo.matrix_world)
    bm.normal_update()
    # Hacia fuera: la cara de las costillas (−X: el lado derecho del paciente), atrás y abajo; no hacia el mediastino.
    quitar = [f for f in bm.faces if f.calc_center_median().z > corte or f.normal.x > 0.35]
    bmesh.ops.delete(bm, geom=quitar, context="FACES")
    sueltos = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=sueltos, context="VERTS")
    finales = []
    for v in bm.verts:
        bajo = max(0.0, min(1.0, (corte - v.co.z) / (corte - z0)))
        n = v.normal.normalized()
        finales.append(v.co + n * (0.0004 + espesor * bajo ** 1.3))  # arriba casi pegado al lóbulo: sin borde a la vista
        v.co = v.co + n * 0.0004
    malla = bpy.data.meshes.new("derrame")
    bm.to_mesh(malla)
    bm.free()
    for p in malla.polygons:
        p.use_smooth = True
    malla.materials.append(material("derrame", (0.55, 0.78, 1.0), 0.15))
    obj = bpy.data.objects.new("derrame", malla)
    escena.collection.objects.link(obj)
    obj.shape_key_add(name="Basis")
    sk = obj.shape_key_add(name="crecer")
    for i, co in enumerate(finales):
        sk.data[i].co = co
    obj["capa"], obj["nombreOriginal"] = "organos", comun.PROPIO + ": líquido alrededor del pulmón (derrame pleural)"

    inv = lobulo.matrix_world.inverted()
    c_local = inv @ c
    lobulo.shape_key_add(name="Basis")
    comp = lobulo.shape_key_add(name="comprimir")
    for i, v in enumerate(lobulo.data.vertices):
        bajo = max(0.0, min(1.0, (corte - (lobulo.matrix_world @ v.co).z) / (corte - z0)))
        comp.data[i].co = v.co + (c_local - v.co) * 0.16 * bajo
    return obj


def lugar_del_tejido(bronquio, copias, delante, tumor_c):
    """Dónde va el bloque del nivel tejido: junto al bronquio principal derecho, lejos del tumor (que crece mucho en el
    peor caso) y en un lugar que la cámara ve sin que lo tape nada opaco."""
    eje = puntos_curva("Right main bronchus")
    largos = [0.0]
    for a, b in zip(eje, eje[1:]):
        largos.append(largos[-1] + (b - a).length)
    opacos = []
    for o in copias:
        if o.type != "MESH" or o.name.startswith("lobulo"):
            continue  # los lóbulos son de vidrio en la app
        bm = bmesh.new()
        bm.from_mesh(o.data)
        if o.data.shape_keys:  # con la deformación más grande (los ganglios hinchados)
            bm.verts.ensure_lookup_table()
            for v, k in zip(bm.verts, o.data.shape_keys.key_blocks[-1].data):
                v.co = k.co
        bm.transform(o.matrix_world)
        opacos.append(BVHTree.FromBMesh(bm))
        bm.free()
    malla_b = arbol(bronquio.name)
    for f in (0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.9, 0.1):
        meta = largos[-1] * f
        j = next(k for k in range(1, len(eje)) if largos[k] >= meta - 1e-9)
        u = (meta - largos[j - 1]) / max(largos[j] - largos[j - 1], 1e-9)
        p = eje[j - 1].lerp(eje[j], u)
        t = (eje[j] - eje[j - 1]).normalized()
        n = delante - t * delante.dot(t)
        n.normalize()
        cerca, *_ = malla_b.find_nearest(p)
        radio = (cerca - p).length if cerca is not None else 0.003
        sitio = p + n * (radio + DIST_TEJIDO_BRONQUIO)
        camara = sitio + n * DISTANCIA_TEJIDO
        arriba = Vector((0, 0, 1)) - n * n.z
        arriba.normalize()
        lado = n.cross(arriba)
        # El centro y las cuatro esquinas del bloque (unos 5 × 3 mm), con margen.
        metas = [sitio + lado * dx + arriba * dz for dx in (-0.003, 0, 0.003) for dz in (-0.0022, 0.0013)]
        tapado = any(a.ray_cast(camara, (m - camara).normalized(), (m - camara).length - 0.0015)[0] is not None for a in opacos for m in metas)
        lejos = (sitio - tumor_c).length > RADIO_TUMOR * 1.3 + 0.012
        if lejos and not tapado:
            return f, sitio, t, n
    raise SystemExit("ningún lugar junto al bronquio se ve desde fuera")


ESCALA_TEJIDO = 0.0024  # el bloque mide unos 5 mm de ancho (tamaño de dibujo)
DIST_TEJIDO_BRONQUIO = 0.004
DISTANCIA_TEJIDO = 0.0078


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

    # Peor caso: el líquido alrededor del lóbulo inferior derecho, que lo presiona.
    liquido = derrame(por_id["lobulo_inferior_pulmon_derecho"], escena)

    # Nivel tejido: el bloque en corte junto al bronquio, con la cara del corte hacia la cámara (−Y local).
    delante_derecha = Vector((-0.45, -1, 0.12))  # delante del paciente y hacia su derecha
    f_tejido, p_tej, t_tej, n_tej = lugar_del_tejido(por_id["bronquio_principal_derecho"], copias, delante_derecha.normalized(), sitio)
    # La cara del corte (−Y local) hacia la cámara y la luz del bronquio (+Z local) hacia arriba en la pantalla.
    ey = -n_tej
    ez = Vector((0, 0, 1)) - n_tej * n_tej.z
    ez.normalize()
    ex = ey.cross(ez).normalized()
    lugar = bpy.data.objects.new("tejido_lugar", None)
    escena.collection.objects.link(lugar)
    lugar.matrix_world = Matrix.Translation(p_tej) @ Matrix((ex, ey, ez)).transposed().to_4x4() @ Matrix.Scale(ESCALA_TEJIDO, 4)
    escena.view_layers[0].update()
    with bpy.context.temp_override(scene=escena):
        _, piezas_tejido = tejido_bronquial.construir(lugar)
    for o in piezas_tejido:
        if o.users_collection and escena.collection not in o.users_collection:
            for c in list(o.users_collection):
                c.objects.unlink(o)
            escena.collection.objects.link(o)

    # Respiración: los pulmones, la vía aérea, los ganglios y el tumor se inflan alrededor del centro de los pulmones.
    lobulos = [c for c in copias if c.name.startswith("lobulo")]
    pecho = centro([v for o in lobulos for v in (o.matrix_world @ w.co for w in o.data.vertices)])
    respirar = bpy.data.objects.new("respirar", None)
    escena.collection.objects.link(respirar)
    respirar.location = pecho
    escena.view_layers[0].update()
    for o in [*copias, tumor, liquido]:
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

    objetos = [*copias, tumor, liquido, lugar, respirar, *mets, *vacios, *piezas_tejido]
    comun.exportar(salida, objetos, draco)

    def encuadre(objetivo, direccion, distancia):
        return {"posicion": a_gltf(objetivo + direccion.normalized() * distancia), "objetivo": a_gltf(objetivo)}

    encuadres = {
        "organo": encuadre(pecho.lerp(sitio, 0.35), delante_derecha, 0.46),
        "tumor": encuadre(sitio, delante_derecha, 0.11),
        "ganglios": encuadre(sitio.lerp(ganglios, 0.5), Vector((-0.3, -1, 0.1)), 0.2),
        "derrame": encuadre(centro(vertices_mundo("Inferior lobe of right lung")), Vector((-1, -0.55, -0.05)), 0.3),
        "tejido": {"posicion": a_gltf(p_tej + n_tej * DISTANCIA_TEJIDO + ez * 0.0006), "objetivo": a_gltf(p_tej - ez * 0.0003)},
    }
    json.dump(encuadres, open(encuadres_ruta, "w"), indent=2)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    print(f"  tumor en {a_gltf(sitio)} · ganglios {a_gltf(ganglios)} · metástasis {[a_gltf(m.location) for m in mets]}")
    print(f"  tejido al {f_tejido:.0%} del bronquio, en {a_gltf(p_tej)}")
    print(f"  encuadres: {json.dumps(encuadres)}")


if __name__ == "__main__":
    main()
