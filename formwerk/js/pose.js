// Technik-Check: Auswertung der Körperpunkte (ohne DOM, ohne Kamera).
// Eingabe sind die 33 Punkte von MediaPipe Pose je Bild: { x, y, visibility } mit x/y 0…1 im Bild (y nach unten).
// Feste Regeln je Bewegungsart – keine Diagnose, nur Hinweise zu klar messbaren Winkeln.

const L = { sh: 11, el: 13, wr: 15, hip: 23, kn: 25, an: 27 }; // linke Seite, rechte = +1
const SQUAT = ['kniebeuge_kg', 'sumo_kniebeuge', 'band_kniebeuge', 'goblet', 'kniebeuge_kh', 'kb_sumo', 'kniebeuge', 'frontkniebeuge'];
const PUSH = ['liegestuetz', 'knie_liegestuetz', 'erhoehte_liegestuetz', 'weite_liegestuetz', 'decline_liegestuetz'];
/** Bewegungsart für den Technik-Check oder '' (Übung wird noch nicht unterstützt). */
export const kindOf = (e) => !e ? '' : SQUAT.includes(e.id) ? 'squat' : PUSH.includes(e.id) ? 'push' : '';

/** Winkel am Punkt b (Grad), asp = Breite/Höhe des Bildes. */
export function ang(a, b, c, asp = 1) {
  const ux = (a.x - b.x) * asp, uy = a.y - b.y, vx = (c.x - b.x) * asp, vy = c.y - b.y;
  const d = Math.hypot(ux, uy) * Math.hypot(vx, vy); if (!d) return 180;
  return Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / d))) * 180 / Math.PI;
}
const vis = (p) => p ? (p.visibility == null ? 1 : p.visibility) : 0;
/** Besser sichtbare Körperseite: Punkte als { sh, el, wr, hip, kn, an } und die schwächste Sichtbarkeit. */
export function sidePts(lm, keep) {
  const get = (o) => Object.fromEntries(Object.entries(L).map(([k, i]) => [k, lm[i + o]]));
  const a = get(0), b = get(1), sum = (s) => Object.values(s).reduce((n, p) => n + vis(p), 0), sa = sum(a), sb = sum(b);
  // bei der einmal gewählten Seite bleiben, solange die andere nicht klar besser ist (sonst springt das Signal)
  const o = keep === 0 ? (sb > sa * 1.25 ? 1 : 0) : keep === 1 ? (sa > sb * 1.25 ? 0 : 1) : sa >= sb ? 0 : 1;
  const r = o ? b : a; r._o = o; return r;
}
const cl = (v) => Math.max(0, Math.min(1, v)), VMIN = 0.3;
/** Wirklich im Bild? MediaPipe schätzt auch Punkte außerhalb des Bildes und gibt ihnen teils hohe Sichtbarkeit – deshalb zählt die Lage mit. */
const seen = (p) => (p && p.x > -0.02 && p.x < 1.02 && p.y > -0.02 && p.y < 1.02 ? vis(p) : 0);
const ang3 = (a, b, c) => { const u = [a.x - b.x, a.y - b.y, a.z - b.z], v = [c.x - b.x, c.y - b.y, c.z - b.z], d = Math.hypot(...u) * Math.hypot(...v); return d ? Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / d))) * 180 / Math.PI : 180; };
/** Gelenkwinkel aus Bild (2D) und Raum (3D, MediaPipe-Weltpunkte q): je schräger die Kamera steht (k3 → 1), desto mehr zählt der Raumwinkel. */
const joint = (p, q, n, a, k3) => { const d2 = ang(p[n[0]], p[n[1]], p[n[2]], a); return q ? d2 + (ang3(q[n[0]], q[n[1]], q[n[2]]) - d2) * k3 : d2; };

export const TEXT = {
  depth: ['Tiefe', 'Geh tiefer', 'Tiefer'], lock: ['Oben ganz strecken', 'Oben ganz strecken', 'Ganz strecken'],
  lean: ['Oberkörper', 'Brust aufrichten, Oberkörper nicht so weit vorkippen', 'Brust hoch'],
  sag: ['Körperlinie', 'Hüfte hängt durch – Bauch und Po anspannen', 'Hüfte hoch'], pike: ['Körperlinie', 'Hüfte zu hoch – Körper in eine Linie bringen', 'Hüfte runter'],
  fast: ['Tempo', 'Langsamer und kontrollierter ablassen', 'Langsamer'],
};
const KINDS = {
  squat: {
    name: 'Kniebeuge', view: 'Stell das Handy seitlich oder schräg auf. Am besten ist der ganze Körper im Bild – es geht auch ohne Füße.', miss: 'Schultern und Hüfte müssen im Bild sein',
    // Wie viel ist zu sehen? 0 = alles, 1 = Füße fehlen, 2 = auch die Knie fehlen, −1 = zu wenig
    mode: (p) => seen(p.sh) >= VMIN && seen(p.hip) >= VMIN ? (seen(p.kn) >= VMIN ? (seen(p.an) >= 0.45 ? 0 : 1) : 2) : -1,
    // Leitwinkel: Kniewinkel; ohne Füße aus der Neigung des Oberschenkels, ohne Knie aus dem Absinken der Schulter geschätzt
    sig: (p, a, T, q, k3) => {
      const wA = cl((seen(p.an) - VMIN) / 0.3), wK = cl((seen(p.kn) - VMIN) / 0.3), knee = joint(p, q, ['hip', 'kn', 'an'], a, k3);
      // Füße nicht im Bild: der Raumwinkel bleibt brauchbar; ohne ihn die Neigung des Oberschenkels
      const pT = q ? ang3(q.hip, q.kn, q.an) : 180 - ang({ x: p.kn.x, y: p.kn.y - 1 }, p.kn, p.hip, a) * 1.15;
      const len = Math.hypot((p.sh.x - p.hip.x) * a, p.sh.y - p.hip.y); T.len = Math.max(T.len || 0, len); T.y0 = T.y0 == null ? p.sh.y : Math.min(T.y0 + 0.0004, p.sh.y);
      const pS = 175 - 105 * Math.max(0, (p.sh.y - T.y0) / (T.len || 1));
      return wK * (wA * knee + (1 - wA) * pT) + (1 - wK) * pS;
    }, down: 125,
    ok: (p, a) => Math.abs(p.sh.y - p.hip.y) > Math.abs(p.sh.x - p.hip.x) * a * 0.7 ? '' : 'Stell dich aufrecht hin',
    // Messwerte am tiefsten Punkt
    at: (p, a) => ({ lean: Math.round(ang({ x: p.hip.x, y: p.hip.y - 1 }, p.hip, p.sh, a)) }),
    faults: (r) => [r.mode < 2 && r.min > 108 + 6 * r.mode && 'depth', r.lean > 60 && 'lean', r.mode < 2 && r.top < 145 && 'lock', r.dur < 0.7 && 'fast'].filter(Boolean),
    crit: [['depth', 'Tief genug (Oberschenkel etwa waagerecht)'], ['lean', 'Oberkörper bleibt aufrecht'], ['lock', 'Oben ganz gestreckt'], ['fast', 'Ruhiges Tempo']],
  },
  push: {
    name: 'Liegestütz', view: 'Stell das Handy seitlich oder schräg auf den Boden. Arme, Schultern und Hüfte müssen im Bild sein.', miss: 'Arme, Schultern und Hüfte müssen im Bild sein',
    mode: (p) => ['sh', 'el', 'wr', 'hip'].every((n) => seen(p[n]) >= VMIN) ? (seen(p.kn) >= VMIN ? 0 : 1) : -1,
    sig: (p, a, T, q, k3) => joint(p, q, ['sh', 'el', 'wr'], a, k3), down: 120,
    ok: (p, a) => Math.abs(p.sh.x - p.hip.x) * a > Math.abs(p.sh.y - p.hip.y) * 0.8 || Math.abs(p.sh.y - p.hip.y) < 0.22 ? '' : 'Geh in die Liegestütz-Position',
    at: (p, a) => {
      const end = vis(p.an) > 0.5 ? p.an : p.kn, line = ang(p.sh, p.hip, end, a);
      // Hüfte unter der Linie Schulter–Fuß (y nach unten größer) = hängt durch
      const t = (p.hip.x - p.sh.x) / ((end.x - p.sh.x) || 1e-6), yl = p.sh.y + (end.y - p.sh.y) * t;
      return { line: Math.round(line), sagging: p.hip.y > yl ? 1 : 0 };
    },
    faults: (r) => [r.min > 105 && 'depth', r.mode < 1 && r.line < 158 && (r.sagging ? 'sag' : 'pike'), r.top < 142 && 'lock', r.dur < 0.6 && 'fast'].filter(Boolean),
    crit: [['depth', 'Tief genug (Ellbogen etwa 90°)'], ['sag', 'Körper bleibt eine Linie'], ['lock', 'Oben ganz gestreckt'], ['fast', 'Ruhiges Tempo']],
  },
};
export const kindInfo = (k) => KINDS[k];

/** Verfolgt einen Satz: push(lm, t, asp) je Bild → { ready, hint, reps, rep? } ; summary() am Ende. */
export class Tracker {
  constructor(kind) { this.k = KINDS[kind]; this.kind = kind; this.reps = []; this.ph = 'up'; this.s = null; this.cur = null; this.top = 0; this.lost = 0; this.sd = null; this.tOk = -9; this.rough = 0; }
  /** lm = Bildpunkte, w = MediaPipe-Weltpunkte (3D, optional) */
  push(lm, t, asp = 1, w = null) {
    const K = this.k, p = lm && sidePts(lm, this.sd), md = p ? K.mode(p) : -1;
    // Kurze Aussetzer (verdeckt, unscharf, kurz aus dem Bild) überbrücken: bis 1,2 s gilt der letzte Stand weiter
    if (md < 0) { if (t - this.tOk < 1.2) return { ready: true, hold: true, hint: '', reps: this.reps.length, sig: this.s, bottom: this.ph === 'down' }; this.lost++; return { ready: false, hint: K.miss, reps: this.reps.length }; }
    // Ausgangshaltung nur einmal prüfen – danach nie wieder blockieren (wer sich beim Absenken vorbeugt, soll trotzdem gezählt werden)
    if (!this.was) { const bad = K.ok(p, asp); if (bad) return { ready: false, hint: bad, reps: 0 }; this.was = true; }
    this.lost = 0; this.sd = p._o; this.tOk = t; this.rough = Math.max(this.rough, md); if (this.cur) this.cur.mode = Math.max(this.cur.mode || 0, md);
    // Wie schräg steht die Kamera? Schulterbreite im Bild gegen die Rumpflänge: 0 = genau seitlich, 1 = deutlich schräg oder von vorn
    const q = w ? Object.fromEntries(Object.entries(L).map(([k, i]) => [k, w[i + p._o]])) : null, ls = lm[L.sh], rs = lm[L.sh + 1];
    const k3 = q && ls && rs ? cl((Math.abs(ls.x - rs.x) * asp / (Math.hypot((p.sh.x - p.hip.x) * asp, p.sh.y - p.hip.y) || 1) - 0.2) / 0.3) : 0;
    // Ausreißer einzelner Bilder dämpfen: Mittelwert der letzten drei ohne den extremsten
    // (nur bei flüssiger Bildfolge – auf langsamen Geräten würde das die Bewegung verschlucken)
    const r0 = K.sig(p, asp, this, q, k3), h = this.hist = [...(this.hist || []), [r0, t]].slice(-3), raw = h.length < 3 || t - h[0][1] > 0.25 ? r0 : h.map((x) => x[0]).sort((x, y) => x - y)[1];
    const dt = this.tp == null ? 0 : t - this.tp, al = dt > 0 ? 1 - Math.exp(-dt / 0.09) : 0.5; this.tp = t; this.s = this.s == null ? raw : this.s + (raw - this.s) * al; const s = this.s;
    let rep = null;
    if (this.ph === 'up') {
      this.top = Math.max(this.top, s);
      if (s < this.top - 25 && s < K.down + 25) { this.ph = 'down'; this.cur = { t0: t, min: s, top0: this.top, m: K.at(p, asp), tMin: t, mode: md }; }
    } else if (this.ph === 'down') {
      const c = this.cur;
      if (s < c.min) { c.min = s; c.m = K.at(p, asp); c.tMin = t; }
      if (s > c.min + Math.max(18, (c.top0 - c.min) * 0.6)) { this.ph = 'rise'; c.peak = s; c.tPeak = t; }
    } else {
      // Hochkommen verfolgen, bis der Winkel 0,4 s nicht mehr steigt oder es wieder abwärts geht
      const c = this.cur;
      if (s > c.peak) { c.peak = s; c.tPeak = t; }
      if (t - c.tPeak > 0.4 || s < c.peak - 12) {
        const r = { n: this.reps.length + 1, min: Math.round(c.min), top: Math.round(c.peak), dur: +(c.tPeak - c.t0).toFixed(2), tMin: c.tMin, mode: c.mode || 0, ...c.m };
        // nur echte Wiederholungen zählen: ein kleines Wippen (weniger als 40° Weg) ist keine
        if (c.top0 - c.min >= 40) { r.faults = K.faults(r); this.reps.push(r); rep = r; }
        this.ph = 'up'; this.cur = null; this.top = c.peak;
      }
    }
    return { ready: true, hint: '', reps: this.reps.length, rep, sig: s, bottom: this.ph === 'down' };
  }
  summary() {
    // eine Wiederholung, die beim Beenden gerade oben ankommt, zählt noch mit
    if (this.ph === 'rise' && this.cur) { const c = this.cur, r = { n: this.reps.length + 1, min: Math.round(c.min), top: Math.round(c.peak), dur: +(c.tPeak - c.t0).toFixed(2), tMin: c.tMin, mode: c.mode || 0, ...c.m }; r.faults = this.k.faults(r); this.reps.push(r); this.ph = 'up'; this.cur = null; }
    const K = this.k, n = this.reps.length, cnt = {};
    for (const r of this.reps) for (const f of r.faults) cnt[f] = (cnt[f] || 0) + 1;
    const crit = K.crit.map(([key, label]) => { const keys = key === 'sag' ? ['sag', 'pike'] : [key], bad = keys.reduce((a, k) => a + (cnt[k] || 0), 0); return { key, label, bad, ok: n > 0 && bad <= Math.floor(n / 4) }; });
    const tips = Object.entries(cnt).filter(([, c]) => c > Math.floor(n / 4)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => ({ key: k, text: TEXT[k][1], n: c }));
    const worst = this.reps.slice().sort((a, b) => b.faults.length - a.faults.length || b.min - a.min)[0] || null;
    return { kind: this.kind, name: K.name, rough: this.rough, reps: n, crit, tips, worst, score: n ? Math.round(crit.filter((c) => c.ok).length / crit.length * 100) : 0, list: this.reps };
  }
}

/** Künstliche Körperpunkte für Tests: tiefe 0…1 (0 = oben), opt verändert die Haltung. */
export function fake(kind, d, opt = {}) {
  const lm = [...Array(33)].map(() => ({ x: 0.5, y: 0.5, visibility: 0.1 })), set = (k, x, y) => { lm[L[k]] = { x, y, visibility: 0.95 }; };
  const rad = (g) => g * Math.PI / 180;
  if (kind === 'squat') {
    const kn = 178 - d * (opt.depth ?? 95), an = { x: 0.5, y: 0.9 }, sh = 0.22, th = 0.22, tr = 0.26;
    const a1 = rad((180 - kn) * 0.45), knee = { x: an.x + Math.sin(a1) * sh, y: an.y - Math.cos(a1) * sh };
    const a2 = a1 - rad(180 - kn), hip = { x: knee.x + Math.sin(a2) * th, y: knee.y - Math.cos(a2) * th };
    const le = rad(d * (opt.lean ?? 35)), s = { x: hip.x + Math.sin(le) * tr, y: hip.y - Math.cos(le) * tr };
    set('an', an.x, an.y); if (opt.cut) lm[L.an] = { x: an.x, y: 1.1, visibility: 0.6 }; set('kn', knee.x, knee.y); set('hip', hip.x, hip.y); set('sh', s.x, s.y); set('el', s.x + 0.05, s.y + 0.1); set('wr', s.x + 0.12, s.y + 0.05);
  } else {
    const el = (opt.top ?? 172) - d * (opt.depth ?? 90), ua = 0.12, fa = 0.12, wr = { x: 0.3, y: 0.85 };
    const h = Math.sqrt(Math.max(0, ua * ua + fa * fa - 2 * ua * fa * Math.cos(rad(el)))), s = { x: 0.3, y: wr.y - h }, an = { x: 0.85, y: 0.84 };
    const mid = { x: (s.x + an.x) / 2, y: (s.y + an.y) / 2 + (opt.sag ?? 0) * d };
    set('wr', wr.x, wr.y); set('sh', s.x, s.y); set('an', an.x, an.y); set('hip', mid.x, mid.y); set('kn', (mid.x + an.x) / 2, (mid.y + an.y) / 2);
    // Ellbogen so, dass der Winkel stimmt: auf der Mittelsenkrechten von Schulter–Hand
    const off = Math.sqrt(Math.max(0, ua * ua - (h / 2) * (h / 2))); set('el', s.x + off, s.y + h / 2);
  }
  return lm;
}
