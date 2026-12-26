# Bilder für „Zusammen spielen“ aus den Zeichnungen 116 und 117. Aufruf: python3 -I tools/koop-bilder.py <116.png> <117.png> <Zielordner assets>
# 116 ist ein Entwurf mit Schrift, Knöpfen und zwei Helden. Hier wird daraus die leere Bühne: Helden weg, Schilder leer, Tafeln und Knöpfe zugemalt (darüber liegen echte Knöpfe).
import sys
import numpy as np, cv2
from PIL import Image
A, B, Z = sys.argv[1:4]
a = cv2.cvtColor(np.array(Image.open(A).convert('RGB')), cv2.COLOR_RGB2BGR); H, W = a.shape[:2]; k = W / 1400   # Koordinaten unten im 1400er Maß
R = lambda x0, y0, x1, y1: tuple(int(round(v * k)) for v in (x0, y0, x1, y1))
def maske(*L):
    m = np.zeros((H, W), np.uint8)
    for r in L:
        x0, y0, x1, y1 = R(*r); m[max(0, y0):y1, max(0, x0):x1] = 255
    return m
def fuell(img, m, L=()):   # Farben laufen vom Rand weich ins Loch (Laplace). L = [Maske, freie Stelle, Stärke]: Rauschen mit derselben Körnung, ohne dass sich Steine wiederholen
    s = 4; w, h = W // s, H // s; loch = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA) > 0; loch = cv2.dilate(loch.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; p = cv2.resize(cv2.GaussianBlur(img, (0, 0), 2 * k), (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    p[loch] = np.median(p[~loch], 0)
    for st in (32, 16, 8, 4, 2, 1):
        for _ in range(500 if st > 1 else 900):
            q = np.pad(p, ((st, st), (st, st), (0, 0)), 'edge'); n = (q[2 * st:, st:-st] + q[:-2 * st, st:-st] + q[st:-st, 2 * st:] + q[st:-st, :-2 * st]) / 4; p[loch] = n[loch]
    g = cv2.resize(p, (W, H), interpolation=cv2.INTER_CUBIC)
    for z, korn, stark in L:
        x0, y0, x1, y1 = R(*korn); t = cv2.cvtColor(o[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32); t = t / np.maximum(cv2.GaussianBlur(t, (0, 0), 7 * k), 6) - 1; t *= np.outer(np.hanning(t.shape[0]), np.hanning(t.shape[1])); n = cv2.filter2D(np.random.default_rng(5).normal(0, 1, (H, W)).astype(np.float32), -1, t); n = n / n.std() * stark
        g = g * (1 + np.clip(n, -.4, .5) * (cv2.GaussianBlur((z > 0).astype(np.float32), (0, 0), 5 * k)))[..., None]
    w = np.clip(cv2.GaussianBlur((m > 0).astype(np.float32), (0, 0), 4 * k) * 2, 0, 1)[..., None]; return np.clip(img * (1 - w) + g * w, 0, 255).astype(np.uint8)
def spiegel(img, q0, q1, z0, z1, y0, y1, achse, weich=14, rand=(1, 1), oben=0):   # Streifen q0–q1 an der Achse hin und her gespiegelt: an den Stößen passt jede Zeile
    X0, Y0, X1, Y1 = R(z0, y0, z1, y1); a0, a1 = q0 * k, q1 * k; b = a1 - a0; x = np.arange(X0, X1); d = np.abs(x - achse * k) % (2 * b); d = np.where(d > b, 2 * b - d, d); qx = (a0 + d if abs(achse - q0) < abs(achse - q1) else a1 - d).round().astype(int); p = o[Y0:Y1][:, np.clip(qx, int(a0), int(a1) - 1)].astype(np.float32)
    f = weich * k; u = np.arange(X1 - X0); mx = np.ones(X1 - X0); mx = np.minimum(mx, u / f) if rand[0] else mx; mx = np.minimum(mx, u[::-1] / f) if rand[1] else mx; v = np.arange(Y1 - Y0); my = np.minimum(1, np.minimum(v / (oben * k or f), v[::-1] / f)); m = (np.clip(my, 0, 1)[:, None] * np.clip(mx, 0, 1)[None])[..., None]; m = m * m * (3 - 2 * m); img[Y0:Y1, X0:X1] = (img[Y0:Y1, X0:X1] * (1 - m) + p * m).astype(np.uint8)
o = a.copy(); erde, gras = (560, 474, 700, 503), (888, 362, 940, 402)
# 1. Tafel oben, Karte rechts, Knöpfe unten und beide Helden auf einmal zumalen (so färbt nichts davon ab), dann den Wald daneben hineinspiegeln
tafel, karte, unten, zur, held = maske((308, 0, 1102, 107)), maske((978, 108, 1370, 456)), maske((402, 524, 480, 622), (456, 502, 932, 640), (906, 524, 980, 622)), maske((44, 534, 324, 636)), maske((244, 92, 504, 316), (584, 88, 810, 312))
a = fuell(a, tafel | karte | unten | zur | held, [(karte, gras, .11), (zur, gras, .11), (unten, erde, .06)])
t = np.clip((np.arange(H) / k - 6) / 118, 0, 1)[:, None, None]; w = cv2.GaussianBlur((tafel > 0).astype(np.float32), (0, 0), 10 * k)[..., None]; a = np.clip(a * (1 - w) + (a * .45 + np.array((96, 36, 40)) * .55) * w * (.62 + .38 * t), 0, 255).astype(np.uint8)
w = cv2.GaussianBlur((karte | zur).astype(np.float32) / 255, (0, 0), 14 * k)[..., None]; a = np.clip(a * (1 - w) + a * (.78, 1.04, .84) * w, 0, 255).astype(np.uint8)
z = np.random.default_rng(11); st = np.zeros((H, W), np.float32)
for _ in range(70): x, y = R(z.uniform(300, 1090), z.uniform(2, 98), 0, 0)[:2]; cv2.circle(st, (x, y), int(z.choice([1, 1, 2])), float(z.uniform(.35, 1)), -1, cv2.LINE_AA)
st = np.clip(cv2.GaussianBlur(st, (0, 0), .8 * k) * 1.5 + cv2.GaussianBlur(st, (0, 0), 3 * k) * 2, 0, 1)[..., None]; a = np.clip(a * (1 - st) + np.array((255, 232, 226)) * st, 0, 255).astype(np.uint8)
spiegel(a, 828, 984, 976, 1366, 104, 352, 984, 16, oben=30)
# 2. Hinter den Helden
spiegel(a, 508, 584, 246, 512, 100, 262, 508, 14, oben=44); spiegel(a, 508, 584, 580, 744, 100, 262, 584, 20, oben=44); spiegel(a, 816, 880, 716, 820, 100, 262, 816, 30, oben=44)
# 3. Stümpfe hinten: die freie Standfläche von vorn, kleiner
def stumpf(src, dst):
    x0, y0, x1, y1 = R(*src); p = o[y0:y1, x0:x1]; X0, Y0, X1, Y1 = R(*dst); w, h = X1 - X0, Y1 - Y0; p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); p = np.clip(p.astype(np.float32) * (.93, .9, .88), 0, 255); m = np.zeros((h, w), np.float32); cv2.ellipse(m, (w // 2, int(h * .5)), (int(w * .485), int(h * .47)), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 2.2)[..., None]
    a[Y0:Y1, X0:X1] = (a[Y0:Y1, X0:X1] * (1 - m) + p * m).astype(np.uint8)
stumpf((168, 358, 382, 416), (276, 280, 464, 326)); stumpf((732, 358, 938, 416), (612, 280, 800, 326))
for x0, y0, x1, y1 in [(308, 303, 464, 356), (626, 303, 783, 356)]:   # die Schilder hängen davor
    X0, Y0, X1, Y1 = R(x0, y0, x1, y1); m = np.zeros((Y1 - Y0, X1 - X0), np.float32); q = (Y1 - Y0) // 2 - 3; cv2.rectangle(m, (q, 3), (X1 - X0 - q, Y1 - Y0 - 4), 1, -1); cv2.circle(m, (q + 2, (Y1 - Y0) // 2), q, 1, -1); cv2.circle(m, (X1 - X0 - q - 2, (Y1 - Y0) // 2), q, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 1.4)[..., None]; a[Y0:Y1, X0:X1] = (a[Y0:Y1, X0:X1] * (1 - m) + o[Y0:Y1, X0:X1] * m).astype(np.uint8)
# 4. Schilder leeren: jede Zeile bekommt die Farbe vom freien Rand
for x0, y0, x1, y1 in [(346, 309, 426, 347), (650, 309, 756, 347), (248, 427, 322, 466), (784, 427, 858, 466)]:
    X0, Y0, X1, Y1 = R(x0, y0, x1, y1)
    for y in range(Y0, Y1):
        l, r = np.median(o[y, X0 - 7:X0 - 1], 0), np.median(o[y, X1 + 1:X1 + 7], 0); t = np.linspace(0, 1, X1 - X0)[:, None]; a[y, X0:X1] = l * (1 - t) + r * t
Image.fromarray(cv2.cvtColor(cv2.resize(a, (1300, 600), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)).save(Z + '/feuer.jpg', quality=84, optimize=True, progressive=True)
# Bauteile: 4 × 4, jedes mittig in ein Quadrat von 112 Punkten, alles in einer Reihe
b = Image.open(B).convert('RGBA')
al = np.array(b)[..., 3]; n, lab, st, cen = cv2.connectedComponentsWithStats((al > 40).astype(np.uint8)); cw, ch = b.width / 4, b.height / 4; box, teil = {}, {}
for i in range(1, n):   # die Strahlen der Münze (Feld 12) ragen ins Nachbarfeld, der Schwerpunkt entscheidet nur sonst
    x, y, w, h, f = st[i]
    if f < 400: continue
    c = int(cen[i][1] // ch) * 4 + int(cen[i][0] // cw); c -= c == 13 and x + w < cw * 1.12; teil.setdefault(c, []).append(i); q = box.get(c); box[c] = (min(x, q[0]), min(y, q[1]), max(x + w, q[2]), max(y + h, q[3])) if q else (x, y, x + w, y + h)
assert len(box) == 16; T = 112; bogen = Image.new('RGBA', (T * 16, T))
for c in range(16):
    p = Image.fromarray(np.dstack([np.array(b)[..., :3], np.where(np.isin(lab, teil[c]) | (al <= 40) & (cv2.dilate(np.isin(lab, teil[c]).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0), al, 0)])).crop(box[c]); f = (T - 4) / max(p.size); p = p.resize((max(1, round(p.width * f)), max(1, round(p.height * f))), Image.LANCZOS); bogen.paste(p, (c * T + (T - p.width) // 2, (T - p.height) // 2))
bogen.save(Z + '/ui/koop.webp', quality=88, method=6)
