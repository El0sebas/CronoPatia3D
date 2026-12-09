"""T-96: enfermedad de prueba desde la plantilla (no se sube a main)."""
import json, shutil, os
R = '<copia temporal del repositorio>/'
plantilla = json.loads(open(R + 'herramientas/plantilla-enfermedad.json').read())
ej = json.load(open(R + 'pruebas/ejemplo/enfermedades/ejemplo.json'))
id_ = 'prueba-ruta'
# Se recorre la plantilla clave por clave y cada valor se llena con contenido ficticio (el de la enfermedad de ejemplo).
d = {}
for k in plantilla:
    if k == 'id': d[k] = id_
    elif k == 'nombre': d[k] = 'Enfermedad de prueba de la ruta [PRUEBA — no es contenido médico]'
    elif k == 'presentacion':
        d[k] = dict(queEs='[PRUEBA] Texto inventado para probar la bienvenida.', paraImaginar='[PRUEBA] Una comparación inventada.',
                    subtitulos=[], citas=[dict(campo='presentacion', fuente=ej['fuentes'][0]['id'], ubicacion='sección 1', fragmento='[PRUEBA] Texto inventado.', verificada=True)])
    else: d[k] = ej[k]
faltan = set(plantilla) - set(d); sobran = set(d) - set(plantilla)
print('claves de la plantilla sin llenar:', faltan or 'ninguna', '| claves extra:', sobran or 'ninguna')
txt = json.dumps(d, ensure_ascii=False)
txt = txt.replace('"modelo-ejemplo.glb"', f'"modelos/{id_}/modelo.glb"').replace('"n1.mp3"', f'"audio/{id_}/n1.mp3"').replace('"n2.mp3"', f'"audio/{id_}/n2.mp3"')
d = json.loads(txt)
# Contenido ficticio de prueba: se marca verificado solo aquí, para que pase el modo presentación. Nunca se sube.
def marcar(x):
    if isinstance(x, dict):
        if 'verificada' in x: x['verificada'] = True
        for v in x.values(): marcar(v)
    elif isinstance(x, list):
        for v in x: marcar(v)
marcar(d)
d['estructuras'] = []
os.makedirs(R + f'public/modelos/{id_}', exist_ok=True); os.makedirs(R + f'public/audio/{id_}', exist_ok=True)
shutil.copy(R + 'pruebas/ejemplo/modelo-ejemplo.glb', R + f'public/modelos/{id_}/modelo.glb')
shutil.copy(R + 'pruebas/ejemplo/tarjeta-ejemplo.png', R + f'public/modelos/{id_}/tarjeta.png')
for n in ('n1', 'n2'): shutil.copy(R + f'pruebas/ejemplo/{n}.mp3', R + f'public/audio/{id_}/{n}.mp3')
open(R + f'public/datos/enfermedades/{id_}.json', 'w').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
indice = json.load(open(R + 'public/datos/indice.json'))
indice.append(dict(id=id_, nombre=d['nombre'], resumen='[PRUEBA — no es contenido médico] Enfermedad de prueba de la ruta de nuevas enfermedades.', imagen=f'modelos/{id_}/tarjeta.png', archivo=f'enfermedades/{id_}.json'))
open(R + 'public/datos/indice.json', 'w').write(json.dumps(indice, ensure_ascii=False, indent=2) + '\n')
print('creada')
