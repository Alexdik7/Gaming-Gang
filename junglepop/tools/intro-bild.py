# Vorspann aus Zeichnung 04: nimmt die fliegende Kirsche aus dem Himmel (sie fliegt im Spiel wirklich) und legt sie einzeln ab.
# Aufruf: python3 -I tools/intro-bild.py docs/vorlagen/04-Titel.webp assets
import sys, numpy as np, cv2
from PIL import Image
quelle, ziel = sys.argv[1:3]
B = np.array(Image.open(quelle).convert('RGB')); H, W = B.shape[:2]
# Kirsche: rot und Stiel, im Ausschnitt um die gemalte Stelle
x0, y0, x1, y1 = 706, 296, 776, 358; A = B[y0:y1, x0:x1].astype(int); r, g, b = A[..., 0], A[..., 1], A[..., 2]
m = ((b < 150) & (r > 60) & (r > b + 25)).astype(np.uint8); n, L, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3))), connectivity=8); k = 1 + np.argmax(st[1:, 4]); m = (L == k).astype(np.uint8)
q = np.pad(m, 1); cv2.floodFill(q, None, (0, 0), 2); m = (q[1:-1, 1:-1] != 2).astype(np.uint8)  # Glanzpunkt nicht ausstanzen
f = cv2.resize(m * 255, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); f = cv2.GaussianBlur(f, (0, 0), 1.2); f = np.clip((f.astype(float) - 110) * 2.4, 0, 255).astype(np.uint8)
F = cv2.resize(B[y0:y1, x0:x1], None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4); K = np.dstack([F, f]); ys, xs = np.where(f > 20); K = K[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; Image.fromarray(K).save(f'{ziel}/kirsche.webp', quality=90)
# Himmel dahinter füllen. Die Finger links der Spur werden dafür kurz mit Himmel zugedeckt, sonst verläuft ihre Farbe hinein
M = np.zeros((H, W), np.uint8); cv2.fillPoly(M, [np.array([[656, 322], [700, 306], [716, 292], [772, 288], [788, 312], [772, 354], [740, 366], [708, 358], [664, 358], [654, 346]])], 255)
T = B.copy(); T[280:372, 636:668] = T[280:372, 800:832]; T = cv2.inpaint(T, M, 9, cv2.INPAINT_TELEA); w = cv2.GaussianBlur(cv2.dilate(M, np.ones((3, 3))).astype(np.float32) / 255, (0, 0), 1.6)[..., None]
B = np.clip(cv2.GaussianBlur(T.astype(np.float32), (0, 0), 3) * w + B * (1 - w), 0, 255).astype(np.uint8)
Image.fromarray(B).save(f'{ziel}/intro.jpg', quality=87, optimize=True, progressive=True); print('intro.jpg', W, H, 'kirsche', K.shape)
