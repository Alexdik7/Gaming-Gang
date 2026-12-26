#!/bin/sh
# Figuren neu erzeugen: alle Figuren + anim.glb nach public/assets/figuren/. Einzelne: ./bau.sh spieler_a anim
cd "$(dirname "$0")/../.." && exec python3 -I tools/figuren/bau.py "$@"
