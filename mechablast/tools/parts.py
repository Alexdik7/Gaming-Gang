#!/usr/bin/env python3
"""Zerlegt freie CC0-Modelle (GLB/glTF) in starre Gelenkteile für js/render/build.js und packt sie in assets/parts.bin.
Aufruf: python3 -I tools/parts.py <Ordner mit den Quellmodellen>   (Quellen und Lizenzen: assets/LIZENZEN.md)
Je Eckpunkt: Lage, Normale, Farbrolle (0 neutral, 1 gelb/orange, 2 rot, 3 grün, 4 blau/violett, 5 leuchtet), Helligkeit, Umgebungsverdeckung."""
import json, os, struct, sys, io
os.environ.setdefault('OMP_NUM_THREADS', '1')
from multiprocessing import Pool
import numpy as np
import fast_simplification  # pip install fast-simplification
from PIL import Image

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def quat(q):
    x, y, z, w = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])

class Model:
    """Alle Dreiecke in Weltlage, je Dreieck Knoten- und Knochenname."""
    def __init__(self, path):
        b = open(path, 'rb').read(); base = os.path.dirname(path)
        if path.endswith('.gltf'): j = json.loads(b); d = open(os.path.join(base, os.path.basename(j['buffers'][0]['uri'])), 'rb').read()
        else: n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); d = b[28+n:]
        def acc(i):
            a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = CT[a['componentType']]; c = NC[a['type']]
            o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0); sz = np.dtype(t).itemsize*c
            r = np.stack([np.frombuffer(d, t, c, o+k*st) for k in range(a['count'])]) if st and st != sz else np.frombuffer(d, t, a['count']*c, o).reshape(-1, c)
            return r.astype(np.float32)/np.iinfo(t).max if a.get('normalized') else r
        def image(i):
            im = j['images'][j['textures'][i]['source']]
            if 'uri' in im: raw = open(os.path.join(base, im['uri'].replace('%20', ' ')), 'rb').read()
            else: v = j['bufferViews'][im['bufferView']]; raw = d[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']]
            return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float32)/255
        W = {}
        def go(i, P):
            n = j['nodes'][i]; M = np.eye(4)
            if 'matrix' in n: M = np.array(n['matrix']).reshape(4, 4).T
            else: M[:3, :3] = quat(n.get('rotation', [0, 0, 0, 1]))*np.array(n.get('scale', [1, 1, 1])); M[:3, 3] = n.get('translation', [0, 0, 0])
            W[i] = P@M
            for c in n.get('children', []): go(c, W[i])
        for r in j['scenes'][j.get('scene', 0)]['nodes']: go(r, np.eye(4))
        self.piv = {j['nodes'][i].get('name'): W[i][:3, 3] for i in W}
        self.chunks = []; tex = {}
        for i, n in enumerate(j['nodes']):
            if 'mesh' not in n or i not in W: continue
            for pr in j['meshes'][n['mesh']]['primitives']:
                P = acc(pr['attributes']['POSITION']).astype(float); N = acc(pr['attributes']['NORMAL']).astype(float)
                I = acc(pr['indices']).reshape(-1, 3).astype(int); m = j['materials'][pr['material']]; pb = m.get('pbrMetallicRoughness', {})
                bone = np.array([n.get('name')]*len(P), dtype=object)
                if 'skin' in n:
                    sk = j['skins'][n['skin']]; J = acc(pr['attributes']['JOINTS_0']); w = acc(pr['attributes']['WEIGHTS_0'])
                    ib = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); dm = J[np.arange(len(J)), w.argmax(1)]
                    X = np.stack([W[sk['joints'][k]]@ib[k] for k in range(len(ib))])[dm]
                    bone = np.array([j['nodes'][sk['joints'][k]]['name'] for k in dm], dtype=object)
                else: X = np.repeat(W[i][None], len(P), 0)
                P = np.einsum('nij,nj->ni', X[:, :3, :3], P)+X[:, :3, 3]; N = np.einsum('nij,nj->ni', X[:, :3, :3], N); N /= np.linalg.norm(N, axis=1)[:, None]+1e-9
                col = np.repeat(np.array(pb.get('baseColorFactor', [1, 1, 1, 1])[:3], float)[None]**(1/2.2), len(P), 0)
                if 'baseColorTexture' in pb:
                    t = pb['baseColorTexture']['index']; tex.setdefault(t, image(t)); T = tex[t]; uv = acc(pr['attributes']['TEXCOORD_0'])
                    col = T[np.clip((uv[:, 1] % 1.0001*T.shape[0]).astype(int), 0, T.shape[0]-1), np.clip((uv[:, 0] % 1.0001*T.shape[1]).astype(int), 0, T.shape[1]-1)]
                self.chunks.append(dict(node=n.get('name'), mat=m.get('name', ''), P=P, N=N, I=I, bone=bone, col=col))
    def pick(self, bones=None, nodes=None, mats=None, notmats=None):
        out = dict(P=[], N=[], C=[], I=[], G=[]); o = 0
        for c in self.chunks:
            if nodes and c['node'] not in nodes: continue
            if mats and c['mat'] not in mats or notmats and c['mat'] in notmats: continue
            I = c['I'] if not bones else c['I'][[c['bone'][t[0]] in bones for t in c['I']]]
            if not len(I): continue
            u, inv = np.unique(I, return_inverse=True)
            out['P'].append(c['P'][u]); out['N'].append(c['N'][u]); out['C'].append(c['col'][u]); out['I'].append(inv.reshape(-1, 3)+o); out['G'].append(np.full(len(u), 'glow' in c['mat'] or c['mat'] == 'Eye')); o += len(u)
        return {k: np.concatenate(v) for k, v in out.items()}

def without(q, test):
    """zusammenhängende Teilstücke weglassen, für die test(Eckpunkte) gilt"""
    key = {}; w = np.array([key.setdefault(tuple(p), len(key)) for p in q['P'].round(6)]); par = list(range(len(key)))
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for t in w[q['I']]: par[f(t[1])] = f(t[0]); par[f(t[2])] = f(t[0])
    c = np.array([f(a) for a in w]); bad = [k for k in np.unique(c) if test(q['P'][c == k])]; I = q['I'][~np.isin(c[q['I'][:, 0]], bad)]
    u, inv = np.unique(I, return_inverse=True); print('   ohne', len(bad), 'Teilstücke')
    return dict(P=q['P'][u], N=q['N'][u], C=q['C'][u], G=q['G'][u], I=inv.reshape(-1, 3))

def ao(P, N, I, rays=20):
    """Umgebungsverdeckung je Eckpunkt: Strahlen in die Halbkugel gegen das eigene Teil."""
    P, N = P.astype(np.float32), N.astype(np.float32); rng = np.random.default_rng(3); A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; e1, e2 = B-A, C-A; R = np.ptp(P, 0).max(); mx = R*0.4; occ = np.zeros(len(P))
    D = rng.normal(size=(rays, 3)).astype(np.float32); D /= np.linalg.norm(D, axis=1)[:, None]
    for k in range(rays):
        d = D[k]+N*1.01; d /= np.linalg.norm(d, axis=1)[:, None]; O = P+N*R*0.004
        for s in range(0, len(P), 64):
            dd, oo = d[s:s+64, None], O[s:s+64, None]; h = np.cross(dd, e2[None]); a = (e1[None]*h).sum(2); a[np.abs(a) < 1e-12] = 1e-12
            q = oo-A[None]; u = (q*h).sum(2)/a; r = np.cross(q, e1[None]); v = (dd*r).sum(2)/a; t = (e2[None]*r).sum(2)/a
            hit = (u >= 0) & (v >= 0) & (u+v <= 1) & (t > R*0.002) & (t < mx); tt = np.where(hit, t, mx).min(1); occ[s:s+64] += 1-tt/mx
    return 1-occ/rays

def simplify(P, I, ro, lu, n):
    """Netz auf etwa n Dreiecke verkleinern; Farbe vom nächsten alten Dreieck, Normalen mit Knick-Kanten neu"""
    W, w = np.unique(P.round(5), axis=0, return_inverse=True); F = w.reshape(-1)[I]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    V, T = (W, F) if len(F) <= n else fast_simplification.simplify(W.astype(np.float32), F.astype(np.int32), target_count=n)
    fn = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); ar = np.linalg.norm(fn, axis=1); T, fn, ar = T[ar > 1e-12], fn[ar > 1e-12], ar[ar > 1e-12]; u = fn/ar[:, None]
    oc = P[I].mean(1); on = np.cross(P[I[:, 1]]-P[I[:, 0]], P[I[:, 2]]-P[I[:, 0]]); on /= np.linalg.norm(on, axis=1)[:, None]+1e-12; nc = V[T].mean(1); R = np.ptp(P, 0).max()
    k = np.array([(((oc-c)**2).sum(1)/R**2+(1-on@m)*0.004).argmin() for c, m in zip(nc, u)]); fr, fl = ro[I[k, 0]], lu[I[k]].mean(1)
    at = [[] for _ in V]
    for f, t in enumerate(T):
        for v in t: at[v].append(f)
    key, oP, oN, oR, oL, oI = {}, [], [], [], [], []
    for f, t in enumerate(T):
        for v in t:
            g = [a for a in at[v] if u[a]@u[f] > 0.72]; m = fn[g].sum(0); m /= np.linalg.norm(m)+1e-12; q = (v, *m.round(2), fr[f], round(float(fl[f]), 1))
            if q not in key: key[q] = len(oP); oP.append(V[v]); oN.append(m); oR.append(fr[f]); oL.append(fl[f])
            oI.append(key[q])
    return np.array(oP, float), np.array(oN), np.array(oI).reshape(-1, 3), np.array(oR, np.uint8), np.array(oL)

def roles(C, G):
    mx, mn = C.max(1), C.min(1); sat = (mx-mn)/(mx+1e-6); r, g, b = C.T; h = np.zeros(len(C)); d = mx-mn+1e-6
    h = np.where(mx == r, ((g-b)/d) % 6, np.where(mx == g, (b-r)/d+2, (r-g)/d+4))*60
    ro = np.where((h < 18) | (h > 330), 2, np.where(h < 70, 1, np.where(h < 170, 3, 4))); ro = np.where((sat < 0.36) | (mx < 0.16), 0, ro)
    return np.where(G, 5, ro).astype(np.uint8), mx

def main(src):
    M = {}
    def model(f):
        if f not in M: M[f] = Model(os.path.join(src, f))
        return M[f]
    parts = {}
    def part(name, f, piv=None, ry=0, scale=1, one=False, drop=None, **sel):
        m = model(f); q = m.pick(**sel); q = without(q, drop) if drop else q; P, N = q['P'], q['N']
        p = m.piv[piv] if isinstance(piv, str) else np.array(piv) if piv is not None else (P.min(0)+P.max(0))/2
        c, s = np.cos(ry), np.sin(ry); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); P = (P-p)@R.T; N = N@R.T
        if one: scale = 1/np.ptp(P, 0).max()
        P = P*scale; I = q['I']; ro, lu = roles(q['C'], q['G']); lo, hi = np.percentile(lu, [3, 97]); lu = np.clip((lu-lo)/(hi-lo+0.02), 0.06, 1); parts[name] = [P, N, I, ro, lu]
        print('%-12s %5d Dreiecke, Größe %s, Rollen %s' % (name, len(I), np.ptp(P, 0).round(2), np.bincount(ro, minlength=6)))
    H = np.pi/2; AT = {}
    def foe(f, h, defs, ref=None):
        """Gegner: Teile eines Modells in gemeinsamem Maßstab (Höhe h); Lage des Drehpunkts über dem Boden kommt mit in die Datei"""
        f += '.glb'; m = model(f); A = np.concatenate([c['P'] for c in m.chunks]); k = h/np.ptp(A[:, 1]); o = np.array([m.piv[ref][0] if ref else 0, A[:, 1].min(), m.piv[ref][2] if ref else 0])
        for name, (piv, bones, n, *ry) in defs.items():
            names = sorted({b for c in m.chunks for b in np.unique(c['bone'].astype(str))}); bs = [b for b in names if any(b.startswith(x[:-1]) if x.endswith('*') else b == x for x in bones)]
            p = m.piv[piv] if isinstance(piv, str) else np.array(piv, float)
            part(name, f, p, ry[0] if ry else 0, scale=k, bones=bs); P, N, I, ro, lu = parts[name]; parts[name] = list(simplify(P, I, ro, lu, n)); AT[name] = ((p-o)*k).round(4).tolist(); print('     ->', len(parts[name][2]), 'Dreiecke', len(parts[name][0]), 'Punkte, Lage', AT[name])
    r2, r1, cm, fl, t4 = 'Robot_Two.glb', 'Robot_One.glb', 'CombatMech.glb', 'Enemy_Flying.glb', 'Tank4.glb'
    part('kHips', r2, 'hips', bones=['hips']); part('kTorso', r2, 'spine', bones=['spine', 'chest']); part('kHead', r2, 'head', bones=['head'])
    part('kArmR', r2, 'upperarm.r', bones=['upperarm.r']); part('kGun', r2, 'lowerarm.r', bones=['lowerarm.r'])
    part('kArmL', r2, 'upperarm.l', bones=['upperarm.l']); part('kHand', r2, 'lowerarm.l', bones=['lowerarm.l', 'wrist.l', 'hand.l'])
    part('kLeg', r2, 'upperleg.l', bones=['upperleg.l']); part('kShin', r2, 'lowerleg.l', bones=['lowerleg.l']); part('kFoot', r2, 'foot.l', bones=['foot.l'])
    part('hHead', r1, 'head', bones=['head'])
    part('mHips', cm, 'hips', bones=['hips']); part('mChest', cm, 'spine', bones=['spine', 'chest'], nodes=['CombatMech_Body'])
    part('mShoulder', cm, None, nodes=['CombatMech_ShoulderLeft']); part('mArm', cm, 'upperarm.l', bones=['upperarm.l']); part('mFore', cm, 'lowerarm.l', bones=['lowerarm.l', 'hand.l'])
    part('mWing', cm, 'CombatMech_WingLeft', nodes=['CombatMech_WingLeft'])
    part('gatling', 'CombatMech_Minigun.gltf', None, nodes=['CombatMech_Minigun_Barrel'], one=True)
    part('hull', t4, None, H, one=True, nodes=['Tank_body.001'], notmats=['Wheels']); part('track', t4, None, H, one=True, nodes=['TrackMesh.L'])
    part('barrel', t4, None, H, one=True, nodes=['Tank_Gun'])
    c = model(fl).piv['Head'][1]; y = model(fl).pick(bones=['Head'])['P'][:, 1].max(); fin = c+(y-c)*0.8
    part('ball', fl, 'Head', bones=['Head'], drop=lambda P: P[:, 1].max() > fin); part('eye', fl, 'Eye', bones=['Eye']); k = 1/np.ptp(parts['ball'][0], 0)[0]
    for n in ('ball', 'eye'): q = parts[n]; q[0] = q[0]*k
    for n, a, bs in [('fArm', 'Shoulder.L', ['Shoulder.L', 'UpperArm.L']), ('fFore', 'LowerArm.L', ['LowerArm.L', 'Hand.L'])]: part(n, fl, a, scale=k, bones=bs)
    print('FUNKE-Drehpunkte', {b: ((model(fl).piv[b]-model(fl).piv['Head'])*k).round(3).tolist() for b in ('Eye', 'Shoulder.L', 'UpperArm.L', 'LowerArm.L', 'Hand.L')})
    for n in 'r': part('gun'+n.upper(), 'blaster-%s.glb' % n, [0, 0, 0], nodes=['blaster-'+n])
    def side(f, s): return [b for b in {b for c in model(f+'.glb').chunks for b in np.unique(c['bone'].astype(str))} if b.endswith('.'+s) and any(b.startswith(x) for x in ('Palm', 'Pinky', 'Ring', 'Index', 'Thumb', 'LowerArm'))]
    E2, EL, GE, ST, MI = 'cyberpunk_pack_Enemy_2Legs', 'cyberpunk_pack_Enemy_Large_Gun', 'mech_pack_George', 'mech_pack_Stan', 'mech_pack_Mike'
    foe(E2, 1, dict(rBody=('Head', ['Head', 'Eye', 'Body'], 420), rLeg=('Leg1.L', ['Leg1.L', 'Leg2.L', 'Leg3.L', 'Foot.L'], 190, -0.7)), 'Head')
    foe(EL, 1, dict(lBody=('Body', ['Body', 'Head', 'Eye'], 620), lGun=('Gun', ['Gun'], 260), lLeg=('Leg1.L', ['Leg1.L', 'Leg2.L', 'Leg3.L', 'Foot.L'], 200, -0.28)), 'Body')
    for a, f, n in (('g', GE, 1), ('s', ST, 1.3)):
        foe(f, 1, {a+'Body': ('Torso', ['Torso', 'Chest', 'Neck', 'Head', 'Shoulder.L', 'Shoulder.R', 'Body'], int(520*n)), **{a+'Arm'+s: ('UpperArm.'+s, ['UpperArm.'+s]+side(f, s), int(190*n)) for s in 'LR'}, **{a+'Leg'+s: ('UpperLeg.'+s, ['UpperLeg.'+s, 'MidLeg.'+s, 'LowerLeg.'+s, 'Foot.'+s, 'FootBack.'+s], int(170*n)) for s in 'LR'}}, 'Torso')
    foe(MI, 1, {'bTorso': ('Torso', ['Torso', 'Chest', 'Neck', 'Body'], 1500), 'bHead': ('Head', ['Head'], 500), **{'bUp'+s: ('UpperArm.'+s, ['UpperArm.'+s, 'Shoulder.'+s], 550) for s in 'LR'}, **{'bLow'+s: ('LowerArm.'+s, side(MI, s), 900) for s in 'LR'}, **{'bLeg'+s: ('UpperLeg.'+s, ['UpperLeg.'+s], 550) for s in 'LR'}}, 'Torso')
    foe('spaceships_pack_Insurgent', 1, dict(ship=([0, 0, 0], ['*'], 4200))); foe('spaceships_pack_Bob', 1, dict(jet=([0, 0, 0], ['*'], 420)))
    foe('cyberpunk_pack_Turret_Teleporter', 1, dict(disc=([0, 0.11, 0], ['*'], 260))); foe('tank_pack_Tank3', 1, dict(tank=([0, 0, 0], ['*'], 900)))
    for n in ('mShoulder', 'eye'): del parts[n]  # im Spiel nicht benutzt
    with Pool() as pool: res = pool.starmap(ao, [(q[0], q[1], q[2]) for q in parts.values()], chunksize=1)
    for q, a in zip(parts.values(), res): q.append(a)
    head, blob = {}, b''
    for n, (P, N, I, ro, lu, a) in parts.items():
        s = float(np.abs(P).max()); nv = len(P); assert nv < 65536
        head[n] = dict(o=len(blob), v=nv, i=I.size, s=round(s, 6), **({'at': AT[n]} if n in AT else {}))
        blob += (P/s*32767).round().astype('<i2').tobytes()+I.astype('<u2').tobytes()+(N*127).round().astype(np.int8).tobytes()+ro.tobytes()+(np.clip(lu, 0, 1)*255).astype(np.uint8).tobytes()+(np.clip(a, 0, 1)*255).astype(np.uint8).tobytes()
        blob += b'\0'*(-len(blob) % 4)
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' '*(-len(h) % 4)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'parts.bin')
    open(out, 'wb').write(struct.pack('<I', len(h))+h+blob); print('parts.bin', os.path.getsize(out)//1024, 'KB')

main(sys.argv[1])
