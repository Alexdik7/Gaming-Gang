#!/usr/bin/env python3
"""Baut models/mensch.bin (Mann, Frau, Frisuren) aus den CC0-Figuren „Universal Base Characters“ von Quaternius (liegen in formwerk/models).
Aufruf: python3 tools/mensch.py <Ordner mit node_modules/meshoptimizer>
Schritte: Finger/Zehen auf Hand/Fuß zusammenlegen, Arme aus der T-Haltung herunternehmen, Hautfarbe je Ecke aus der Textur lesen,
geglättete Kleider-Hülle berechnen (damit Kleidung nicht wie Farbe auf Muskeln aussieht), Dreiecke verringern, alles klein verpacken."""
import json, math, subprocess, sys, tempfile, numpy as np
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent; SRC = root.parent / 'formwerk/models'; MO = Path(sys.argv[1])
CT = {5126: 'f4', 5123: 'u2', 5121: 'u1', 5125: 'u4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
BONES = ['pelvis', 'spine_01', 'spine_02', 'neck_01', 'Head', 'upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'thigh_r', 'calf_r', 'foot_r']
PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15]

def load(name):
    j = json.loads((SRC / (name + '.gltf')).read_text()); b = (SRC / (name + '.bin')).read_bytes()
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = NC[a['type']]
        x = np.frombuffer(b, CT[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
        if a.get('normalized'): x = x / np.iinfo(x.dtype).max
        return x
    return j, acc

def texcol(j, mat, uv):
    t = j['materials'][mat]['pbrMetallicRoughness'].get('baseColorTexture')
    if not t: return np.full((len(uv), 3), 200.)
    im = np.asarray(Image.open(SRC / j['images'][j['textures'][t['index']]['source']]['uri']).convert('RGB').resize((512, 512), Image.LANCZOS)).astype(float)
    k = t.get('texCoord', 0); assert k == 0
    return im[np.clip((uv[:, 1] % 1 * 512).astype(int), 0, 511), np.clip((uv[:, 0] % 1 * 512).astype(int), 0, 511)]

def weld(P, I, *A):
    key = np.round(P * 20000).astype(int); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    T = inv[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    return P[first], T, [a[first] for a in A]

def normals(P, T):
    n = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for k in range(3): np.add.at(n, T[:, k], f)
    return n / np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]

def smooth(P, T, it):
    E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); d = np.zeros(len(P)); np.add.at(d, E[:, 0], 1); np.add.at(d, E[:, 1], 1)
    for _ in range(it):
        s = np.zeros_like(P); np.add.at(s, E[:, 0], P[E[:, 1]]); np.add.at(s, E[:, 1], P[E[:, 0]]); P = P * 0.5 + 0.5 * s / np.maximum(d, 1)[:, None]
    return P

def simplify(P, T, target):
    if len(T) <= target: return T
    with tempfile.TemporaryDirectory() as d:
        d = Path(d); P.astype('f4').tofile(d / 'p'); T.astype('u4').tofile(d / 'i')
        (d / 's.mjs').write_text(f"import {{MeshoptSimplifier as S}} from '{MO}/node_modules/meshoptimizer/meshopt_simplifier.js';import fs from 'fs';await S.ready;const r=(f)=>{{const b=fs.readFileSync(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};const [o]=S.simplify(new Uint32Array(r('{d}/i')),new Float32Array(r('{d}/p')),3,{target * 3},1,['LockBorder']);fs.writeFileSync('{d}/o',Buffer.from(o.buffer,o.byteOffset,o.byteLength));")
        subprocess.run(['node', str(d / 's.mjs')], check=True); return np.fromfile(d / 'o', 'u4').reshape(-1, 3).astype(int)

def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.]])
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])

out, blob = {}, bytearray()
def put(a, t):
    a = np.asarray(a); a = np.round(a).astype(t) if t != 'u1' else np.clip(np.round(a), 0, 255).astype(t)
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.tobytes()); return [o, int(a.size), t]

def person(name):
    j, acc = load(name); nodes = j['nodes']; sk = j['skins'][0]; jn = [nodes[i]['name'] for i in sk['joints']]
    ibm = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); pos = {n: np.linalg.inv(ibm[k])[:3, 3] for k, n in enumerate(jn)}
    par = {}; [par.__setitem__(nodes[c]['name'], n['name']) for n in nodes for c in n.get('children', [])]
    # Ausgangshaltung: Arme hängen locker, Finger leicht gebeugt
    G = {}
    def glob(n):
        if n in G: return G[n]
        M = glob(par[n]) if par.get(n) in pos else np.eye(4); s = 1 if n.endswith('_l') else -1; R = np.eye(3)
        if n.startswith('upperarm'): R = rz(-s * math.radians(77))
        elif n.startswith('lowerarm'): R = rz(-s * math.radians(4)) 
        elif any(n.startswith(f) for f in ('index', 'middle', 'ring', 'pinky')) and 'leaf' not in n: R = rz(-s * math.radians(36))
        elif n.startswith('thumb'): R = rz(-s * math.radians(26))
        L = np.eye(4); L[:3, :3] = R; L[:3, 3] = pos[n] - R @ pos[n]; G[n] = M @ L; return G[n]
    mats = np.array([glob(n) for n in jn]); newpos = {n: (glob(n) @ np.append(pos[n], 1))[:3] for n in jn}
    def to(n):
        while n not in BONES:
            if n in ('spine_03', 'clavicle_l', 'clavicle_r'): return 2
            if n not in par or par[n] not in pos: return 0
            n = par[n]
        return BONES.index(n)
    mp = np.array([to(n) for n in jn])
    V, C, CN, TT, COL, SI, SW, REG = [], [], [], [], [], [], [], []; base = 0; NN = []
    for m in j['meshes']:
        p = m['primitives'][0]; at = p['attributes']; mat = p['material']; mn = j['materials'][mat]['name']
        kind = 1 if 'Eye' in mn else 2 if 'Hair' in mn else 0
        P0 = acc(at['POSITION']).astype(float); I = acc(p['indices']).reshape(-1, 3).astype(int); col = texcol(j, mat, acc(at['TEXCOORD_0']))
        J = acc(at['JOINTS_0']).astype(int); W = acc(at['WEIGHTS_0']).astype(float); W /= W.sum(1)[:, None]
        P0, I, (col, J, W) = weld(P0, I, col, J, W)
        S0 = smooth(P0, I, 14) if kind == 0 else P0
        def skin(Q): h = np.c_[Q, np.ones(len(Q))]; return sum(W[:, k, None] * np.einsum('nij,nj->ni', mats[J[:, k]], h)[:, :3] for k in range(4))
        P, S = skin(P0), skin(S0)
        w17 = np.zeros((len(P), 17)); [np.add.at(w17, (np.arange(len(P)), mp[J[:, k]]), W[:, k]) for k in range(4)]
        n0, n1 = normals(P, I), normals(S, I)
        if kind == 0:
            hd = w17[:, 4] + w17[:, 3] > 0.5; fh = hd[I].all(1)
            I = np.vstack([simplify(P, I[fh], 2600), simplify(P, I[~fh], 3600)])
        elif kind == 2: I = simplify(P, I, 220)
        else: I = simplify(P, I, 260)
        used = np.unique(I); mpv = np.full(len(P), -1); mpv[used] = np.arange(len(used)); I = mpv[I]
        P, S, n0, n1, col, w17 = (a[used] for a in (P, S, n0, n1, col, w17))
        o = np.argsort(-w17, 1)[:, :3]; w = np.take_along_axis(w17, o, 1); w /= w.sum(1)[:, None]; wi = np.round(w * 255); wi[:, 0] += 255 - wi.sum(1)
        V.append(P); C.append(S); NN.append(n0); CN.append(n1); COL.append(col); SI.append(o); SW.append(wi); REG.append(np.full(len(P), kind)); TT.append(I + base); base += len(P)
    V, C, NN, CN, COL, SI, SW, REG, TT = (np.concatenate(x) for x in (V, C, NN, CN, COL, SI, SW, REG, TT))
    print(name, len(V), 'Ecken', len(TT), 'Dreiecke')
    return {'n': len(V), 'pos': put(V * 10000, 'i2'), 'cloth': put(C * 10000, 'i2'), 'col': put(COL, 'u1'), 'si': put(np.c_[SI, np.zeros(len(SI))], 'u1'), 'sw': put(np.c_[SW, np.zeros(len(SW))], 'u1'), 'reg': put(REG, 'u1'), 'idx': put(TT, 'u2'),
            'bones': [[round(float(x), 4) for x in newpos[b]] for b in BONES]}

def hair(name, target):
    j, acc = load(name); sk = j['skins'][0]; k = [j['nodes'][i]['name'] for i in sk['joints']].index('Head')
    head = np.linalg.inv(acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)[k])[:3, 3]
    p = j['meshes'][0]['primitives'][0]; at = p['attributes']; P = acc(at['POSITION']).astype(float); I = acc(p['indices']).reshape(-1, 3).astype(int); col = texcol(j, p['material'], acc(at['TEXCOORD_0']))
    P, I, (col,) = weld(P, I, col); I = simplify(P, I, target); used = np.unique(I); mpv = np.full(len(P), -1); mpv[used] = np.arange(len(used)); I = mpv[I]; P = P[used]; col = col[used]
    g = col.mean(1); g = np.clip(150 + (g - g.mean()) * 2.2, 60, 255)
    print(name, len(P), len(I)); return {'n': len(P), 'pos': put((P - head) * 10000, 'i2'), 'nor': put(normals(P, I) * 127, 'i1'), 'col': put(g, 'u1'), 'idx': put(I, 'u2')}

out['m'] = person('mann'); out['f'] = person('frau')
for a, b, t in [('haar_kurz', 'kurz', 900), ('haar_buzz', 'buzz', 500), ('haar_dutt', 'dutt', 1300), ('haar_lang', 'lang', 1300), ('haar_bart', 'bart', 500)]: out['h_' + b] = hair(a, t)
out['par'] = PAR; head = json.dumps(out, separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4)
(root / 'models').mkdir(exist_ok=True); (root / 'models/mensch.bin').write_bytes(len(head).to_bytes(4, 'little') + head + blob); (root / 'models/LIZENZ-Quaternius.txt').write_text((SRC / 'LIZENZ-Quaternius.txt').read_text())
print('models/mensch.bin', 4 + len(head) + len(blob), 'Bytes')
