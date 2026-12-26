#!/usr/bin/env python3
"""Figuren-Werkzeug: erzeugt public/assets/figuren/*.glb und anim.glb aus den CC0-Rohdaten in quellen/figuren/.
Aufruf: python3 -I tools/figuren/bau.py [figur ...]   (ohne Angabe: alle + Animationen). Wiederholbar, fester Zufall."""
import sys, os, io, json
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import numpy as np
from PIL import Image
from gltfio import Gltf, Writer, fk, qrot, qinv, qmat
from netz import *
from koerper import *
from kleid import *
from garderobe import *
import anim

WURZEL = os.path.dirname(os.path.dirname(HIER)); Q = os.path.join(WURZEL, 'quellen', 'figuren'); AUS = os.path.join(WURZEL, 'public', 'assets', 'figuren')
BAS = {}


def basis(nm):
    if nm not in BAS: BAS[nm] = Basis(Q, nm)
    return BAS[nm]


def fremd(datei, mesh, k=0):
    """Fremdes Teil (Frisur, Outfit) laden und Gelenke auf die Standard-Reihenfolge abbilden."""
    g = Gltf(os.path.join(Q, datei)); d = g.prim(mesh, k); names = basis('mann').names
    mp = np.array([names.index(n) for n in d['names']]); d['J'] = mp[d['J']]
    return d


def haut_textur(B, ton, tupfen=None, bart=None):
    """Hauttextur auf den Zielton bringen, Zahn-Feld und Auflagen (Sommersprossen, Bartschatten) malen. Liefert WebP-Bytes."""
    im = Image.open(os.path.join(Q, 'basis', 'haut_%s.png' % B.nm[0].replace('m', 'm').replace('f', 'f'))).convert('RGB')
    a = np.asarray(im).astype(np.float64) / 255.0
    P, UV, I = B.body['P'], B.body['UV'], B.body['I']
    st = (P[:, 1] > B.eye[1] + 0.03) & (P[:, 2] > 0.05) & (np.abs(P[:, 0]) < 0.04)
    px = (UV[st] * 1024).astype(int).clip(0, 1023); ref = np.median(a[px[:, 1], px[:, 0]], 0)
    a = np.clip(a * (hexrgb(ton) / ref), 0, 1)
    rng = np.random.default_rng(7)

    def streu(maske_v, n, r, farbe, alpha):
        T = I[maske_v[I].all(1)]
        if not len(T): return
        ar = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1)
        k = rng.choice(len(T), n, p=ar / ar.sum()); u = rng.random((n, 2)); f = u.sum(1) > 1; u[f] = 1 - u[f]
        uv = UV[T[k, 0]] + (UV[T[k, 1]] - UV[T[k, 0]]) * u[:, :1] + (UV[T[k, 2]] - UV[T[k, 0]]) * u[:, 1:]
        for (x, y), rr in zip(uv * 1024, rng.uniform(r[0], r[1], n)):
            x0, x1, y0, y1 = int(max(x - rr - 1, 0)), int(min(x + rr + 2, 1024)), int(max(y - rr - 1, 0)), int(min(y + rr + 2, 1024))
            yy, xx = np.mgrid[y0:y1, x0:x1]; w = np.clip(1 - np.hypot(xx - x, yy - y) / rr, 0, 1)[..., None] * alpha
            a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - w) + np.asarray(farbe) * w
    x, y, z = P.T; ax = np.abs(x)
    if tupfen:
        streu((ax < 0.062) & (y < B.eye[1] - 0.008) & (y > B.eye[1] - 0.05) & (z > 0.055), tupfen[1], (1.2, 2.6), hexrgb(tupfen[0]), 0.55)
    lippe = (ax < 0.032) & (np.abs(y - B.my) < 0.013) & (z > 0.082)
    if bart == 'voll':
        m = (y > B.my - 0.062) & (z > -0.005) & (ax < 0.09) & ~lippe & (y < B.my + 0.014 + 0.9 * np.maximum(ax - 0.035, 0))
        streu(m, 5200, (2.5, 5.0), hexrgb(bart_farbe), 0.22)
    elif bart == 'mo':
        streu((y < B.my + 0.014) & (y > B.my + 0.003) & (ax < 0.034) & (z > 0.075), 500, (2, 3.5), hexrgb(bart_farbe), 0.35)
        streu((y < B.my - 0.022) & (y > B.my - 0.05) & (ax < 0.02) & (z > 0.06), 500, (2, 3.5), hexrgb(bart_farbe), 0.35)
    # Zahn-Feld in den (nicht mehr benutzten) Rumpfbereich der Textur
    tor = np.argmin(np.abs(P[:, 0]) + np.abs(P[:, 1] - 1.15) - P[:, 2] * 0.5); uvz = UV[tor]; px, py = int(uvz[0] * 1024), int(uvz[1] * 1024)
    a[py - 24:py + 24, px - 24:px + 24] = hexrgb('#E6DFD2')
    b = io.BytesIO(); Image.fromarray((a * 255).round().astype(np.uint8)).save(b, 'WEBP', quality=86, method=4)
    return b.getvalue(), uvz


bart_farbe = '#3A2A20'
ZIEL = dict(jacke=2600, hose=2000, latzhose=2600, pulli=2400, weste=1500, bart=620, kapuze=1300)   # Dreiecke je Kleidungsstueck


def normal_textur(B):
    im = Image.open(os.path.join(Q, 'basis', 'haut_%s_n.png' % B.nm[0])).convert('RGB').resize((512, 512), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=88, method=4); return b.getvalue()


def auge_textur(farbe):
    im = Image.open(os.path.join(Q, 'basis', 'auge.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()


def locken(anker, norm, n, r, hub, rng, squash=(1, 1, 1)):
    k = rng.choice(len(anker), min(n, len(anker)), replace=False); rr = rng.uniform(r[0], r[1], len(k))
    return blobs(anker[k] + norm[k] * (rr * hub)[:, None], rr, rng, squash)


class Figur:
    def __init__(self, cfg):
        self.cfg = cfg; B = self.B = basis(cfg['basis']); M = basis('mann'); self.names = M.names
        self.W, self.s = mache_warp(B, cfg['statur'])
        self.JP = self.W(B.JP); self.JR = M.JR; self.par = M.par
        self.L = marken(self.JP, self.names)
        b = B.body; self.P = self.W(b['P']); self.c = Ktx(self.P, b['I'], b['J'], b['W'], self.L)
        self.teile = []   # (name, Teil, material)
        self.mats = {}; self.rng = np.random.default_rng(cfg.get('saat', 1)); self.knoten = []
        self.bi = self.names.index

    def add(self, name, teil, mat=None, **m):
        if name == 'zubehoer' and getattr(self, 'brauen', None) is not None: teil = Teil.join([teil, self.brauen]); self.brauen = None
        z = ZIEL.get(name)
        if z: teil = vereinfache(teil, z)
        self.teile.append((name, teil, mat or name))
        if m: self.mats[mat or name] = m

    def w_delta(self, P0, D):
        return self.W(P0 + D) - self.W(P0)

    # ----- Haut -----
    def haut(self, hals_tief, hand_ab, ton, tupfen=None, bart=None):
        B = self.B; b = B.body; c = self.c; P0 = b['P']; L = self.L
        N = c.Nw[c.inv]
        tex, uvz = haut_textur(B, ton, tupfen, bart); self.tex_haut = tex; self.tex_n = normal_textur(B)
        from garderobe import halsfeld
        Wd = dicht(b['J'], b['W']); P = self.P
        # Kopf + Hals: sauber unter dem Halsausschnitt abschneiden
        sk = np.maximum(P[:, 1] - (L['neck'][1] + 0.035 * self.s), -halsfeld(c, P, 0.084 + hals_tief))
        I, (Pk, P0k, Nk, UVk, Wk), _ = schneide(b['I'], sk, [P, P0, N, b['UV'], Wd]); Jk, Wk = duenn(Wk)
        zp, zi = zaehne(B)
        C = np.ones((len(Pk), 3)); C[mund_dunkel(B, P0k)] = (0.10, 0.04, 0.04)
        Pz = self.W(zp); head = self.bi('Head')
        Jz = np.zeros((len(zp), 4), np.int64); Jz[:, 0] = head; Wz = np.zeros((len(zp), 4)); Wz[:, 0] = 1
        k = Teil(np.concatenate([Pk, Pz]), np.concatenate([I, zi + len(Pk)]), np.concatenate([Jk, Jz]), np.concatenate([Wk, Wz]),
                 np.concatenate([Nk, np.tile([0, 0, 1.0], (len(zp), 1))]), np.concatenate([UVk, np.tile(uvz, (len(zp), 1))]), np.concatenate([C, np.ones((len(zp), 3))]))
        mfk = morph_felder(B, P0k)
        for nm in ('lid_l', 'lid_r', 'jaw', 'smile'):
            k.morph[nm] = np.concatenate([self.w_delta(P0k, mfk[nm]), np.zeros((len(zp), 3))])
        I, (Ph, Nh, UVh, Wh), _ = schneide(b['I'], np.abs(P[:, 0]) - hand_ab, [P, N, b['UV'], Wd]); Jh, Wh = duenn(Wh)
        h = vereinfache(Teil(Ph, I, Jh, Wh, Nh, UVh), self.cfg.get('hand_dreiecke', 2000)); nk = len(k.P); nh = len(h.P)
        g = Teil(np.concatenate([k.P, h.P]), np.concatenate([k.I, h.I + nk]), np.concatenate([k.J, h.J]), np.concatenate([k.W, h.W]), np.concatenate([k.N, h.N]),
                 np.concatenate([k.UV, h.UV]), np.concatenate([k.C, np.ones((nh, 3))]))
        for nm, d in k.morph.items(): g.morph[nm] = np.concatenate([d, np.zeros((nh, 3))])
        self.add('haut', g, 'haut', tex='haut', normal='n', rough=0.62)
        # Augen als starre, drehbare Teile am Kopf
        e = B.eyes; Pe = self.W(e['P']); hq = self.JR[head]; hp = self.JP[head]
        for nm, sx in (('auge_l', 1), ('auge_r', -1)):
            I, used = sub(e['I'], e['P'][:, 0] * sx > 0); ctr = self.W((B.eye * np.array([sx, 1, 1]))[None])[0]
            t = Teil(Pe[used] - ctr, I, None, None, e['N'][used], e['UV'][used])
            self.knoten.append(dict(name=nm, teil=t, mat='auge', eltern=head, t=qrot(qinv(hq), ctr - hp), r=qinv(hq)))
        self.mats['auge'] = dict(tex='auge', rough=0.3)
        br = B.brows; self.brauen = vereinfache(Teil(self.W(br['P']), br['I'], br['J'], br['W'], br['N']), 560, False).color(hexrgb(self.cfg.get('brauen', '#241a15')))

    def haar_kappe(self):
        d = fremd('basis/haar_buzz%s.gltf' % ('_f' if self.B.nm == 'frau' else ''), 0)
        return Teil(self.W(d['P']), d['I'], d['J'], d['W'], d['N']), d

    def kopf_anker(self):
        """Punkte und Normalen auf der Kopfhaut (aus der Kurzhaar-Kappe) fuer Locken."""
        t, d = self.haar_kappe(); return t.P, normals(t.P, t.I), d['P']

    def bart_netz(self, name, farbe, auswahl=None, schrumpf=0.0):
        d = fremd('basis/haar_bart.gltf', 0); P0 = d['P'].copy()
        if self.B.nm == 'frau': return
        I = d['I']
        if schrumpf:
            cen = np.array([0, P0[:, 1].mean(), 0.0]); P0 = P0 - d['N'] * schrumpf
        if auswahl is not None:
            I, used = sub(I, auswahl(P0)); P0 = P0[used]; J, W, N = d['J'][used], d['W'][used], d['N'][used]
        else: J, W, N = d['J'], d['W'], d['N']
        t = Teil(self.W(P0), I, J, W, N); mf = morph_felder(self.B, P0)
        for nm in ('jaw', 'smile'): t.morph[nm] = self.w_delta(P0, mf[nm])
        self.add(name, t, 'bart', color=farbe, rough=0.85, double=True)

    def haar(self, name, teile, farbe):
        for x in teile:
            if x.J is None: x.rigid(self.bi('Head'))
        t = Teil.join(teile); self.add(name, t, 'haar', color=farbe, rough=0.8, double=True)

    # ----- Ausgabe -----
    def schreibe(self, pfad):
        w = Writer(); n = len(self.names); T = np.zeros((n, 3)); R = np.zeros((n, 4))
        for i in range(n):
            if self.par[i] < 0: T[i] = self.JP[i]; R[i] = self.JR[i]
            else:
                p = self.par[i]; T[i] = qrot(qinv(self.JR[p]), self.JP[i] - self.JP[p]); R[i] = qmul_(qinv(self.JR[p]), self.JR[i])
        for i, nm in enumerate(self.names):
            nd = {'name': nm, 'translation': T[i].tolist(), 'rotation': R[i].tolist()}
            ch = [k for k in range(n) if self.par[k] == i]
            if ch: nd['children'] = ch
            w.j['nodes'].append(nd)
        ibm = np.zeros((n, 4, 4))
        for i in range(n):
            m = np.eye(4); m[:3, :3] = qmat(self.JR[i]); m[:3, 3] = self.JP[i]; ibm[i] = np.linalg.inv(m).T
        w.j['skins'] = [{'joints': list(range(n)), 'inverseBindMatrices': w.acc(ibm.reshape(n, 16).astype(np.float32), 'MAT4', 5126), 'skeleton': 0}]
        w.j['materials'] = []; w.j['meshes'] = []; mi = {}; texi = {}
        def tex(k):
            if k not in texi:
                texi[k] = w.image(*{'haut': (self.tex_haut, 'image/webp'), 'n': (self.tex_n, 'image/webp'), 'auge': (auge_textur(None), 'image/png')}[k])
            return texi[k]
        def mat(name):
            if name not in mi:
                m = self.mats[name]; col = lin(hexrgb(m['color'])).tolist() + [1] if 'color' in m else [1, 1, 1, 1]
                d = {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': col, 'metallicFactor': m.get('metal', 0), 'roughnessFactor': m.get('rough', 0.85)}}
                if 'tex' in m: d['pbrMetallicRoughness']['baseColorTexture'] = {'index': tex(m['tex'])}
                if 'normal' in m: d['normalTexture'] = {'index': tex(m['normal']), 'scale': 0.8}
                if m.get('double'): d['doubleSided'] = True
                w.j['materials'].append(d); mi[name] = len(w.j['materials']) - 1
            return mi[name]
        def mesh(name, t, mname, skinned=True):
            N = t.N if t.N is not None else normals(t.P, t.I)
            N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
            at = {'POSITION': w.acc(t.P.astype(np.float32), 'VEC3', 5126, minmax=True, target=34962),
                  'NORMAL': w.acc(np.round(N * 127).astype(np.int8), 'VEC3', 5120, normalized=True, target=34962)}
            if t.UV is not None: at['TEXCOORD_0'] = w.acc(t.UV.astype(np.float32), 'VEC2', 5126, target=34962)
            if t.C is not None and (np.abs(t.C - 1).max() > 1e-3):
                c4 = np.concatenate([lin(np.clip(t.C, 0, 1)), np.ones((len(t.P), 1))], 1)
                at['COLOR_0'] = w.acc(np.round(c4 * 255).astype(np.uint8), 'VEC4', 5121, normalized=True, target=34962)
            if skinned:
                Wq = np.round(t.W / t.W.sum(1, keepdims=True) * 255).astype(np.int64); k = np.argmax(Wq, 1)
                Wq[np.arange(len(Wq)), k] += 255 - Wq.sum(1); Jq = np.where(Wq > 0, t.J, 0)
                at['JOINTS_0'] = w.acc(Jq.astype(np.uint8), 'VEC4', 5121, target=34962); at['WEIGHTS_0'] = w.acc(Wq.astype(np.uint8), 'VEC4', 5121, normalized=True, target=34962)
            pr = {'attributes': at, 'indices': w.acc(t.I.reshape(-1).astype(np.uint16 if len(t.P) < 65536 else np.uint32), 'SCALAR', 5123 if len(t.P) < 65536 else 5125, target=34963), 'material': mat(mname)}
            m = {'name': name, 'primitives': [pr]}
            if t.morph:
                pr['targets'] = [{'POSITION': w.acc(d.astype(np.float32), 'VEC3', 5126, minmax=True, target=34962)} for d in t.morph.values()]
                m['weights'] = [0.0] * len(t.morph); m['extras'] = {'targetNames': list(t.morph.keys())}
            w.j['meshes'].append(m); return len(w.j['meshes']) - 1
        if getattr(self, 'brauen', None) is not None: self.add('zubehoer', self.brauen, color='#FFFFFF', double=True)
        kinder = [0]; info = []
        for name, t, mname in self.teile:
            w.j['nodes'].append({'name': name, 'mesh': mesh(name, t, mname), 'skin': 0}); kinder.append(len(w.j['nodes']) - 1)
            info.append(dict(name=name, material=mname, dreiecke=int(len(t.I)), ecken=int(len(t.P)), morphs=list(t.morph.keys())))
        head = self.bi('Head')
        for k in self.knoten:
            w.j['nodes'].append({'name': k['name'], 'mesh': mesh(k['name'], k['teil'], k['mat'], False)})
            w.j['nodes'].append({'name': k['name'] + '_halter', 'translation': k['t'].tolist(), 'rotation': k['r'].tolist(), 'children': [len(w.j['nodes']) - 1]})
            w.j['nodes'][k['eltern']].setdefault('children', []).append(len(w.j['nodes']) - 1)
            info.append(dict(name=k['name'], material=k['mat'], dreiecke=int(len(k['teil'].I)), ecken=int(len(k['teil'].P)), morphs=[], starr='Head'))
        pel = self.JP[self.bi('pelvis')]; eye = self.W(self.B.eye[None])[0]
        ex = {'figur': self.cfg['id'], 'hoehe': round(float(self.cfg['statur']['hoehe']), 3), 'augenHoehe': round(float(eye[1]), 4),
              'beckenFaktor': round(float(pel[1] / basis('mann').j('pelvis')[1]), 4), 'mundHoehe': round(float(self.W(np.array([[0, self.B.my, 0.09]]))[0, 1]), 4)}
        ex['aus'] = list(getattr(self, 'aus', []))
        w.j['nodes'].append({'name': self.cfg['id'], 'children': kinder, 'extras': ex}); w.j['scenes'][0]['nodes'] = [len(w.j['nodes']) - 1]
        size = w.save(pfad)
        return dict(id=self.cfg['id'], datei=os.path.basename(pfad), bytes=size, dreiecke=sum(i['dreiecke'] for i in info), teile=info, materialien=sorted(mi.keys()), **ex)


def qmul_(a, b):
    from gltfio import qmul
    return qmul(a, b)


def main():
    import figuren
    os.makedirs(AUS, exist_ok=True)
    wahl = sys.argv[1:]
    pfad_json = os.path.join(AUS, 'figuren.json')
    alt = json.load(open(pfad_json)) if os.path.exists(pfad_json) else {'figuren': {}, 'clips': []}
    for fid, bauer in figuren.FIGUREN.items():
        if wahl and fid not in wahl: continue
        f = bauer(Figur); r = f.schreibe(os.path.join(AUS, fid + '.glb')); alt['figuren'][fid] = r
        print('%-10s %6d Dreiecke %2d Teile %7.0f kB  Hoehe %.2f' % (fid, r['dreiecke'], len(r['teile']), r['bytes'] / 1024, r['hoehe']))
    if not wahl or 'anim' in wahl:
        M = basis('mann'); info, size = anim.build(Q, M.names, M.par, M.T, M.R, os.path.join(AUS, 'anim.glb'))
        alt['clips'] = [dict(name=n, dauer=round(d, 3), schleife=l, bilder=f, quelle=q) for n, d, l, f, q in info]; alt['animBytes'] = size
        print('anim.glb   %d Clips %7.0f kB' % (len(info), size / 1024))
    json.dump(alt, open(pfad_json, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
