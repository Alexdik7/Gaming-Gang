"""Setzt Aufnahmen nebeneinander: python3 tools/bogen.py <ziel.png> <bild> [<bild> …]"""
import sys
from PIL import Image
ims = [Image.open(f).convert('RGB') for f in sys.argv[2:]]
b = Image.new('RGB', (sum(i.width for i in ims), max(i.height for i in ims)), (20, 20, 20)); x = 0
for i in ims: b.paste(i, (x, 0)); x += i.width
b.save(sys.argv[1])
