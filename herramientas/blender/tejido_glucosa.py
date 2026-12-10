"""Piezas del nivel tejido de diabetes tipo 2: un capilar sobre una fila de células del cuerpo (como las del músculo).

El bloque va a lo largo del eje X local (de −1 a 1); la cámara mira desde −Y y arriba es +Z.
  - "pared_capilar": la pared del capilar (translúcida en la app). La deformación "engrosar" la vuelve más gruesa,
    como cuando la glucosa alta daña los vasos sanguíneos.
  - El trayecto "capilar_00" … "capilar_14" por dentro del capilar (glóbulos rojos, glucosa e insulina).
  - "celulas_cuerpo": cinco células bajo el capilar; "receptores": las puertas por donde entra la glucosa, en el
    lado de las células que mira al capilar (el JSON las apaga cuando las células dejan de responder a la insulina).
  - Los trayectos "entrada_a_00…" y "entrada_b_00…": del capilar al interior de dos células (la glucosa que entra).
  - "tejido", el padre de todo.
Las medidas son de dibujo, no clínicas.
"""
import math

import bmesh
import bpy
from mathutils import Vector

import comun

Z_CAPILAR, R_LUZ, R_PARED = 0.34, 0.15, 0.19
ENGROSADA = (0.11, 0.25)  # radios de la luz y de la pared cuando la pared se engrosa
CELULAS = 5
Z_CELULA, ALTO_CELULA = -0.3, 0.42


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


def ondula(x):
    return 0.04 * math.sin(2.6 * x)


def tubo(r_dentro, r_fuera, n_x=44, n_ang=28, largo=1.05):
    """Tubo con pared (dos superficies y los dos bordes); devuelve el bmesh y la lista de (vértice, x, ángulo, dentro)."""
    bm = bmesh.new()
    info = []
    capas = []
    for r, dentro in ((r_dentro, True), (r_fuera, False)):
        anillos = []
        for i in range(n_x + 1):
            x = -largo + 2 * largo * i / n_x
            fila = []
            for k in range(n_ang):
                a = 2 * math.pi * k / n_ang
                v = bm.verts.new((x, ondula(x) + r * math.cos(a), Z_CAPILAR + r * math.sin(a)))
                info.append((x, a, dentro))
                fila.append(v)
            anillos.append(fila)
        capas.append(anillos)
    for c, (anillos, dentro) in enumerate(zip(capas, (True, False))):
        for a, b in zip(anillos, anillos[1:]):
            for k in range(n_ang):
                q = (a[k], a[(k + 1) % n_ang], b[(k + 1) % n_ang], b[k])
                bm.faces.new(q[::-1] if dentro else q)
    for extremo in (0, -1):
        for k in range(n_ang):
            d, f = capas[0][extremo], capas[1][extremo]
            bm.faces.new((d[k], d[(k + 1) % n_ang], f[(k + 1) % n_ang], f[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm, info


def caja_redonda(bm, centro, medidas):
    nuevo = bmesh.new()
    bmesh.ops.create_cube(nuevo, size=1.0)
    bmesh.ops.bevel(nuevo, geom=list(nuevo.edges), offset=0.3, segments=3, affect="EDGES", profile=0.5)
    for v in nuevo.verts:
        v.co = Vector((v.co.x * medidas[0], v.co.y * medidas[1], v.co.z * medidas[2])) + centro
    malla = bpy.data.meshes.new("_tmp")
    nuevo.to_mesh(malla)
    nuevo.free()
    bm.from_mesh(malla)
    bpy.data.meshes.remove(malla)


def receptor(bm, base):
    """Una puerta: un anillo bajo con forma de copa, abierto hacia el capilar."""
    n = 10
    abajo = [bm.verts.new(base + Vector((0.026 * math.cos(2 * math.pi * k / n), 0.026 * math.sin(2 * math.pi * k / n), 0))) for k in range(n)]
    arriba = [bm.verts.new(base + Vector((0.045 * math.cos(2 * math.pi * k / n), 0.045 * math.sin(2 * math.pi * k / n), 0.05))) for k in range(n)]
    for k in range(n):
        bm.faces.new((abajo[k], abajo[(k + 1) % n], arriba[(k + 1) % n], arriba[k]))
    bm.faces.new(abajo[::-1])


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
    escena = bpy.context.scene
    tejido = bpy.data.objects.new("tejido", None)
    escena.collection.objects.link(tejido)
    if padre_externo is not None:
        tejido.parent = padre_externo

    bm, info = tubo(R_LUZ, R_PARED)
    pared = objeto("pared_capilar", bm, material("pared_capilar", (0.93, 0.45, 0.5), 0.3))
    pared.shape_key_add(name="Basis")
    sk = pared.shape_key_add(name="engrosar")
    for i, (x, a, dentro) in enumerate(info):
        r = ENGROSADA[0] if dentro else ENGROSADA[1]
        sk.data[i].co = Vector((x, ondula(x) + r * math.cos(a), Z_CAPILAR + r * math.sin(a)))

    bm = bmesh.new()
    paso = 2.0 / CELULAS
    centros = []
    for i in range(CELULAS):
        x = -1 + paso * (i + 0.5)
        c = Vector((x, 0.02 * (-1) ** i, Z_CELULA))
        centros.append(c)
        caja_redonda(bm, c, (paso * 0.9, 0.62, ALTO_CELULA))
    celulas = objeto("celulas_cuerpo", bm, material("celulas_cuerpo", (0.96, 0.62, 0.55)))

    bm = bmesh.new()
    tope = Z_CELULA + ALTO_CELULA / 2 - 0.01
    for c in centros:
        for dx in (-0.12, 0.0, 0.12):
            for dy in (-0.14, 0.12):
                receptor(bm, Vector((c.x + dx, c.y + dy, tope)))
    puertas = objeto("receptores", bm, material("receptores", (0.36, 0.8, 0.55), 0.35))

    nodos = [pared, celulas, puertas]
    for n in nodos:
        n.parent = tejido
        n["capa"] = "vasos" if n is pared else "organos"
        n["nombreOriginal"] = comun.PROPIO + ": nivel tejido"

    capilar = trayecto("capilar", [Vector((x, ondula(x), Z_CAPILAR)) for x in (-1.05 + 2.1 * i / 14 for i in range(15))], tejido)
    entradas = []
    for nombre, c in (("entrada_a", centros[1]), ("entrada_b", centros[3])):
        puntos = [Vector((c.x - 0.25, ondula(c.x - 0.25), Z_CAPILAR)), Vector((c.x - 0.12, ondula(c.x), Z_CAPILAR - 0.1)),
                  Vector((c.x, 0.0, tope + 0.04)), Vector((c.x + 0.02, 0.0, tope - 0.12)), Vector((c.x + 0.05, 0.0, Z_CELULA))]
        entradas += trayecto(nombre, puntos, tejido)
    return tejido, [tejido, *nodos, *capilar, *entradas]
