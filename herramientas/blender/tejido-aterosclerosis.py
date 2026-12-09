"""T-71: modelo del nivel tejido de aterosclerosis (lo produce el proyecto; spec §5).

Un tramo de arteria coronaria cortado a lo largo, con la mitad del fondo visible para ver la luz y las tres
capas de la pared, y un bloque de músculo cardíaco debajo. Nodos (sus nombres son los ids del catálogo o las
claves de los efectos):
  intima_arterial, media_arterial, adventicia_arterial  capas de la pared (medias cañas con grosor)
  estria_grasa   franja fina sobre la íntima (efecto de opacidad)
  placa          morph "crecer" (estrecha la luz) y "romper" (abre una grieta en su capa)
  coagulo        morph "crecer": de un punto a un coágulo que tapa la luz
  miocardio      músculo sano; zona_infarto (efecto de color) y cicatriz (efecto de opacidad) delante
  sangre_00 … sangre_12  puntos vacíos del trayecto de las partículas (glTF no exporta curvas)
  tejido         padre de todo, con el clip cíclico "latir" (la fase 0 es el golpe)
Colores semiilustrados de RNF-06: tejido sano rosado, lesiones en ámbar, nada de sangre explícita.

Uso:
    blender -b -P tejido-aterosclerosis.py -- <salida.glb> [--sin-draco]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import bmesh  # noqa: E402

import comun  # noqa: E402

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


def caja(nombre, mat, x, y, z, bisel=0.04):
    """Caja entre los intervalos x, y, z (cada uno (mín, máx))."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = tuple((lo + hi) / 2 + c * (hi - lo) for c, (lo, hi) in zip(v.co, (x, y, z)))
    if bisel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bisel, segments=3, affect="EDGES")
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    for p in malla.polygons:
        p.use_smooth = True
    malla.materials.append(mat)
    obj = bpy.data.objects.new(nombre, malla)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def main():
    args = comun.argumentos()
    salida, draco = args[0], "--sin-draco" not in args
    bpy.ops.wm.read_factory_settings(use_empty=True)

    padre = bpy.data.objects.new("tejido", None)
    bpy.context.scene.collection.objects.link(padre)
    nodos = [
        media_cana("intima_arterial", R_LUZ, R_INTIMA, material("intima", (0.95, 0.78, 0.76))),
        media_cana("media_arterial", R_INTIMA, R_MEDIA, material("media", (0.85, 0.50, 0.53))),
        media_cana("adventicia_arterial", R_MEDIA, R_ADVENTICIA, material("adventicia", (0.91, 0.72, 0.68))),
        media_cana("estria_grasa", R_LUZ - 0.008, R_LUZ - 0.001, material("estria", (0.95, 0.86, 0.48)), largo=2.0, angulos=(-math.pi / 2, -math.pi / 2 + 0.55), n_x=24, n_ang=16),
        placa(material("placa", (0.96, 0.73, 0.26))),
        coagulo(material("coagulo", (0.62, 0.23, 0.25), rugosidad=0.55)),
        caja("miocardio", material("miocardio", (0.79, 0.38, 0.42)), (-1.7, 1.7), (-0.2, 0.6), (-1.35, -0.62)),
        caja("zona_infarto", material("zona_infarto", (0.79, 0.38, 0.42)), (-0.75, 0.75), (-0.2015, -0.19), (-1.22, -0.72), bisel=0),
        caja("cicatriz", material("cicatriz", (0.94, 0.90, 0.84)), (-0.62, 0.62), (-0.204, -0.19), (-1.14, -0.8), bisel=0),
    ]
    for n in nodos:
        n.parent = padre
        n["capa"] = "organos" if n.name in {"miocardio", "zona_infarto", "cicatriz"} else "vasos"
        n["nombreOriginal"] = comun.PROPIO + ": nivel tejido"
    # Trayecto de la sangre por el centro de la luz, de izquierda a derecha.
    for i in range(13):
        vacio = bpy.data.objects.new(f"sangre_{i:02d}", None)
        bpy.context.scene.collection.objects.link(vacio)
        vacio.location = (-1.65 + 3.3 * i / 12, -0.02, 0.0)
        vacio.parent = padre

    # Latido: el golpe en la fase 0 y una vuelta suave al reposo.
    padre.animation_data_create()
    padre.animation_data.action = bpy.data.actions.new("latir")
    for cuadro, escala in ((1, 1.035), (5, 1.012), (12, 1.0), (24, 1.0)):
        padre.scale = (1.0, escala, escala)
        padre.keyframe_insert(data_path="scale", frame=cuadro)

    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(salida), export_format="GLB", export_animations=True, export_morph=True,
        export_extras=True, export_yup=True, export_draco_mesh_compression_enable=draco,
    )
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    for n in comun.nodos_glb(salida):
        print(f"  {n['nombre']}")


main()
