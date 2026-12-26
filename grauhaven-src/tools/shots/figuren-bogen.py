"""Fasst Bildfolgen der Figuren-Aufnahmen zu einem Bogen zusammen: python3 -I tools/shots/figuren-bogen.py <praefix> <anzahl|name,name,…> [x0 y0 x1 y1]"""
import sys
from pathlib import Path
from PIL import Image
ziel = Path(__file__).resolve().parents[2] / 'tests' / 'shots' / 'figuren'
pre = sys.argv[1]
namen = [f'{pre}-{i + 1}' for i in range(int(sys.argv[2]))] if sys.argv[2].isdigit() else sys.argv[2].split(',')
n = len(namen)
kasten = tuple(int(v) for v in sys.argv[3:7]) if len(sys.argv) >= 7 else None
bilder = [Image.open(ziel / f'{x}.png') for x in namen]
if kasten: bilder = [b.crop(kasten) for b in bilder]
b, h = bilder[0].size; sp = 3; ze = (n + sp - 1) // sp
bogen = Image.new('RGB', (b * sp, h * ze), (20, 30, 40))
for i, im in enumerate(bilder): bogen.paste(im, ((i % sp) * b, (i // sp) * h))
bogen.save(ziel / f'{pre}-folge.png'); print(bogen.size)
