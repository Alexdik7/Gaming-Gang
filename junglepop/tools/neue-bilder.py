# Köpfe und Fähigkeits-Symbole der neuen Figuren aus den Zeichnungen 129 und 130. Aufruf: python3 -I tools/neue-bilder.py
# Hängt an, was es schon gibt: assets/cards.jpg und cards2.jpg (Feld 33 bis 43, davor bleiben die 32 alten), assets/ui/faehig.webp (Reihe 7 und 8).
# Reihenfolge der Köpfe: KOEPFE in js/ui/hud.js, der Symbole: FAEHIG in js/ui/hud.js. Nach tools/laden-bilder.py oder tools/fenster-bilder.py noch einmal laufen lassen.
import os, glob, numpy as np
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = W + '/assets/'; lade = lambda n: Image.open(glob.glob(f'{W}/docs/vorlagen/{n}-*.webp')[0])
B, H, ALT = 228, 192, 32
K = lade(130).convert('RGB'); R = [(0, 336), (336, 339), (675, 349)]; N = 'flocke moos frieda glimmer rollo mimi brauer taucher pfleger drachen lasso'.split(); ORD = 'flocke moos frieda glimmer rollo mimi taucher pfleger drachen lasso brauer'.split()
def kopf(n): i = N.index(n); y, h = R[i // 4]; x = i % 4 * 384; return K.crop((x, y + 2, x + 384, y + 2 + round(384 * H / B))).resize((B, H), Image.LANCZOS)
for f in ('cards.jpg', 'cards2.jpg'):
    a = Image.open(A + f).convert('RGB').crop((0, 0, ALT * B, H)); o = Image.new('RGB', ((ALT + len(ORD)) * B, H)); o.paste(a, (0, 0)); [o.paste(kopf(n), ((ALT + i) * B, 0)) for i, n in enumerate(ORD)]; o.save(A + f, quality=88, optimize=True); print(f, o.size, os.path.getsize(A + f) // 1024, 'KB')
F = lade(129).convert('RGBA'); Y = [(0, [251] * 4), (251, [240, 251, 255, 248]), ([491, 502, 506, 499], [265, 254, 250, 257]), (756, [268] * 4)]; G = 120
a = Image.open(A + 'ui/faehig.webp').convert('RGBA').crop((0, 0, 1200, 720)); o = Image.new('RGBA', (1200, 960)); o.paste(a, (0, 0))
for i in range(16):
    y, h = Y[i // 4]; y = y if isinstance(y, int) else y[i % 4]; x = i % 4 * 384; t = F.crop((x, y, x + 384, y + h[i % 4])); q = np.array(t)[..., 3] > 20; ys, xs = np.where(q); t = t.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); f = (G - 4) / max(t.size); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS); o.alpha_composite(t, (i % 10 * G + (G - t.width) // 2, (6 + i // 10) * G + (G - t.height) // 2))
o.save(A + 'ui/faehig.webp', quality=86, method=5); print('faehig', o.size, os.path.getsize(A + 'ui/faehig.webp') // 1024, 'KB')
