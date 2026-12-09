"""Funciones comunes de los scripts de Blender que preparan Z-Anatomy (PLAN, módulo 8).

Funcionan con Blender 5.2 LTS completo (`blender -b -P script.py -- args`) y con el módulo `bpy` 5.2
de pip (`python script.py args`); la compresión Draco solo la trae la aplicación completa.
"""
import json
import re
import sys
from pathlib import Path

import bpy

ID_VALIDO = re.compile(r"^[a-z0-9_]+$")  # español sin tildes ni ñ (constitución §5)
CAPAS = {"piel", "musculos", "esqueleto", "organos", "vasos"}
ESCENA = "cronopatia"
PROPIO = "modelo propio"
# Colores de RNF-06 (sRGB): tejido en rosados y rojos suaves, hueso marfil; aspecto de tejido húmedo.
COLORES = {
    "piel": (0.91, 0.72, 0.64), "musculos": (0.71, 0.33, 0.30), "esqueleto": (0.91, 0.88, 0.80),
    "organos": (0.85, 0.50, 0.53), "vasos": (0.75, 0.22, 0.17),
}


def lineal(c: float) -> float:
    """Blender trabaja en color lineal; los colores del proyecto están en sRGB."""
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material_capa(capa: str):
    """Un material por capa con el color del proyecto; la app lo copia para cada parte."""
    nombre = f"tejido_{capa}"
    if nombre in bpy.data.materials:
        return bpy.data.materials[nombre]
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*map(lineal, COLORES[capa]), 1)
    bsdf.inputs["Roughness"].default_value = 0.35
    return m  # nombreOriginal de las estructuras que no salen de Z-Anatomy


def argumentos() -> list[str]:
    """Los argumentos del script: tras `--` con `blender -b -P`, o los normales con `python`."""
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]


def abrir(ruta: str) -> None:
    bpy.ops.wm.open_mainfile(filepath=str(ruta))


def leer_lista(ruta: str) -> list[dict]:
    """Estructuras a conservar: una lista o un catálogo `{"estructuras": [...]}` con `id` y `nombreOriginal`."""
    datos = json.loads(Path(ruta).read_text(encoding="utf-8"))
    lista = datos["estructuras"] if isinstance(datos, dict) else datos
    # Las del nivel tejido las modela el proyecto (T-71): no están en Z-Anatomy.
    lista = [e for e in lista if not e.get("nombreOriginal", "").startswith(PROPIO)]
    errores = []
    for e in lista:
        if not ID_VALIDO.match(e.get("id", "")):
            errores.append(f"id no válido (minúsculas, números y _; sin tildes ni ñ): {e.get('id')!r}")
        if not e.get("nombreOriginal"):
            errores.append(f"{e.get('id')}: falta nombreOriginal")
        if "capa" in e and e["capa"] not in CAPAS:
            errores.append(f"{e['id']}: capa desconocida {e['capa']!r}")
    ids = [e.get("id") for e in lista]
    errores += [f"id repetido: {i}" for i in sorted({i for i in ids if ids.count(i) > 1})]
    if errores:
        sys.exit("Lista de estructuras con errores:\n  " + "\n  ".join(errores))
    return lista


def recortar_y_renombrar(lista: list[dict]) -> list[bpy.types.Object]:
    """Copia cada estructura de la lista a una escena nueva, como malla, con su nombre en español.

    Los vasos de Z-Anatomy son curvas con grosor: se convierten en malla con sus modificadores aplicados.
    Cada copia guarda el nombre de Z-Anatomy en `nombreOriginal` (sale en `extras` del glTF).
    """
    faltan = [e["nombreOriginal"] for e in lista if e["nombreOriginal"] not in bpy.data.objects]
    if faltan:
        sys.exit(f"No están en Z-Anatomy: {faltan}")
    escena = bpy.data.scenes.get(ESCENA) or bpy.data.scenes.new(ESCENA)
    for o in list(escena.collection.objects):
        escena.collection.objects.unlink(o)
    grafo = bpy.context.evaluated_depsgraph_get()
    copias = []
    for e in lista:
        original = bpy.data.objects[e["nombreOriginal"]]
        if original.type not in {"MESH", "CURVE", "SURFACE", "META"}:
            sys.exit(f"{e['nombreOriginal']} es de tipo {original.type}: no tiene forma que exportar")
        malla = bpy.data.meshes.new_from_object(original.evaluated_get(grafo), preserve_all_data_layers=True, depsgraph=grafo)
        malla.name = e["id"]
        copia = bpy.data.objects.new(e["id"], malla)
        copia.matrix_world = original.matrix_world.copy()
        copia["nombreOriginal"] = e["nombreOriginal"]
        if "capa" in e:
            copia["capa"] = e["capa"]
            malla.materials.clear()
            malla.materials.append(material_capa(e["capa"]))
            for p in malla.polygons:
                p.use_smooth = True
                p.material_index = 0
        escena.collection.objects.link(copia)
        copias.append(copia)
    if bpy.context.window:  # con interfaz, que se vea la escena nueva
        bpy.context.window.scene = escena
    return copias


def draco_disponible() -> bool:
    try:
        from io_scene_gltf2.io.com.library import dll_path

        ruta = dll_path("bf_intern_draco_bridge", "Draco")
        return bool(ruta and ruta.exists())
    except Exception:
        return False


def exportar(salida: str, objetos: list[bpy.types.Object], draco: bool) -> None:
    """Exporta solo `objetos` a GLB (Y arriba, como glTF), con sus `extras` y, si se pide, con Draco."""
    if draco and not draco_disponible():
        sys.exit("Este Blender no trae Draco (el módulo bpy de pip no lo incluye): usa la aplicación completa de Blender 5.2 LTS")
    escena = bpy.data.scenes[ESCENA]
    capa_vista = escena.view_layers[0]
    for o in escena.objects:
        o.select_set(o in objetos, view_layer=capa_vista)
    with bpy.context.temp_override(scene=escena, view_layer=capa_vista):
        bpy.ops.export_scene.gltf(
            filepath=str(salida),
            export_format="GLB",
            use_selection=True,
            use_active_scene=True,
            export_extras=True,
            export_apply=True,
            export_yup=True,
            export_draco_mesh_compression_enable=draco,
            export_animations=True,
        )


def nodos_glb(ruta: str) -> list[dict]:
    """Lee los nodos de un GLB (nombre y extras) para comprobar lo exportado sin abrir Blender."""
    datos = Path(ruta).read_bytes()
    largo = int.from_bytes(datos[12:16], "little")
    gltf = json.loads(datos[20:20 + largo])
    return [{"nombre": n.get("name"), "extras": n.get("extras", {}), "malla": "mesh" in n} for n in gltf.get("nodes", [])]
