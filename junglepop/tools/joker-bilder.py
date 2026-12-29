# Setzt die Bilder aus joker-bilder.cjs zusammen: assets/ui/joker.webp (acht nebeneinander) und assets/ui/joker-karte.webp (Karte in der Leiste)
import sys, os
from PIL import Image, ImageFilter
q, ziel = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ui')
IDS = 'kletten guss kasten sack mine wach siesta regen'.split()
def bild(k, n):
    im = Image.open(os.path.join(q, k + '.png')).convert('RGBA'); a = im.getchannel('A'); s = Image.new('RGBA', im.size, (58, 28, 6, 0)); s.putalpha(a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.6))); s.alpha_composite(im); return s.resize((n, n), Image.LANCZOS)
N = 144; b = Image.new('RGBA', (N * 8, N))
for i, k in enumerate(IDS): b.paste(bild(k, N), (i * N, 0))
b.save(os.path.join(ziel, 'joker.webp'), quality=88, method=6)
c = Image.new('RGBA', (176, 136))
for k, x, y, n in [('siesta', 0, 4, 92), ('sack', 88, 6, 88), ('mine', 36, 28, 108)]: c.alpha_composite(bild(k, n), (x, y))
c.save(os.path.join(ziel, 'joker-karte.webp'), quality=90, method=6); print(os.path.getsize(os.path.join(ziel, 'joker.webp')), os.path.getsize(os.path.join(ziel, 'joker-karte.webp')))
