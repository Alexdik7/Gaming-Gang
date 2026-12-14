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
export function sidePts(lm) {
  const get = (o) => Object.fromEntries(Object.entries(L).map(([k, i]) => [k, lm[i + o]]));
  const a = get(0), b = get(1), sum = (s) => Object.values(s).reduce((n, p) => n + vis(p), 0);
  return sum(a) >= sum(b) ? a : b;
}

export const TEXT = {
  depth: ['Tiefe', 'Geh tiefer', 'Tiefer'], lock: ['Oben ganz strecken', 'Oben ganz strecken', 'Ganz strecken'],
  lean: ['Oberkörper', 'Brust aufrichten, Oberkörper nicht so weit vorkippen', 'Brust hoch'],
  sag: ['Körperlinie', 'Hüfte hängt durch – Bauch und Po anspannen', 'Hüfte hoch'], pike: ['Körperlinie', 'Hüfte zu hoch – Körper in eine Linie bringen', 'Hüfte runter'],
  fast: ['Tempo', 'Langsamer und kontrollierter ablassen', 'Langsamer'],
};
const KINDS = {
  squat: {
    name: 'Kniebeuge', view: 'Stell das Handy seitlich auf, ganzer Körper im Bild.', need: ['sh', 'hip', 'kn', 'an'],
    sig: (p, a) => ang(p.hip, p.kn, p.an, a), down: 125,
    ok: (p, a) => Math.abs(p.sh.y - p.an.y) > Math.abs(p.sh.x - p.an.x) * a * 1.2 ? '' : 'Stell dich aufrecht hin',
    // Messwerte am tiefsten Punkt
    at: (p, a) => ({ lean: Math.round(ang({ x: p.hip.x, y: p.hip.y - 1 }, p.hip, p.sh, a)) }),
    faults: (r) => [r.min > 108 && 'depth', r.lean > 58 && 'lean', r.top < 158 && 'lock', r.dur < 0.7 && 'fast'].filter(Boolean),
    crit: [['depth', 'Tief genug (Oberschenkel etwa waagerecht)'], ['lean', 'Oberkörper bleibt aufrecht'], ['lock', 'Oben ganz gestreckt'], ['fast', 'Ruhiges Tempo']],
  },
  push: {
    name: 'Liegestütz', view: 'Stell das Handy seitlich auf den Boden, ganzer Körper im Bild.', need: ['sh', 'el', 'wr', 'hip', 'kn'],
    sig: (p, a) => ang(p.sh, p.el, p.wr, a), down: 120,
    ok: (p, a) => Math.abs(p.sh.x - p.kn.x) * a > Math.abs(p.sh.y - p.kn.y) * 1.2 ? '' : 'Geh in die Liegestütz-Position',
    at: (p, a) => {
      const end = vis(p.an) > 0.5 ? p.an : p.kn, line = ang(p.sh, p.hip, end, a);
      // Hüfte unter der Linie Schulter–Fuß (y nach unten größer) = hängt durch
      const t = (p.hip.x - p.sh.x) / ((end.x - p.sh.x) || 1e-6), yl = p.sh.y + (end.y - p.sh.y) * t;
      return { line: Math.round(line), sagging: p.hip.y > yl ? 1 : 0 };
    },
    faults: (r) => [r.min > 105 && 'depth', r.line < 160 && (r.sagging ? 'sag' : 'pike'), r.top < 152 && 'lock', r.dur < 0.6 && 'fast'].filter(Boolean),
    crit: [['depth', 'Tief genug (Ellbogen etwa 90°)'], ['sag', 'Körper bleibt eine Linie'], ['lock', 'Oben ganz gestreckt'], ['fast', 'Ruhiges Tempo']],
  },
};
export const kindInfo = (k) => KINDS[k];

/** Verfolgt einen Satz: push(lm, t, asp) je Bild → { ready, hint, reps, rep? } ; summary() am Ende. */
export class Tracker {
  constructor(kind) { this.k = KINDS[kind]; this.kind = kind; this.reps = []; this.ph = 'up'; this.s = null; this.cur = null; this.top = 0; this.lost = 0; }
  push(lm, t, asp = 1) {
    const K = this.k, p = lm && sidePts(lm);
    if (!p || K.need.some((n) => vis(p[n]) < 0.45)) { this.lost++; return { ready: false, hint: 'Ganzer Körper muss im Bild sein', reps: this.reps.length }; }
    const bad = this.ph === 'up' && !this.cur ? K.ok(p, asp) : '';
    if (bad && !this.reps.length) return { ready: false, hint: bad, reps: 0 };
    this.lost = 0;
    const raw = K.sig(p, asp); this.s = this.s == null ? raw : this.s + (raw - this.s) * 0.5; const s = this.s;
    let rep = null;
    if (this.ph === 'up') {
      this.top = Math.max(this.top, s);
      if (s < this.top - 25 && s < K.down + 25) { this.ph = 'down'; this.cur = { t0: t, min: s, top0: this.top, m: K.at(p, asp), tMin: t }; }
    } else if (this.ph === 'down') {
      const c = this.cur;
      if (s < c.min) { c.min = s; c.m = K.at(p, asp); c.tMin = t; }
      if (s > c.min + Math.max(18, (c.top0 - c.min) * 0.6)) { this.ph = 'rise'; c.peak = s; c.tPeak = t; }
    } else {
      // Hochkommen verfolgen, bis der Winkel 0,4 s nicht mehr steigt oder es wieder abwärts geht
      const c = this.cur;
      if (s > c.peak) { c.peak = s; c.tPeak = t; }
      if (t - c.tPeak > 0.4 || s < c.peak - 12) {
        const r = { n: this.reps.length + 1, min: Math.round(c.min), top: Math.round(c.peak), dur: +(c.tPeak - c.t0).toFixed(2), tMin: c.tMin, ...c.m };
        r.faults = K.faults(r); this.reps.push(r); rep = r; this.ph = 'up'; this.cur = null; this.top = c.peak;
      }
    }
    return { ready: true, hint: '', reps: this.reps.length, rep, sig: s, bottom: this.ph === 'down' };
  }
  summary() {
    // eine Wiederholung, die beim Beenden gerade oben ankommt, zählt noch mit
    if (this.ph === 'rise' && this.cur) { const c = this.cur, r = { n: this.reps.length + 1, min: Math.round(c.min), top: Math.round(c.peak), dur: +(c.tPeak - c.t0).toFixed(2), tMin: c.tMin, ...c.m }; r.faults = this.k.faults(r); this.reps.push(r); this.ph = 'up'; this.cur = null; }
    const K = this.k, n = this.reps.length, cnt = {};
    for (const r of this.reps) for (const f of r.faults) cnt[f] = (cnt[f] || 0) + 1;
    const crit = K.crit.map(([key, label]) => { const keys = key === 'sag' ? ['sag', 'pike'] : [key], bad = keys.reduce((a, k) => a + (cnt[k] || 0), 0); return { key, label, bad, ok: n > 0 && bad <= Math.floor(n / 4) }; });
    const tips = Object.entries(cnt).filter(([, c]) => c > Math.floor(n / 4)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => ({ key: k, text: TEXT[k][1], n: c }));
    const worst = this.reps.slice().sort((a, b) => b.faults.length - a.faults.length || b.min - a.min)[0] || null;
    return { kind: this.kind, name: K.name, reps: n, crit, tips, worst, score: n ? Math.round(crit.filter((c) => c.ok).length / crit.length * 100) : 0, list: this.reps };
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
    set('an', an.x, an.y); set('kn', knee.x, knee.y); set('hip', hip.x, hip.y); set('sh', s.x, s.y); set('el', s.x + 0.05, s.y + 0.1); set('wr', s.x + 0.12, s.y + 0.05);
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
