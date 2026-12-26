"""Kleidung als Huellen aus dem Koerpernetz: glaetten, aufdicken, fallen lassen, Raender ausrichten, Saeume/Buendchen/Kragen anfuegen."""
import numpy as np
from netz import *


class Ktx:
    """Verschweisstes Koerpernetz im Endraum + Messpunkte."""
    def __init__(self, P, I, J, W, L):
        rep, inv = weld(P); self.rep = rep; self.inv = inv
        self.Pw = P[rep]; Iw = inv[I]; ok = (Iw[:, 0] != Iw[:, 1]) & (Iw[:, 1] != Iw[:, 2]) & (Iw[:, 0] != Iw[:, 2]); self.Iw = Iw[ok]
        self.J = J[rep]; self.W = W[rep]; self.E = edges(self.Iw); self.Nw = normals(self.Pw, self.Iw)
        self.Ps = smooth(self.Pw, self.E, 14); self.Ns = normals(self.Ps, self.Iw); self.L = L
        x, y, z = self.Pw.T; ax = np.abs(x); sh = L['sh']; pel = L['pel']
        s = (ax < sh[0] + 0.045) & (y > sh[1] - 0.24) & (y < sh[1] - 0.09)
        self.a0 = ax[s].max(); self.zc = (z[s].min() + z[s].max()) / 2; self.b0 = (z[s].max() - z[s].min()) / 2
        s = (y > pel[1] - 0.09) & (y < pel[1] + 0.05) & (ax < 0.3)
        self.ah = ax[s].max(); self.zh = (z[s].min() + z[s].max()) / 2; self.bh = (z[s].max() - z[s].min()) / 2
        mid = (ax < 0.012) & (y > 0.5 * pel[1]) & (y < pel[1])
        self.schritt = y[mid].min()
        self.x, self.y, self.z, self.ax = x, y, z, ax

    def beinachse(self, y, sg):
        L = self.L; fo, ca, th = L['fo'], L['ca'], L['th']
        return sg * np.interp(y, [fo[1], ca[1], th[1]], [fo[0], ca[0], th[0]]), np.interp(y, [fo[1], ca[1], th[1]], [fo[2], ca[2], th[2]])

    def armachse(self, ax):
        sh, ha = self.L['sh'], self.L['ha']; t = np.clip((ax - sh[0]) / (ha[0] - sh[0]), 0, 1)
        return sh[1] + (ha[1] - sh[1]) * t, sh[2] + (ha[2] - sh[2]) * t


def fall_rumpf(c, P, Pb, a, b, y0, y1, k0=1.0, zc=None):
    """Rumpf mindestens auf Ellipse (a, b) bringen: Stoff faellt gerade statt Muskeln nachzuzeichnen."""
    zc = c.zc if zc is None else zc
    x = P[:, 0]; z = P[:, 2] - zc; rho = np.hypot(x, z); th = np.arctan2(z, x)
    k = np.interp(Pb[:, 1], [y0, y1], [k0, 1.0])
    rt = a * b / np.sqrt((b * np.cos(th)) ** 2 + (a * np.sin(th)) ** 2) * k
    f = (1 - sstep(y1, y1 + 0.07, Pb[:, 1])) * (1 - sstep(c.L['sh'][0] + 0.0, c.L['sh'][0] + 0.05, np.abs(Pb[:, 0])))
    nr = rho + f * np.maximum(rt - rho, 0); sc = nr / np.maximum(rho, 1e-6)
    P = P.copy(); P[:, 0] = x * sc; P[:, 2] = zc + z * sc
    return P


def fall_arm(c, P, Pb, R):
    ax = np.abs(Pb[:, 0]); ya, za = c.armachse(ax)
    dy = P[:, 1] - ya; dz = P[:, 2] - za; rho = np.hypot(dy, dz)
    f = sstep(c.L['sh'][0] + 0.02, c.L['sh'][0] + 0.08, ax)
    nr = rho + f * np.maximum(R - rho, 0); sc = nr / np.maximum(rho, 1e-6)
    P = P.copy(); P[:, 1] = ya + dy * sc; P[:, 2] = za + dz * sc
    return P


def fall_bein(c, P, Pb, Rtop, Rhem, yhem):
    sg = np.where(Pb[:, 0] >= 0, 1.0, -1.0); y = Pb[:, 1]; xa, za = c.beinachse(y, sg)
    dx = P[:, 0] - xa; dz = P[:, 2] - za; rho = np.hypot(dx, dz)
    R = np.interp(y, [yhem, c.schritt], [Rhem, Rtop])
    f = 1 - sstep(c.schritt - 0.03, c.schritt + 0.06, y)
    nr = rho + f * np.maximum(R - rho, 0); sc = nr / np.maximum(rho, 1e-6)
    P = P.copy(); P[:, 0] = xa + dx * sc; P[:, 2] = za + dz * sc
    P[:, 0] = np.where(f > 0.5, sg * np.maximum(sg * P[:, 0], 0.007), P[:, 0])
    return P


def stueck(c, region, dicke, form=None, glatt=3, tmin=0.004, schnitte=(), ringe=None, nach=None):
    """Baut ein Kleidungsstueck aus der Koerperhuelle. region = grosszuegige Eckenmaske; schnitte = [(name, fn(P, Pb) -> s)] schneiden sauber (s > 0 bleibt);
    ringe[name] = [fn(P, N, Pb) -> (Pos, Farbfaktor)] setzt an die Schnittkante Saum-/Buendchen-Ringe an."""
    I, used = sub(c.Iw, region)
    Pb = c.Pw[used]; Nb = c.Nw[used]
    t = dicke(Pb) if callable(dicke) else np.full(len(used), dicke)
    P = c.Ps[used] + c.Ns[used] * t[:, None]
    if form: P = form(P, Pb)
    P = smooth(P, edges(I), glatt)
    d = ((P - Pb) * Nb).sum(1); P = P + Nb * np.maximum(tmin - d, 0)[:, None]
    if nach: P = nach(P, Pb)
    Wd = dicht(c.J[used], c.W[used]); lab = np.full(len(P), '', dtype=object)
    for name, fn in schnitte:
        I, (P, Pb, Wd), q = schneide(I, fn(P, Pb), [P, Pb, Wd]); lab = np.where(q >= 0, lab[np.maximum(q, 0)], name)
    J, W = duenn(Wd); N = normals(P, I); C = np.ones((len(P), 3))
    Ps_ = [P]; Is = [I]; Js = [J]; Ws = [W]; Cs = [C]; n = len(P)
    be = boundary(I)
    for name, fns in (ringe or {}).items():
        ee = be[(lab[be[:, 0]] == name) & (lab[be[:, 1]] == name)]
        if not len(ee): continue
        sel = np.unique(ee); cur = np.arange(len(P)); pp = P[sel]
        for fn in fns:
            pos, col = fn(pp, N[sel], Pb[sel])
            idx = n + np.arange(len(sel)); new = np.full(len(P), -1); new[sel] = idx
            a, b = ee[:, 0], ee[:, 1]
            Is.append(np.concatenate([np.stack([cur[b], cur[a], new[a]], 1), np.stack([cur[b], new[a], new[b]], 1)]))
            Ps_.append(pos); Js.append(J[sel]); Ws.append(W[sel]); Cs.append(np.ones((len(sel), 3)) * np.asarray(col)); n += len(sel)
            cur = cur.copy(); cur[sel] = idx; pp = pos
    t = Teil(np.concatenate(Ps_), np.concatenate(Is), np.concatenate(Js), np.concatenate(Ws), None, None, np.concatenate(Cs))
    t.N = normals(t.P, t.I)
    return t


def ellipse_min(P, a, b, zc, f):
    """Punkte mit Gewicht f mindestens auf die Ellipse (a, b) um die Achse (0, zc) schieben."""
    x = P[:, 0]; z = P[:, 2] - zc; rho = np.hypot(x, z); th = np.arctan2(z, x)
    rt = a * b / np.sqrt((b * np.cos(th)) ** 2 + (a * np.sin(th)) ** 2)
    sc = (rho + f * np.maximum(rt - rho, 0)) / np.maximum(rho, 1e-6); P = P.copy(); P[:, 0] = x * sc; P[:, 2] = zc + z * sc; return P


def rumpf_gewichte(c, P, names):
    """Gewichte nur auf Becken/Wirbelsaeule nach Hoehe (fuer Gurte und Traeger, damit sie den Armen nicht folgen)."""
    ys = np.linspace(c.L['pel'][1], c.L['sp3'][1], 4); bi = [names.index(n) for n in ('pelvis', 'spine_01', 'spine_02', 'spine_03')]
    t = np.clip((P[:, 1] - ys[0]) / (ys[-1] - ys[0]), 0, 1) * 3; k = np.minimum(t.astype(int), 2); fr = t - k
    J = np.zeros((len(P), 4), np.int64); W = np.zeros((len(P), 4)); J[:, 0] = np.array(bi)[k]; J[:, 1] = np.array(bi)[k + 1]; W[:, 0] = 1 - fr; W[:, 1] = fr
    return J, W


def schnittband(c, teil, p0, p1, breite, hub, farbe, names, winkel=None):
    """Band (Gurt/Traeger) entlang des Schnitts einer Ebene durch ein Teil. Ebene enthaelt p0, p1 und die z-Achse."""
    d = np.array([p1[0] - p0[0], p1[1] - p0[1], 0.0]); d /= np.linalg.norm(d); n = np.array([d[1], -d[0], 0.0])
    P = teil.P; s = (P - p0) @ n
    e = edges(teil.I); a, b = e[:, 0], e[:, 1]; cr = (s[a] * s[b] < 0)
    a, b = a[cr], b[cr]; t = s[a] / (s[a] - s[b]); X = P[a] + (P[b] - P[a]) * t[:, None]; src = np.where(t < 0.5, a, b)
    mid = (np.asarray(p0) + np.asarray(p1)) / 2; mid = np.array([mid[0], mid[1], c.zc])
    u = (X - mid) @ d; v = X[:, 2] - mid[2]; ang = np.arctan2(v, u); rad = np.hypot(u, v)
    nb = 56; bins = np.floor((ang + np.pi) / (2 * np.pi) * nb).astype(int) % nb
    R = np.full(nb, np.nan); S = np.zeros(nb, int)
    for k in range(nb):
        m = np.where(bins == k)[0]
        if len(m): i = m[np.argmax(rad[m])]; R[k] = rad[i]; S[k] = src[i]
    good = ~np.isnan(R); idx = np.arange(nb)
    if winkel is not None:
        ca = -np.pi + (idx + 0.5) / nb * 2 * np.pi; use = ((ca > winkel[0]) & (ca < winkel[1])) if winkel[0] < winkel[1] else ((ca > winkel[0]) | (ca < winkel[1]))
    else: use = np.ones(nb, bool)
    R = np.interp(idx, idx[good], R[good], period=nb); S = S[np.clip(np.searchsorted(idx[good], idx), 0, good.sum() - 1)] if not good.all() else S
    for _ in range(2): R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
    ca = -np.pi + (idx + 0.5) / nb * 2 * np.pi
    C = mid[None] + np.outer(np.cos(ca) * (R + hub), d) + np.outer(np.sin(ca) * (R + hub), [0, 0, 1.0])
    Pn = np.concatenate([C - n * breite / 2, C + n * breite / 2]); I = []
    ks = [k for k in range(nb) if use[k] and use[(k + 1) % nb]] if winkel is not None else list(range(nb))
    for k in ks:
        k2 = (k + 1) % nb; I += [[k, k2, nb + k], [k2, nb + k2, nb + k]]
    out = Teil(Pn, np.array(I), np.concatenate([teil.J[S], teil.J[S]]), np.concatenate([teil.W[S], teil.W[S]]))
    out.color(farbe); out.N = np.concatenate([C - mid, C - mid]); out.N /= np.linalg.norm(out.N, axis=1, keepdims=True)
    used = np.unique(out.I); mp = np.full(len(Pn), -1); mp[used] = np.arange(len(used))
    r = Teil(out.P[used], mp[out.I], None, None, out.N[used], None, out.C[used])
    r.J, r.W = rumpf_gewichte(c, r.P, names)
    return r
