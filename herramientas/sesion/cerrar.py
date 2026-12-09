"""Cierra una tarea: anota su estado en el generador, regenera TASKS.md, hace commit y sube.
Uso: python3 cerrar.py T-XX "evidencia" "título del commit" "cuerpo" archivo1 archivo2 ..."""
import re, subprocess, sys
tid, evid, titulo, cuerpo, archivos = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], [a.removeprefix('cronopatia3d/') for a in sys.argv[5:]]
g = '/home/claude/scripts/gen_tasks.py'; s = open(g).read()
i = s.index('ESTADO={'); j = s.index('}', i)
bloque = s[i:j]
linea = f'"{tid}":("Completada",{evid!r}),'
if f'"{tid}":' in bloque:
    bloque = re.sub(rf'"{tid}":\(.*?\),?\n', linea + '\n', bloque)
else:
    bloque = bloque.replace('ESTADO={', 'ESTADO={' + linea + '\n        ', 1)
s = s[:i] + bloque + s[j:]
n = len(re.findall(r'"Completada"', bloque))
s = re.sub(r"- \*\*Tareas completadas:\*\* \d+ de \{N\}", f"- **Tareas completadas:** {n} de {{N}}", s)
s = re.sub(r"completadas T-01 a T-\d+\.", f"completadas T-01 a {tid}.", s)
open(g, 'w').write(s)
subprocess.run(['python3', g], check=True, stdout=subprocess.DEVNULL)
t = open('/home/claude/TASKS.md').read(); open('/home/claude/TASKS.md', 'w').write(re.sub(r'\n{3,}', '\n\n', t))
repo = '/home/claude/cronopatia3d'
subprocess.run(['cp', '/home/claude/TASKS.md', repo], check=True)
for paso in (['npm', 'test'], ['npm', 'run', 'build']):
    r = subprocess.run(paso, cwd=repo, capture_output=True, text=True)
    if r.returncode: sys.exit(f"falló {' '.join(paso)}:\n{r.stdout[-1500:]}{r.stderr[-800:]}")
    resumen = [l.strip() for l in r.stdout.splitlines() if 'Tests ' in l or 'Test Files' in l or 'built in' in l]
    cuerpo += '\n' + ' · '.join(resumen)
msg = f"{tid}: {titulo}\n\n{cuerpo}\nTrabajo hecho por IA (constitución §9.8).\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01GrXgVbuLpKh4ZmmJZjJeP7\n"
subprocess.run(['git', 'add', 'TASKS.md', *archivos], cwd=repo, check=True)
subprocess.run(['git', 'commit', '-q', '-F', '-'], input=msg, text=True, cwd=repo, check=True)
r = subprocess.run(['git', '-c', 'push.negotiate=true', 'push', '-q', 'origin', 'main'], cwd=repo, capture_output=True, text=True)
remoto = subprocess.run(['git', 'ls-remote', 'origin', 'main'], cwd=repo, capture_output=True, text=True).stdout.split()[0]
local = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=repo, capture_output=True, text=True).stdout.strip()
print(f"{tid} cerrada · {n} completadas · subido: {'sí' if remoto == local else 'NO'} ({local[:7]})")
