#!/bin/bash
# Levanta vite en el puerto 5199, ejecuta el comando dado y apaga el servidor.
cd /home/claude/cronopatia3d && (npx vite --port 5199 --strictPort > /tmp/vite-5199.log 2>&1 &) && sleep 4
"$@"; codigo=$?
pkill -f "vite --port 5199"; exit $codigo
