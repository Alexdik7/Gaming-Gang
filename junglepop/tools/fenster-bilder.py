# Fenster, Medaillen, Waren und Fähigkeits-Symbole aus den Zeichnungen 93 und 100 bis 104. Aufruf: python3 -I tools/fenster-bilder.py [Prüfbild]
# Rahmen werden im CSS mit border-image gedehnt. Symbole liegen in gleich großen Feldern: faehig.webp 10 × 6, dinge.webp 8 × 2
import sys, os, glob, cv2, numpy as np
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Q, Z = W + '/docs/vorlagen', W + '/assets/ui'
lade = lambda n: Image.open(glob.glob(f'{Q}/{n}-*.webp')[0]).convert('RGBA'); F = lade(100); alle = []
def aus(x, y, w, h):  # ein Teil samt weicher Kante, Nachbarn bleiben draußen
    t = F.crop((x - 4, y - 4, x + w + 4, y + h + 4)); a = np.array(t); n, L, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 20).astype(np.uint8)); g = 1 + st[1:, 4].argmax(); m = cv2.dilate((L == g).astype(np.uint8), np.ones((3, 3), np.uint8)); a[..., 3] *= m; return Image.fromarray(a)
def innen(m):  # dunkle Holzfläche im Rahmen durchsichtig machen, dort liegt später das Bild der Karte. Umrisse von Blättern und Namensschild bleiben stehen
    a = np.array(m); b = cv2.GaussianBlur(a[..., :3], (0, 0), 1.6).astype(int); v = b.max(2); k = ((v > 26) & (v < 104) & (b[..., 0] > b[..., 1] + 6) & (b[..., 1] < 62)).astype(np.uint8); f = np.zeros_like(k); f[31:158, 35:-35] = 1; k = cv2.morphologyEx(k * f, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); n, L, st, _ = cv2.connectedComponentsWithStats(k); k = (L == 1 + st[1:, 4].argmax()).astype(np.uint8) * 255
    a[..., 3] = np.minimum(a[..., 3], 255 - cv2.GaussianBlur(k, (0, 0), .9)); return Image.fromarray(a)
def ab(m, name, breit=0, ziel=Z):
    if breit: m = m.resize((breit, round(m.height * breit / m.width)), Image.LANCZOS)
    m.save(f'{ziel}/{name}.webp', quality=86, method=5); alle.append((name, m, ziel))
for n, b in (('f-holz', (74, 11, 445, 246)), ('f-nacht', (553, 12, 438, 248)), ('f-markt', (1014, 10, 453, 247))): ab(aus(*b), n)
# Reiter: je vier hängen aneinander und werden in der Mitte der Lücke getrennt
for z, (x, y, w, h) in (('', (21, 280, 755, 93)), ('-zu', (782, 285, 736, 84))):
    t = aus(x, y, w, h); a = np.array(t)[..., 3].astype(int); spalte = (a > 128).sum(0); x0 = 0
    for i, f in enumerate('gorl'):
        q = t.width if i == 3 else (lambda m: m - 14 + int(spalte[m - 14:m + 14].argmin()))(round(t.width * (i + 1) / 4)); s = np.array(t.crop((x0, 0, q, t.height))); k = np.where((s[..., 3] > 60).any(0))[0]; s = Image.fromarray(s[:, k[0]:k[-1] + 1]); ab(s.resize((180, 84), Image.LANCZOS), 'reiter-' + f + z); x0 = q
for n, b in (('bild', (10, 393, 292, 213)), ('bild-an', (316, 393, 288, 213)), ('bild-gold', (613, 393, 295, 214))): t = aus(*b).resize((300, 219), Image.LANCZOS); ab(innen(t), n)
for n, x, w in (('g', 925, 145), ('o', 1077, 143), ('r', 1229, 144), ('l', 1380, 145)): ab(aus(x, 394, w, 208).resize((150, 214), Image.LANCZOS), 'tafel-' + n)
for n, b in (('an', (36, 655, 263, 137)), ('aus', (313, 654, 255, 138))): ab(aus(*b).resize((160, 83), Image.LANCZOS), 'schalter-' + n)
WA = [aus(x, 621, w, 186).resize((280, 188), Image.LANCZOS) for x, w in ((589, 278), (899, 279), (1215, 279))]
m = np.zeros((188, 280), np.uint8); m[24:164, 72:208] = 255; WA[2].paste(WA[0], (0, 0), Image.fromarray(cv2.GaussianBlur(m, (0, 0), 2)))  # Schloss aus der Mitte nehmen, das Spiel setzt ein kleines daneben
for n, t in zip(('ware', 'ware-an', 'ware-zu'), WA): ab(t, n)
ab(aus(25, 839, 476, 164), 'band', 420); ab(aus(520, 823, 250, 191), 'kranz', 220); ab(aus(810, 827, 250, 187), 'kranz-zu', 220)
P = Image.new('RGBA', (192, 96)); [P.alpha_composite(aus(x, 836, 180, 167).resize((92, 86), Image.LANCZOS), (i * 96 + 2, 5)) for i, x in enumerate((1094, 1311))]; ab(P, 'sterne')
def raster(nr, sp, ze, X=None, Y=None):  # Symbole eines Bogens, jedes Stück gehört zum Feld seiner Mitte
    m = lade(nr); a = np.array(m); H, B = a.shape[:2]; n, L, st, c = cv2.connectedComponentsWithStats((a[..., 3] > 26).astype(np.uint8)); feld = np.full(n, -1); fw, fh = B / sp, H / ze; X = X or [fw * i for i in range(1, sp)]; Y = Y or [fh * i for i in range(1, ze)]; xf, yf = (lambda v: np.searchsorted(X, v)), (lambda v: np.searchsorted(Y, v)); gr = np.zeros((H, B), int) - 1
    for j in range(1, n):
        if st[j, 4] < 24: continue
        x, y, w, h = st[j, :4]; M = L[y:y + h, x:x + w] == j; g = gr[y:y + h, x:x + w]
        if w > fw * 1.25 or h > fh * 1.25: yy, xx = np.mgrid[y:y + h, x:x + w]; g[M] = (yf(yy) * sp + xf(xx))[M]
        else: g[M] = yf(c[j, 1]) * sp + xf(c[j, 0])
    o = []
    for i in range(sp * ze):
        k = cv2.dilate((gr == i).astype(np.uint8), np.ones((3, 3), np.uint8)); ys, xs = np.where(k); b = a.copy(); b[..., 3] *= k; o.append(Image.fromarray(b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    return o
def bogen(L, sp, g, name, ziel):
    o = Image.new('RGBA', (sp * g, -(-len(L) // sp) * g))
    for i, t in enumerate(L): f = (g - 4) / max(t.size); t = t.resize((max(1, round(t.width * f)), max(1, round(t.height * f))), Image.LANCZOS); o.alpha_composite(t, (i % sp * g + (g - t.width) // 2, i // sp * g + (g - t.height) // 2))
    ab(o, name, 0, ziel)
bogen(raster(101, 4, 4, [597, 916, 1238], [228, 446, 650]), 8, 112, 'dinge', Z); bogen(raster(102, 6, 4) + raster(103, 5, 4) + raster(104, 4, 4), 10, 120, 'faehig', Z)
# Drei lachende Gelees aus dem Entwurf 98: Körper hinter dem Rahmen, Hände davor. Umrisse in doppelter Größe
V = [[90,330,100,260,150,190,200,135,290,115,370,130,420,170,450,225,468,270,440,300,430,325,350,345,280,362,275,375,240,400,205,395,165,365,150,350,92,338], [448,215,470,150,520,60,600,22,660,30,720,45,790,42,840,80,880,140,890,200,905,270,916,320,905,345,870,360,820,350,800,330,740,345,600,345,560,335,520,350,470,345,437,310,450,275,470,265], [895,215,930,185,975,145,1030,130,1090,145,1150,180,1195,225,1230,300,1236,340,1180,365,1172,390,1130,405,1090,390,1080,375,1020,355,915,320,905,270]]
c = cv2.cvtColor(np.array(lade(98).convert('RGB'))[10:260, 1010:1640], cv2.COLOR_RGB2BGR)
def schnitt(male, rand):
    k = np.zeros(c.shape[:2], np.uint8); male(k); e = lambda n: np.ones((n, n), np.uint8); g = np.where(k > 0, cv2.GC_PR_FGD, cv2.GC_BGD).astype(np.uint8); g[(cv2.dilate(k, e(rand)) > 0) & (k == 0)] = cv2.GC_PR_BGD; g[cv2.erode(k, e(rand)) > 0] = cv2.GC_FGD; cv2.grabCut(c, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    m = ((g & 1) * 255).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, e(3)); return Image.fromarray(np.dstack([cv2.cvtColor(c, cv2.COLOR_BGR2RGB), cv2.GaussianBlur(m, (0, 0), .8)])[8:204, 40:622])
ab(schnitt(lambda k: [cv2.fillPoly(k, [np.array(v).reshape(-1, 2) // 2], 1) for v in V], 9), 'gelees'); ab(schnitt(lambda k: [cv2.ellipse(k, (x // 2, y // 2), (r // 2, q // 2), 0, 0, 360, 1, -1) for x, y, r, q in ((215, 356, 60, 43), (498, 308, 61, 42), (852, 318, 51, 40), (1131, 371, 46, 34))], 7), 'gelees-hand')
h = lade(93).convert('RGB'); h.save(W + '/assets/zimmer.jpg', quality=80, optimize=True, progressive=True)
print(len(alle), 'Teile,', sum(os.path.getsize(f'{z}/{n}.webp') for n, _, z in alle) // 1024, 'KB, Zimmer', os.path.getsize(W + '/assets/zimmer.jpg') // 1024, 'KB')
if len(sys.argv) > 1:
    B = Image.new('RGB', (1900, 1500), '#c06bd0'); x = y = h = 0
    for n, m, _ in alle:
        t = m.convert('RGBA'); t.thumbnail((1200, 720) if n in ('faehig', 'dinge') else (420, 230) if n[:4] != 'bild' else (300, 230))
        if x + t.width > 1900: x, y, h = 0, y + h + 8, 0
        B.paste(t, (x, y), t); x += t.width + 8; h = max(h, t.height)
    B.save(sys.argv[1])
