"""Kleidungsstuecke und Zubehoer der Figuren (Masse relativ zu den Messpunkten der jeweiligen Figur)."""
import numpy as np
from netz import *
from kleid import *

UP = np.array([0, 1.0, 0])


def _achse_rumpf(c, p, k):
    """Punkt zur Rumpfachse hin (k<1) oder weg (k>1) skalieren (nur x/z)."""
    q = p.copy(); q[:, 0] *= k; q[:, 2] = c.zc + (q[:, 2] - c.zc) * k; return q


def _achse_arm(c, p, k, pb):
    ya, za = c.armachse(np.abs(pb[:, 0])); q = p.copy(); q[:, 1] = ya + (q[:, 1] - ya) * k; q[:, 2] = za + (q[:, 2] - za) * k; return q


def _achse_bein(c, p, k, pb):
    sg = np.where(pb[:, 0] >= 0, 1.0, -1.0); xa, za = c.beinachse(pb[:, 1], sg); q = p.copy()
    q[:, 0] = xa + (q[:, 0] - xa) * k; q[:, 2] = za + (q[:, 2] - za) * k; return q


def halsfeld(c, P, R):
    """Abstand zur Kugel um den Halsansatz (Rundhals): > 0 = ausserhalb des Ausschnitts. R in m bei Normgroesse."""
    L = c.L; k = (L['head'][1] - L['neck'][1]) / 0.080; cn = np.array([0, L['neck'][1] - 0.015 * k, L['neck'][2] + 0.010 * k])
    top = L['neck'][1] + (0.045 - 0.05 * sstep(L['neck'][2] - 0.02, L['neck'][2] + 0.06, P[:, 2])) * k   # nichts oberhalb des Halsansatzes (Kinn, Nacken)
    return np.minimum(np.linalg.norm(P - cn, axis=1) - R * k, top - P[:, 1])


def halslinie(c, z, tief=0.0):
    L = c.L; return L['neck'][1] + 0.012 - tief - 0.040 * sstep(-0.03, 0.07, z - L['neck'][2])


def oberteil(c, saum, aermel, offen=0.0, dicke=0.022, weite=1.0, Rarm=0.060, kragen='strick', bund=True, taper=0.95, glatt=4, tief=0.0, band=0.975, huefte=True):
    """Jacke/Pulli/Weste. saum = y des Saums, aermel = |x| des Aermelendes (None = aermellos), offen = halbe Breite der Front-Oeffnung."""
    L = c.L; sh = L['sh']; xs = sh[0]; arml = aermel is None
    ae = xs + 0.012 if arml else aermel
    region = (c.y > saum - 0.08) & (c.ax < ae + 0.07) & (c.y < L['neck'][1] + 0.09)
    a = (c.a0 + dicke) * weite; b = (c.b0 + dicke * 1.1) * weite

    def form(P, Pb):
        P = fall_rumpf(c, P, Pb, a, b, saum, sh[1] - 0.10, taper)
        if huefte: P = ellipse_min(P, c.ah + 0.031, c.bh + 0.031, c.zh, 1 - sstep(saum + 0.03, saum + 0.12, Pb[:, 1]))
        return P if arml else fall_arm(c, P, Pb, Rarm)
    sg = lambda Pb: np.where(Pb[:, 0] >= 0, 1.0, -1.0)
    if offen:   # offene Front steht etwas vom Shirt ab
        d0 = dicke; dicke = lambda Pb: d0 + 0.010 * (1 - sstep(offen, offen + 0.10, np.abs(Pb[:, 0]))) * (Pb[:, 2] > c.zc)
    sch = [('saum', lambda P, Pb: P[:, 1] - saum), ('bund', lambda P, Pb: ae - np.abs(Pb[:, 0])), ('hals', lambda P, Pb: halsfeld(c, Pb, 0.103 if kragen == 'weit' else 0.094))]
    if offen:
        off = lambda y: offen * (1 + 0.55 * sstep(saum + 0.12, sh[1] - 0.08, y))
        sch.append(('front', lambda P, Pb: np.maximum(np.abs(P[:, 0]) - off(P[:, 1]), (c.zc + 0.02) - Pb[:, 2])))
    dk = 0.80
    if bund:
        r_saum = [lambda p, n, pb: (_achse_rumpf(c, p, band) - UP * 0.042, dk), lambda p, n, pb: (_achse_rumpf(c, p, 0.965) - UP * 0.030, dk * 0.7)]
        r_bund = [lambda p, n, pb: (_achse_arm(c, p, 0.82, pb) + np.outer(sg(pb), [0.038, 0, 0]), dk), lambda p, n, pb: (_achse_arm(c, p, 0.70, pb) + np.outer(sg(pb), [-0.012, 0, 0]), dk * 0.7)]
    else:
        r_saum = [lambda p, n, pb: (_achse_rumpf(c, p, 0.985) - UP * 0.012, 0.9), lambda p, n, pb: (_achse_rumpf(c, p, 0.90) + UP * 0.012, 0.7)]
        r_bund = [lambda p, n, pb: (_achse_arm(c, p, 0.97, pb) + np.outer(sg(pb), [0.010, 0, 0]), 0.9), lambda p, n, pb: (_achse_arm(c, p, 0.78, pb) + np.outer(sg(pb), [-0.015, 0, 0]), 0.7)]
    if arml: r_bund = [lambda p, n, pb: (p - n * 0.016 + np.outer(sg(pb), [-0.004, 0, 0]), 0.7)]
    na = lambda p: np.stack([p[:, 0], np.zeros(len(p)), p[:, 2] - L['neck'][2]], 1) / np.maximum(np.hypot(p[:, 0], p[:, 2] - L['neck'][2]), 1e-6)[:, None]
    if kragen == 'strick':
        r_hals = [lambda p, n, pb: (p - na(p) * 0.004 + UP * 0.030, dk), lambda p, n, pb: (p - na(p) * 0.018 - UP * 0.012, dk * 0.7)]
    elif kragen == 'hemd':
        r_hals = [lambda p, n, pb: (p - na(p) * 0.004 + UP * 0.028, 1.0), lambda p, n, pb: (p + na(p) * 0.030 - UP * 0.036, 0.92)]
    elif kragen == 'steh':
        r_hals = [lambda p, n, pb: (p - na(p) * 0.002 + UP * 0.050, 1.0), lambda p, n, pb: (p - na(p) * 0.016 - UP * 0.01, 0.7)]
    else:
        r_hals = [lambda p, n, pb: (p - na(p) * 0.014 - UP * 0.004, 0.7)]
    ringe = {'saum': r_saum, 'bund': r_bund, 'hals': r_hals, 'front': [lambda p, n, pb: (p + np.array([0, 0, -0.011]) - np.outer(sg(pb), [0.005, 0, 0]), 0.72)]}
    return stueck(c, region, dicke, form, glatt=glatt, schnitte=sch, ringe=ringe)


def shirt(c, saum, jsaum=None, aermel=None, dicke=0.007, weite=1.0, tief=0.012):
    """Shirt. Unter einer Jacke (jsaum = deren Saum) aermellos und eng, darunter faellt es auf Hueftweite; aermel = |x| fuer kurze Aermel."""
    L = c.L; sh = L['sh']; xs = sh[0]; ae = xs - 0.004 if aermel is None else aermel
    region = (c.y > saum - 0.08) & (c.y < L['neck'][1] + 0.09) & (c.ax < ae + 0.07)
    a = (c.a0 + 0.004) * weite; b = (c.b0 + 0.007) * weite; jb = (jsaum - 0.045) if jsaum is not None else saum + 0.10

    def form(P, Pb):
        P = fall_rumpf(c, P, Pb, a, b, saum + 0.12, sh[1] - 0.10, 0.9)
        if aermel is not None: P = fall_arm(c, P, Pb, 0.052)
        return ellipse_min(P, c.ah + 0.019, c.bh + 0.019, c.zh, 1 - sstep(jb - 0.03, jb, Pb[:, 1]))
    sg = lambda Pb: np.where(Pb[:, 0] >= 0, 1.0, -1.0)
    na = lambda p: np.stack([p[:, 0], np.zeros(len(p)), p[:, 2] - L['neck'][2]], 1) / np.maximum(np.hypot(p[:, 0], p[:, 2] - L['neck'][2]), 1e-6)[:, None]
    sch = [('saum', lambda P, Pb: P[:, 1] - saum), ('arm', lambda P, Pb: ae - np.abs(Pb[:, 0])), ('hals', lambda P, Pb: halsfeld(c, Pb, 0.084))]
    if jsaum is not None:
        sch.append(('rest', lambda P, Pb: np.maximum(np.minimum(0.105 - np.abs(Pb[:, 0]), Pb[:, 2] - (c.zc + 0.005)), (jb + 0.025) - Pb[:, 1])))
    ringe = {'saum': [lambda p, n, pb: (_achse_rumpf(c, p, 0.93) + UP * 0.012, 0.75)],
             'hals': [lambda p, n, pb: (p - na(p) * 0.003 + UP * 0.011, 0.93), lambda p, n, pb: (p - na(p) * 0.016 - UP * 0.004, 0.7)]}
    if aermel is not None: ringe['arm'] = [lambda p, n, pb: (_achse_arm(c, p, 0.78, pb) + np.outer(sg(pb), [-0.012, 0, 0]), 0.7)]
    return stueck(c, region, dicke, form, glatt=8, schnitte=sch, ringe=ringe)


def hose(c, bund, saum, Rtop=0.092, Rhem=0.072, dicke=0.011, latz=None, latz_dick=0.02, latz_weit=0.03):
    """Hose. bund = y des Bundes, saum = y des Beinsaums. latz = (y oben, halbe Breite) fuer Latzhosen."""
    L = c.L; oben = latz[0] if latz else bund
    region = (c.y > saum - 0.06) & (c.y < oben + 0.08) & (c.ax < 0.33)
    ah = c.ah + 0.010; bh = c.bh + 0.010
    t = (lambda Pb: dicke + latz_dick * sstep(bund - 0.05, bund + 0.04, Pb[:, 1])) if latz else dicke

    def form(P, Pb):
        P = fall_bein(c, P, Pb, Rtop, Rhem, saum)
        P = fall_rumpf(c, P, Pb, ah, bh, c.schritt + 0.03, bund + 0.02, 1.0, zc=c.zh)
        if latz:   # Latzhose sitzt als weites Rohr ueber dem Oberteil
            P = ellipse_min(P, max(c.a0, c.ah) + latz_weit, max(c.b0, c.bh) + latz_weit * 1.15, c.zc, sstep(bund - 0.10, bund - 0.01, Pb[:, 1]))
        return P
    if latz:
        fb = lambda P, Pb: np.maximum(bund - P[:, 1], np.minimum(np.minimum(latz[0] - P[:, 1], latz[1] - np.abs(Pb[:, 0])), Pb[:, 2] - (c.zc + 0.03)))
        r_bund = [lambda p, n, pb: (p - n * 0.014, 0.7)]
    else:
        fb = lambda P, Pb: bund - P[:, 1]
        r_bund = [lambda p, n, pb: (_achse_rumpf(c, p, 1.0) + UP * 0.034, 0.86), lambda p, n, pb: (_achse_rumpf(c, p, 0.90) + UP * 0.02, 0.6)]
    sch = [('saum', lambda P, Pb: P[:, 1] - saum), ('bund', fb)]
    ringe = {'saum': [lambda p, n, pb: (_achse_bein(c, p, 0.80, pb) + UP * 0.014, 0.6)], 'bund': r_bund}
    return stueck(c, region, t, form, glatt=4, schnitte=sch, ringe=ringe)


def schuhe(c, names, schaft, sohle=(0.5, 0.45, 0.4), stiefel=False, breit=1.0):
    """Schuhe als Loft entlang des Fusses (keine Zehen): Sohle mit Rand, runde Kappe, Schaft-Rohr um den Knoechel."""
    L = c.L; fo = L['fo']; parts = []
    fv = (c.x > 0) & (c.y < fo[1] + 0.01) & (c.ax < 0.3); z0 = c.z[fv].min() - 0.008; z1 = c.z[fv].max() + 0.012
    x0 = c.x[fv].min(); x1 = c.x[fv].max(); cx = (x0 + x1) / 2 + 0.002; Wd = ((x1 - x0) / 2 + 0.007) * breit; Ln = z1 - z0
    bz = L['ca'][2] * 0 + c.z[fv].max() - 0.075   # Ballengelenk etwa 7,5 cm hinter der Zehenspitze
    nu, nt = 13, 9; us = (1 - np.cos(np.pi * np.arange(nu) / (nu - 1))) / 2; hs = 0.024 if not stiefel else 0.030
    for sx in (1, -1):
        P = []; C = []
        for u in us:
            e = np.sin(np.pi * u) ** 0.42; w = Wd * e * (0.80 + 0.20 * sstep(0.15, 0.62, u)); shift = 0.008 * sstep(0.5, 0.9, u)   # Spitze leicht nach innen
            h = (np.interp(u, [0, 0.10, 0.40, 0.62, 0.85, 1], [0.066, 0.080, 0.084, 0.064, 0.046, 0.036]) + (0.012 if stiefel else 0)) * (0.55 + 0.45 * e)
            z = z0 + Ln * u; xm = sx * (cx - shift)
            P += [[xm - (w + 0.004), 0.0, z], [xm - (w + 0.004), hs * 0.8, z]]; C += [sohle, sohle]
            for k in range(nt):
                th = np.pi * k / (nt - 1); P.append([xm - w * np.cos(th), hs * 0.8 + (h - hs * 0.8) * np.sin(th) ** 0.75, z]); C.append((1, 1, 1))
            P += [[xm + (w + 0.004), hs * 0.8, z], [xm + (w + 0.004), 0.0, z]]; C += [sohle, sohle]
        m = nt + 4; I = []
        for i in range(nu - 1):
            for k in range(m):
                a = i * m + k; b = i * m + (k + 1) % m; d = (i + 1) * m + k; e2 = (i + 1) * m + (k + 1) % m
                I += [[a, d, b], [b, d, e2]] if sx > 0 else [[a, b, d], [b, e2, d]]
        P = np.array(P); t = Teil(P, np.array(I)); t.C = np.array(C, float)
        wb = sstep(bz - 0.025, bz + 0.02, P[:, 2]); t.J = np.zeros((len(P), 4), np.int64); t.W = np.zeros((len(P), 4))
        t.J[:, 0] = names.index('foot_l' if sx > 0 else 'foot_r'); t.J[:, 1] = names.index('ball_l' if sx > 0 else 'ball_r'); t.W[:, 0] = 1 - wb; t.W[:, 1] = wb
        parts.append(t)
        # Schaft: Rohr um den Knoechel, oben nach innen gefaltet
        ax_, az_ = c.beinachse(np.array([fo[1]]), np.array([float(sx)])); n = 12; Pp = []; Cc = []
        for r, y, col in ((0.044, 0.045, 1.0), (0.041 if not stiefel else 0.047, schaft - 0.012, 1.0), (0.042 if not stiefel else 0.048, schaft, 0.9), (0.033, schaft - 0.006, 0.6)):
            for k in range(n):
                th = 2 * np.pi * k / n; Pp.append([ax_[0] + r * 0.92 * np.cos(th), y, az_[0] + 0.006 + r * 1.12 * np.sin(th)]); Cc.append([col] * 3)
        I = []
        for i in range(3):
            for k in range(n):
                a = i * n + k; b = i * n + (k + 1) % n; I += [[a, b, a + n], [b, b + n, a + n]]
        tt = Teil(np.array(Pp), np.array(I)[:, ::-1]); tt.C = np.array(Cc); tt.rigid(names.index('foot_l' if sx > 0 else 'foot_r')); parts.append(tt)
    return Teil.join(parts)


# ---------- Zubehoer (starre Kleinteile, Farbe je Ecke, ein Material) ----------
def tasche_gurt(c, jacke, bones):
    """Umhaengetasche an der linken Hueftseite vorn, Gurt von der rechten Schulter (Schnitt durch die Jacke)."""
    L = c.L; sh = L['sh']; pel = L['pel']
    p0 = np.array([-sh[0] * 0.62, sh[1] + 0.055, 0.0]); p1 = np.array([sh[0] * 0.95, pel[1] + 0.04, 0.0])
    tors = Teil(jacke.P, jacke.I[(np.abs(jacke.P[jacke.I][:, :, 0]) < sh[0] + 0.03).all(1)], jacke.J, jacke.W)
    g = schnittband(c, tors, p0, p1, 0.042, 0.007, hexrgb('#9A7349'), bones)
    R = roty(np.radians(-28)) @ rotz(np.radians(-4)); ctr = np.array([sh[0] * 0.80, pel[1] + 0.005, c.zh + c.bh * 0.80 + 0.02])
    leder = hexrgb('#5E4837'); ms = hexrgb('#A88752')
    parts = [box(ctr, (0.20, 0.23, 0.065), R).color(leder), box(ctr + R @ np.array([0, 0.045, 0.036]), (0.205, 0.13, 0.012), R).color(leder * 0.86)]
    for dx in (-0.055, 0.055):
        parts.append(box(ctr + R @ np.array([dx, 0.0, 0.045]), (0.022, 0.05, 0.008), R).color(ms))
        parts.append(box(ctr + R @ np.array([dx, -0.05, 0.036]), (0.02, 0.07, 0.006), R).color(leder * 0.8))
    for t in parts: t.rigid(bones.index('pelvis'))
    return [g] + parts


def uhr(c, bones):
    L = c.L; ha = L['ha']; x = ha[0] - 0.035; ya, za = c.armachse(np.array([x]))
    band = torus((x, ya[0], za[0]), 0.031, 0.0065, 14, 5, rotz(np.pi / 2), sy=1.6).color(hexrgb('#2A2725'))
    geh = torus((x, ya[0] + 0.034, za[0]), 0.012, 0.0085, 10, 5, None).color(hexrgb('#2A2725') * 1.15)
    gl = box((x, ya[0] + 0.036, za[0]), (0.026, 0.008, 0.026)).color(hexrgb('#3b3d42'))
    return [t.rigid(bones.index('lowerarm_l')) for t in (band, geh, gl)]


def ring(pos, R, r, farbe, bone, rot=None):
    return torus(pos, R, r, 10, 5, rot).color(hexrgb(farbe)).rigid(bone)
