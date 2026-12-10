"""Piezas del bloque de pared de bronquio en corte del nivel tejido de cáncer de pulmón.

El bloque va a lo largo del eje X local (de −1 a 1), con la cara del corte mirando hacia −Y (la cámara mira desde
−Y) y la luz del bronquio arriba (+Z). De arriba abajo: los cilios, el epitelio (una fila de células altas), la
membrana basal y el tejido de debajo (estroma, translúcido en la app) con un capilar que lo cruza.
Nodos:
  - "epitelio_bronquial": las células sanas; "cilios", con el clip cíclico "batir".
  - "celulas_anormales": las células del centro; la deformación "desordenar" las vuelve más grandes, de
    tamaños distintos y apiladas en varias capas (displasia y carcinoma in situ).
  - "membrana_basal": la deformación "romper" le abre un hueco en el centro.
  - "tumor_tejido": un racimo de células que cruza la membrana y baja hasta el capilar (deformación "crecer").
  - "estroma_bronquial", "capilar_bronquial" y el trayecto "capilar_00" … "capilar_12".
  - "tejido", el padre de todo.
Las medidas son de dibujo, no clínicas.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

import comun

ANCHO, FONDO = 1.0, 0.5  # medio ancho (X) y medio fondo (Y)
ALTO_CELULA = 0.32
COLUMNAS, FILAS = 16, 4
CENTRO_ANORMAL = 0.36  # |x| menor que esto: células del centro
Z_CAPILAR, R_CAPILAR = -0.42, 0.11
BASE_ESTROMA = -0.68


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


def caja_redonda(bm, centro, medidas, segmentos=2):
    """Caja con los bordes redondeados (una célula), agregada a `bm`; devuelve los índices de sus vértices."""
    nuevo = bmesh.new()
    bmesh.ops.create_cube(nuevo, size=1.0)
    bmesh.ops.bevel(nuevo, geom=list(nuevo.edges), offset=0.22, segments=segmentos, affect="EDGES", profile=0.5)
    for v in nuevo.verts:
        v.co = Vector((v.co.x * medidas[0], v.co.y * medidas[1], v.co.z * medidas[2])) + centro
    malla = bpy.data.meshes.new("_tmp")
    nuevo.to_mesh(malla)
    nuevo.free()
    antes = len(bm.verts)
    bm.from_mesh(malla)
    bpy.data.meshes.remove(malla)
    return range(antes, len(bm.verts))


def esfera(bm, centro, radio, sub=2, ruido=0.0, semilla=0.0):
    nuevo = bmesh.new()
    bmesh.ops.create_icosphere(nuevo, subdivisions=sub, radius=1.0)
    for v in nuevo.verts:
        n = v.co.normalized()
        r = 1 + ruido * math.sin(5.3 * n.x + semilla) * math.sin(4.1 * n.y + 2 * semilla)
        v.co = n * radio * r + centro
    malla = bpy.data.meshes.new("_tmp")
    nuevo.to_mesh(malla)
    nuevo.free()
    antes = len(bm.verts)
    bm.from_mesh(malla)
    bpy.data.meshes.remove(malla)
    return range(antes, len(bm.verts))


def rejilla_celulas():
    paso_x, paso_y = 2 * ANCHO / COLUMNAS, 2 * FONDO / FILAS
    for i in range(COLUMNAS):
        for j in range(FILAS):
            x = -ANCHO + paso_x * (i + 0.5)
            y = -FONDO + paso_y * (j + 0.5)
            yield x, y, paso_x, paso_y


def epitelio(azar):
    sanas, anormales = bmesh.new(), bmesh.new()
    cambios = []  # (índice del primer vértice, cantidad, centro, escala nueva, desplazamiento) de las anormales
    for x, y, px, py in rejilla_celulas():
        alto = ALTO_CELULA * azar.uniform(0.92, 1.05)
        centro = Vector((x, y, alto / 2 + 0.012))
        medidas = (px * 0.88, py * 0.86, alto)
        if abs(x) < CENTRO_ANORMAL:
            vs = caja_redonda(anormales, centro, medidas)
            fila = azar.choice((0, 0, 1, 1, 2))  # apiladas en varias capas
            escala = Vector((azar.uniform(0.9, 1.35), azar.uniform(0.9, 1.3), azar.uniform(0.55, 0.85)))
            sube = Vector((azar.uniform(-0.03, 0.03), azar.uniform(-0.02, 0.02), fila * alto * 0.55 - alto * 0.12))
            cambios.append((vs, centro, escala, sube))
        else:
            caja_redonda(sanas, centro, medidas)
    return sanas, anormales, cambios


def cilios(azar):
    bm = bmesh.new()
    for x, y, px, py in rejilla_celulas():
        if abs(x) < CENTRO_ANORMAL:
            continue  # las células que cambian pierden los cilios
        for _ in range(5):
            base = Vector((x + azar.uniform(-px, px) * 0.32, y + azar.uniform(-py, py) * 0.3, ALTO_CELULA + 0.01))
            punta = base + Vector((azar.uniform(-0.01, 0.01), 0, 0.1 * azar.uniform(0.85, 1.15)))
            r = 0.0075
            a = [bm.verts.new(base + Vector((r * math.cos(k * 2.094), r * math.sin(k * 2.094), 0))) for k in range(3)]
            p = bm.verts.new(punta)
            bm.faces.new(a)
            for k in range(3):
                bm.faces.new((a[k], a[(k + 1) % 3], p))
    return bm


def lamina(z0, z1, n=48, m=12):
    """Lámina rectangular (la membrana basal) subdividida, para poder abrirle un hueco."""
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=n, y_segments=m, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * ANCHO, v.co.y * FONDO, z1))
    bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=z1 - z0)
    return bm


def estroma():
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * 2 * ANCHO, v.co.y * 2 * FONDO, BASE_ESTROMA / 2 + v.co.z * -BASE_ESTROMA))
    return bm


def capilar(n_x=40, n_ang=24):
    """Tubo a lo largo de X (con pared), un poco más largo que el bloque."""
    bm = bmesh.new()
    anillos = []
    for i in range(n_x + 1):
        x = -ANCHO * 1.02 + 2.04 * ANCHO * i / n_x
        ond = 0.03 * math.sin(3.1 * x)
        anillos.append([bm.verts.new((x, ond + R_CAPILAR * math.cos(2 * math.pi * k / n_ang), Z_CAPILAR + R_CAPILAR * math.sin(2 * math.pi * k / n_ang)))
                        for k in range(n_ang)])
    for a, b in zip(anillos, anillos[1:]):
        for k in range(n_ang):
            bm.faces.new((a[k], a[(k + 1) % n_ang], b[(k + 1) % n_ang], b[k]))
    return bm


def tumor(azar):
    """Racimo de células: arriba junto a las anormales, baja por el hueco de la membrana hasta el capilar."""
    bm = bmesh.new()
    finales = []
    puntos = []
    for k in range(26):
        u = k / 25
        z = 0.12 - u * (0.12 - (Z_CAPILAR + R_CAPILAR * 0.6))
        ancho = 0.2 * (1 - 0.45 * u)
        puntos.append(Vector((azar.uniform(-ancho, ancho), azar.uniform(-0.28, 0.12), z)))
    for k, p in enumerate(puntos):
        r = azar.uniform(0.055, 0.08)
        vs = esfera(bm, p, r, sub=2, ruido=0.12, semilla=k * 1.7)
        finales.append((vs, p))
    return bm, finales


def construir(padre_externo=None):
    """Crea el bloque completo; devuelve el nodo "tejido" y todos los objetos creados."""
    azar = random.Random(7)
    escena = bpy.context.scene
    tejido = bpy.data.objects.new("tejido", None)
    escena.collection.objects.link(tejido)
    if padre_externo is not None:
        tejido.parent = padre_externo

    sanas, anormales, cambios = epitelio(azar)
    o_sanas = objeto("epitelio_bronquial", sanas, material("epitelio", (0.95, 0.56, 0.66)))

    # Células del centro: "desordenar" las agranda, cambia sus tamaños y las apila.
    o_anorm = objeto("celulas_anormales", anormales, material("anormales", (0.95, 0.56, 0.66)))
    o_anorm.shape_key_add(name="Basis")
    sk = o_anorm.shape_key_add(name="desordenar")
    for vs, centro, escala, sube in cambios:
        for i in vs:
            d = o_anorm.data.vertices[i].co - centro
            sk.data[i].co = centro + sube + Vector((d.x * escala.x, d.y * escala.y, d.z * escala.z))

    o_cilios = objeto("cilios", cilios(azar), material("cilios", (0.99, 0.88, 0.9)), suave=False)
    # El batido de los cilios: se inclinan hacia un lado y vuelven (la fase 0 es el golpe).
    o_cilios.location = (0, 0, ALTO_CELULA)
    for v in o_cilios.data.vertices:
        v.co.z -= ALTO_CELULA
    o_cilios.animation_data_create()
    o_cilios.animation_data.action = bpy.data.actions.new("batir")
    for cuadro, ang in ((1, 0.0), (6, 0.32), (12, -0.12), (24, 0.0)):
        o_cilios.rotation_euler = (0, ang, 0)
        o_cilios.keyframe_insert(data_path="rotation_euler", frame=cuadro)
    o_cilios.rotation_euler = (0, 0, 0)

    # Membrana basal: "romper" abre un hueco en el centro, empujando el borde hacia fuera.
    o_memb = objeto("membrana_basal", lamina(-0.02, 0.012), material("membrana", (0.88, 0.8, 1.0), 0.3), suave=False)
    o_memb.shape_key_add(name="Basis")
    sk = o_memb.shape_key_add(name="romper")
    for v in o_memb.data.vertices:
        p = Vector((v.co.x / 0.22, (v.co.y + 0.08) / 0.3))
        r = p.length
        if r < 1.6:
            empuje = (1.6 - r) / 1.6
            dirn = Vector((p.x, p.y)).normalized() if r > 1e-4 else Vector((1, 0))
            sk.data[v.index].co = v.co + Vector((dirn.x * 0.22 * empuje, dirn.y * 0.16 * empuje, -0.02 * empuje))

    o_estroma = objeto("estroma_bronquial", estroma(), material("estroma", (0.98, 0.86, 0.8)), suave=False)
    o_capilar = objeto("capilar_bronquial", capilar(), material("capilar", (0.85, 0.32, 0.37), 0.3))

    bm_t, finales = tumor(azar)
    o_tumor = objeto("tumor_tejido", bm_t, material("tumor_tejido", (0.95, 0.82, 0.48)))
    base = Vector((0, -0.05, 0.16))  # todas nacen juntas, pequeñas, sobre la membrana
    finales_co = [v.co.copy() for v in o_tumor.data.vertices]
    for vs, centro in finales:
        for i in vs:
            o_tumor.data.vertices[i].co = base + (finales_co[i] - centro) * 0.15 + (centro - base) * 0.05
    o_tumor.shape_key_add(name="Basis")
    sk = o_tumor.shape_key_add(name="crecer")
    for i, co in enumerate(finales_co):
        sk.data[i].co = co

    nodos = [o_sanas, o_anorm, o_cilios, o_memb, o_estroma, o_capilar, o_tumor]
    for n in nodos:
        n.parent = tejido
        n["capa"] = "organos" if n is not o_capilar else "vasos"
        n["nombreOriginal"] = comun.PROPIO + ": nivel tejido"

    raiz = bpy.data.objects.new("capilar", None)
    escena.collection.objects.link(raiz)
    raiz.parent = tejido
    vacios = [raiz]
    for i in range(13):
        x = -ANCHO + 2 * ANCHO * i / 12
        v = bpy.data.objects.new(f"capilar_{i:02d}", None)
        escena.collection.objects.link(v)
        v.location = (x, 0.03 * math.sin(3.1 * x), Z_CAPILAR)
        v.parent = raiz
        vacios.append(v)
    return tejido, [tejido, *nodos, *vacios]
