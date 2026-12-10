"""Pulmones de tuberculosis con todo en su lugar real, en un solo GLB (organo.glb), con el nivel tejido.

Usa las mismas piezas que cáncer de pulmón (organo-cancer-pulmon.py): lóbulos, vía aérea y ganglios de Z-Anatomy
bajo el nodo "respirar". Agrega, como modelos propios con la deformación "crecer":
  - "granuloma": la barrera de células que encierra a los microbios, en la parte alta del lóbulo superior derecho.
  - "lesion_activa": la zona enferma alrededor, cuando la infección se activa.
  - "cavidad": el hueco oscuro que queda cuando el centro de la lesión se abre hacia un bronquio.
  - "miliar": nódulos muy pequeños esparcidos por los dos pulmones.
  - "foco_cerebro", "foco_rinon" y "foco_columna": tuberculosis fuera de los pulmones.
Caminos (puntos vacíos): "aire" (de la tráquea al lóbulo superior derecho), "sangre_cerebro" y "sangre_rinon".
El nivel tejido (tejido_alveolo.py): tres alvéolos en corte junto al bronquio principal derecho, lejos de la lesión.

Uso:
    blender -b -P organo-tuberculosis.py -- <Startup.blend> <lista.json> <salida.glb> <encuadres.json> [--sin-draco]
"""
import importlib.util
import json
import math
import os
import random
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import comun  # noqa: E402
import tejido_alveolo  # noqa: E402

_spec = importlib.util.spec_from_file_location("organo_cancer_pulmon", os.path.join(AQUI, "organo-cancer-pulmon.py"))
cp = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(cp)

COLOR_GRANULOMA = (0.95, 0.93, 0.86)
COLOR_LESION = (0.86, 0.78, 0.55)
COLOR_CAVIDAD = (0.18, 0.09, 0.10)
COLOR_FOCO = (0.93, 0.86, 0.62)


def nodulos(nombre, centros, radio, escena, color):
    """Muchas esferas pequeñas en una sola malla, con "crecer" de casi nada a su tamaño."""
    bm = bmesh.new()
    for c in centros:
        m = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=radio)
        bmesh.ops.translate(bm, verts=m["verts"], vec=c)
    malla = bpy.data.meshes.new(nombre)
    bm.to_mesh(malla)
    bm.free()
    malla.materials.append(cp.material(nombre, color, 0.6))
    obj = bpy.data.objects.new(nombre, malla)
    escena.collection.objects.link(obj)
    final = [v.co.copy() for v in malla.vertices]
    # Cada nódulo se encoge hacia su propio centro.
    por_centro = [min(centros, key=lambda c: (c - v).length) for v in final]
    for v, c in zip(malla.vertices, por_centro):
        v.co = c + (v.co - c) * 0.05
    obj.shape_key_add(name="Basis")
    sk = obj.shape_key_add(name="crecer")
    for i, co in enumerate(final):
        sk.data[i].co = co
    obj["capa"], obj["nombreOriginal"] = "organos", comun.PROPIO + ": nódulos miliares"
    return obj


def dentro(arbol, p, centro_lobulo):
    """¿El punto está dentro del lóbulo? (el rayo hacia fuera cruza la superficie un número impar de veces)."""
    d = (p - centro_lobulo).normalized()
    cruces, origen = 0, p
    for _ in range(8):
        hit, *_ = arbol.ray_cast(origen, d, 1.0)
        if hit is None:
            break
        cruces += 1
        origen = hit + d * 1e-4
    return cruces % 2 == 1


def main():
    args = comun.argumentos()
    draco = "--sin-draco" not in args
    entrada, lista_ruta, salida, encuadres_ruta = [a for a in args if a != "--sin-draco"]
    comun.abrir(entrada)
    copias = comun.recortar_y_renombrar(comun.leer_lista(lista_ruta))
    escena = bpy.data.scenes[comun.ESCENA]
    por_id = {c.name: c for c in copias}

    # Lesión en la parte alta (apical) del lóbulo superior derecho, un poco hacia dentro.
    lobulo = cp.vertices_mundo("Superior lobe of right lung")
    centro_lob = cp.centro(lobulo)
    alto = sorted(lobulo, key=lambda v: v.z)[-max(10, len(lobulo) // 12):]
    sitio = cp.centro(alto).lerp(centro_lob, 0.38)
    granuloma = cp.bulto("granuloma", sitio, 0.009, escena, 0.7, COLOR_GRANULOMA)
    lesion = cp.bulto("lesion_activa", sitio + Vector((0.004, 0, -0.004)), 0.022, escena, 2.9, COLOR_LESION)
    cavidad = cp.bulto("cavidad", sitio, 0.012, escena, 5.3, COLOR_CAVIDAD, minimo=0.02)
    for o in (granuloma, lesion, cavidad):
        o["nombreOriginal"] = comun.PROPIO + ": " + {"granuloma": "granuloma", "lesion_activa": "lesión activa", "cavidad": "cavidad"}[o.name]

    cp.hinchar(por_id["ganglios_traqueobronquiales_inferiores"], 1.3)

    # Nódulos miliares: puntos al azar (fijos) dentro de los cinco lóbulos.
    azar = random.Random(7)
    centros = []
    for nombre in ("Superior lobe of right lung", "Middle lobe of right lung", "Inferior lobe of right lung",
                   "Superior lobe of left lung", "Inferior lobe of left lung"):
        vs = cp.vertices_mundo(nombre)
        arbol, c = cp.arbol(nombre), cp.centro(vs)
        bajo, alto_ = Vector(map(min, zip(*vs))), Vector(map(max, zip(*vs)))
        puestos = 0
        while puestos < 26:
            p = Vector([azar.uniform(bajo[i], alto_[i]) for i in range(3)])
            if dentro(arbol, p, c):
                centros.append(p)
                puestos += 1
    miliar = nodulos("miliar", centros, 0.0022, escena, COLOR_FOCO)

    # Focos fuera de los pulmones, en la superficie de cada órgano.
    cerebro_c = cp.centro(cp.vertices_mundo("Superior temporal gyrus (Lateral part).r"))
    p_cerebro = cp.en_superficie("Superior temporal gyrus (Lateral part).r", cerebro_c + Vector((-0.08, -0.02, 0.0)), cerebro_c)
    rinon = cp.vertices_mundo("Kidney.r")
    rinon_c = cp.centro(rinon)
    p_rinon = cp.en_superficie("Kidney.r", rinon_c + Vector((-0.08, 0.04, 0.0)), rinon_c)
    l1 = cp.vertices_mundo("Vertebra L1")
    l1_c = cp.centro(l1)
    p_columna = cp.en_superficie("Vertebra L1", l1_c + Vector((0, -0.12, 0)), l1_c)
    focos = [cp.bulto("foco_cerebro", p_cerebro, 0.012, escena, 1.9, COLOR_FOCO), cp.bulto("foco_rinon", p_rinon, 0.012, escena, 3.1, COLOR_FOCO),
             cp.bulto("foco_columna", p_columna, 0.011, escena, 4.4, COLOR_FOCO)]

    # Respiración (como en cáncer de pulmón).
    lobulos = [c for c in copias if c.name.startswith("lobulo")]
    pecho = cp.centro([v for o in lobulos for v in (o.matrix_world @ w.co for w in o.data.vertices)])
    respirar = bpy.data.objects.new("respirar", None)
    escena.collection.objects.link(respirar)
    respirar.location = pecho
    escena.view_layers[0].update()
    for o in [*copias, granuloma, lesion, cavidad, miliar]:
        mundo = o.matrix_world.copy()
        o.parent = respirar
        o.matrix_parent_inverse = Matrix.Translation(-pecho)
        o.matrix_world = mundo
    respirar.animation_data_create()
    respirar.animation_data.action = bpy.data.actions.new("respirar")
    for cuadro, e in zip((1, 12, 24), cp.RESPIRAR):
        respirar.scale = (e,) * 3
        respirar.keyframe_insert(data_path="scale", frame=cuadro)
    respirar.scale = (1, 1, 1)

    # Caminos: el aire que entra por la tráquea hasta la lesión, y la sangre del pulmón a los órganos.
    traquea = cp.vertices_mundo("Trachea")
    traquea_alta = max(traquea, key=lambda v: v.z)
    principal = cp.puntos_curva("Right main bronchus")
    bronquio = cp.puntos_curva("Right superior lobar bronchus")
    corazon = cp.centro(cp.vertices_mundo("Left atrium"))
    arco = max(cp.puntos_curva("Aortic arch"), key=lambda v: v.z)
    carotida_alta = max(cp.vertices_mundo("Right common carotid artery"), key=lambda v: v.z)
    aorta_abd = cp.puntos_curva("Abdominal aorta")
    vacios = []
    vacios += cp.camino("aire", [traquea_alta + Vector((0, 0, 0.04)), traquea_alta, principal[0], principal[-1], bronquio[-1], sitio], 16, escena)
    vacios += cp.camino("sangre_cerebro", [sitio, corazon, arco, carotida_alta, p_cerebro], 18, escena)
    vacios += cp.camino("sangre_rinon", [sitio, corazon, aorta_abd[0], aorta_abd[len(aorta_abd) // 2], p_rinon], 16, escena)

    # Nivel tejido: el bloque de alvéolos junto al bronquio principal derecho (el mismo lugar que en cáncer de pulmón).
    delante_derecha = Vector((-0.45, -1, 0.15))
    _, p_tej, _, n_tej = cp.lugar_del_tejido(por_id["bronquio_principal_derecho"], copias, Vector((-0.45, -1, 0.12)).normalized(), sitio)
    ey = -n_tej
    ez = Vector((0, 0, 1)) - n_tej * n_tej.z
    ez.normalize()
    ex = ey.cross(ez).normalized()
    lugar = bpy.data.objects.new("tejido_lugar", None)
    escena.collection.objects.link(lugar)
    lugar.matrix_world = Matrix.Translation(p_tej) @ Matrix((ex, ey, ez)).transposed().to_4x4() @ Matrix.Scale(cp.ESCALA_TEJIDO, 4)
    escena.view_layers[0].update()
    with bpy.context.temp_override(scene=escena):
        _, piezas_tejido = tejido_alveolo.construir(lugar)
    for o in piezas_tejido:
        if o.users_collection and escena.collection not in o.users_collection:
            for col in list(o.users_collection):
                col.objects.unlink(o)
            escena.collection.objects.link(o)

    comun.exportar(salida, [*copias, granuloma, lesion, cavidad, miliar, respirar, *focos, *vacios, lugar, *piezas_tejido], draco)

    def encuadre(objetivo, direccion, distancia):
        return {"posicion": cp.a_gltf(objetivo + direccion.normalized() * distancia), "objetivo": cp.a_gltf(objetivo)}

    encuadres = {
        "organo": encuadre(pecho.lerp(sitio, 0.3), delante_derecha, 0.46),
        "aire": encuadre(traquea_alta.lerp(sitio, 0.6), Vector((-0.3, -1, 0.1)), 0.24),
        "lesion": encuadre(sitio, delante_derecha, 0.12),
        "pulmones": encuadre(pecho, Vector((0, -1, 0.05)), 0.5),
        "tejido": {"posicion": cp.a_gltf(p_tej + n_tej * cp.DISTANCIA_TEJIDO + ez * 0.0006), "objetivo": cp.a_gltf(p_tej + ez * 0.0001)},
    }
    json.dump(encuadres, open(encuadres_ruta, "w"), indent=2)
    print(f"GLB: {salida} ({os.path.getsize(salida) / 1024:.0f} KB{', Draco' if draco else ''})")
    print(f"  lesión en {cp.a_gltf(sitio)} · {len(centros)} nódulos miliares · focos {[cp.a_gltf(f.location) for f in focos]}")
    print(f"  encuadres: {json.dumps(encuadres)}")


main()
