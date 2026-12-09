"""Pasa las imágenes de las tarjetas del fondo azul noche (#0b1a33) al fondo lavanda del diseño claro.

Cada píxel se separa del fondo según su distancia al azul noche (los bordes suavizados quedan a medias) y el
fondo se cambia por un degradado radial lavanda (#fbfaff al centro, #dfe2ff en los bordes), el mismo de la vista 3D.
Uso: python3 herramientas/sesion/aclarar-tarjetas.py public/modelos/*/tarjeta.jpg
"""
import sys
import numpy as np
from PIL import Image

OSCURO = np.array([0x0B, 0x1A, 0x33], float)
for ruta in sys.argv[1:]:
    im = np.array(Image.open(ruta).convert("RGB"), float)
    h, w, _ = im.shape
    alfa = np.clip((np.linalg.norm(im - OSCURO, axis=2) - 6) / 70, 0, 1)[..., None]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.clip(np.sqrt(((xx - w / 2) / (w * 0.6)) ** 2 + ((yy - h * 0.45) / (h * 0.6)) ** 2), 0, 1)[..., None]
    claro = np.array([0xFB, 0xFA, 0xFF], float) * (1 - r) + np.array([0xDF, 0xE2, 0xFF], float) * r
    Image.fromarray(np.clip(im + (1 - alfa) * (claro - OSCURO), 0, 255).astype("uint8")).save(ruta, quality=90)
    print(ruta)
