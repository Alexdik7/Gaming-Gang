"""Lesen und Schreiben von glTF 2.0 (JSON + Binaerblock) nur mit numpy. Rohdaten werden als reine Daten behandelt."""
import json, struct, os
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Gltf:
    def __init__(self, path):
        self.dir = os.path.dirname(path)
        if path.endswith('.glb'):
            b = open(path, 'rb').read()
            n = struct.unpack('<I', b[12:16])[0]
            self.j = json.loads(b[20:20 + n])
            o = 20 + n
            m = struct.unpack('<I', b[o:o + 4])[0]
            self.bufs = [b[o + 8:o + 8 + m]]
        else:
            self.j = json.load(open(path))
            self.bufs = [open(os.path.join(self.dir, x['uri']), 'rb').read() for x in self.j['buffers']]

    def acc(self, i):
        a = self.j['accessors'][i]
        bv = self.j['bufferViews'][a['bufferView']]
        dt = np.dtype(CT[a['componentType']]); nc = NC[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = bv.get('byteStride', 0)
        buf = self.bufs[bv['buffer']]
        if stride and stride != dt.itemsize * nc:
            raw = np.frombuffer(buf, np.uint8, count=stride * (a['count'] - 1) + dt.itemsize * nc, offset=off)
            idx = (np.arange(a['count'])[:, None] * stride + np.arange(dt.itemsize * nc)[None, :]).ravel()
            arr = np.frombuffer(raw[idx].tobytes(), dt)
        else:
            arr = np.frombuffer(buf, dt, count=a['count'] * nc, offset=off)
        arr = arr.reshape(a['count'], nc) if nc > 1 else arr.copy()
        if a.get('normalized'):
            arr = arr.astype(np.float32) / np.iinfo(dt).max
        return np.array(arr)

    def prim(self, mesh, k=0):
        """Liefert dict mit P, N, UV, J, W, I eines Primitivs (mesh = Index oder Name)."""
        if isinstance(mesh, str):
            mesh = [i for i, m in enumerate(self.j['meshes']) if m['name'] == mesh][0]
        p = self.j['meshes'][mesh]['primitives'][k]; a = p['attributes']
        d = {'P': self.acc(a['POSITION']).astype(np.float64), 'I': self.acc(p['indices']).astype(np.int64).reshape(-1, 3)}
        if 'NORMAL' in a: d['N'] = self.acc(a['NORMAL']).astype(np.float64)
        if 'TEXCOORD_0' in a: d['UV'] = self.acc(a['TEXCOORD_0']).astype(np.float64)
        if 'JOINTS_0' in a:
            J = self.acc(a['JOINTS_0']).astype(np.int64); W = self.acc(a['WEIGHTS_0']).astype(np.float64)
            names = self.joint_names()
            d['J'] = J; d['W'] = W / np.maximum(W.sum(1, keepdims=True), 1e-9); d['names'] = names
        return d

    def joint_names(self, skin=0):
        return [self.j['nodes'][i]['name'] for i in self.j['skins'][skin]['joints']]

    def skeleton(self, skin=0):
        """Namen, Eltern-Index (in Gelenkliste, -1 = Wurzel), lokale T/R (xyzw) in Ruhe."""
        nodes = self.j['nodes']; joints = self.j['skins'][skin]['joints']
        par = {}
        for i, n in enumerate(nodes):
            for c in n.get('children', []): par[c] = i
        idx = {n: k for k, n in enumerate(joints)}
        P = [idx.get(par.get(n, -1), -1) for n in joints]
        T = np.array([nodes[n].get('translation', [0, 0, 0]) for n in joints], np.float64)
        R = np.array([nodes[n].get('rotation', [0, 0, 0, 1]) for n in joints], np.float64)
        return [nodes[n]['name'] for n in joints], P, T, R, joints


def qmul(a, b):
    ax, ay, az, aw = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    bx, by, bz, bw = b[..., 0], b[..., 1], b[..., 2], b[..., 3]
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
                     aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)


def qinv(a):
    return a * np.array([-1, -1, -1, 1.0])


def qrot(q, v):
    qv = np.concatenate([v, np.zeros(v.shape[:-1] + (1,))], -1)
    return qmul(qmul(q, qv), qinv(q))[..., :3]


def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def fk(P, T, R):
    """Weltlage (Position, Drehung) je Gelenk. T (n,3), R (n,4) oder mit fuehrender Bildachse (f,n,..)."""
    n = len(P); WP = [None] * n; WR = [None] * n
    order = sorted(range(n), key=lambda i: depth(P, i))
    for i in order:
        if P[i] < 0: WP[i] = T[..., i, :]; WR[i] = R[..., i, :]
        else:
            WR[i] = qmul(WR[P[i]], R[..., i, :]); WP[i] = WP[P[i]] + qrot(WR[P[i]], T[..., i, :])
    return np.stack(WP, -2), np.stack(WR, -2)


def depth(P, i):
    d = 0
    while P[i] >= 0: i = P[i]; d += 1
    return d


class Writer:
    """Baut eine .glb auf: Zugriffe anhaengen, am Ende schreiben."""
    def __init__(self):
        self.bin = bytearray(); self.j = {'asset': {'version': '2.0', 'generator': 'grauhaven tools/figuren'}, 'accessors': [], 'bufferViews': [],
                                          'nodes': [], 'scenes': [{'nodes': []}], 'scene': 0}

    def view(self, data, target=None):
        while len(self.bin) % 4: self.bin.append(0)
        v = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)}
        if target: v['target'] = target
        self.bin += data; self.j['bufferViews'].append(v)
        return len(self.j['bufferViews']) - 1

    def acc(self, arr, typ, ct, normalized=False, minmax=False, target=None):
        arr = np.ascontiguousarray(arr, CT[ct])
        if target == 34962 and arr.ndim == 2 and (arr.shape[1] * arr.itemsize) % 4:
            pad = 4 - (arr.shape[1] * arr.itemsize) % 4
            raw = np.zeros((arr.shape[0], arr.shape[1] * arr.itemsize + pad), np.uint8)
            raw[:, :arr.shape[1] * arr.itemsize] = arr.view(np.uint8).reshape(arr.shape[0], -1)
            bv = self.view(raw.tobytes(), target); self.j['bufferViews'][bv]['byteStride'] = raw.shape[1]
        else:
            bv = self.view(arr.tobytes(), target)
        a = {'bufferView': bv, 'componentType': ct, 'count': int(arr.shape[0]), 'type': typ}
        if normalized: a['normalized'] = True
        if minmax:
            a['min'] = np.atleast_1d(arr.min(0)).astype(float).tolist(); a['max'] = np.atleast_1d(arr.max(0)).astype(float).tolist()
        self.j['accessors'].append(a)
        return len(self.j['accessors']) - 1

    def image(self, data, mime):
        bv = self.view(data)
        self.j.setdefault('images', []).append({'bufferView': bv, 'mimeType': mime})
        i = len(self.j['images']) - 1
        self.j.setdefault('samplers', [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}])
        if mime == 'image/webp':
            self.j.setdefault('extensionsUsed', ['EXT_texture_webp']); self.j.setdefault('extensionsRequired', ['EXT_texture_webp'])
            self.j.setdefault('textures', []).append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}})
        else:
            self.j.setdefault('textures', []).append({'sampler': 0, 'source': i})
        return len(self.j['textures']) - 1

    def save(self, path):
        while len(self.bin) % 4: self.bin.append(0)
        self.j['buffers'] = [{'byteLength': len(self.bin)}]
        js = json.dumps(self.j, separators=(',', ':')).encode()
        while len(js) % 4: js += b' '
        with open(path, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(self.bin)))
            f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
            f.write(struct.pack('<II', len(self.bin), 0x004E4942)); f.write(self.bin)
        return 28 + len(js) + len(self.bin)
