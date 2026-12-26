#!/usr/bin/env python3
"""Bildbogen aus Aufnahmen: python3 -I tools/figuren/bogen.py <ziel.png> <skala> <bild1> <bild2> ...  (nebeneinander, fuer die Sichtpruefung)."""
import sys
from PIL import Image
ziel, sk = sys.argv[1], float(sys.argv[2]); bs = [Image.open(p).convert('RGB') for p in sys.argv[3:]]
bs = [b.resize((int(b.width * sk), int(b.height * sk)), Image.LANCZOS) for b in bs]
out = Image.new('RGB', (sum(b.width for b in bs), max(b.height for b in bs)), (20, 20, 20)); x = 0
for b in bs: out.paste(b, (x, 0)); x += b.width
out.save(ziel)
