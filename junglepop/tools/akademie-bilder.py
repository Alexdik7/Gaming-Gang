# Symbole der Akademie aus den Zeichnungen 65 bis 72. Aufruf: python3 -I tools/akademie-bilder.py [Prüfbild]
# Je Ast entsteht assets/wissen/<ast>.webp mit 27 Bildern (9 × 3) in der Reihenfolge von WISSEN_IDS: 7 aus dem Grundkurs, dann 20 aus Aufbau- und Meisterkurs
import sys, os, glob, cv2, numpy as np
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Q, Z, T = W + '/docs/vorlagen', W + '/assets/wissen', 144
def teile(nr, nx, ny):  # jedes Stück gehört zu der Zelle, in der sein Schwerpunkt liegt; Stücke über zwei Zellen werden an der Grenze geteilt
    a = np.array(Image.open(glob.glob(f'{Q}/{nr}-*.webp')[0]).convert('RGBA')); al = a[..., 3]; k = (al > 26).astype(np.uint8); h, w = k.shape
    def linien(s, n):  # Grenze = leerste Stelle nahe der gleichmäßigen Teilung
        o = np.where(s > 0)[0]; A, B = o[0], o[-1] + 1; d = (B - A) / n; return [0] + [int(A + d * i - d * .16 + np.argmin(s[int(A + d * i - d * .16):int(A + d * i + d * .16)])) for i in range(1, n)] + [len(s)]
    gy = linien(k.sum(1), ny); R = []
    for r in range(ny):
        b = k[gy[r]:gy[r + 1]]; gx = linien(b.sum(0), nx); n, L, st, c = cv2.connectedComponentsWithStats(b); alle_ = np.bincount(L.ravel(), minlength=n)
        for x in range(nx):
            teil = np.bincount(L[:, gx[x]:gx[x + 1]].ravel(), minlength=n) / alle_; gut = (alle_ >= 24) & (np.arange(n) > 0); m = (gut & (teil > .8))[L]; m[:, gx[x]:gx[x + 1]] |= (gut & (teil > .2))[L[:, gx[x]:gx[x + 1]]]
            f = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)); t = a[gy[r]:gy[r + 1]].copy(); t[..., 3] = np.where(f > 0, t[..., 3], 0); ys, xs = np.where(m); R.append(Image.fromarray(t[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    return R
def knopf(b):  # „Gleich bereit“: Der gezeichnete Angelhaken wird zum Häkchen aus Zeichnung 53
    a = np.array(b); h, w = a.shape[:2]; r = a[..., :3].astype(int); y, x = np.mgrid[:h, :w]; innen = ((x - w * .5) / (w * .34)) ** 2 + ((y - h * .46) / (h * .33)) ** 2 < 1
    m = cv2.dilate((innen & (r[..., 1] > 85)).astype(np.uint8), np.ones((9, 9), np.uint8)); o = Image.fromarray(np.dstack([cv2.GaussianBlur(cv2.inpaint(a[..., :3], m, 7, cv2.INPAINT_TELEA), (0, 0), .8), a[..., 3]]))
    s = Image.open(W + '/assets/symbole.webp').convert('RGBA'); q = s.width // 16; c = s.crop((15 * q, 0, 16 * q, s.height)); c = c.crop(c.getbbox()); f = w * .56 / c.width; c = c.resize((round(c.width * f), round(c.height * f)), Image.LANCZOS); o.alpha_composite(c, ((w - c.width) // 2, int(h * .45 - c.height / 2))); return o
os.makedirs(Z, exist_ok=True); G = [teile(71, 7, 3), teile(72, 7, 3)]; alle = []
for i, ast in enumerate('dschungel technik magie helfer helden vorrat'.split()):
    B = G[i // 3][i % 3 * 7:i % 3 * 7 + 7] + teile(65 + i, 5, 4); A = Image.new('RGBA', (9 * T, 3 * T)); assert len(B) == 27
    if ast == 'helden': B[7] = knopf(B[7])
    for j, b in enumerate(B): s = (T - 8) / max(b.size); b = b.resize((max(1, round(b.width * s)), max(1, round(b.height * s))), Image.LANCZOS); A.alpha_composite(b, (j % 9 * T + (T - b.width) // 2, j // 9 * T + (T - b.height) // 2))
    A.save(f'{Z}/{ast}.webp', quality=86, method=4); alle.append(A); print(ast, os.path.getsize(f'{Z}/{ast}.webp') // 1024, 'KB')
if len(sys.argv) > 1:
    P = Image.new('RGB', (18 * T, 9 * T), '#ffdf8a')
    for i, A in enumerate(alle): P.paste(A, (i % 2 * 9 * T, i // 2 * 3 * T), A)
    P.resize((18 * 90, 9 * 90), Image.LANCZOS).save(sys.argv[1])
