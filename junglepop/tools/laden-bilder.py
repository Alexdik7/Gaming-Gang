# laden-bilder.py [Prüfbild] – baut aus den Zeichnungen 106 bis 115 die Bilder für den Laden (python3 -I tools/laden-bilder.py)
#   assets/laden.jpg       Raum mit Drehpodest (Hintergrund der 3D-Bühne)
#   assets/ui/regal.webp   rechte Seite mit Regal, wird als 9-teiliger Rahmen gestreckt
#   assets/ui/brett.webp   ein Regalbrett, ui/laub.jpg   Laub hinter den Brustbildern
#   assets/kostuem.webp    32 Brustbilder für die Kostümkarten, freigestellt, 8 × 4 Felder, Reihenfolge wie cards.jpg
#   assets/cards2.jpg      32 Köpfe im Kostüm, gleiche Felder wie cards.jpg
import sys, os, glob
import numpy as np, cv2
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = H + '/docs/vorlagen/'; A = H + '/assets/'
RF = 'nuss trommel boeller eis zwille honig stern schatten schamane brauer ranke titan blasrohr moerser doppel wasser kapitaen angler obst falle dorf bastler kiko pepita koralle zwirbel mambo echo bruno suri luna pippop'.split()
BL = {107: 'kiko pepita koralle zwirbel', 108: 'bruno suri luna', 109: 'mambo echo pippop', 110: 'nuss trommel boeller eis', 111: 'zwille honig stern schatten', 112: 'schamane brauer ranke titan', 113: 'blasrohr moerser doppel wasser', 114: 'kapitaen angler obst', 115: 'falle dorf bastler'}
KB, KH, ROH = 240, 190, {}
# Ausschnitt fürs Brustbild: Mitte x, Oberkante, Höhe als Anteil des Figurenkastens; danach fürs Kopfbild
B = dict(kiko=(.43, 0, .66, .43, .0, .5), pepita=(.4, 0, .62, .36, .07, .42), koralle=(.68, .0, .62, .67, .1, .42), zwirbel=(.5, 0, .62, .44, .03, .44), bruno=(.5, 0, .66, .5, .0, .42), suri=(.5, .05, .62, .47, .1, .36), luna=(.52, 0, .6, .52, .0, .38), mambo=(.52, .0, .66, .55, .1, .42), echo=(.46, 0, .62, .46, .1, .4), pippop=(.5, 0, .8, .5, .0, .72),
  nuss=(.5, 0, .64, .55, .0, .44), trommel=(.5, 0, .62, .5, .0, .46), boeller=(.52, 0, .64, .45, .06, .42), eis=(.5, 0, .64, .42, .02, .44), zwille=(.55, 0, .64, .55, .0, .42), honig=(.5, 0, .64, .5, .0, .46), stern=(.45, 0, .64, .42, .0, .44), schatten=(.5, 0, .64, .47, .0, .44), schamane=(.5, 0, .64, .47, .0, .46), brauer=(.52, 0, .64, .58, .0, .46), ranke=(.5, 0, .64, .46, .0, .46), titan=(.5, 0, .66, .5, .0, .4), blasrohr=(.5, 0, .64, .5, .0, .42), moerser=(.5, 0, .66, .42, .0, .46), doppel=(.5, 0, .8, .47, .0, .48), wasser=(.5, 0, .64, .4, .0, .44), kapitaen=(.45, 0, .7, .38, .13, .42), angler=(.55, 0, .64, .48, .0, .44), obst=(.48, 0, .68, .32, .13, .4), falle=(.5, 0, .64, .62, .0, .44), dorf=(.5, 0, .64, .4, .0, .44), bastler=(.52, 0, .66, .45, .0, .46))
# Stellen (x, y, Radius im Brustbildfeld), an denen helles Fell in den hellen Grund übergeht: Umriss dort wieder schließen
ZU = dict(eis=[(135, 52, 34)], pepita=[(70, 36, 46), (128, 26, 26), (112, 160, 30)], falle=[(66, 24, 40), (20, 132, 30), (168, 38, 14)])
def frei(n):
    im = np.asarray(Image.open(glob.glob(f'{V}{n}-*.webp')[0]).convert('RGB')).astype(np.float32); ROH[n] = im.astype(np.uint8); h, w = im.shape[:2]; bg = np.median(im[:12].reshape(-1, 3), 0)
    d = np.sqrt(((im - bg) ** 2).sum(2)); nah = (cv2.GaussianBlur(d, (0, 0), .8) < 13).astype(np.uint8); k, L, st, _ = cv2.connectedComponentsWithStats(nah, connectivity=4); rand = set(np.unique(np.r_[L[0], L[-1], L[:, 0], L[:, -1]])); aus = np.zeros((h, w), bool)
    for i in range(1, k):
        if i in rand or (st[i, 4] > 260 and d[L == i].mean() < 4.7 and im[L == i].std(0).mean() < 2.7): aus |= L == i
    # helles Fell, das bis an den Rand reicht: schmale Durchbrüche schließen, nur breite Flächen gelten als Hintergrund
    offen = cv2.morphologyEx(aus.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); k2, L2, s2, _ = cv2.connectedComponentsWithStats(offen, connectivity=4); ok = np.zeros((h, w), np.uint8)
    for i in range(1, k2):
        r2 = L2 == i; am = r2[0].any() or r2[-1].any() or r2[:, 0].any() or r2[:, -1].any()
        if am or (d[r2].mean() < 4.7 and im[r2].std(0).mean() < 2.7): ok |= r2.astype(np.uint8)
    aus &= cv2.dilate(ok, np.ones((3, 3), np.uint8), iterations=5) > 0
    f = (~aus).astype(np.uint8); innen = cv2.erode(f, np.ones((3, 3), np.uint8), iterations=2); a = np.where(innen > 0, 1, np.clip((d - 7) / 30, 0, 1)) * f; a = np.maximum(cv2.GaussianBlur(a.astype(np.float32), (0, 0), .7) * (f > 0), innen); c = np.clip((im - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .12), 0, 255); c[innen > 0] = im[innen > 0]
    return np.dstack([c, a * 255]).astype(np.uint8), f, bg
def figuren(n):
    q, f, bg = frei(n); N = BL[n].split(); w = q.shape[1]; k, L, st, ce = cv2.connectedComponentsWithStats(cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), connectivity=8); g = [i for i in range(1, k) if st[i, 4] > 9000]; g.sort(key=lambda i: ce[i][0]); mit = [[] for _ in N]
    gross = sorted(sorted(g, key=lambda i: -st[i, 4])[:len(N) + (n == 109)], key=lambda i: ce[i][0]); gr = [[i] for i in gross]
    if n == 109 and len(gr) > 3: gr = [gr[0], gr[1], [x[0] for x in gr[2:]]]
    for i in range(1, k):
        if st[i, 4] > 40 and not any(i in x for x in gr): min(gr, key=lambda x: min(max(st[j, 0] - ce[i][0], ce[i][0] - st[j, 0] - st[j, 2], 0) for j in x)).append(i)
    for t, x in zip(N, gr):
        m = np.isin(L, x); ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); o = q.copy(); o[..., 3] = np.where(m, o[..., 3], 0)
        for tx, ty, tr in ZU.get(t, []):
            mm, yy, hh = B[t][:3]; H0 = y1 - y0; hp = hh * H0; s = hp / KH; X = x0 + mm * (x1 - x0) - KB * s / 2 + tx * s; Y = y0 + yy * H0 - .03 * hp + ty * s; r = int(tr * s); P = 60; a = cv2.copyMakeBorder((o[..., 3] > 128).astype(np.uint8), P, P, P, P, cv2.BORDER_CONSTANT); e = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (57, 57)); z = cv2.morphologyEx(a, cv2.MORPH_CLOSE, e)[P:-P, P:-P]; u = np.zeros_like(z); cv2.circle(u, (int(X), int(Y)), r, 1, -1); neu = (z & u) > 0; o[..., :3][neu] = np.asarray(ROH[n])[neu]; o[..., 3] = np.maximum(o[..., 3], cv2.GaussianBlur((neu * 255).astype(np.uint8), (0, 0), 1.1) * (neu > 0))
        yield t, o, (x0, y0, x1, y1), bg

def schnitt(o, b, m, y, h, W, Hh):
    x0, y0, x1, y1 = b; H0 = y1 - y0; hh = h * H0; ww = hh * W / Hh; cx = x0 + m * (x1 - x0); M = np.float32([[W / ww, 0, -(cx - ww / 2) * W / ww], [0, Hh / hh, -(y0 + y * H0 - .03 * hh) * Hh / hh]]); p = o.astype(np.float32); p[..., :3] *= p[..., 3:] / 255
    k = 3; g = cv2.warpAffine(p, M * k, (W * k, Hh * k), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0)); g = cv2.resize(g, (W, Hh), interpolation=cv2.INTER_AREA); a = g[..., 3:]; g[..., :3] = np.where(a > 0, g[..., :3] * 255 / np.maximum(a, 1), 0); return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
gross = Image.new('RGBA', (8 * KB, 4 * KH)); kopf = Image.new('RGB', (32 * 228, 192), (255, 243, 228))
for n in BL:
    for t, o, b, bg in figuren(n):
        i = RF.index(t); m, y, h, km, ky, kh = B[t]; gross.paste(schnitt(o, b, m, y, h, KB, KH), (i % 8 * KB, i // 8 * KH)); q = schnitt(o, b, km, ky, kh, 228, 192); kopf.paste(q, (i * 228, 0), q)
gross.save(A + 'kostuem.webp', quality=84, method=6); kopf.save(A + 'cards2.jpg', quality=84, optimize=True)
# Raum und Regal
R = Image.open(glob.glob(V + '106-*.webp')[0]).convert('RGB'); R.resize((1300, 600), Image.LANCZOS).save(A + 'laden.jpg', quality=82, optimize=True, progressive=True)
X = 618; r = R.crop((X, 0, 1846, 852)).convert('RGBA'); g = np.asarray(r).copy(); h, w = g.shape[:2]; m = np.zeros((h, w), np.uint8)
KONTUR = [(0, 0), (w, 0), (w, h), (28, h), (24, 760), (30, 700), (34, 640), (34, 250), (24, 205), (22, 150), (32, 122), (0, 122)]
cv2.fillPoly(m, [np.int32(KONTUR)], 255)
# Bretter herausnehmen (sie laufen im Spiel mit den Karten mit) und durch die Rückwand darüber ersetzen
bx0, bx1 = 672 - X, 1728 - X; Image.fromarray(g[364:422, bx0:bx1]).resize((704, 39), Image.LANCZOS).save(A + 'ui/brett.webp', quality=84, method=6)
for y0, y1, q in ((350, 442, 226), (612, 706, 470)):
    n = y1 - y0; t = g[q:q + n, bx0:bx1, :3].astype(np.float32); z = g[y0:y1, bx0:bx1, :3].astype(np.float32); w1 = np.minimum(1, np.minimum(np.arange(n) + 1, n - np.arange(n)) / 12)[:, None, None]; w2 = np.minimum(1, np.minimum(np.arange(bx1 - bx0) + 1, bx1 - bx0 - np.arange(bx1 - bx0)) / 10)[None, :, None]; g[y0:y1, bx0:bx1, :3] = (z * (1 - w1 * w2) + t * w1 * w2).astype(np.uint8)
lb = np.asarray(R.crop((0, 0, 330, 92)).resize((330, 118))).astype(np.float32); lb = np.vstack([lb, lb[::-1, ::-1]]); lb = cv2.GaussianBlur(lb, (0, 0), 2.2) * .8 + np.float32([4, 30, 6]); Image.fromarray(np.clip(lb, 0, 255).astype(np.uint8)).save(A + 'ui/laub.jpg', quality=78, optimize=True)
g[..., 3] = cv2.GaussianBlur(m, (0, 0), 1.2); Image.fromarray(g).resize((w * 2 // 3, h * 2 // 3), Image.LANCZOS).save(A + 'ui/regal.webp', quality=84, method=6)
if len(sys.argv) > 1:
    c = Image.new('RGB', (1920, 760 + 2 * 105 + 560), (40, 110, 50)); c.paste(gross, (0, 0), gross); c.paste(kopf.crop((0, 0, 16 * 228, 192)).resize((1920, 101)), (0, 765)); c.paste(kopf.crop((16 * 228, 0, 32 * 228, 192)).resize((1920, 101)), (0, 868)); q = Image.open(A + 'ui/regal.webp').convert('RGBA'); c.paste(q, (0, 975), q); q = Image.open(A + 'ui/brett.webp').convert('RGBA'); c.paste(q, (900, 990), q); c.paste(Image.open(A + 'ui/laub.jpg'), (900, 1050)); c.save(sys.argv[1])
for f in ('laden.jpg', 'ui/regal.webp', 'ui/brett.webp', 'ui/laub.jpg', 'kostuem.webp', 'cards2.jpg'): print(f, Image.open(A + f).size, os.path.getsize(A + f) // 1024, 'KB')
