"""Piezas del tramo de arteria coronaria en corte del nivel tejido (T-71), compartidas por los scripts.

El tramo va a lo largo del eje X local, con la mitad del fondo (+Y) visible: la cámara lo mira desde −Y.
La placa crece sobre la pared de abajo (−Z), cortada por el plano del corte para que se vea su perfil.
Nodos: intima_arterial, media_arterial, adventicia_arterial (los ids del catálogo), estria_grasa, placa
(morphs "crecer" y "romper"), coagulo (morph "crecer"), el trayecto sangre_00 … sangre_12 y "tejido",
el padre de todo, con el clip cíclico "pulso" (la fase 0 es el golpe).
"""
import math

import bmesh
import bpy

import comun

LARGO = 3.4  # a lo largo del eje X
R_LUZ, R_INTIMA, R_MEDIA, R_ADVENTICIA = 0.26, 0.30, 0.42, 0.50
FONDO = (-math.pi / 2, math.pi / 2)  # mitad de la arteria que queda al fondo (+Y); la cámara mira desde −Y
ALTURA_PLACA = 0.19  # al crecer del todo deja la luz en ~ un cuarto de su altura


def color(*srgb):
    return (*map(comun.lineal, srgb), 1)


def material(nombre, rgb, rugosidad=0.35, alfa=1.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color(*rgb)
    b.inputs["Roughness"].default_value = rugosidad
    if alfa < 1:
        b.inputs["Alpha"].default_value = alfa
    return m


def punto(x, r, ang):
    """Punto de un cilindro de eje X: ang = 0 al fondo (+Y), ang = ±π/2 arriba y abajo."""
    return (x, r * math.cos(ang), r * math.sin(ang))


def solido(nombre, rejilla_dentro, rejilla_fuera, mat):
    """Sólido cerrado entre dos rejillas de puntos iguales (filas × columnas): dentro, fuera y sus cuatro bordes."""
    bm = bmesh.new()
    filas, cols = len(rejilla_dentro), len(rejilla_dentro[0])
    vd = [[bm.verts.new(p) for p in fila] for fila in rejilla_dentro]
    vf = [[bm.verts.new(p) for p in fila] for fila in rejilla_fuera]
    for i in range(filas - 1):
        for j in range(cols - 1):
            bm.faces.new((vd[i][j], vd[i][j + 1], vd[i + 1][j + 1], vd[i + 1][j]))
            bm.faces.new((vf[i][j], vf[i + 1][j], vf[i + 1][j + 1], vf[i][j + 1]))
    for i in range(filas - 1):  # bordes a lo largo de las columnas extremas
        bm.faces.new((vd[i][0], vd[i + 1][0], vf[i + 1][0], vf[i][0]))
        bm.faces.new((vd[i][-1], vf[i][-1], vf[i + 1][-1], vd[i + 1][-1]))
    for j in range(cols - 1):  # bordes de las filas extremas
        bm.faces.new((vd[0][j], vf[0][j], vf[0][j + 1], vd[0][j + 1]))
        bm.faces.new((vd[-1][j], vd[-1][j + 1], vf[-1][j + 1], vf[-1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    for p in malla.polygons:
        p.use_smooth = True
    malla.materials.append(mat)
    obj = bpy.data.objects.new(nombre, malla)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def media_cana(nombre, r_dentro, r_fuera, mat, largo=LARGO, n_x=36, n_ang=40, angulos=FONDO, x0=None):
    x0 = -largo / 2 if x0 is None else x0
    xs = [x0 + largo * i / n_x for i in range(n_x + 1)]
    angs = [angulos[0] + (angulos[1] - angulos[0]) * j / n_ang for j in range(n_ang + 1)]
    return solido(nombre, [[punto(x, r_dentro, a) for a in angs] for x in xs], [[punto(x, r_fuera, a) for a in angs] for x in xs], mat)


def perfil_placa(x, a, semilargo=0.85, semiangulo=0.75):
    """Grosor relativo (0–1) de la placa: máximo en el centro, cero en el borde."""
    u, v = x / semilargo, a / semiangulo
    return max(0.0, (1 - u * u) * (1 - v * v)) ** 0.8


ABAJO = -math.pi / 2  # borde inferior del corte: ahí se ve el perfil de la placa, como en un corte longitudinal


def placa(mat):
    semilargo, semiangulo, n = 0.85, 0.75, 28
    xs = [-semilargo + 2 * semilargo * i / n for i in range(n + 1)]
    angs = [ABAJO + semiangulo * j / n for j in range(n + 1)]  # solo la mitad del fondo: la otra quedó cortada
    base = R_LUZ + 0.01  # apoyada dentro de la íntima: en reposo no se ve
    obj = solido("placa", [[punto(x, base - 0.004, a) for a in angs] for x in xs], [[punto(x, base, a) for a in angs] for x in xs], mat)
    obj.shape_key_add(name="Basis")
    crecer = obj.shape_key_add(name="crecer")
    romper = obj.shape_key_add(name="romper")
    cols = n + 1
    # Los primeros vértices son la superficie que mira a la luz (rejilla "dentro"), en el mismo orden.
    for k in range(cols * cols):
        i, j = divmod(k, cols)
        x, a = xs[i], angs[j]
        t = perfil_placa(x, a - ABAJO, semilargo, semiangulo) * ALTURA_PLACA
        crecer.data[k].co = punto(x, base - 0.004 - t, a)
        # La grieta: un surco en el centro de la capa fibrosa, que solo se nota con la placa crecida.
        surco = math.exp(-((x / 0.18) ** 2) - (((a - ABAJO) / 0.3) ** 2)) * 0.08
        romper.data[k].co = punto(x, base - 0.004 + surco, a)
    return obj


def esfera(nombre, mat, radio=1.0, sub=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=radio)
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    for p in malla.polygons:
        p.use_smooth = True
    malla.materials.append(mat)
    obj = bpy.data.objects.new(nombre, malla)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def coagulo(mat):
    """De un punto sobre la placa a un coágulo que llena la luz por encima de ella."""
    obj = esfera("coagulo", mat, 1.0, 3)
    cima = -(R_LUZ - ALTURA_PLACA)  # cima de la placa crecida, en la pared de abajo (z)
    unidad = [tuple(v.co) for v in obj.data.vertices]
    for v, (x, y, z) in zip(obj.data.vertices, unidad):  # en reposo, un punto escondido dentro de la pared
        v.co = (x * 0.005, 0.02 + max(y, 0) * 0.005, -R_INTIMA + z * 0.005)
    obj.shape_key_add(name="Basis")
    crecer = obj.shape_key_add(name="crecer")
    for k, (x, y, z) in enumerate(unidad):
        bulto = 1 + 0.12 * math.sin(3 * x + 2 * z)  # forma irregular, no una esfera perfecta
        crecer.data[k].co = (x * 0.55 * bulto, max(y, 0) * 0.22, cima + 0.05 + z * 0.15 * bulto)
    return obj



def construir(padre_externo=None):
    """Crea el tramo completo; devuelve el nodo "tejido" (con su clip) y todos los objetos creados."""
    tejido = bpy.data.objects.new("tejido", None)
    bpy.context.scene.collection.objects.link(tejido)
    if padre_externo is not None:
        tejido.parent = padre_externo
    nodos = [
        media_cana("intima_arterial", R_LUZ, R_INTIMA, material("intima", (0.98, 0.80, 0.78))),
        media_cana("media_arterial", R_INTIMA, R_MEDIA, material("media", (0.91, 0.47, 0.52))),
        media_cana("adventicia_arterial", R_MEDIA, R_ADVENTICIA, material("adventicia", (0.96, 0.70, 0.62))),
        media_cana("estria_grasa", R_LUZ - 0.008, R_LUZ - 0.001, material("estria", (1.0, 0.86, 0.40)), largo=2.0, angulos=(-math.pi / 2, -math.pi / 2 + 0.55), n_x=24, n_ang=16),
        placa(material("placa", (1.0, 0.71, 0.15))),
        coagulo(material("coagulo", (0.72, 0.16, 0.22), rugosidad=0.5)),
    ]
    for n in nodos:
        n.parent = tejido
        n["capa"] = "vasos"
        n["nombreOriginal"] = comun.PROPIO + ": nivel tejido"
    vacios = []
    for i in range(13):
        vacio = bpy.data.objects.new(f"sangre_{i:02d}", None)
        bpy.context.scene.collection.objects.link(vacio)
        vacio.location = (-1.65 + 3.3 * i / 12, -0.02, 0.0)
        vacio.parent = tejido
        vacios.append(vacio)
    # Pulso de la pared con cada latido: el golpe en la fase 0 y una vuelta suave al reposo.
    tejido.animation_data_create()
    tejido.animation_data.action = bpy.data.actions.new("pulso")
    for cuadro, escala in ((1, 1.035), (5, 1.012), (12, 1.0), (24, 1.0)):
        tejido.scale = (1.0, escala, escala)
        tejido.keyframe_insert(data_path="scale", frame=cuadro)
    tejido.scale = (1.0, 1.0, 1.0)
    return tejido, [tejido, *nodos, *vacios]
