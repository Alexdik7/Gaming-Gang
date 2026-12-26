"""Netz-Werkzeuge: Verschweissen, Glaetten, Normalen, Raender, Grundkoerper (nur numpy)."""
import numpy as np


def sstep(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def weld(P):
    """Gleiche Positionen zusammenlegen. Liefert rep (Index des Vertreters je neuer Ecke) und inv (alt -> neu)."""
    _, rep, inv = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True)
    return rep, inv.reshape(-1)


def edges(I):
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]])
    return np.unique(np.sort(e, 1), axis=0)


def smooth(P, E, it, lam=0.5, fix=None):
    P = P.copy(); cnt = np.zeros(len(P)); np.add.at(cnt, E[:, 0], 1); np.add.at(cnt, E[:, 1], 1); cnt = np.maximum(cnt, 1)[:, None]
    for _ in range(it):
        S = np.zeros_like(P); np.add.at(S, E[:, 0], P[E[:, 1]]); np.add.at(S, E[:, 1], P[E[:, 0]])
        Q = P + lam * (S / cnt - P)
        if fix is not None: Q[fix] = P[fix]
        P = Q
    return P


def normals(P, I):
    c = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
    N = np.zeros_like(P)
    for k in range(3): np.add.at(N, I[:, k], c)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)


def boundary(I):
    """Gerichtete Randkanten (a, b) in Umlaufrichtung der Dreiecke."""
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); n = int(I.max()) + 1
    key = e[:, 0] * n + e[:, 1]; rev = e[:, 1] * n + e[:, 0]
    return e[~np.isin(key, rev)]


def sub(I, vmask):
    """Dreiecke, deren Ecken alle in der Maske liegen; liefert (neue Indizes, alte Eckennummern)."""
    T = I[vmask[I].all(1)]
    used = np.unique(T); m = np.full(len(vmask), -1); m[used] = np.arange(len(used))
    return m[T], used


class Teil:
    """Ein Netzstueck: P, I, optionale N/UV/C (Farbe 0..1), J/W (4 Einfluesse), Morph-Verschiebungen."""
    def __init__(self, P, I, J=None, W=None, N=None, UV=None, C=None):
        self.P = np.asarray(P, float); self.I = np.asarray(I, np.int64).reshape(-1, 3); self.J = J; self.W = W; self.N = N; self.UV = UV; self.C = C
        self.morph = {}

    def rigid(self, bone):
        n = len(self.P); self.J = np.zeros((n, 4), np.int64); self.J[:, 0] = bone; self.W = np.zeros((n, 4)); self.W[:, 0] = 1
        return self

    def color(self, rgb):
        self.C = np.tile(np.asarray(rgb, float)[None], (len(self.P), 1)); return self

    @staticmethod
    def join(parts):
        P = []; I = []; J = []; W = []; C = []; N = []; o = 0
        for t in parts:
            P.append(t.P); I.append(t.I + o); J.append(t.J); W.append(t.W); o += len(t.P)
            C.append(t.C if t.C is not None else np.ones((len(t.P), 3)))
            N.append(t.N if t.N is not None else normals(t.P, t.I))
        return Teil(np.concatenate(P), np.concatenate(I), np.concatenate(J), np.concatenate(W), np.concatenate(N), None, np.concatenate(C))


def hexrgb(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0
    return c


def lin(c):
    c = np.asarray(c, float)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def box(c, s, rot=None):
    x, y, z = np.asarray(s) / 2.0
    v = np.array([[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]])
    f = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [2, 3, 7], [2, 7, 6], [1, 2, 6], [1, 6, 5], [0, 4, 7], [0, 7, 3]]
    P = v[np.array(f).ravel()]  # harte Kanten: Ecken je Flaeche getrennt
    if rot is not None: P = P @ np.asarray(rot).T
    return Teil(P + np.asarray(c), np.arange(36).reshape(-1, 3))


def roty(a):
    c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rotx(a):
    c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def rotz(a):
    c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def torus(c, R, r, seg=14, ring=6, rot=None, sy=1.0):
    u = np.linspace(0, 2 * np.pi, seg, endpoint=False); v = np.linspace(0, 2 * np.pi, ring, endpoint=False)
    U, V = np.meshgrid(u, v, indexing='ij')
    P = np.stack([(R + r * np.cos(V)) * np.cos(U), r * np.sin(V) * sy, (R + r * np.cos(V)) * np.sin(U)], -1).reshape(-1, 3)
    I = []
    for i in range(seg):
        for j in range(ring):
            a = i * ring + j; b = ((i + 1) % seg) * ring + j; c2 = ((i + 1) % seg) * ring + (j + 1) % ring; d = i * ring + (j + 1) % ring
            I += [[a, d, b], [b, d, c2]]
    if rot is not None: P = P @ np.asarray(rot).T
    return Teil(P + np.asarray(c), np.array(I))


def ico(sub_=0):
    t = (1 + 5 ** 0.5) / 2
    P = np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], float)
    I = np.array([[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
                  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]])
    P /= np.linalg.norm(P, axis=1, keepdims=True)
    for _ in range(sub_):
        mid = {}; P = list(P); J = []
        def m(a, b):
            k = (min(a, b), max(a, b))
            if k not in mid:
                p = (P[a] + P[b]) / 2; P.append(p / np.linalg.norm(p)); mid[k] = len(P) - 1
            return mid[k]
        for a, b, c in I:
            ab, bc, ca = m(a, b), m(b, c), m(c, a); J += [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]
        P = np.array(P); I = np.array(J)
    return P, I


def blobs(centers, radii, rng, squash=(1, 1, 1), sub_=0, jit=0.25):
    """Kugelgruppe (Locken): je Mittelpunkt eine leicht verformte Ikosaeder-Kugel, Normalen weich."""
    P0, I0 = ico(sub_); parts = []
    for c, r in zip(centers, radii):
        A = rotx(rng.uniform(0, 6.3)) @ roty(rng.uniform(0, 6.3))
        P = (P0 * (1 + rng.uniform(-jit, jit, (len(P0), 1)))) @ A.T * r * np.asarray(squash)
        t = Teil(P + c, I0); t.N = normals(t.P, t.I) * 0.55 + (t.P - c) / np.maximum(np.linalg.norm(t.P - c, axis=1, keepdims=True), 1e-9) * 0.45
        parts.append(t)
    return parts


def dicht(J, W, n=65):
    """Gewichte als volle Matrix (Ecken x Knochen), damit sie sich mitteln lassen."""
    D = np.zeros((len(J), n)); np.add.at(D, (np.repeat(np.arange(len(J)), J.shape[1]), J.ravel()), W.ravel()); return D


def duenn(D):
    """Volle Gewichtsmatrix zurueck auf die 4 staerksten Einfluesse."""
    J = np.argsort(-D, 1)[:, :4]; W = np.take_along_axis(D, J, 1); W = W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    return np.where(W > 0, J, 0), W


def schneide(I, s, attrs):
    """Netz an der Flaeche s = 0 sauber schneiden (s > 0 bleibt). attrs: Listen je Ecke, werden auf der Schnittkante linear gemittelt.
    Liefert (I, attrs, quelle): quelle[i] = alte Eckennummer oder -1 fuer neue Ecken auf dem Schnitt."""
    s = np.asarray(s, float); n = len(s); ti = s[I] > 0; cnt = ti.sum(1)
    one = I[cnt == 1]; k = np.argmax(ti[cnt == 1], 1); r = np.arange(len(one)); one = np.stack([one[r, (k + j) % 3] for j in range(3)], 1)   # innen zuerst
    two = I[cnt == 2]; k = np.argmin(ti[cnt == 2], 1); r = np.arange(len(two)); two = np.stack([two[r, (k + j) % 3] for j in range(3)], 1)   # aussen zuerst
    ea = np.concatenate([one[:, 0], one[:, 0], two[:, 1], two[:, 2]]); eb = np.concatenate([one[:, 1], one[:, 2], two[:, 0], two[:, 0]])
    uk, inv = np.unique(ea * n + eb, return_inverse=True); inv = inv.reshape(-1); a = uk // n; b = uk % n; t = (s[a] / (s[a] - s[b]))[:, None]
    ni = n + inv; m1 = len(one); m2 = len(two)
    I2 = np.concatenate([I[cnt == 3], np.stack([one[:, 0], ni[:m1], ni[m1:2 * m1]], 1),
                         np.stack([ni[2 * m1:2 * m1 + m2], two[:, 1], two[:, 2]], 1), np.stack([ni[2 * m1:2 * m1 + m2], two[:, 2], ni[2 * m1 + m2:]], 1)])
    A2 = [np.concatenate([A, A[a] + (A[b] - A[a]) * (t if A.ndim > 1 else t[:, 0])]) for A in attrs]
    q = np.concatenate([np.arange(n), np.full(len(uk), -1)])
    used = np.unique(I2); mp = np.full(n + len(uk), -1); mp[used] = np.arange(len(used))
    return mp[I2], [A[used] for A in A2], q[used]


def vereinfache(t, ziel, rand=True):
    """Teil auf etwa ziel Dreiecke vereinfachen (meshoptimizer ueber Node); Ecken bleiben eine Teilmenge, alle Merkmale und Morphs wandern mit."""
    import subprocess, tempfile, os
    if len(t.I) <= ziel: return t
    hier = os.path.dirname(os.path.abspath(__file__))
    with tempfile.TemporaryDirectory() as d:
        # nach Position verschweisst vereinfachen, damit Nahtstellen der Textur nicht aufreissen
        t.P.astype(np.float32).tofile(d + '/p'); t.I.astype(np.uint32).tofile(d + '/i')
        subprocess.run(['node', os.path.join(hier, 'vereinfache.mjs'), d + '/p', d + '/i', str(ziel * 3), d + '/o', '1' if rand else '0'], check=True, cwd=os.path.dirname(os.path.dirname(hier)))
        I = np.fromfile(d + '/o', np.uint32).astype(np.int64).reshape(-1, 3)
    used = np.unique(I); mp = np.full(len(t.P), -1); mp[used] = np.arange(len(used))
    r = Teil(t.P[used], mp[I], t.J[used] if t.J is not None else None, t.W[used] if t.W is not None else None, t.N[used] if t.N is not None else None,
             t.UV[used] if t.UV is not None else None, t.C[used] if t.C is not None else None)
    r.morph = {k: v[used] for k, v in t.morph.items()}
    return r
