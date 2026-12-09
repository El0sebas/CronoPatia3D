"""Pasa las imágenes de las tarjetas del fondo azul noche (#0b1a33) al fondo lavanda del diseño claro.

Corre dentro de Blender (usa su API de imágenes y el numpy que trae Blender, sin dependencias nuevas).
Cada píxel se separa del fondo según su distancia al azul noche (los bordes suavizados quedan a medias) y el
fondo se cambia por un degradado radial lavanda (#fbfaff al centro, #dfe2ff en los bordes), el mismo de la vista 3D.

Uso: blender -b --python herramientas/blender/aclarar-tarjeta.py -- public/modelos/<id>/tarjeta.jpg [...]
"""
import sys

import bpy
import numpy as np

OSCURO = np.array([0x0B, 0x1A, 0x33], float)
CENTRO = np.array([0xFB, 0xFA, 0xFF], float)
BORDE = np.array([0xDF, 0xE2, 0xFF], float)


def aclarar(ruta: str) -> None:
    img = bpy.data.images.load(ruta)
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    # Blender guarda las filas de abajo hacia arriba; el degradado se calcula con la y de arriba hacia abajo.
    im = px.reshape(h, w, 4)[::-1, :, :3].astype(float) * 255
    alfa = np.clip((np.linalg.norm(im - OSCURO, axis=2) - 6) / 70, 0, 1)[..., None]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.clip(np.sqrt(((xx - w / 2) / (w * 0.6)) ** 2 + ((yy - h * 0.45) / (h * 0.6)) ** 2), 0, 1)[..., None]
    claro = CENTRO * (1 - r) + BORDE * r
    salida = np.clip(im + (1 - alfa) * (claro - OSCURO), 0, 255) / 255
    px.reshape(h, w, 4)[::-1, :, :3] = salida
    img.pixels.foreach_set(px)
    # save() escribe los píxeles tal cual (save_render les aplicaría la transformación de color de la escena).
    img.file_format = "JPEG"
    img.save(filepath=ruta, quality=90)
    print(ruta)


for ruta in sys.argv[sys.argv.index("--") + 1:]:
    aclarar(ruta)
