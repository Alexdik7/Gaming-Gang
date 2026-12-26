"""Die sechs Figuren der Etappe 1: Statur, Kleidung, Haare, Zubehoer. Farben aus docs/STIL-FIGUREN.md."""
import numpy as np
from netz import *
from kleid import *
from garderobe import *

SOHLE = lambda leder, sohle: np.clip(lin(hexrgb(sohle)) / lin(hexrgb(leder)), 0, 1) ** (1 / 2.2)  # Verhaeltnis als sRGB-Faktor
WEISS = '#FFFFFF'


def kappe_und(f):
    t, d = f.haar_kappe(); N = normals(t.P, t.I); return t, t.P, N


def ohr(f, sx):
    B = f.B; P = B.body['P']; m = (P[:, 1] > B.my - 0.004) & (P[:, 1] < B.my + 0.02) & (P[:, 0] * sx > 0.05) & (P[:, 1] > 1.5)
    i = np.where(m)[0][np.argmax(np.abs(P[m][:, 0]))]; return f.W(P[i][None])[0]


def kapuze_wulst(f, farbe_faktor=0.92):
    L = f.L; n = L['neck']
    t = torus((0, n[1] - 0.022, n[2] - 0.050), 0.082, 0.027, 16, 7, rotx(np.radians(-30)), sy=0.9)
    t.P[:, 2] = np.minimum(t.P[:, 2], n[2] + 0.075)
    return t.color([farbe_faktor] * 3).rigid(f.bi('spine_03'))


def muetze(f):
    B = f.B; e = B.eye; nl, nlo = 7, 16; c = np.array([0, e[1] + 0.022, -0.008]); r = np.array([0.090, 0.103, 0.114]); P = []; C = []
    A = rotx(np.radians(-11))
    th = np.linspace(0, np.radians(84), nl)
    for i, t in enumerate(th):
        for j in range(nlo):
            p = np.radians(j * 360 / nlo); P.append(c + A @ (r * np.array([np.sin(t) * np.cos(p), np.cos(t), np.sin(t) * np.sin(p)]))); C.append(1.0)
    for k, (dr, dy, col) in enumerate(((0.010, 0.004, 0.86), (0.012, 0.040, 0.92), (0.002, 0.046, 0.86))):  # Umschlag
        for j in range(nlo):
            p = np.radians(j * 360 / nlo); t = th[-1]
            P.append(c + A @ ((r + dr) * np.array([np.sin(t) * np.cos(p), np.cos(t), np.sin(t) * np.sin(p)]) + np.array([0, dy, 0]))); C.append(col)
    I = []
    for i in range(nl + 2):
        for j in range(nlo):
            a = i * nlo + j; b = i * nlo + (j + 1) % nlo; d = a + nlo; e2 = b + nlo; I += [[a, b, d], [b, e2, d]]
    t = Teil(f.W(np.array(P)), np.array(I)); t.C = np.tile(np.array(C)[:, None], (1, 3)); return t.rigid(f.bi('Head'))


def dutt(f, kappe, Pk, Nk, P0k):
    B = f.B; top = B.body['P'][:, 1].max(); rng = f.rng
    ctr = f.W(np.array([[0, top + 0.028, -0.045]]))[0]
    cs = ctr + rng.normal(0, 1, (24, 3)) * np.array([0.034, 0.026, 0.034]); teile = [kappe] + blobs(cs, rng.uniform(0.02, 0.029, 24), rng)
    lose = []
    for sx in (1, -1):
        for k in range(3): lose.append(f.W(np.array([[sx * (0.078 + 0.004 * k), B.eye[1] + 0.02 - 0.03 * k, 0.035 - 0.012 * k]]))[0])
        for k in range(2): lose.append(f.W(np.array([[sx * 0.04, B.my - 0.01 - 0.03 * k, -0.095]]))[0])
    teile += blobs(np.array(lose), rng.uniform(0.012, 0.017, len(lose)), rng)
    front = (Nk[:, 1] > 0.1) & (P0k[:, 2] > 0.0)
    teile += locken(Pk[front], Nk[front], 10, (0.014, 0.02), 0.3, rng)
    return teile


def locken(anker, norm, n, r, hub, rng, squash=(1, 1, 1)):
    k = rng.choice(len(anker), min(n, len(anker)), replace=False); rr = rng.uniform(r[0], r[1], len(k))
    return blobs(anker[k] + norm[k] * (rr * hub)[:, None], rr, rng, squash)


def flecken(f, teil, n=70):
    """Farbspritzer als kleine Flaechen knapp ueber der Latzhose."""
    rng = f.rng; L = f.L; T = teil.I; cen = teil.P[T].mean(1)
    ok = (cen[:, 2] > f.c.zc) & (cen[:, 1] > L['ca'][1] - 0.05) & (cen[:, 1] < L['sh'][1] - 0.15)
    T = T[ok]; ar = np.linalg.norm(np.cross(teil.P[T[:, 1]] - teil.P[T[:, 0]], teil.P[T[:, 2]] - teil.P[T[:, 0]]), axis=1)
    k = rng.choice(len(T), n, p=ar / ar.sum()); farben = [hexrgb('#D9A441')] * 6 + [hexrgb('#E9E4DA')] * 3 + [hexrgb('#C9772B')]
    P = []; I = []; J = []; W = []; C = []; N = []
    for i, t in enumerate(T[k]):
        u = rng.random(2); u = 1 - u if u.sum() > 1 else u; p = teil.P[t[0]] + (teil.P[t[1]] - teil.P[t[0]]) * u[0] + (teil.P[t[2]] - teil.P[t[0]]) * u[1]
        nn = np.cross(teil.P[t[1]] - teil.P[t[0]], teil.P[t[2]] - teil.P[t[0]]); nn /= np.linalg.norm(nn)
        a = np.cross(nn, [0, 1, 0]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(nn, a); r = rng.uniform(0.004, 0.016); m = rng.integers(5, 8); ph = rng.uniform(0, 6.3)
        o = len(P); P.append(p + nn * 0.003)
        for q in range(m):
            w = ph + q * 2 * np.pi / m; rr = r * rng.uniform(0.55, 1.2); P.append(p + nn * 0.003 + (a * np.cos(w) + b * np.sin(w)) * rr)
        for q in range(m): I.append([o, o + 1 + q, o + 1 + (q + 1) % m])
        v = t[int(np.argmax([1 - u.sum(), u[0], u[1]]))]
        J += [teil.J[v]] * (m + 1); W += [teil.W[v]] * (m + 1); C += [farben[rng.integers(0, len(farben))]] * (m + 1); N += [nn] * (m + 1)
    return Teil(np.array(P), np.array(I), np.array(J), np.array(W), np.array(N), None, np.array(C))


def traeger(f, ober, x, latz_y, farbe=(1, 1, 1)):
    """Zwei Traeger der Latzhose als Baender ueber die Schultern (Schnitt durch das Oberteil)."""
    L = f.L; out = []
    tors = Teil(ober.P, ober.I[(np.abs(ober.P[ober.I][:, :, 0]) < L['sh'][0] + 0.02).all(1)], ober.J, ober.W)
    for sx in (1, -1):
        p0 = np.array([sx * x, L['sh'][1], 0]); p1 = np.array([sx * x * 0.75, L['pel'][1] + 0.1, 0])
        my = (p0[1] + p1[1]) / 2; a0 = np.arctan2(f.c.b0, -(latz_y - my))
        out.append(schnittband(f.c, tors, p0, p1, 0.038, 0.009, farbe, f.names, winkel=(a0 - 0.12, -1.05)))
    return out


def spieler_a(F):
    f = F(dict(id='spieler_a', basis='mann', saat=11, statur=dict(hoehe=1.80, sch=0.90, brust=0.92, bauch=1.0, taille=1.05, hip=1.0, hipz=1.0, glied=0.90, hals=1.0)))
    c, L = f.c, f.L; sh, pel, el, ha, fo = L['sh'], L['pel'], L['el'], L['ha'], L['fo']
    cuff = el[0] + 0.115
    f.haut(0.022, cuff - 0.045, '#C08260')
    j = oberteil(c, pel[1] + 0.10, cuff, offen=0.050, dicke=0.022, Rarm=0.062, kragen='strick')
    f.add('jacke', j, color='#3A3B30', double=True)
    f.add('shirt', shirt(c, pel[1] + 0.02, jsaum=pel[1] + 0.10), color='#E3D0BC', double=True)
    f.add('hose', hose(c, pel[1] + 0.075, fo[1] + 0.035, 0.088, 0.070), color='#3C3735', double=True)
    f.add('schuhe', schuhe(c, f.names, fo[1] + 0.03, sohle=SOHLE('#DCC9B4', '#72593F')), color='#DCC9B4', double=True)
    f.add('zubehoer', Teil.join(tasche_gurt(c, j, f.names) + uhr(c, f.names)), color=WEISS, double=True)
    kp, Pk, Nk = kappe_und(f); top = Nk[:, 1] > 0.15
    f.haar('haar_locken', [kp] + locken(Pk[top], Nk[top], 46, (0.017, 0.025), 0.42, f.rng), '#2E211B')
    f.haar('haar_kurz', [kp], '#2E211B')
    f.bart_netz('bart', '#3A2A20', schrumpf=0.0035)
    f.aus = ['haar_kurz']
    return f


def spieler_c(F):
    f = F(dict(id='spieler_c', basis='frau', saat=12, statur=dict(hoehe=1.70, sch=0.96, brust=0.96, bauch=1.03, taille=1.08, hip=1.04, hipz=1.03, glied=1.0, hals=1.0)))
    c, L = f.c, f.L; sh, pel, el, ha, fo = L['sh'], L['pel'], L['el'], L['ha'], L['fo']
    cuff = el[0] + 0.10
    f.haut(0.022, cuff - 0.045, '#C4855F', tupfen=('#9A5F40', 240))
    j = oberteil(c, pel[1] + 0.13, cuff, offen=0.05, dicke=0.020, Rarm=0.056, kragen='hemd', taper=0.95)
    f.add('jacke', j, color='#6A3328', double=True)
    f.add('shirt', shirt(c, pel[1] + 0.085, jsaum=pel[1] + 0.13 + 0.045), color='#DDCDBF', double=True)
    f.add('hose', hose(c, pel[1] + 0.12, fo[1] + 0.065, 0.094, 0.064), color='#28343A', double=True)
    f.add('schuhe', schuhe(c, f.names, fo[1] + 0.10, sohle=SOHLE('#63493A', '#4F3B2B'), stiefel=True), color='#63493A', double=True)
    zub = tasche_gurt(c, j, f.names) + uhr(c, f.names)
    for sx in (1, -1):
        o = ohr(f, sx); zub.append(ring(o + np.array([sx * 0.002, -0.014, 0.004]), 0.010, 0.0014, '#C9A66B', f.bi('Head'), rotx(np.pi / 2)))
    f.add('zubehoer', Teil.join(zub), color=WEISS, double=True)
    kp, Pk, Nk = kappe_und(f); P0k = f.haar_kappe()[1]['P']
    f.haar('haar_dutt', dutt(f, kp, Pk, Nk, P0k), '#2B2420')
    rng = f.rng; B = f.B; cs = []
    for a in np.radians(np.arange(62, 300, 17)):
        for k, y in enumerate(np.linspace(B.eye[1] + 0.055, B.my - 0.035, 4)):
            rad = 0.092 + 0.006 * k; cs.append([np.cos(a) * rad * 0.92, y + rng.uniform(-0.008, 0.008), -0.012 + np.sin(a - np.pi) * -rad * 1.05])
    cs = f.W(np.array(cs)); front = (Nk[:, 1] > 0.3)
    f.haar('haar_offen', [kp] + blobs(cs, rng.uniform(0.019, 0.026, len(cs)), rng) + locken(Pk[front], Nk[front], 12, (0.018, 0.024), 0.3, rng), '#2B2420')
    f.aus = ['haar_offen']
    return f


def mo(F):
    f = F(dict(id='mo', basis='mann', saat=13, brauen='#1f1815', statur=dict(hoehe=1.78, sch=0.85, brust=0.86, bauch=0.92, taille=0.96, hip=0.92, hipz=0.95, glied=0.82, hals=0.90)))
    c, L = f.c, f.L; sh, pel, el, ha, fo = L['sh'], L['pel'], L['el'], L['ha'], L['fo']
    import bau; bau.bart_farbe = '#2A211E'
    f.haut(0.022, ha[0] - 0.07, '#B27757', bart='mo')
    p = oberteil(c, pel[1] + 0.01, ha[0] - 0.035, offen=0, dicke=0.024, weite=1.13, Rarm=0.068, kragen='weit', taper=0.97)
    f.add('pulli', Teil.join([p, kapuze_wulst(f)]), color='#C18B46', double=True)
    w = oberteil(c, pel[1] + 0.10, None, offen=0.065, dicke=0.046, weite=1.19, kragen='steh', bund=False, taper=1.0)
    f.add('weste', w, color='#393D41', double=True)
    f.add('hose', hose(c, pel[1] + 0.07, fo[1] + 0.012, 0.106, 0.098), color='#36353B', double=True)
    f.add('schuhe', schuhe(c, f.names, fo[1] + 0.03, sohle=SOHLE('#E3CFBC', '#71553E')), color='#E3CFBC', double=True)
    hb = f.bi('pelvis'); kx = L['th'][0] * 0.95; kz = c.zh + c.bh + 0.032; ky = pel[1] + 0.035; ms = hexrgb('#A08563')
    zub = [torus((kx, ky - 0.03, kz), 0.014, 0.0025, 10, 4, rotx(np.pi / 2)).color(ms).rigid(hb)]
    for k, (dx, ln) in enumerate(((-0.008, 0.06), (0.004, 0.07), (0.013, 0.055))):
        zub.append(box((kx + dx, ky - 0.045 - ln / 2, kz + 0.004 * k), (0.009, ln, 0.003), rotz(0.12 * (k - 1))).color(ms * (0.9 + 0.08 * k)).rigid(hb))
    o = ohr(f, 1); zub.append(ring(o + np.array([0.002, -0.008, 0.004]), 0.006, 0.0013, '#C9A66B', f.bi('Head'), rotx(np.pi / 2)))
    f.add('zubehoer', Teil.join(zub), color=WEISS, double=True, metal=0.3, rough=0.5)
    kp, Pk, Nk = kappe_und(f); top = Nk[:, 1] > 0.38
    f.haar('haar_locken', [kp] + locken(Pk[top], Nk[top], 46, (0.013, 0.019), 0.55, f.rng), '#2A211E')
    return f


def benno(F):
    f = F(dict(id='benno', basis='mann', saat=14, brauen='#3a2e28', statur=dict(hoehe=1.76, sch=1.0, brust=1.10, bauch=1.24, taille=1.22, hip=1.10, hipz=1.12, glied=1.06, hals=1.12)))
    c, L = f.c, f.L; sh, pel, el, ha, fo = L['sh'], L['pel'], L['el'], L['ha'], L['fo']
    f.haut(0.022, el[0] - 0.02, '#B9765C')
    p = oberteil(c, pel[1] - 0.04, el[0] + 0.03, offen=0, dicke=0.016, weite=1.0, Rarm=0.066, kragen='weit', taper=0.95, huefte=False, bund=False)
    f.add('pulli', Teil.join([p, kapuze_wulst(f)]), color='#2E292C', double=True)
    ly = sh[1] - 0.13
    h = hose(c, pel[1] + 0.12, fo[1] + 0.035, 0.104, 0.090, dicke=0.012, latz=(ly, 0.118), latz_dick=0.016, latz_weit=0.034)
    f.add('latzhose', Teil.join([h] + traeger(f, p, 0.085, ly)), color='#3A3840', double=True)
    f.add('flecken', flecken(f, h), color=WEISS, double=True)
    f.add('schuhe', schuhe(c, f.names, fo[1] + 0.09, sohle=SOHLE('#846954', '#4a3a2c'), stiefel=True, breit=1.06), color='#846954', double=True)
    s3 = f.bi('spine_03'); zf = c.zc + max(c.b0, c.bh) + 0.043
    zub = [box((0.03, ly - 0.03, zf), (0.008, 0.07, 0.008), rotz(0.1)).color(hexrgb('#E8A21C')).rigid(s3)]
    for sx in (1, -1): zub.append(box((sx * 0.085, ly + 0.0, zf - 0.004), (0.03, 0.034, 0.008)).color(hexrgb('#B8924A')).rigid(s3))
    for sx in (1, -1): zub.append(torus(ohr(f, sx) + np.array([sx * 0.003, -0.012, 0.002]), 0.004, 0.003, 8, 4, rotz(np.pi / 2)).color(hexrgb('#1C1A1C')).rigid(f.bi('Head')))
    f.add('zubehoer', Teil.join(zub), color=WEISS, double=True)
    kp, Pk, Nk = kappe_und(f)
    f.haar('haar_kurz', [kp], '#3A302A')
    f.add('muetze', muetze(f), color='#D69B31', double=True)
    f.bart_netz('bart', '#75655b')
    return f


def paula(F):
    f = F(dict(id='paula', basis='frau', saat=15, brauen='#7a4a2e', statur=dict(hoehe=1.68, sch=0.98, brust=1.05, bauch=1.12, taille=1.12, hip=1.10, hipz=1.08, glied=1.04, hals=1.0)))
    c, L = f.c, f.L; sh, pel, el, ha, fo = L['sh'], L['pel'], L['el'], L['ha'], L['fo']
    f.haut(0.022, el[0] - 0.05, '#DCA283', tupfen=('#B67659', 700))
    p = oberteil(c, pel[1] - 0.04, el[0] - 0.02, offen=0, dicke=0.010, weite=1.0, Rarm=0.052, kragen='weit', bund=False, taper=0.95, huefte=False)
    f.add('shirt', p, color='#D6C2B0', double=True)
    ly = sh[1] - 0.12
    h = hose(c, pel[1] + 0.13, fo[1] + 0.04, 0.100, 0.082, dicke=0.012, latz=(ly, 0.105), latz_dick=0.012, latz_weit=0.026)
    f.add('latzhose', Teil.join([h] + traeger(f, p, 0.075, ly)), color='#5F5D48', double=True)
    f.add('schuhe', schuhe(c, f.names, fo[1] + 0.09, sohle=SOHLE('#846954', '#4a3a2c'), stiefel=True), color='#846954', double=True)
    s3 = f.bi('spine_03'); hd = f.bi('Head'); zf = c.zc + max(c.b0, c.bh) + 0.034; B = f.B
    zub = [box((sx * 0.012 + 0.02, ly - 0.085, zf), (0.035, 0.10, 0.012), rotz(sx * 0.12)).color(hexrgb('#C98D42')).rigid(s3) for sx in (1, -1)]
    for sx in (1, -1): zub.append(box((sx * 0.075, ly, zf - 0.006), (0.028, 0.032, 0.008)).color(hexrgb('#A8703F')).rigid(s3))
    rd = hexrgb('#5A3A28')
    for sx in (1, -1):
        e = f.W((B.eye * np.array([sx, 1, 1]) + np.array([0, -0.002, 0.021]))[None])[0]
        zub.append(torus(e, 0.0215, 0.0016, 14, 4, rotx(np.pi / 2)).color(rd).rigid(hd))
        zub.append(box(f.W(np.array([[sx * 0.068, B.eye[1], 0.045]]))[0], (0.003, 0.004, 0.075)).color(rd).rigid(hd))
    zub.append(box(f.W(np.array([[0, B.eye[1] + 0.002, B.eye[2] + 0.023]]))[0], (0.02, 0.003, 0.003)).color(rd).rigid(hd))
    f.add('zubehoer', Teil.join(zub), color=WEISS, double=True)
    kp, Pk, Nk = kappe_und(f); P0k = f.haar_kappe()[1]['P']
    f.haar('haar_dutt', dutt(f, kp, Pk, Nk, P0k), '#8A4F2C')
    return f


def ankunft(F):
    f = F(dict(id='ankunft', basis='mann', saat=16, statur=dict(hoehe=1.78, sch=0.90, brust=0.93, bauch=1.0, taille=1.05, hip=1.0, hipz=1.0, glied=0.92, hals=1.0)))
    c, L = f.c, f.L; sh, pel, el, ha, fo = L['sh'], L['pel'], L['el'], L['ha'], L['fo']
    f.haut(0.022, ha[0] - 0.06, '#B98263')
    j = oberteil(c, pel[1] - 0.05, ha[0] - 0.03, offen=0, dicke=0.026, weite=1.08, Rarm=0.064, kragen='steh', bund=False, taper=1.0)
    f.add('jacke', j, color='#3E4B4E', double=True, rough=0.6)
    import bau
    d = bau.fremd('outfits/Male_Ranger.gltf', 'Male_Ranger_Head_Hood')
    f.add('kapuze', Teil(f.W(d['P']), d['I'], d['J'], d['W'], d['N']), 'jacke')
    f.add('hose', hose(c, pel[1] + 0.07, fo[1] + 0.035, 0.090, 0.074), color='#2B2E33', double=True)
    f.add('schuhe', schuhe(c, f.names, fo[1] + 0.06, sohle=(0.6, 0.6, 0.6), stiefel=True), color='#3A3632', double=True)
    return f


FIGUREN = dict(spieler_a=spieler_a, spieler_c=spieler_c, mo=mo, benno=benno, paula=paula, ankunft=ankunft)
