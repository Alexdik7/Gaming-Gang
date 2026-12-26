# Karten aus den Zeichnungen 55 bis 64: liest die Wegmitte aus (js/data/wege.js) und schreibt den Kartenboden (assets/boden/<id>.webp).
# Aufruf im Ordner junglepop: python3 -I tools/karten-bilder.py [Prüfbildordner]
import cv2, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = 'docs/vorlagen/'; W, H = 1400, 788; FX, FY = 1000 / W, 560 / H; PR = sys.argv[1] if len(sys.argv) > 1 else ''; pi = np.pi
lade = lambda n: cv2.imread(D + n)

def farbe(i, lo, hi, zu=7, auf=9):
    m = cv2.inRange(cv2.cvtColor(i, cv2.COLOR_BGR2HSV), np.array(lo), np.array(hi)); return cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((zu, zu))), cv2.MORPH_OPEN, np.ones((auf, auf)))
# Läuft den Weg ab und zentriert sich dabei an seinen Rändern. br = halbe Breite in Bildpunkten
def lauf(M, start, ziel, dirn, br, stop=14, maxn=4000):
    p = np.array(start, float); d = np.array(dirn, float); d /= np.linalg.norm(d); P = [p.copy()]; kr = 0.; T = np.array(ziel, float); an = lambda q: 0 <= int(q[1]) < H and 0 <= int(q[0]) < W and M[int(q[1]), int(q[0])] > 0
    for i in range(maxn):
        c, s = np.cos(kr), np.sin(kr); dn = np.array([d[0] * c - d[1] * s, d[0] * s + d[1] * c]); q = p + dn * 3; n = np.array([-dn[1], dn[0]]); l = r = 0
        while l < br * 2.2 and an(q + n * (l + 1)): l += 1
        while r < br * 2.2 and an(q - n * (r + 1)): r += 1
        if an(q) and br * 1.5 < l + r < br * 3: z = q + n * (l - r) * .175; v = z - p; v /= np.linalg.norm(v); w = np.arctan2(d[0] * v[1] - d[1] * v[0], d @ v); kr = kr * .93 + np.clip(w, -.06, .06) * .07; d = d * .6 + v * .4; d /= np.linalg.norm(d); p = z
        else: d = dn; p = q
        P.append(p.copy())
        if i > 30 and np.linalg.norm(p - T) < stop: break
    else: raise SystemExit(f'Weg von {start} findet {ziel} nicht')
    return np.array(P)
def glatt(P, k):
    Q = np.pad(P, ((k, k), (0, 0)), 'edge'); g = np.exp(-np.linspace(-2, 2, 2 * k + 1) ** 2); g /= g.sum(); R = np.stack([np.convolve(Q[:, j], g, 'valid') for j in (0, 1)], 1); R[0] = P[0]; R[-1] = P[-1]; return R
def lang(P): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
def punkte(P, ab=46):
    L = lang(P); s = np.linspace(0, L[-1], max(2, round(L[-1] * FX / ab)) + 1); kante = lambda v, m: 0. if v < 2 else float(m) if v > m - 2 else round(float(v), 1)   # Ein- und Ausgang liegen genau am Rand
    return [[kante(np.interp(a, L, P[:, 0]) * FX, 1000), kante(np.interp(a, L, P[:, 1]) * FY, 560)] for a in s]
# Füllt mask mit dem Aussehen einer freien Stelle q = (x0, y0, x1, y1). ton = Anteil der Farbe aus der Umgebung (0 = nur die freie Stelle)
def weg_damit(img, mask, q, ton=0., weich=5):
    x0, y0, x1, y1 = q; P = img[y0:y1, x0:x1]; T = np.vstack([np.hstack([P, P[:, ::-1]]), np.hstack([P[::-1], P[::-1, ::-1]])]); h, w = T.shape[:2]; F = np.tile(T, (H // h + 2, W // w + 2, 1))[(-y0) % h:, (-x0) % w:][:H, :W].astype(np.float32)
    if ton: u = cv2.inpaint(cv2.resize(cv2.GaussianBlur(img, (0, 0), 3), (W // 4, H // 4)), cv2.dilate(cv2.resize(mask, (W // 4, H // 4)), np.ones((5, 5))), 9, cv2.INPAINT_TELEA); u = cv2.resize(cv2.GaussianBlur(u, (0, 0), 7), (W, H)).astype(np.float32); F += (u - cv2.GaussianBlur(F, (0, 0), 28)) * ton
    a = cv2.GaussianBlur(cv2.dilate(mask, np.ones((5, 5))), (0, 0), weich).astype(np.float32)[..., None] / 255; return np.clip(img * (1 - a) + F * a, 0, 255).astype(np.uint8)
# Malt ein Wegstück neu: jede Stelle übernimmt ihr Aussehen von derselben Stelle im Querschnitt weiter hinten (dv Bildpunkte, oder eine Liste der Stellen)
def weg_neu(img, P, a, b, dv, br, quelle):
    L = lang(P); s = np.arange(0, L[-1], 1.); X = np.stack([np.interp(s, L, P[:, j]) for j in (0, 1)], 1); N = np.gradient(X, axis=0); N /= np.linalg.norm(N, axis=1)[:, None]; N = np.stack([-N[:, 1], N[:, 0]], 1); S = X[a:b]; x0, y0 = np.maximum(S.min(0) - br, 0).astype(int); x1, y1 = np.minimum(S.max(0) + br, (img.shape[1], img.shape[0])).astype(int)
    yy, xx = np.mgrid[y0:y1, x0:x1]; q = np.stack([xx.ravel(), yy.ravel()], 1).astype(float); d, i = cKDTree(S).query(q); o = ((q - S[i]) * N[a + i]).sum(1); j = np.clip(a + i + dv if np.isscalar(dv) else dv[i], 0, len(X) - 1); src = X[j] + N[j] * o[:, None]; F = cv2.remap(quelle, src[:, 0].astype(np.float32).reshape(yy.shape), src[:, 1].astype(np.float32).reshape(yy.shape), cv2.INTER_LINEAR).astype(np.float32)
    al = np.clip((br - np.abs(o)) / 4, 0, 1) * (d < br); al *= np.clip(np.minimum(i, len(S) - 1 - i) / 6, 0, 1); al = al.reshape(yy.shape)[..., None]; img[y0:y1, x0:x1] = (img[y0:y1, x0:x1] * (1 - al) + F * al).astype(np.uint8)
WEGE, BOD, PX, TEILT = {}, {}, {}, {}
# Umgebung der Karte (assets/boden/<id>-rand.webp): das Bild gespiegelt nach außen, aber ohne Wege, nur Ein- und Ausgang laufen gerade weiter. Nach außen etwas dunkler
RX, RY = 602, 464   # Überstand in Bildpunkten = 430 und 330 Karteneinheiten (X0, Y0 in landschaft3.js)
def rand(b, pfade, frei, ton, ab):   # ab = so weit innen beginnt das Wegstück, das außen wiederholt wird
    m = np.zeros((H, W), np.uint8)
    for P in pfade: cv2.polylines(m, [np.round(P).astype(int)], False, 255, 92, cv2.LINE_AA)
    o = cv2.copyMakeBorder(weg_damit(b, m, frei, ton, 7), RY, RY, RX, RX, cv2.BORDER_REFLECT); o[RY:RY + H, RX:RX + W] = b
    for P in pfade:
        for A in (P, P[::-1]):
            q = A[0]
            if min(q[0], q[1], W - q[0], H - q[1]) > 4: continue
            v = q - A[14]; v /= np.linalg.norm(v); E = np.array([q + v * 620 + (-v) * k for k in range(0, 620, 3)] + list(A[1:120])) + [RX, RY]; weg_neu(o, E, 0, 624, 632 + ab + np.abs((np.arange(624) - 624) % 72 - 36), 46, o.copy())
    yy, xx = np.mgrid[0:H + 2 * RY, 0:W + 2 * RX]; d = np.hypot(np.maximum(np.maximum(RX - xx, xx - RX - W + 1), 0), np.maximum(np.maximum(RY - yy, yy - RY - H + 1), 0)); f = 1 - .46 * (1 - np.exp(-d / 120)) - .06 * (d > 0)
    return cv2.resize(np.clip(o * f[..., None], 0, 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
FREI = {'schnecke': ((830, 360, 912, 438), 0, 12), 'zucker': ((372, 352, 528, 440), 0, 6), 'brezel': ((345, 200, 450, 295), .5, 62)}
def schnecke():
    i = lade('55-Schneckenhaus.webp'); m = farbe(i, (10, 40, 150), (27, 190, 255)); P = lauf(m, (0, 388), (735, 488), (1, 0), 33, 10); P = glatt(np.r_[P[:-1], [[738, 484], [755, 466], [764, 440], [762, 418], [757, 398]]], 16)
    return [P], i
def zucker():
    i = lade('56-Zuckerbaeckerei.webp'); m = farbe(i, (160, 110, 150), (180, 255, 255), 9, 21); dt = cv2.distanceTransform(m, cv2.DIST_L2, 5); R = []
    for r0, r1 in ((1.18, .8), (.8, .5)):
        Q = []
        for t in np.linspace(0, 2 * pi, 240, endpoint=False):
            if abs(np.sin(t)) < .32: continue
            v, k = max((dt[int(393 + np.sin(t) * 365 * k), int(700 + np.cos(t) * 600 * k)], k) for k in np.linspace(r1, r0, 220) if 0 <= int(393 + np.sin(t) * 365 * k) < H and 0 <= int(700 + np.cos(t) * 600 * k) < W)
            if v > 18: Q.append((700 + np.cos(t) * 600 * k, 393 + np.sin(t) * 365 * k))
        (cx, cy), (d1, d2), _ = cv2.fitEllipse(np.array(Q, np.float32)); R.append((cx, 392., max(d1, d2) / 2, min(d1, d2) / 2))
    ell = lambda e, a, b: np.array([(e[0] + np.cos(t) * e[2], e[1] + np.sin(t) * e[3]) for t in np.linspace(a, b, max(8, int(abs(b - a) * e[2] / 3)))]); li = lambda a, b: np.array([(x, 392.) for x in np.linspace(a, b, max(2, int(abs(b - a) / 3)))]); o, n = R
    P = glatt(np.concatenate([li(0, o[0] - o[2] - 26), ell(o, pi + .05, 3 * pi - .05), li(o[0] - o[2] + 26, n[0] - n[2] - 22), ell(n, pi + .06, 2 * pi - .06), li(n[0] + n[2] + 22, W)]), 14); ab = len(li(0, o[0] - o[2] - 26)) + len(ell(o, pi + .05, 3 * pi - .05)) + 12; Z = P.copy(); Z[ab:, 1] = 784 - Z[ab:, 1]; TEILT['zucker'] = lang(P * [FX, FY])[ab]   # zweiter Weg: unten um die Torte
    return [P, Z], i
def brezel():
    i = lade('57-Brezelbahn.webp'); m = farbe(i, (14, 60, 170), (26, 190, 255), 7, 13); T = [((185, 787), (370, 540), (.62, -.78)), ((511, 427), (633, 331), (.77, -.64)), ((730, 243), (1018, 444), (.8, -.6)), ((861, 523), (511, 514), (-.55, .83)), ((406, 462), (651, 226), (-.85, -.5)), ((773, 340), (896, 444), (.77, .64)), ((1001, 532), (1211, 787), (.7, .7))]; Q = [lauf(m, *t, 34, 16)[:-1] for t in T]; Z = [Q[0][:-6]]
    for A, B in zip(Q, Q[1:]):
        ende = B is Q[-1]; A, B = A[:-6], B[8:]; p0, p1 = A[-1], B[0]; l = np.linalg.norm(p1 - p0); v0 = A[-1] - A[-14]; v0 = v0 / np.linalg.norm(v0) * l; v1 = B[13] - B[0]; v1 = v1 / np.linalg.norm(v1) * l; t = np.linspace(0, 1, max(4, int(l / 3)))[1:-1, None]
        Z += [(2 * t ** 3 - 3 * t ** 2 + 1) * p0 + (t ** 3 - 2 * t ** 2 + t) * v0 + (-2 * t ** 3 + 3 * t ** 2) * p1 + (t ** 3 - t ** 2) * v1, B if ende else B[:-6]]
    P = np.concatenate(Z)[:-12]; v = P[-1] - P[-30]; P = glatt(np.r_[P, [P[-1] + v * k * (H - P[-1][1]) / v[1] for k in np.linspace(.1, 1, 10)]], 20)
    return [P], i
for name, f in (('schnecke', schnecke), ('zucker', zucker), ('brezel', brezel)):
    PX[name], BOD[name] = f(); WEGE[name] = [punkte(PX[name][0])] + [None] * (len(PX[name]) - 1)
    for k in range(1, len(PX[name])): WEGE[name][k] = [[x, round(784 * FY - y, 1) if n * lang(np.array(WEGE[name][0]))[-1] / (len(WEGE[name][0]) - 1) > TEILT[name] else y] for n, (x, y) in enumerate(WEGE[name][0])]
os.makedirs('assets/boden', exist_ok=True)
for k, b in BOD.items():
    cv2.imwrite(f'assets/boden/{k}.webp', b, [cv2.IMWRITE_WEBP_QUALITY, 82]); print(k, os.path.getsize(f'assets/boden/{k}.webp') // 1024, 'KB', [len(w) for w in WEGE[k]], 'Länge', [round(float(lang(np.array(w))[-1])) for w in WEGE[k]])
    cv2.imwrite(f'assets/boden/{k}-rand.webp', rand(b, PX[k], *FREI[k]), [cv2.IMWRITE_WEBP_QUALITY, 74]); print('  Rand', os.path.getsize(f'assets/boden/{k}-rand.webp') // 1024, 'KB')
    if PR:
        o = b.copy()
        for w, c in zip(WEGE[k], ((255, 0, 0), (0, 160, 0))): cv2.polylines(o, [np.round(np.array(w) / [FX, FY]).astype(int)], False, c, 2, cv2.LINE_AA)
        cv2.imwrite(f'{PR}/{k}.jpg', o)
open('js/data/wege.js', 'w').write('// Wegmitte der Karten nach den Zeichnungen, geschrieben von tools/karten-bilder.py. Nicht von Hand ändern.\nexport const WEGE = {\n' + ''.join(f"  {k}: {json.dumps(v, separators=(',', ':'))},\n" for k, v in WEGE.items()) + '};\n')
# Vorschaubilder für die Kartenauswahl, 5 Spalten: erst die zehn gerenderten, dann die gezeichneten. Die Reihenfolge steht auch in hud.js (VORSCHAU)
A = cv2.imread(D + 'karten-gerendert.jpg'); T = [A[:, k * 480:k * 480 + 480] for k in range(A.shape[1] // 480)] + [cv2.resize(lade(n)[2:785], (480, 268), interpolation=cv2.INTER_AREA) for n in ('55-Schneckenhaus.webp', '56-Zuckerbaeckerei.webp', '57-Brezelbahn.webp')]
T += [np.zeros((268, 480, 3), np.uint8)] * (-len(T) % 5); cv2.imwrite('assets/karten.webp', np.vstack([np.hstack(T[k:k + 5]) for k in range(0, len(T), 5)]), [cv2.IMWRITE_WEBP_QUALITY, 80]); print('Vorschau', os.path.getsize('assets/karten.webp') // 1024, 'KB')
