"""T-65: renderiza la imagen de la tarjeta del menú de una enfermedad (RF-01) con el estilo de RNF-06.

Importa uno o más GLB, pinta los nodos con los colores del proyecto (tejido sano en rosados y rojos suaves;
los nodos de --lesion en ámbar), ilumina igual para todas las enfermedades, con una luz de contra cian que
recuerda el contorno del resaltado, encuadra todo de frente sobre el fondo azul oscuro y guarda un JPEG
de 800 × 500 (la proporción 16:10 de las tarjetas). Usa Cycles en la CPU: no necesita tarjeta gráfica.

Uso:
    blender -b -P imagen-tarjeta.py -- <salida.jpg> <modelo.glb> [<otro.glb> ...] [--lesion nodo1,nodo2] [--giro 25] [--muestras 64]
        [--quitar prefijo1,prefijo2] [--crecer nodo1,nodo2] [--transparente prefijo1,prefijo2]

    --quitar  borra los nodos cuyo nombre empieza así (p. ej. metástasis lejos del órgano)
    --crecer  pone en 1 las deformaciones de esos nodos (p. ej. el tumor, que en reposo casi no se ve)
    --transparente  deja ver a través de esos nodos (p. ej. los pulmones, para que se vea el tumor)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import comun  # noqa: E402

def lineal(*srgb):
    """Blender trabaja en color lineal: los colores del proyecto están en sRGB."""
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb)


FONDO = lineal(0x0B / 255, 0x1A / 255, 0x33 / 255)  # #0b1a33 (RNF-06)
CIAN = lineal(0.30, 0.82, 0.88)  # #4dd0e1, el del contorno de resaltado
AMBAR = (*lineal(0.96, 0.73, 0.26), 1)  # lesiones en ámbar (RNF-06)
TEJIDO = {"vasos": (*lineal(0.75, 0.22, 0.17), 1), "esqueleto": (*lineal(0.91, 0.88, 0.80), 1), "piel": (*lineal(0.91, 0.72, 0.64), 1)}
TEJIDO_SANO = (*lineal(0.85, 0.50, 0.53), 1)


def opcion(args, nombre, defecto):
    if nombre in args:
        i = args.index(nombre)
        valor = args[i + 1]
        del args[i:i + 2]
        return valor
    return defecto


def material(nombre, color, emision=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = 0.35  # tejido húmedo
    b.inputs["Coat Weight"].default_value = 0.3
    if emision:
        b.inputs["Emission Color"].default_value = color
        b.inputs["Emission Strength"].default_value = emision
    return m


def luz(nombre, tipo, energia, color, posicion, mirar_a):
    datos = bpy.data.lights.new(nombre, tipo)
    datos.energy, datos.color = energia, color
    if tipo == "AREA":
        datos.size = 2.0
    obj = bpy.data.objects.new(nombre, datos)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = posicion
    obj.rotation_euler = (Vector(mirar_a) - Vector(posicion)).to_track_quat("-Z", "Y").to_euler()
    return obj


def main():
    args = comun.argumentos()
    lesion = set(filter(None, opcion(args, "--lesion", "").split(",")))
    giro = math.radians(float(opcion(args, "--giro", "20")))
    muestras = int(opcion(args, "--muestras", "64"))
    quitar = tuple(filter(None, opcion(args, "--quitar", "").split(",")))
    crecer = set(filter(None, opcion(args, "--crecer", "").split(",")))
    transparente = tuple(filter(None, opcion(args, "--transparente", "").split(",")))
    salida, modelos = args[0], args[1:]
    if not modelos:
        sys.exit("Falta al menos un GLB")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    for ruta in modelos:
        bpy.ops.import_scene.gltf(filepath=ruta)
    for o in [o for o in bpy.context.scene.objects if quitar and o.name.startswith(quitar)]:
        bpy.data.objects.remove(o, do_unlink=True)
    mallas = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in mallas:
        if o.name in crecer and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                k.value = 1.0
    faltan = lesion - {o.name for o in mallas}
    if faltan:
        sys.exit(f"Los nodos de --lesion no están en los modelos: {sorted(faltan)}")
    for o in mallas:
        capa = o.get("capa", "")
        o.data.materials.clear()
        o.data.materials.append(material(o.name, AMBAR, 0.6) if o.name in lesion else material(o.name, TEJIDO.get(capa, TEJIDO_SANO)))
        if transparente and o.name.startswith(transparente):
            o.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.3
        for p in o.data.polygons:
            p.use_smooth = True

    # Encuadre de frente (en Blender la cara anterior mira hacia −Y), con un giro leve para dar volumen.
    puntos = [o.matrix_world @ Vector(v) for o in mallas for v in o.bound_box]
    minimo = Vector(map(min, zip(*puntos)))
    maximo = Vector(map(max, zip(*puntos)))
    centro, tam = (minimo + maximo) / 2, (maximo - minimo)
    camara = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    bpy.context.scene.collection.objects.link(camara)
    camara.data.lens = 50
    alto, ancho = 500, 800
    sensor = camara.data.sensor_width
    fov_h = 2 * math.atan(sensor / 2 / camara.data.lens)
    fov_v = 2 * math.atan(math.tan(fov_h / 2) * alto / ancho)
    distancia = 1.25 * max(tam.z / 2 / math.tan(fov_v / 2), max(tam.x, tam.y) / 2 / math.tan(fov_h / 2)) + max(tam.x, tam.y) / 2
    camara.location = centro + Vector((math.sin(giro), -math.cos(giro), 0.08)) * distancia
    camara.rotation_euler = (centro - camara.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = camara

    # Misma luz para todas las enfermedades: principal cálida, relleno suave y contra cian.
    d = distancia
    luz("principal", "AREA", 60 * d * d, (1.0, 0.95, 0.9), centro + Vector((-0.6, -1.0, 0.8)) * d, centro)
    luz("relleno", "AREA", 20 * d * d, (0.9, 0.95, 1.0), centro + Vector((1.0, -0.6, 0.1)) * d, centro)
    luz("contra", "AREA", 90 * d * d, CIAN, centro + Vector((0.2, 1.0, 0.4)) * d, centro)

    mundo = bpy.data.worlds.new("fondo")
    mundo.use_nodes = True
    mundo.node_tree.nodes["Background"].inputs["Color"].default_value = (*FONDO, 1)
    mundo.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0  # la cámara ve el color exacto
    escena = bpy.context.scene
    escena.world = mundo
    escena.render.engine = "CYCLES"
    escena.cycles.device = "CPU"
    escena.cycles.samples = muestras
    escena.cycles.use_denoising = True
    escena.view_settings.view_transform = "Standard"  # el fondo sale con su color exacto
    escena.render.resolution_x, escena.render.resolution_y = ancho, alto
    escena.render.image_settings.file_format = "JPEG"
    escena.render.image_settings.quality = 88
    escena.render.filepath = os.path.abspath(salida)
    bpy.ops.render.render(write_still=True)
    print(f"Imagen: {salida} ({os.path.getsize(salida) / 1024:.0f} KB, {ancho}×{alto})")


main()
