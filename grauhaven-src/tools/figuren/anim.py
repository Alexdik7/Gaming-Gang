"""Animationen: Clips aus UAL1/UAL2 auf die Ruhehaltung der Basisfigur umrechnen und als anim.glb (nur Skelett + Clips) schreiben.
Verfahren (Welt-Delta, entspricht der aufrechtesten Variante aus FIGUREN-QUELLEN): Weltdrehung der Quelle relativ zu ihrer Ruhe
wird auf die Ruhe-Weltdrehung des Ziels gesetzt; daraus lokale Drehungen. Becken-Lage = Ruhe + (Quelle - Quellruhe) * Massstab."""
import numpy as np
from gltfio import Gltf, Writer, fk, qmul, qinv

# Name im Spiel, Quelle, Clipname, Schleife
CLIPS = [
    ('Idle_Loop', 1, 'Idle_Loop', 1), ('Walk_Loop', 1, 'Walk_Loop', 1), ('Jog_Fwd_Loop', 1, 'Jog_Fwd_Loop', 1),
    ('Sprint_Loop', 1, 'Sprint_Loop', 1), ('Walk_Carry_Loop', 2, 'Walk_Carry_Loop', 1), ('PickUp_Table', 1, 'PickUp_Table', 0),
    ('Interact', 1, 'Interact', 0), ('Idle_Talking_Loop', 1, 'Idle_Talking_Loop', 1), ('Idle_TalkingPhone_Loop', 2, 'Idle_TalkingPhone_Loop', 1),
    ('Yes', 2, 'Yes', 0), ('Idle_No_Loop', 2, 'Idle_No_Loop', 1), ('Idle_FoldArms_Loop', 2, 'Idle_FoldArms_Loop', 1),
    ('Farm_Harvest', 2, 'Farm_Harvest', 0), ('Farm_Watering', 2, 'Farm_Watering', 0), ('Farm_PlantSeed', 2, 'Farm_PlantSeed', 0),
    ('Sitting_Enter', 1, 'Sitting_Enter', 0), ('Sitting_Idle_Loop', 1, 'Sitting_Idle_Loop', 1), ('Sitting_Exit', 1, 'Sitting_Exit', 0),
    ('Sitting_Talking_Loop', 1, 'Sitting_Talking_Loop', 1), ('LayToIdle', 2, 'LayToIdle', 0), ('Chest_Open', 2, 'Chest_Open', 0),
    ('Consume', 2, 'Consume', 0), ('Idle_Rail_Loop', 2, 'Idle_Rail_Loop', 1), ('Push_Loop', 1, 'Push_Loop', 1),
]


STAND = {'Idle_Loop', 'Idle_Talking_Loop', 'Idle_TalkingPhone_Loop', 'Yes', 'Idle_No_Loop', 'Idle_FoldArms_Loop', 'Interact', 'PickUp_Table',
         'Farm_Harvest', 'Farm_Watering', 'Farm_PlantSeed', 'Chest_Open', 'Consume', 'Idle_Rail_Loop'}
STAND_K = 0.72   # Anteil, um den die breite, versetzte Standhaltung der Quelle zur geraden Ruhehaltung gezogen wird
FINGER_MAX = np.radians(26)   # Fingerbeugung je Glied begrenzen (Quelle ballt Faeuste)


def qslerp(a, b, t):
    d = (a * b).sum(-1, keepdims=True); b = np.where(d < 0, -b, b); d = np.abs(d).clip(0, 1)
    th = np.arccos(d); sn = np.sin(th); t = np.broadcast_to(np.asarray(t, float), d.shape) if np.ndim(t) else t
    w0 = np.where(sn < 1e-5, 1 - t, np.sin((1 - t) * th) / np.maximum(sn, 1e-9)); w1 = np.where(sn < 1e-5, t, np.sin(t * th) / np.maximum(sn, 1e-9))
    q = a * w0 + b * w1; return q / np.linalg.norm(q, axis=-1, keepdims=True)


def qmean(q):
    q = q * np.where((q * q[:1]).sum(-1, keepdims=True) < 0, -1.0, 1.0); m = q.sum(0); return m / np.linalg.norm(m)


def build(Q, names, par, restT, restR, out):
    """names/par/restT/restR: Zielskelett (Mann, Ruhe). Schreibt out, liefert Liste (Name, Dauer, Schleife, Bilder)."""
    src = {1: Gltf(Q + '/anim1/UAL1.glb'), 2: Gltf(Q + '/anim2/UAL2.glb')}
    _, tWR = fk(par, restT, restR)
    w = Writer()
    for i, n in enumerate(names):
        nd = {'name': n, 'translation': restT[i].tolist(), 'rotation': restR[i].tolist()}
        ch = [k for k in range(len(names)) if par[k] == i]
        if ch: nd['children'] = ch
        w.j['nodes'].append(nd)
    w.j['nodes'].append({'name': 'Armature', 'children': [0]}); w.j['scenes'][0]['nodes'] = [len(names)]
    w.j['animations'] = []; info = []
    keep = [i for i, n in enumerate(names) if 'leaf' not in n and n != 'root']
    for name, s, cn, loop in CLIPS:
        g = src[s]; sn, sp, sT, sR, sj = g.skeleton(); assert sn == names
        _, sWR0 = fk(sp, sT, sR)
        a = [x for x in g.j['animations'] if x['name'] == cn][0]
        node2j = {n: k for k, n in enumerate(sj)}
        times = None; rot = {}; pel = None
        for c in a['channels']:
            smp = a['samplers'][c['sampler']]; k = node2j.get(c['target']['node'])
            if k is None: continue
            if c['target']['path'] == 'rotation':
                t = g.acc(smp['input']); v = g.acc(smp['output']).astype(np.float64)
                if times is None or len(t) > len(times): times = t
                rot[k] = (t, v)
            elif c['target']['path'] == 'translation' and names[k] == 'pelvis':
                pel = (g.acc(smp['input']), g.acc(smp['output']).astype(np.float64))
        f = len(times); R = np.repeat(sR[None], f, 0)
        for k, (t, v) in rot.items():
            if len(t) == f: R[:, k] = v
            else:
                for c in range(4): R[:, k, c] = np.interp(times, t, v[:, c])
        R /= np.linalg.norm(R, axis=-1, keepdims=True)
        _, sWR = fk(sp, np.repeat(sT[None], f, 0), R)
        D = qmul(sWR, qinv(sWR0)[None]); tW = qmul(D, tWR[None])
        zivil = name in STAND
        if zivil:  # Stand: mittlere Bein-/Beckenhaltung zur Ruhe ziehen, Bewegung um das Mittel behalten
            for i, n in enumerate(names):
                if n == 'pelvis' or n.startswith(('thigh', 'calf', 'foot', 'ball')):
                    M = qmean(tW[:, i]); Dk = qmul(tW[:, i], qinv(M)[None]); tW[:, i] = qmul(Dk, qslerp(M, tWR[i], STAND_K)[None])
        L = np.zeros_like(tW)
        for i in range(len(names)):
            L[:, i] = tW[:, i] if par[i] < 0 else qmul(qinv(tW[:, par[i]]), tW[:, i])
        L /= np.linalg.norm(L, axis=-1, keepdims=True)
        for i, n in enumerate(names):  # Faeuste oeffnen: Beugung gegen die Ruhe begrenzen
            if n.startswith(('index', 'middle', 'ring', 'pinky', 'thumb')) and 'leaf' not in n:
                d = np.abs((L[:, i] * restR[i]).sum(-1)).clip(0, 1); an = 2 * np.arccos(d); gr = FINGER_MAX * (0.6 if n.startswith('thumb') else 1.0)
                L[:, i] = qslerp(np.repeat(restR[i][None], f, 0), L[:, i], np.minimum(1, gr / np.maximum(an, 1e-6))[:, None])
        for i in range(len(names)):  # Vorzeichen stetig halten
            d = (L[1:, i] * L[:-1, i]).sum(-1); sg = np.cumprod(np.where(d < 0, -1.0, 1.0)); L[1:, i] *= sg[:, None]
            if L[0, i, 3] < 0 and i >= 0: L[:, i] *= -1
        times = (times - times[0]).astype(np.float32)
        ti = w.acc(times, 'SCALAR', 5126, minmax=True)
        an = {'name': name, 'channels': [], 'samplers': [], 'extras': {'schleife': bool(loop)}}
        for i in keep:
            q = np.round(L[:, i] * 32767).astype(np.int16)
            an['samplers'].append({'input': ti, 'output': w.acc(q, 'VEC4', 5122, normalized=True), 'interpolation': 'LINEAR'})
            an['channels'].append({'sampler': len(an['samplers']) - 1, 'target': {'node': i, 'path': 'rotation'}})
        if pel is not None:
            ip = names.index('pelvis'); k = restT[ip, 2] / sT[ip, 2]
            v = np.stack([np.interp(times + pel[0][0], pel[0], pel[1][:, c]) for c in range(3)], 1)
            if zivil: v = v - (v.mean(0) - sT[ip]) * np.array([0.9, 0.9, STAND_K * 0.8])   # Becken zurueck ueber die Fuesse und hoch
            v = restT[ip][None] + (v - sT[ip][None]) * k
            an['samplers'].append({'input': ti, 'output': w.acc(v.astype(np.float32), 'VEC3', 5126), 'interpolation': 'LINEAR'})
            an['channels'].append({'sampler': len(an['samplers']) - 1, 'target': {'node': ip, 'path': 'translation'}})
        w.j['animations'].append(an); info.append((name, float(times[-1]), bool(loop), f, 'UAL%d' % s))
    w.j['nodes'][len(names)]['extras'] = {'beckenHoehe': float(restT[names.index('pelvis'), 2])}
    size = w.save(out)
    return info, size
