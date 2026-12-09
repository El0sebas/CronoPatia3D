"""T-64: divide el cuerpo de Z-Anatomy en un GLB por capa y comprueba los límites de tamaño.

La receta es un JSON con una entrada por capa (piel, musculos, esqueleto, organos, vasos). Cada capa tiene
nodos, y cada nodo sale de una de estas formas:
  - "nombresOriginales": objetos de Z-Anatomy unidos en un solo nodo (p. ej. los lóbulos de un pulmón);
  - "colecciones": todo lo que tiene forma dentro de esas colecciones de Z-Anatomy (p. ej. el esqueleto);
  - "envolvente": una superficie que envuelve esas colecciones (Z-Anatomy no trae piel: se genera
    rellenando el volumen de músculos y huesos con vóxeles y suavizándolo).
Cada nodo se puede simplificar ("proporcion" de caras que se conservan) y queda en coordenadas del mundo,
así todas las capas encajan. El nombre del nodo es su "id" (español sin tildes) y guarda "nombreOriginal".

Uso:
    blender -b -P capas-cuerpo.py -- <Startup.blend> <receta.json> <carpeta-salida> [--draco] [--maximo-mb 10] [--total-mb 30]
    python capas-cuerpo.py <Startup.blend> <receta.json> <carpeta-salida>        (bpy de pip: sin Draco)
"""
import json
import os
import re
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402  (con el bpy de pip, bmesh solo existe después de importar bpy)
import bmesh  # noqa: E402

import comun  # noqa: E402

ETIQUETA = re.compile(r"\.(g|j|t|s|i)$")  # puntos y rótulos de Z-Anatomy: no tienen forma
# Colores de RNF-06: tejido en rosados y rojos suaves, hueso marfil; aspecto de tejido húmedo (poca rugosidad).
COLORES = {
    "piel": (0.91, 0.72, 0.64, 1), "musculos": (0.71, 0.33, 0.30, 1), "esqueleto": (0.91, 0.88, 0.80, 1),
    "organos": (0.85, 0.50, 0.53, 1), "vasos": (0.75, 0.22, 0.17, 1),
}


def opciones(args):
    draco = "--draco" in args
    valores = {"--maximo-mb": 10.0, "--total-mb": 30.0}
    resto = []
    i = 0
    while i < len(args):
        if args[i] in valores:
            valores[args[i]] = float(args[i + 1])
            i += 2
            continue
        if args[i] != "--draco":
            resto.append(args[i])
        i += 1
    return resto, draco, valores["--maximo-mb"], valores["--total-mb"]


def con_forma(objetos):
    return [o for o in objetos if o.type in {"MESH", "CURVE", "SURFACE", "META"} and not ETIQUETA.search(o.name)]


def de_colecciones(nombres):
    faltan = [n for n in nombres if n not in bpy.data.collections]
    if faltan:
        sys.exit(f"No existen estas colecciones en Z-Anatomy: {faltan}")
    vistos = {}
    for n in nombres:
        for o in con_forma(bpy.data.collections[n].all_objects):
            vistos[o.name] = o
    return list(vistos.values())


def de_nombres(nombres):
    faltan = [n for n in nombres if n not in bpy.data.objects]
    if faltan:
        sys.exit(f"No están en Z-Anatomy: {faltan}")
    return [bpy.data.objects[n] for n in nombres]


def unir(objetos, nombre):
    """Une las formas de varios objetos (en coordenadas del mundo) en una malla nueva."""
    grafo = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for o in objetos:
        try:
            m = bpy.data.meshes.new_from_object(o.evaluated_get(grafo), depsgraph=grafo)
        except RuntimeError:
            continue  # objetos sin geometría evaluable
        m.transform(o.matrix_world)
        bm.from_mesh(m)
        bpy.data.meshes.remove(m)
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    return malla


def aplicar(objeto, escena, *modificadores):
    """Aplica modificadores evaluando el objeto en su escena (sirve sin contexto de ventana)."""
    for tipo, ajustes in modificadores:
        m = objeto.modifiers.new(tipo.lower(), tipo)
        for k, v in ajustes.items():
            setattr(m, k, v)
    with bpy.context.temp_override(scene=escena, view_layer=escena.view_layers[0]):
        grafo = bpy.context.evaluated_depsgraph_get()
        nueva = bpy.data.meshes.new_from_object(objeto.evaluated_get(grafo), depsgraph=grafo)
    objeto.modifiers.clear()
    vieja, objeto.data = objeto.data, nueva
    bpy.data.meshes.remove(vieja)


def material(capa):
    m = bpy.data.materials.new(f"tejido_{capa}")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = COLORES[capa]
    bsdf.inputs["Roughness"].default_value = 0.35
    return m


def construir_nodo(capa, nodo, escena):
    if "envolvente" in nodo:
        fuentes = de_colecciones(nodo["envolvente"])
    elif "colecciones" in nodo:
        fuentes = de_colecciones(nodo["colecciones"])
    else:
        fuentes = de_nombres(nodo["nombresOriginales"])
    objeto = bpy.data.objects.new(nodo["id"], unir(fuentes, nodo["id"]))
    escena.collection.objects.link(objeto)
    if "envolvente" in nodo:
        aplicar(objeto, escena, ("REMESH", {"mode": "VOXEL", "voxel_size": nodo.get("voxel", 0.008), "adaptivity": 0}),
                ("SMOOTH", {"iterations": nodo.get("suavizado", 8), "factor": 0.6}))
    if nodo.get("proporcion", 1) < 1:
        aplicar(objeto, escena, ("DECIMATE", {"ratio": nodo["proporcion"]}))
    for p in objeto.data.polygons:
        p.use_smooth = True
    objeto.data.materials.append(material(capa))
    objeto["capa"] = capa
    objeto["nombreOriginal"] = ("envolvente de: " + ", ".join(nodo["envolvente"])) if "envolvente" in nodo else \
        ", ".join(nodo.get("nombresOriginales") or nodo["colecciones"])
    return objeto


def main():
    args, draco, maximo_mb, total_mb = opciones(comun.argumentos())
    entrada, receta_ruta, salida = args
    receta = json.load(open(receta_ruta, encoding="utf-8"))
    errores = [f"capa desconocida: {c}" for c in receta if c not in comun.CAPAS]
    errores += [f"{c}: id no válido {n.get('id')!r}" for c, nodos in receta.items() for n in nodos if not comun.ID_VALIDO.match(n.get("id", ""))]
    if errores:
        sys.exit("Receta con errores:\n  " + "\n  ".join(errores))
    os.makedirs(salida, exist_ok=True)
    comun.abrir(entrada)
    escena = bpy.data.scenes.get(comun.ESCENA) or bpy.data.scenes.new(comun.ESCENA)
    total, problemas = 0.0, []
    for capa, nodos in receta.items():
        t0 = time.time()
        objetos = [construir_nodo(capa, n, escena) for n in nodos]
        ruta = os.path.join(salida, f"cuerpo-{capa}.glb")
        comun.exportar(ruta, objetos, draco)
        mb = os.path.getsize(ruta) / 1e6
        total += mb
        vertices = sum(len(o.data.vertices) for o in objetos)
        print(f"{ruta}: {mb:.2f} MB · {len(objetos)} nodos · {vertices} vértices · {time.time() - t0:.0f} s")
        for o in objetos:
            print(f"    {o.name:<24} {len(o.data.vertices):>7} vértices")
        if mb > maximo_mb:
            problemas.append(f"{ruta} pesa {mb:.2f} MB (máximo {maximo_mb:g} MB por archivo)")
    print(f"Total: {total:.2f} MB{' con Draco' if draco else ' sin Draco'}")
    if total > total_mb:
        problemas.append(f"las capas suman {total:.2f} MB (máximo {total_mb:g} MB por enfermedad, contando órgano y tejido)")
    if problemas:
        sys.exit("FUERA DE PRESUPUESTO:\n  " + "\n  ".join(problemas))


main()
