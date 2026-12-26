# Bauteile fürs Menü aus den Zeichnungen 45, 46, 49, 51 bis 54 (Originale als PNG). Aufruf: python3 -I tools/menue-bilder.py <Bilderordner> assets
import sys, glob, cv2, numpy as np
from PIL import Image, ImageFilter, ImageDraw
Q, Z = sys.argv[1:3]
M = lambda n, m='RGB': Image.open(glob.glob(f'{Q}/{n}-*.png')[0]).convert(m)
A = lambda i: np.array(i); cv = lambda i: cv2.cvtColor(A(i), cv2.COLOR_RGB2BGR)
a, b = M(45), M(46); D = np.abs(A(a).astype(int) - A(b).astype(int)).max(2).astype(np.uint8)
def schnitt(img, mask, ein=5, aus=9, weich=1.1):  # GrabCut mit Startmaske, Kante weich und ohne fremden Rand
    m = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); n, L, st, _ = cv2.connectedComponentsWithStats(m); g = np.isin(L, [i for i in range(1, n) if st[i, 4] > 2500]).astype(np.uint8)
    inv = 1 - g; n, L, st, _ = cv2.connectedComponentsWithStats(inv); g[np.isin(L, [i for i in range(1, n) if st[i, 4] < 6000])] = 1
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); G = np.full(g.shape, cv2.GC_BGD, np.uint8); G[cv2.dilate(g, k(aus)) > 0] = cv2.GC_PR_BGD; G[g > 0] = cv2.GC_PR_FGD; G[cv2.erode(g, k(ein)) > 0] = cv2.GC_FGD
    cv2.grabCut(cv(img), G, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); f = np.isin(G, [1, 3]).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_OPEN, k(2)); n, L, st, _ = cv2.connectedComponentsWithStats(f); f = (L == 1 + st[1:, 4].argmax()).astype(np.uint8) if n > 1 else f
    al = cv2.GaussianBlur(cv2.erode(f, k(1)) * 255, (0, 0), weich); o = img.convert('RGBA'); o.putalpha(Image.fromarray(al)); return o
# Logo: Holzschild als Form, Blätter über die Farbe (grün statt himmelblau)
x, y, w, h = 544, 0, 772, 300;  # 12 Punkte Luft links, 44 rechts, damit kein Blatt abgeschnitten wird
c = a.crop((x, y, x + w, y + h)); C = A(c).astype(int); r_, g_, b_ = C[..., 0], C[..., 1], C[..., 2]
def viel(P): m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(P) + (12, 0)], 1); return m
HOLZ = viel([(66, 78), (92, 40), (150, 46), (240, 44), (380, 44), (446, 44), (460, 34), (520, 28), (562, 50), (650, 60), (682, 84), (674, 150), (640, 170), (622, 226), (606, 262), (560, 262), (480, 238), (380, 228), (280, 238), (200, 270), (160, 266), (132, 238), (122, 180), (80, 172), (62, 132)])
BL = viel([(240, 60), (236, 0), (400, 0), (400, 60)]) | viel([(-12, 172), (-12, 92), (90, 80), (140, 180), (130, 262), (56, 240), (44, 196)]) | viel([(612, 170), (656, 84), (716, 88), (756, 104), (756, 214), (716, 250), (640, 240), (600, 210)])
himmel = (b_ > r_ + 22) & (b_ > g_ - 12); d = ((HOLZ == 1) & ~himmel) | ((BL == 1) & (g_ > b_ + 26) & (g_ > r_ - 40)); d &= ~cv2.dilate((viel([(550, 232), (680, 232), (680, 290), (550, 290)]) & (b_ > r_ - 6)).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool);  # Rest der Baumkrone unter dem Schild
d = d.astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, L, st, _ = cv2.connectedComponentsWithStats(d); d = (L == 1 + st[1:, 4].argmax()).astype(np.uint8); n, L, st, _ = cv2.connectedComponentsWithStats(1 - d); d[np.isin(L, [k for k in range(1, n) if st[k, 4] < 900])] = 1
d = cv2.morphologyEx(d, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); al = cv2.GaussianBlur(cv2.erode(d, np.ones((3, 3), np.uint8)) * 255, (0, 0), 1.1); o = c.convert('RGBA'); o.putalpha(Image.fromarray(al)); o = o.crop(o.getbbox()); o.save(f'{Z}/logo.webp', quality=90, method=6); print('logo', o.size)
if 'nur=logo' in sys.argv: sys.exit()
# Dorf mit den drei Gelees aus 45
m = np.zeros(D.shape, np.uint8); cv2.fillPoly(m, [np.array([[1368, 600], [1360, 480], [1440, 420], [1500, 350], [1600, 340], [1690, 300], [1800, 330], [1838, 420], [1838, 600]])], 255); m = cv2.GaussianBlur(m, (0, 0), 14); g = Image.composite(a, b, Image.fromarray(m))
g.resize((1690, 782), Image.LANCZOS).save(f'{Z}/dorf.jpg', quality=78, optimize=True, progressive=True); g.filter(ImageFilter.GaussianBlur(9)).resize((844, 390), Image.LANCZOS).save(f'{Z}/dorf2.jpg', quality=70, optimize=True)
# Vorhang: eine Datei, zwei Hälften
v = M(54, 'RGBA'); v.resize((1300, round(v.height * 1300 / v.width)), Image.LANCZOS).save(f'{Z}/vorhang.webp', quality=80, method=6)
# Truhe zu und offen
s = M(53, 'RGBA'); T = Image.new('RGBA', (560, 220))
for i, (x, y, w, h) in enumerate([(1331, 16, 257, 190), (248, 223, 244, 204)]): t = s.crop((x, y, x + w, y + h)); T.alpha_composite(t, (i * 280 + (280 - w) // 2, 216 - h))
T.save(f'{Z}/truhe.webp', quality=88, method=6)
# Kartenrahmen
r = M(52, 'RGBA'); R = Image.new('RGBA', (4 * 220, 200))
for i, (x, y, w, h) in enumerate([(144, 532, 335, 306), (548, 528, 339, 310), (949, 528, 348, 311), (1364, 526, 331, 315)]): t = r.crop((x, y, x + w, y + h)).resize((218, 200), Image.LANCZOS); R.alpha_composite(t, (i * 220 + 1, 0))
R.save(f'{Z}/rahmen.webp', quality=88, method=6)
# Heldenhalle: Dschungel aus 46 und Säulen, Bögen und Fahnen aus 51 neu zusammengesetzt, unten ein eigener Boden
q = M(51); d46 = M(46).crop((300, 90, 780, 470)).resize((1010, 800), Image.LANCZOS); H = Image.new('RGBA', (1844, 853)); H.paste(d46, (-40, -40)); H.paste(d46.transpose(Image.FLIP_LEFT_RIGHT), (930, -40)); H.paste(M(46).crop((1150, 90, 1480, 330)).resize((640, 465)), (420, 60)); H = H.filter(ImageFilter.GaussianBlur(9)).convert('RGBA')
def saeule(x0, x1, y1, ab):  # Säule samt Kapitell, unten mit einem Streifen des Schafts verlängert
    t = q.crop((x0, 0, x1, y1)); o = Image.new('RGB', (x1 - x0, 600)); o.paste(t, (0, 0)); st_ = q.crop((x0, y1 - ab, x1, y1)); yy = y1
    while yy < 600: o.paste(st_, (0, yy)); st_ = st_.transpose(Image.FLIP_TOP_BOTTOM); yy += ab
    return o
sr = saeule(1159, 1254, 236, 60); m = Image.new('L', sr.size, 0); ImageDraw.Draw(m).rectangle([4, 0, 90, 600], fill=255); m = m.filter(ImageFilter.GaussianBlur(2))
bog = q.crop((640, 0, 1262, 128)); B0 = Image.new('RGBA', (1844, 853))
for x in (60, 366, 1034, 1330, 1620): B0.paste(sr, (x, 0), m)
fl = q.crop((334, 112, 416, 238)); fm = Image.new('L', fl.size); ImageDraw.Draw(fm).polygon([(3, 2), (78, 2), (78, 92), (41, 122), (3, 92)], fill=255)
for x in (222, 1190, 1484): B0.paste(fl, (x, 118), fm.filter(ImageFilter.GaussianBlur(.8)))
st = q.crop((1040, 36, 1150, 96)).resize((1844, 74)); d = ImageDraw.Draw(B0, 'RGBA'); d.rectangle([0, 0, 1844, 92], fill=(206, 164, 104, 255)); d.rectangle([0, 84, 1844, 96], fill=(150, 104, 62, 255)); d.rectangle([0, 92, 1844, 99], fill=(236, 200, 140, 255))
for i in range(0, 20): d.line([i * 97 + 20, 0, i * 97 + 20, 84], fill=(168, 124, 76, 150), width=3)
B0.paste(H.crop((420, 0, 1010, 110)), (420, 0)); B0.alpha_composite(Image.fromarray(np.dstack([A(bog), np.full((128, 622), 255, np.uint8)])).crop((20, 0, 400, 128)), (500, 0)) if 0 else None
H.alpha_composite(B0); bg = q.crop((620, 0, 1262, 126)).convert('RGBA'); gm = Image.new('L', bg.size, 255); d = ImageDraw.Draw(gm); H.paste(bg.resize((746, 146)), (372, 0), (lambda g: (ImageDraw.Draw(g).polygon([(64, 146), (76, 104), (130, 70), (640, 70), (672, 100), (680, 146)], fill=0), g.filter(ImageFilter.GaussianBlur(5)))[1])(Image.new('L', (746, 146), 255))); H = H.convert('RGB')
F = Image.new('RGBA', (1844, 853)); t = np.linspace(0, 1, 853)[:, None]; t = np.clip((t - .5) / .5, 0, 1); col = np.array([240, 208, 152]) * (1 - t) + np.array([186, 132, 78]) * t; F = Image.fromarray(np.dstack([np.repeat(col[:, None, :], 1844, 1).astype(np.uint8), np.full((853, 1844), 255, np.uint8)]), 'RGBA'); d = ImageDraw.Draw(F, 'RGBA'); cx, cy = 700, 812
for r, c, w in [(1500, (150, 104, 62, 90), 5), (1200, (150, 104, 62, 110), 5), (930, (150, 104, 62, 120), 5), (690, (214, 160, 60, 255), 12), (655, (28, 122, 110, 255), 46), (560, (214, 160, 60, 255), 12), (430, (150, 104, 62, 120), 5)]: d.ellipse([cx - r, cy - r * .29, cx + r, cy + r * .29], outline=c, width=w)
for i in range(36):
    an = i / 36 * 6.2832; d.line([cx + np.cos(an) * 700, cy + np.sin(an) * 203, cx + np.cos(an) * 1900, cy + np.sin(an) * 551], fill=(150, 104, 62, 80), width=4)
m = Image.new('L', (1844, 853)); ImageDraw.Draw(m).ellipse([922 - 1900, 440, 922 + 1900, 1600], fill=255); H.paste(F, (0, 0), m.filter(ImageFilter.GaussianBlur(4))); H = H.convert('RGB').filter(ImageFilter.GaussianBlur(2.6)); H.resize((1300, 601), Image.LANCZOS).save(f'{Z}/halle.jpg', quality=74, optimize=True, progressive=True)
# Podeste: groß mit Blumen, klein. Die Füße der gezeichneten Figur werden mit einer Steinplatte überdeckt
def podest(box, name, platte, form, breite, stein):
    x, y, w, h = box; p = q.crop((x, y, x + w, y + h)).convert('RGBA'); C = A(p).astype(int); K = 3; ex, ey, rx, ry = platte
    def viel(P): i = Image.new('L', (w * K, h * K)); ImageDraw.Draw(i).polygon([(a_ * K, b_ * K) for a_, b_ in P], fill=255); return A(i.resize((w, h), Image.LANCZOS)) > 127
    gr = (C[..., 1] > C[..., 2] + 30) & (C[..., 1] > C[..., 0] - 6) | (C[..., 0] > C[..., 1] + 75) & (C[..., 0] > C[..., 2] + 60) & (C[..., 1] < 150); gr = cv2.morphologyEx((gr & viel(form)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); gr = cv2.morphologyEx(gr, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) if form else gr
    al = ((gr > 0) | viel(stein)).astype(np.uint8); n_, L_, st_, _ = cv2.connectedComponentsWithStats(al); al = (L_ == 1 + st_[1:, 4].argmax()).astype(np.uint8)
    m = Image.fromarray(al * 255).filter(ImageFilter.GaussianBlur(1)); P = Image.new('RGBA', (w * K, h * K)); d = ImageDraw.Draw(P)
    for r, c in [(1, (226, 196, 142)), (.975, (246, 226, 182)), (.81, (208, 158, 62)), (.77, (238, 212, 162)), (.6, (243, 220, 174)), (.32, (247, 227, 182))]: d.ellipse([(ex - rx * r) * K, (ey - ry * r) * K, (ex + rx * r) * K, (ey + ry * r) * K], fill=c + (255,))
    p.putalpha(m); p.alpha_composite(P.resize((w, h), Image.LANCZOS)); p = p.crop(p.getbbox()); p = p.resize((breite, round(p.height * breite / p.width)), Image.LANCZOS); p.save(f'{Z}/{name}.webp', quality=86, method=6); print(name, p.size)
podest((388, 552, 740, 252), 'podest', (378, 58, 226, 47), [(150, 40), (152, 100), (14, 20), (14, 252), (240, 252), (520, 252), (722, 252), (722, 40), (606, 40)], 560, [(152, 58), (604, 58), (604, 200), (590, 226), (480, 250), (270, 250), (170, 226), (152, 200)])
podest((14, 548, 272, 154), 'podest2', (123, 30, 113, 27), [(0, 0), (1, 0), (1, 1)], 200, [(10, 30), (236, 30), (236, 84), (222, 98), (170, 108), (76, 108), (22, 98), (10, 84)])

# Sammelalbum aus 49: leere Seiten, das Buch als eigenes Teil
q = M(49); f_ = 1846 / 1150; X, Y = np.meshgrid(np.arange(1846), np.arange(852)); rg = np.random.default_rng(3); n = cv2.GaussianBlur(rg.normal(0, 1, (852, 1846)).astype(np.float32), (0, 0), 1.6) * 7 + cv2.GaussianBlur(rg.normal(0, 1, (852, 1846)).astype(np.float32), (0, 0), 14) * 40
fern = np.abs(X / f_ - 574) / 430; hell = np.clip(.80 + .24 * np.clip(fern * 4, 0, 1) - .05 * np.clip((fern - .8) * 5, 0, 1), 0, 1.03) - .03 * (Y / 852); P = np.clip(np.array([250, 222, 172])[None, None] * hell[..., None] + n[..., None], 0, 255).astype(np.uint8)
m = Image.new('L', (1846, 852)); d = ImageDraw.Draw(m)
for L in [[(146, 102), (380, 96), (520, 98), (546, 110), (549, 484), (520, 480), (400, 479), (150, 479), (140, 440)], [(602, 110), (630, 98), (770, 96), (1006, 102), (1012, 440), (1000, 479), (750, 479), (630, 480), (598, 484)]]: d.polygon([(int(a_ * f_), int(b_ * f_)) for a_, b_ in L], fill=255)
B = Image.composite(Image.fromarray(P), q, m.filter(ImageFilter.GaussianBlur(3)))
o = Image.new('L', (1846 * 2, 852 * 2)); ImageDraw.Draw(o).polygon([(int(a_ * f_ * 2), int(b_ * f_ * 2)) for a_, b_ in [(62, 516), (66, 440), (104, 130), (112, 104), (132, 92), (300, 88), (400, 84), (500, 90), (574, 104), (650, 90), (750, 84), (850, 88), (1010, 90), (1032, 100), (1044, 130), (1086, 440), (1090, 516), (1000, 522), (640, 522), (600, 524), (548, 524), (510, 522), (150, 522)]], fill=255)
B = B.convert('RGBA'); B.putalpha(o.resize((1846, 852), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8))); B = B.crop((int(62 * f_), int(84 * f_), int(1090 * f_), int(524 * f_))); B = B.resize((1300, round(B.height * 1300 / B.width)), Image.LANCZOS); B.save(f'{Z}/buch.webp', quality=80, method=6); print('buch', B.size)
# Drei hängende Blätter: grün gegen himmelblau, einzeln ausgeschnitten. Lage im Bild 46 wird ausgegeben
B = Image.new('RGBA', (420, 172)); ox = 0; F = 230 / 500
for x, y, w, h, P in [(330, 0, 230, 170, [(196, 0), (380, 0), (440, 60), (500, 170), (490, 305), (415, 300), (340, 215), (285, 152), (238, 110), (236, 70)]), (330, 0, 230, 170, [(0, 60), (60, 92), (130, 118), (210, 150), (280, 240), (284, 370), (236, 370), (196, 330), (176, 336), (100, 288), (56, 248), (0, 200)]), (1230, 0, 260, 150, [(130, 150), (140, 80), (190, 0), (300, 0), (296, 50), (228, 92)])]:
    f = w / 500; c = M(46).crop((x, y, x + w, y + h)); C = A(c).astype(int); d = ((C[..., 1] > C[..., 2] + 28)).astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array([(int(a_ * f), int(b_ * f)) for a_, b_ in P])], 1); d = cv2.morphologyEx(d & m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n_, L_, st_, _ = cv2.connectedComponentsWithStats(d); d = (L_ == 1 + st_[1:, 4].argmax()).astype(np.uint8)
    o = c.convert('RGBA'); o.putalpha(Image.fromarray(cv2.GaussianBlur(d * 255, (0, 0), .8))); b_ = o.getbbox(); t = o.crop(b_); B.alpha_composite(t, (ox, 0)); print('blatt', [ox, 0, t.width, t.height], 'bei', [x + b_[0], y + b_[1]]); ox += t.width + 4
B.save(f'{Z}/blatt.webp', quality=88, method=6)
