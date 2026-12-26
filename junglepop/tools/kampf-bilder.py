# Bauteile der Kampfanzeige aus den Zeichnungen 76 bis 80. Aufruf: python3 -I tools/kampf-bilder.py [Prüfbild]
# Rahmen, Leisten und Knöpfe werden im CSS mit border-image gedehnt, die Ecken bleiben dabei unverzerrt
import sys, os, glob, cv2, numpy as np
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Q, Z = W + '/docs/vorlagen', W + '/assets/ui'; os.makedirs(Z, exist_ok=True)
M = {n: Image.open(glob.glob(f'{Q}/{n}-*.webp')[0]).convert('RGBA') for n in (76, 77, 78, 79, 80)}; alle = []
def aus(nr, x, y, w, h):  # ein Teil samt weicher Kante, Nachbarn bleiben draußen
    t = M[nr].crop((x - 4, y - 4, x + w + 4, y + h + 4)); a = np.array(t); k = (a[..., 3] > 20).astype(np.uint8); n, L, st, _ = cv2.connectedComponentsWithStats(k); g = 1 + st[1:, 4].argmax(); m = cv2.dilate((L == g).astype(np.uint8), np.ones((3, 3), np.uint8)); a[..., 3] = np.where(m > 0, a[..., 3], 0); return Image.fromarray(a)
def weg(m, saat, tol=34, weich=1.0):  # Fläche ab einem Punkt durchsichtig machen
    a = np.array(m); b = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2BGR).copy(); k = np.zeros((b.shape[0] + 2, b.shape[1] + 2), np.uint8); cv2.floodFill(b, k, saat, 0, (tol,) * 3, (tol,) * 3, cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8)); k = k[1:-1, 1:-1]
    k = cv2.dilate(cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)), np.ones((3, 3), np.uint8)); a[..., 3] = np.minimum(a[..., 3], 255 - cv2.GaussianBlur(k, (0, 0), weich)); return Image.fromarray(a)
def farbe(m, dh, s=1, v=1, nur=None):  # Farbton drehen (OpenCV-Grad), nur = Bereich (von, bis)
    a = np.array(m); h = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(int); k = np.ones(h.shape[:2], bool) if nur is None else (h[..., 0] >= nur[0]) & (h[..., 0] <= nur[1]) & (h[..., 1] > 60)
    h[..., 0] = np.where(k, (h[..., 0] + dh) % 180, h[..., 0]); h[..., 1] = np.where(k, np.clip(h[..., 1] * s, 0, 255), h[..., 1]); h[..., 2] = np.where(k, np.clip(h[..., 2] * v, 0, 255), h[..., 2]); a[..., :3] = cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2RGB); return Image.fromarray(a)
def ab(m, name, breit=0):
    if breit: m = m.resize((breit, round(m.height * breit / m.width)), Image.LANCZOS)
    m.save(f'{Z}/{name}.webp', quality=86, method=5); alle.append((name, m))
# Drei Fenster: Affe, Held, Endform
for n, b in (('fenster', (30, 25, 484, 454)), ('fenster-held', (533, 29, 470, 450)), ('fenster-end', (1018, 23, 487, 457))): ab(aus(76, *b), n, 420)
ab(M[78].crop((116, 92, 288, 712)).rotate(90, expand=True).convert('RGB'), 'holz')
ab(aus(76, 773, 525, 177, 178), 'zu', 150); ab(aus(76, 958, 544, 273, 138), 'mulde', 220)
v = aus(76, 232, 742, 516, 157); ab(v, 'orange', 330); q = np.zeros((v.height, v.width), np.uint8); cv2.rectangle(q, (48, 24), (v.width - 48, v.height - 24), 255, -1); [cv2.circle(q, (x, y), 24, 255, -1) for x in (48, v.width - 48) for y in (48, v.height - 48)]; cv2.rectangle(q, (24, 48), (v.width - 24, v.height - 48), 255, -1); q = cv2.GaussianBlur(q, (0, 0), 2)[..., None] / 255; ab(Image.fromarray((np.array(farbe(v, -14, 1.05, .92)) * q + np.array(v) * (1 - q)).astype(np.uint8)), 'rot', 330); ab(aus(76, 785, 742, 519, 157), 'hell', 330)
ab(aus(76, 30, 924, 483, 78), 'balken', 300)
for n, y, h in (('zeile-0', 17, 163), ('zeile-1', 192, 162), ('zeile-2', 364, 163), ('zeile-zu', 537, 159), ('zeile-voll', 707, 164)): ab(aus(77, 9, y, 945, h), n, 620)
for n, x, y in (('kauf', 994, 20), ('kauf-zu', 1384, 20), ('kauf-ep', 994, 196), ('kauf-gold', 1384, 196)): ab(aus(77, x, y, 376, 170), n, 260)
P = Image.new('RGBA', (5 * 48, 48))
for i, x in enumerate((1021, 1167, 1313, 1458, 1604)): P.alpha_composite(aus(77, x, 389, 126, 124).resize((46, 46), Image.LANCZOS), (i * 48 + 1, 1))
ab(P, 'punkte'); r = aus(77, 1035, 538, 322, 319); ab(weg(r, (r.width // 2, r.height // 2), 30), 'rahmen', 160)
ab(aus(78, 75, 5, 253, 839), 'leiste'); d = aus(78, 1514, 5, 254, 839); D = Image.new('RGBA', (d.width, 540)); D.paste(d.crop((0, 0, d.width, 270)), (0, 0)); D.paste(d.crop((0, d.height - 270, d.width, d.height)), (0, 270)); ab(D, 'leiste-weg')
k = [aus(78, *b) for b in ((361, 10, 256, 247), (649, 10, 255, 247), (936, 9, 256, 248))]; F = [weg(t, (t.width // 2, 90), 40) for t in k]
wappen = aus(78, 366, 268, 311, 235).crop((102, 0, 217, 82)); q = np.array(wappen); yy, xx = np.mgrid[:82, :115]; q[..., 3] = np.where((np.abs(xx - 57.5) < 37 - np.clip(yy - 40, 0, 99) * .75) & (yy < 78), q[..., 3], 0); wappen = Image.fromarray(q)
def held(m):  # Heldenkarte: rotes Schild und Wappen
    t = Image.new('RGBA', (m.width, m.height)); t.alpha_composite(farbe(m, 118, 1.1, 1.15, (38, 85))); w = wappen.resize((round(115 * .8), round(82 * .8)), Image.LANCZOS); t.alpha_composite(w, ((m.width - w.width) // 2, 0)); return t
for n, t in (('karte', F[0]), ('karte-arm', F[1]), ('karte-an', F[2]), ('karte-held', held(F[0])), ('karte-held-an', held(F[2])), ('karte-sof', farbe(F[0], 137, .8, 1.05, (38, 85)))): ab(t, n, 200)
ab(aus(78, 1009, 291, 263, 203), 'sofort', 130)
ab(aus(78, 366, 525, 528, 124), 'blatt-oben', 250); ab(aus(78, 909, 523, 556, 112), 'blatt-unten', 250)
# Startknopf ohne Pfeile: linke Hälfte, dahinter gespiegelt. Den Pfeil zeichnet das Spiel darüber
for i, x in enumerate((353, 640)):
    t = np.array(aus(78, x, 667, 277, 168))[:, :84]; ab(Image.fromarray(np.concatenate([t, t[:, ::-1]], 1)), ('start', 'tempo')[i], 136)
ab(aus(79, 72, 4, 2029, 163), 'unten', 1400)
for n, x in (('ring', 743), ('ring-laedt', 983), ('ring-zu', 1224)): t = aus(79, x, 176, 202, 200); y, z = np.mgrid[:t.height, :t.width]; a = np.array(t); q = np.hypot(z - t.width / 2 + .5, y - t.height / 2 + .5); a[..., 3] = np.minimum(a[..., 3], np.clip((q - 76) * 90, 0, 255)); ab(Image.fromarray(a.astype(np.uint8)), n, 160)
ab(aus(79, 503, 545, 180, 172), 'pause', 150)
# 16 Symbole in einer Zeile
S = Image.new('RGBA', (16 * 96, 96)); A = np.array(M[80]); K = (A[..., 3] > 26).astype(np.uint8); X = [0, 590, 915, 1280, 1846]; Y = [0, 222, 430, 632, 852]
for i in range(16):
    x, y = i % 4, i // 4; t = M[80].crop((X[x], Y[y], X[x + 1], Y[y + 1])); a = np.array(t); n, L, st, c = cv2.connectedComponentsWithStats((a[..., 3] > 26).astype(np.uint8)); g = [j for j in range(1, n) if st[j, 4] > 60 and 6 < c[j, 1] < a.shape[0] - 6]; m = cv2.dilate(np.isin(L, g).astype(np.uint8), np.ones((3, 3), np.uint8)); a[..., 3] = np.where(m > 0, a[..., 3], 0); t = Image.fromarray(a); t = t.crop(t.getbbox()); s = 92 / max(t.size); t = t.resize((round(t.width * s), round(t.height * s)), Image.LANCZOS); S.alpha_composite(t, (i * 96 + (96 - t.width) // 2, (96 - t.height) // 2))
ab(S, 'zeichen')
print(len(alle), 'Teile,', sum(os.path.getsize(f'{Z}/{n}.webp') for n, _ in alle) // 1024, 'KB')
if len(sys.argv) > 1:
    B = Image.new('RGB', (1700, 1500), '#c06bd0'); x = y = h = 0
    for n, m in alle:
        t = m.convert('RGBA'); t.thumbnail((560, 230))
        if x + t.width > 1700: x, y, h = 0, y + h + 8, 0
        B.paste(t, (x, y), t); x += t.width + 8; h = max(h, t.height)
    B.save(sys.argv[1])
