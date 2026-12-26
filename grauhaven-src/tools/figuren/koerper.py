"""Koerper: Basisfigur laden, Statur-Verformung (Ruhehaltung), Haut-Teile, Gesichts-Morphs, Augen."""
import numpy as np
from gltfio import Gltf, fk, qrot, qinv
from netz import *

GES = {'mann': dict(eye=np.array([0.0338, 1.6985, 0.0696]), er=0.015, my=1.6235, hoehe=1.810),
       'frau': dict(eye=np.array([0.0345, 1.6559, 0.0631]), er=0.0165, my=1.5835, hoehe=1.7666)}


class Basis:
    def __init__(self, Q, nm):
        g = Gltf(Q + '/basis/%s.gltf' % nm); self.nm = nm
        self.names, self.par, self.T, self.R, _ = g.skeleton()
        self.JP, self.JR = fk(self.par, self.T, self.R)
        self.body = g.prim(2); self.eyes = g.prim(1); self.brows = g.prim(0)
        self.__dict__.update(GES[nm])

    def j(self, n): return self.JP[self.names.index(n)]


def marken(JP, names):
    j = lambda n: JP[names.index(n)]
    return dict(sh=j('upperarm_l'), neck=j('neck_01'), head=j('Head'), pel=j('pelvis'), th=j('thigh_l'), ca=j('calf_l'), fo=j('foot_l'),
                ha=j('hand_l'), el=j('lowerarm_l'), sp3=j('spine_03'))


def mache_warp(B, st):
    """Statur als glatte Verformung des Ruheraums. st: hoehe, sch (Schulter), brust, bauch, taille, hip, hipz, glied, hals."""
    L = marken(B.JP, B.names); sh, neck, head, pel, th, ca, fo, ha = (L[k] for k in ('sh', 'neck', 'head', 'pel', 'th', 'ca', 'fo', 'ha'))
    xs = sh[0]; s = st['hoehe'] / B.hoehe; zc = -0.02

    def W(p):
        p = np.array(p, float); x, y, z = p[:, 0].copy(), p[:, 1].copy(), p[:, 2].copy(); ax = np.abs(x); sg = np.sign(x)
        # Trapez absenken (Stiernacken entschaerfen)
        yl = np.interp(ax, [0.25 * xs, xs], [neck[1] + 0.012, sh[1] + 0.040])
        m = sstep(0.2 * xs, 0.4 * xs, ax) * (1 - sstep(xs, xs + 0.05, ax)) * (1 - sstep(neck[1] + 0.035, neck[1] + 0.075, y))
        y = y - 0.55 * np.maximum(y - yl, 0) * m
        # Hals schmaler
        zn = np.interp(y, [neck[1], head[1]], [neck[2], head[2]])
        bell = np.exp(-((y - (neck[1] + 0.03)) / 0.04) ** 2) * (ax < 0.09) * (z < zn + 0.06)
        f = 1 + (st.get('hals', 1.0) * 0.90 - 1) * bell
        x = x * f; z = zn + (z - zn) * f; ax = np.abs(x)
        # Rumpfbreite und -tiefe nach Hoehe
        ys = [0, th[1] - 0.25, pel[1], pel[1] + 0.17, sh[1] - 0.08, sh[1] + 0.03, neck[1] + 0.04, 3]
        sx = np.interp(y, ys, [1, 1, st['hip'], st['taille'], st['sch'], st['sch'], 1, 1])
        sz = np.interp(y, ys, [1, 1, st['hipz'], st['bauch'], st['brust'], st['brust'], 1, 1])
        xt = np.where(ax <= xs, x * sx, sg * (xs * sx + (ax - xs)))
        xl = x + sg * (st['hip'] - 1) * th[0] * np.minimum(ax / th[0], 1)
        b = sstep(pel[1] - 0.07, pel[1] + 0.03, y)
        x2 = xl * (1 - b) + xt * b
        fa = 1 - sstep(xs + 0.01, xs + 0.06, ax)
        z2 = zc + (z - zc) * (1 + (sz - 1) * fa)
        # Gliedmassen-Staerke
        g = st['glied']
        t = np.clip((ax - xs) / (ha[0] - xs), 0, 1); ya = sh[1] + (ha[1] - sh[1]) * t; za = sh[2] + (ha[2] - sh[2]) * t
        fa2 = sstep(xs + 0.02, xs + 0.09, ax) * (1 - sstep(ha[0] - 0.05, ha[0], ax)); ga = 1 + (g * 0.93 - 1) * fa2
        y2 = ya + (y - ya) * ga; z2 = np.where(fa2 > 0, za + (z2 - za) * ga, z2)
        lx = np.interp(y, [fo[1], ca[1], th[1]], [fo[0], ca[0], th[0]]) * (1 + (st['hip'] - 1)); lz = np.interp(y, [fo[1], ca[1], th[1]], [fo[2], ca[2], th[2]])
        fl = (1 - sstep(th[1] - 0.14, th[1] - 0.02, y)) * sstep(fo[1] + 0.01, fo[1] + 0.08, y); gl = 1 + (g - 1) * fl
        x2 = np.where(fl > 0, sg * lx + (x2 - sg * lx) * gl, x2); z2 = np.where(fl > 0, lz + (z2 - lz) * gl, z2)
        return np.stack([x2, y2, z2], 1) * s
    return W, s


def morph_felder(B, P):
    """Verschiebungen (Basisraum) fuer lid_l, lid_r, jaw, smile als Funktion der Ruheposition P."""
    out = {}
    for nm, sx in (('lid_l', 1), ('lid_r', -1)):
        c = B.eye * np.array([sx, 1, 1]); d = P - c; r = np.linalg.norm(d, axis=1)
        phi = np.arctan2(d[:, 1], d[:, 2]); ryz = np.hypot(d[:, 1], d[:, 2])
        near = (r < 0.027) & (d[:, 2] > 0.002)
        wx = 1 - sstep(0.009, 0.0155, np.abs(d[:, 0]))
        up = near & (phi > np.radians(6)); lo = near & (phi < np.radians(-8))
        w = np.zeros(len(P)); w[up] = (1 - sstep(np.radians(34), np.radians(68), phi[up])) * wx[up]
        tgt = np.radians(-17)
        nphi = phi - w * (phi - tgt) * up
        wl = np.zeros(len(P)); wl[lo] = (1 - sstep(np.radians(24), np.radians(55), -phi[lo])) * wx[lo]
        nphi = nphi + wl * np.radians(5) * lo
        nr = np.where(up & (w > 0.3), np.maximum(ryz, np.sqrt(np.maximum((B.er + 0.0022) ** 2 - d[:, 0] ** 2, 1e-8))), ryz)
        nd = np.stack([d[:, 0], nr * np.sin(nphi), nr * np.cos(nphi)], 1)
        out[nm] = np.where((up | lo)[:, None], nd - d, 0.0)
    my = B.my; x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    low = (y < my - 0.0004) & (z > 0.0) & (y > my - 0.11)
    w = (1 - sstep(0.034, 0.072, ax)) * sstep(0.005, 0.06, z) * sstep(my - 0.105, my - 0.062, y) * low
    hy, hz = my + 0.037, 0.0; a = np.radians(9.0) * w
    dy, dz = y - hy, z - hz
    out['jaw'] = np.stack([np.zeros(len(P)), dy * np.cos(a) - dz * np.sin(a) - dy, dy * np.sin(a) + dz * np.cos(a) - dz], 1) * (w > 0)[:, None]
    sm = np.zeros_like(P)
    for sx in (1, -1):
        c = np.array([sx * 0.029, my, 0.076]); g = np.exp(-(((P - c) / 0.017) ** 2).sum(1))
        sm += g[:, None] * np.array([sx * 0.0065, 0.0065, -0.0035])
        c2 = np.array([sx * 0.046, my + 0.03, 0.072]); g2 = np.exp(-(((P - c2) / 0.022) ** 2).sum(1))
        sm += g2[:, None] * np.array([sx * 0.001, 0.003, 0.002])
    out['smile'] = sm * ((z > 0.02) & (y < B.eye[1] - 0.012))[:, None]
    return out


def mund_dunkel(B, P):
    """Faktor je Ecke: Mundtasche dunkel."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    lipz = 0.089 - 20 * x * x
    inn = (np.abs(x) < 0.031) & (np.abs(y - B.my) < 0.009) & (z < lipz - 0.0045) & (z > 0.05)
    return inn


def zaehne(B):
    """Schmaler Zahnstreifen hinter der Oberlippe (Basisraum)."""
    xs_ = np.linspace(-0.021, 0.021, 9); P = []; I = []
    for x in xs_:
        zz = 0.0865 - 22 * x * x - 0.0075
        P += [[x, B.my + 0.0065, zz], [x, B.my - 0.0015, zz + 0.0008]]
    for i in range(8):
        a, b, c, d = 2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 3; I += [[a, b, c], [c, b, d]]
    return np.array(P), np.array(I)
