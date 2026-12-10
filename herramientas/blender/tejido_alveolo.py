"""Piezas del nivel tejido de tuberculosis: tres alvéolos en corte, con un capilar detrás, y lo que pasa en el del medio.

El bloque va a lo largo del eje X local (de −1 a 1); la cámara mira desde −Y y arriba es +Z. Los alvéolos son
medias esferas huecas (la mitad del fondo), para ver dentro.
  - "alveolos": las paredes de los tres alvéolos; "capilar_alveolar", el vaso detrás, y su trayecto "capilar_00…".
  - "microbios_tejido": bacterias en forma de bastón en el alvéolo del medio; la deformación "multiplicar" saca las
    que estaban escondidas (se multiplican).
  - "macrofagos": células grandes repartidas por los alvéolos; la deformación "rodear" las junta en un anillo
    alrededor de las bacterias (el granuloma).
  - "barrera_granuloma": la pared del granuloma (media esfera, deformación "crecer").
  - "caseum": el centro muerto (deformación "crecer"); "cavidad_tejido": el hueco que deja al abrirse.
  - Trayectos "aire_tejido_00…" (el aire que trae las bacterias) y "salida_tejido_00…" (las que salen de la cavidad).
  - "tejido", el padre de todo.
Las medidas son de dibujo, no clínicas.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

import comun

ALVEOLOS = (-0.62, 0.0, 0.62)
R_ALVEOLO, Z_ALVEOLO = 0.32, 0.12
CENTRO = Vector((0.0, 0.08, Z_ALVEOLO))  # donde quedan encerradas las bacterias
Z_CAPILAR = -0.3


def color(*srgb):
    return (*map(comun.lineal, srgb), 1)


def material(nombre, rgb, rugosidad=0.4):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color(*rgb)
    b.inputs["Roughness"].default_value = rugosidad
    return m


def objeto(nombre, bm, mat, suave=True):
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    if suave:
        for p in malla.polygons:
            p.use_smooth = True
    malla.materials.append(mat)
    obj = bpy.data.objects.new(nombre, malla)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def agregar(bm, otro):
    malla = bpy.data.meshes.new("_tmp")
    otro.to_mesh(malla)
    otro.free()
    antes = len(bm.verts)
    bm.from_mesh(malla)
    bpy.data.meshes.remove(malla)
    return range(antes, len(bm.verts))


def media_esfera(centro, r, grosor, segmentos=28, anillos=16):
    """La mitad del fondo (+Y) de una esfera hueca, con su borde: una copa que mira a la cámara."""
    bm = bmesh.new()
    capas = []
    for radio in (r, r + grosor):
        filas = []
        for i in range(anillos + 1):
            a = math.pi * i / anillos  # de arriba (0) a abajo (π)
            fila = []
            for j in range(segmentos + 1):
                b = math.pi * j / segmentos  # de −X (0) a +X (π), por el fondo
                p = Vector((-math.cos(b) * math.sin(a), math.sin(b) * math.sin(a), math.cos(a))) * radio + centro
                fila.append(bm.verts.new(p))
            filas.append(fila)
        capas.append(filas)
    dentro, fuera = capas
    for i in range(anillos):
        for j in range(segmentos):
            bm.faces.new((dentro[i][j], dentro[i + 1][j], dentro[i + 1][j + 1], dentro[i][j + 1]))
            bm.faces.new((fuera[i][j], fuera[i][j + 1], fuera[i + 1][j + 1], fuera[i + 1][j]))
    for i in range(anillos):  # el borde del corte
        for j in (0, segmentos):
            q = (dentro[i][j], fuera[i][j], fuera[i + 1][j], dentro[i + 1][j])
            bm.faces.new(q if j == 0 else q[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def esfera(centro, radio, sub=2, ruido=0.0, semilla=0.0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    for v in bm.verts:
        n = v.co.normalized()
        r = 1 + ruido * math.sin(5.3 * n.x + semilla) * math.sin(4.1 * n.z + 2 * semilla)
        v.co = n * radio * r + centro
    return bm


def baston(centro, direccion, largo=0.07, radio=0.016):
    """Bacteria en forma de bastón: un cilindro con las puntas redondas (una cápsula baja en polígonos)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=radio)
    d = direccion.normalized()
    for v in bm.verts:
        v.co = v.co + d * (largo / 2 if v.co.dot(d) > 0 else -largo / 2) + centro
    return bm


def tubo(puntos, radio, n_ang=14):
    bm = bmesh.new()
    anillos = []
    for k, p in enumerate(puntos):
        t = (puntos[min(k + 1, len(puntos) - 1)] - puntos[max(k - 1, 0)]).normalized()
        u = t.cross(Vector((0, 0, 1))).normalized() if abs(t.z) < 0.9 else t.cross(Vector((1, 0, 0))).normalized()
        w = t.cross(u)
        anillos.append([bm.verts.new(p + (u * math.cos(2 * math.pi * j / n_ang) + w * math.sin(2 * math.pi * j / n_ang)) * radio) for j in range(n_ang)])
    for a, b in zip(anillos, anillos[1:]):
        for j in range(n_ang):
            bm.faces.new((a[j], a[(j + 1) % n_ang], b[(j + 1) % n_ang], b[j]))
    return bm


def con_forma(obj, nombre, final):
    """Deformación `nombre`: los vértices van de donde están a `final` (lista de posiciones)."""
    if not obj.data.shape_keys:
        obj.shape_key_add(name="Basis")
    sk = obj.shape_key_add(name=nombre)
    for i, co in enumerate(final):
        sk.data[i].co = co


def trayecto(nombre, puntos, padre):
    raiz = bpy.data.objects.new(nombre, None)
    bpy.context.scene.collection.objects.link(raiz)
    raiz.parent = padre
    vacios = [raiz]
    for i, p in enumerate(puntos):
        v = bpy.data.objects.new(f"{nombre}_{i:02d}", None)
        bpy.context.scene.collection.objects.link(v)
        v.location = p
        v.parent = raiz
        vacios.append(v)
    return vacios


def construir(padre_externo=None):
    azar = random.Random(11)
    escena = bpy.context.scene
    tejido = bpy.data.objects.new("tejido", None)
    escena.collection.objects.link(tejido)
    if padre_externo is not None:
        tejido.parent = padre_externo

    bm = bmesh.new()
    for x in ALVEOLOS:
        agregar(bm, media_esfera(Vector((x, 0, Z_ALVEOLO)), R_ALVEOLO, 0.035))
    alveolos = objeto("alveolos", bm, material("alveolos", (0.96, 0.66, 0.72)))

    camino_capilar = [Vector((-1.05 + 2.1 * i / 14, 0.42, Z_CAPILAR + 0.06 * math.sin(2.4 * (-1.05 + 2.1 * i / 14)))) for i in range(15)]
    capilar = objeto("capilar_alveolar", tubo(camino_capilar, 0.07), material("capilar_alveolar", (0.86, 0.33, 0.38), 0.3))

    # Bacterias: 4 a la vista; las otras 14 escondidas en el centro hasta que se multiplican.
    bm = bmesh.new()
    finales, centros_b = [], []
    for k in range(18):
        c = CENTRO + Vector((azar.uniform(-0.12, 0.12), azar.uniform(-0.1, 0.06), azar.uniform(-0.1, 0.1)))
        d = Vector((azar.uniform(-1, 1), azar.uniform(-1, 1), azar.uniform(-1, 1)))
        rango = agregar(bm, baston(c, d))
        centros_b.append((rango, c, k < 4))
    microbios = objeto("microbios_tejido", bm, material("microbios_tejido", (0.72, 0.9, 0.42), 0.5))
    finales = [v.co.copy() for v in microbios.data.vertices]
    for rango, c, visible in centros_b:
        if not visible:
            for i in rango:
                microbios.data.vertices[i].co = CENTRO + (finales[i] - c) * 0.05
    con_forma(microbios, "multiplicar", finales)

    # Macrófagos: repartidos por los alvéolos; "rodear" los junta en un anillo alrededor de las bacterias.
    bm = bmesh.new()
    sueltos, anillo = [], []
    n = 8
    for k in range(n):
        x = ALVEOLOS[k % 3] + azar.uniform(-0.15, 0.15)
        suelto = Vector((x, azar.uniform(0.0, 0.18), Z_ALVEOLO + azar.uniform(-0.2, 0.2)))
        a = 2 * math.pi * k / n
        junto = CENTRO + Vector((0.2 * math.cos(a), 0.02 * math.sin(3 * a), 0.2 * math.sin(a)))
        rango = agregar(bm, esfera(suelto, 0.075, 2, 0.18, k * 1.3))
        sueltos.append((rango, suelto, junto))
    macrofagos = objeto("macrofagos", bm, material("macrofagos", (0.85, 0.64, 0.92)))
    final = [v.co.copy() for v in macrofagos.data.vertices]
    for rango, suelto, junto in sueltos:
        for i in rango:
            final[i] = final[i] - suelto + junto
    con_forma(macrofagos, "rodear", final)

    barrera = objeto("barrera_granuloma", media_esfera(CENTRO + Vector((0, 0.02, 0)), 0.27, 0.03, 22, 12), material("barrera", (0.95, 0.91, 0.8)))
    centro_b = CENTRO + Vector((0, 0.02, 0))
    final = [v.co.copy() for v in barrera.data.vertices]
    for v in barrera.data.vertices:
        v.co = centro_b + (v.co - centro_b) * 0.08
    con_forma(barrera, "crecer", final)

    caseum = objeto("caseum", esfera(CENTRO, 0.13, 2, 0.15, 2.2), material("caseum", (0.92, 0.86, 0.62)))
    final = [v.co.copy() for v in caseum.data.vertices]
    for v in caseum.data.vertices:
        v.co = CENTRO + (v.co - CENTRO) * 0.05
    con_forma(caseum, "crecer", final)

    hueco = objeto("cavidad_tejido", esfera(CENTRO + Vector((0, 0.03, 0.02)), 0.17, 2, 0.12, 4.1), material("cavidad_tejido", (0.23, 0.08, 0.1)))
    centro_h = CENTRO + Vector((0, 0.03, 0.02))
    final = [v.co.copy() for v in hueco.data.vertices]
    for v in hueco.data.vertices:
        v.co = centro_h + (v.co - centro_h) * 0.03
    con_forma(hueco, "crecer", final)

    nodos = [alveolos, capilar, microbios, macrofagos, barrera, caseum, hueco]
    for o in nodos:
        o.parent = tejido
        o["capa"] = "vasos" if o is capilar else "organos"
        o["nombreOriginal"] = comun.PROPIO + ": nivel tejido"

    vacios = trayecto("capilar", camino_capilar, tejido)
    vacios += trayecto("aire_tejido", [Vector((0.25, -0.1, 0.95)), Vector((0.15, -0.05, 0.6)), Vector((0.05, 0.0, 0.35)), CENTRO + Vector((0, 0, 0.05)), CENTRO], tejido)
    vacios += trayecto("salida_tejido", [CENTRO, CENTRO + Vector((0.02, -0.04, 0.2)), Vector((-0.08, -0.1, 0.55)), Vector((-0.2, -0.15, 0.85)), Vector((-0.3, -0.2, 1.1))], tejido)
    return tejido, [tejido, *nodos, *vacios]
