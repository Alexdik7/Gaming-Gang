// Animierte Figur für Übungen ohne Foto. Jede Bewegung besteht aus zwei Haltungen (a → b → a),
// angegeben über Hüfte h, Schulter s, Hand ha, Fuß f (Seitenansicht, Blick nach rechts, Boden bei y = 90).
// Ellbogen und Knie werden berechnet. Neue Bewegungen: Eintrag in MOVES, Zuordnung in BY_ID oder BY_PAT.
const L = { torso: 26, arm: 13, leg: 17 };
const STAND = { h: [50, 56], s: [50, 30], ha: [53, 55], f: [50, 90] };
const HANG = { h: [50, 60], s: [50, 34], ha: [50, 8], f: [50, 94] };
const PUSH = { h: [44, 74], s: [70, 62], ha: [72, 90], f: [14, 90] };
const SUPPORT = { h: [50, 56], s: [50, 30], ha: [50, 56], f: [38, 80] };
const BAR = ['bar', 50, 8], FLOOR = ['floor'];

const MOVES = {
  stand: { a: STAND, b: { s: [50, 29] }, p: [FLOOR], hold: 1 },
  pushup: { a: PUSH, b: { h: [44, 82], s: [70, 80] }, p: [FLOOR] },
  kneepush: { a: { ...PUSH, h: [44, 73], f: [20, 80] }, b: { h: [44, 80], s: [70, 80] }, p: [FLOOR] },
  archer: { a: { ...PUSH, ha2: [86, 90] }, b: { h: [44, 82], s: [70, 80] }, p: [FLOOR] },
  ppush: { a: { ...PUSH, s: [78, 64], h: [50, 72] }, b: { s: [80, 80], h: [52, 82] }, p: [FLOOR] },
  pike: { a: { h: [46, 48], s: [66, 68], ha: [74, 90], f: [28, 90] }, b: { h: [48, 54], s: [72, 82] }, p: [FLOOR] },
  pikehi: { a: { h: [40, 40], s: [62, 66], ha: [70, 90], f: [14, 66] }, b: { h: [42, 46], s: [68, 82] }, p: [FLOOR, ['box', 4, 66, 20]] },
  hund: { a: { h: [46, 48], s: [66, 68], ha: [76, 90], f: [26, 90] }, b: { h: [45, 46] }, p: [FLOOR], hold: 1 },
  hs: { a: { ha: [50, 90], s: [50, 64], h: [50, 38], f: [50, 4] }, b: { h: [51, 38], f: [48, 4] }, p: [FLOOR], hold: 1 },
  hswall: { a: { ha: [42, 90], s: [40, 64], h: [38, 38], f: [33, 5] }, b: { h: [39, 38] }, p: [FLOOR, ['wall', 30]], hold: 1 },
  hspu: { a: { ha: [50, 90], s: [50, 64], h: [50, 38], f: [50, 4] }, b: { s: [50, 79], h: [50, 53], f: [50, 19] }, p: [FLOOR] },
  wallwalk: { a: { ...PUSH, f: [22, 90], h: [50, 74], s: [76, 62], ha: [78, 90] }, b: { ha: [36, 90], s: [34, 64], h: [28, 39], f: [20, 6] }, p: [FLOOR, ['wall', 16]], dur: 3.4 },
  crow: { a: { ha: [58, 90], s: [56, 68], h: [38, 60], f: [36, 68] }, b: { h: [38, 58], f: [36, 66] }, p: [FLOOR], hold: 1 },
  lean: { a: PUSH, b: { h: [50, 73], s: [79, 65] }, p: [FLOOR], hold: 1 },
  pltuck: { a: { ha: [52, 90], s: [60, 65], h: [38, 60], f: [48, 74] }, b: { h: [38, 58], f: [48, 72] }, p: [FLOOR], hold: 1 },
  pladv: { a: { ha: [52, 90], s: [60, 65], h: [35, 63], f: [26, 76] }, b: { h: [35, 61], f: [26, 74] }, p: [FLOOR], hold: 1, kb: 1 },
  planche: { a: { ha: [52, 90], s: [60, 65], h: [34, 63], f: [0, 62] }, b: { h: [34, 62], f: [0, 60] }, p: [FLOOR], hold: 1 },
  lsittuck: { a: { ha: [50, 88], s: [48, 62], h: [44, 84], f: [62, 84] }, b: { f: [62, 82] }, p: [FLOOR, ['grip', 50, 88]], hold: 1 },
  lsitone: { a: { ha: [50, 88], s: [48, 62], h: [44, 84], f: [78, 82], f2: [62, 84] }, b: { f: [78, 80] }, p: [FLOOR, ['grip', 50, 88]], hold: 1 },
  lsit: { a: { ha: [50, 88], s: [48, 62], h: [44, 84], f: [78, 83] }, b: { f: [78, 81] }, p: [FLOOR, ['grip', 50, 88]], hold: 1 },
  vsit: { a: { ha: [46, 88], s: [42, 62], h: [48, 84], f: [70, 58] }, b: { f: [69, 56] }, p: [FLOOR, ['grip', 46, 88]], hold: 1 },
  plank: { a: { h: [44, 78], s: [70, 74], ha: [82, 88], f: [14, 90] }, b: { h: [44, 77] }, p: [FLOOR], hold: 1 },
  hollow: { a: { h: [50, 86], s: [74, 80], ha: [98, 72], f: [18, 78] }, b: { f: [18, 76], ha: [98, 70] }, p: [FLOOR], hold: 1 },
  superman: { a: { h: [50, 86], s: [76, 84], ha: [100, 86], f: [16, 88] }, b: { s: [75, 78], ha: [99, 70], f: [17, 78] }, p: [FLOOR] },
  crunch: { a: { h: [52, 86], s: [26, 86], ha: [18, 80], f: [72, 88] }, b: { s: [29, 74], ha: [22, 66] }, p: [FLOOR] },
  legraise: { a: { h: [50, 86], s: [24, 86], ha: [44, 88], f: [84, 84] }, b: { f: [58, 53] }, p: [FLOOR] },
  dragon: { a: { s: [30, 78], ha: [18, 78], h: [56, 76], f: [90, 74] }, b: { h: [48, 56], f: [66, 27] }, p: [FLOOR, ['box', 10, 82, 80]] },
  bridge_g: { a: { s: [24, 86], ha: [44, 88], h: [50, 86], f: [68, 90] }, b: { h: [50, 70] }, p: [FLOOR] },
  hang: { a: HANG, b: { h: [51, 60], f: [52, 94] }, p: [BAR], hold: 1 },
  scap: { a: HANG, b: { s: [50, 31], h: [50, 57], f: [50, 91] }, p: [BAR] },
  pullup: { a: HANG, b: { s: [46, 13], h: [47, 39], f: [44, 73] }, p: [BAR] },
  pullneg: { a: { ...HANG, s: [46, 13], h: [47, 39], f: [44, 73] }, b: { s: [50, 34], h: [50, 60], f: [50, 94] }, p: [BAR], dur: 4.4 },
  pullhi: { a: HANG, b: { s: [44, 6], h: [47, 32], f: [50, 66] }, p: [BAR], dur: 1.6 },
  kneeraise: { a: HANG, b: { f: [64, 66] }, p: [BAR] },
  hlegraise: { a: HANG, b: { f: [84, 58] }, p: [BAR] },
  t2b: { a: HANG, b: { h: [44, 58], f: [52, 12] }, p: [BAR] },
  wiper: { a: { ...HANG, h: [46, 56], f: [34, 24] }, b: { f: [70, 26] }, p: [BAR] },
  fltuck: { a: { ha: [30, 8], s: [28, 34], h: [54, 35], f: [48, 50] }, b: { h: [54, 34] }, p: [['bar', 30, 8]], hold: 1 },
  fladv: { a: { ha: [30, 8], s: [28, 34], h: [54, 35], f: [64, 52] }, b: { h: [54, 34] }, p: [['bar', 30, 8]], hold: 1, kb: 1 },
  flone: { a: { ha: [30, 8], s: [28, 34], h: [54, 35], f: [88, 36], f2: [48, 50] }, b: { f: [88, 35] }, p: [['bar', 30, 8]], hold: 1 },
  fl: { a: { ha: [30, 8], s: [28, 34], h: [54, 35], f: [88, 36] }, b: { h: [54, 34], f: [88, 35] }, p: [['bar', 30, 8]], hold: 1 },
  skincat: { a: HANG, b: { s: [52, 33], h: [60, 12], f: [46, 22] }, p: [BAR], dur: 3.4 },
  bltuck: { a: { ha: [60, 8], s: [62, 34], h: [36, 35], f: [46, 50] }, b: { h: [36, 34] }, p: [['bar', 60, 8]], hold: 1, kb: 1 },
  bl: { a: { ha: [60, 8], s: [62, 34], h: [36, 35], f: [2, 36] }, b: { h: [36, 34], f: [2, 35] }, p: [['bar', 60, 8]], hold: 1 },
  bardip: { a: { ha: [50, 50], s: [50, 24], h: [47, 50], f: [44, 84] }, b: { s: [56, 40], h: [45, 62], f: [40, 96] }, p: [['bar', 50, 50]] },
  muneg: { a: { ha: [50, 50], s: [50, 24], h: [47, 50], f: [44, 84] }, b: { s: [50, 76], h: [50, 102], f: [50, 136] }, p: [['bar', 50, 50]], dur: 4.4 },
  mu: { a: { ha: [50, 50], s: [50, 76], h: [50, 102], f: [50, 136] }, b: { s: [50, 24], h: [47, 50], f: [44, 84] }, p: [['bar', 50, 50]], dur: 2.8 },
  support: { a: SUPPORT, b: { s: [50, 29] }, p: [['bars', 50, 56]], hold: 1 },
  dips: { a: SUPPORT, b: { s: [55, 45], h: [48, 69], f: [34, 92] }, p: [['bars', 50, 56]] },
  dipneg: { a: SUPPORT, b: { s: [55, 45], h: [48, 69], f: [34, 92] }, p: [['bars', 50, 56]], dur: 4.4 },
  benchdip: { a: { ha: [40, 64], s: [40, 38], h: [46, 66], f: [70, 90] }, b: { s: [42, 52], h: [47, 80] }, p: [FLOOR, ['box', 18, 64, 26]] },
  row: { a: { ha: [46, 52], s: [36, 76], h: [60, 82], f: [90, 90] }, b: { s: [41, 60], h: [63, 72] }, p: [FLOOR, ['bar', 46, 52]] },
  bandrow: { a: { h: [40, 84], s: [42, 58], ha: [66, 70], f: [74, 86] }, b: { s: [39, 58], ha: [48, 72] }, p: [FLOOR, ['band']] },
  curl: { a: { ...STAND, ha: [54, 56] }, b: { ha: [58, 37] }, p: [FLOOR, ['band']] },
  raise: { a: STAND, b: { ha: [74, 30] }, p: [FLOOR] },
  squat: { a: { ...STAND, ha: [62, 44] }, b: { h: [38, 76], s: [50, 53], ha: [76, 52] }, p: [FLOOR] },
  deepsquat: { a: { h: [40, 80], s: [47, 55], ha: [60, 66], f: [50, 90] }, b: { s: [47, 54] }, p: [FLOOR], hold: 1 },
  wallsit: { a: { h: [36, 72], s: [36, 46], ha: [48, 70], f: [53, 90] }, b: { s: [36, 45] }, p: [FLOOR, ['wall', 30]], hold: 1 },
  jump: { a: { h: [40, 74], s: [52, 52], ha: [44, 70], f: [50, 90] }, b: { h: [50, 40], s: [50, 14], ha: [56, -10], f: [50, 74] }, p: [FLOOR], dur: 1.5 },
  lunge: { a: { ...STAND, f: [58, 90], f2: [42, 90] }, b: { h: [50, 70], s: [50, 44], ha: [53, 69], f: [66, 90], f2: [30, 90] }, p: [FLOOR] },
  bulgarian: { a: { h: [48, 58], s: [49, 32], ha: [52, 57], f: [58, 90], f2: [24, 66] }, b: { h: [46, 72], s: [48, 46], ha: [50, 71] }, p: [FLOOR, ['box', 6, 66, 22]] },
  cossack: { a: { h: [50, 60], s: [50, 34], ha: [64, 48], f: [34, 90], f2: [70, 90] }, b: { h: [40, 77], s: [46, 52], ha: [66, 58] }, p: [FLOOR], kb: 1 },
  pistol: { a: { ...STAND, ha: [70, 40], f2: [54, 88] }, b: { h: [40, 78], s: [52, 57], ha: [78, 62], f2: [74, 80] }, p: [FLOOR] },
  shrimp: { a: { ...STAND, ha: [66, 44], f2: [40, 72] }, b: { h: [42, 72], s: [54, 50], ha: [76, 56], f2: [22, 70] }, p: [FLOOR] },
  hinge1: { a: { ...STAND, f2: [48, 90] }, b: { s: [75, 52], ha: [72, 78], f2: [17, 52] }, p: [FLOOR] },
  hinge: { a: STAND, b: { h: [44, 58], s: [67, 46], ha: [64, 72] }, p: [FLOOR] },
  calf: { a: STAND, b: { h: [50, 52], s: [50, 26], ha: [53, 51], f: [50, 87] }, p: [FLOOR, ['box', 40, 90, 20]] },
  run: { a: { h: [50, 54], s: [53, 29], ha: [62, 42], ha2: [42, 46], f: [62, 80], f2: [38, 84] }, b: { ha: [42, 46], ha2: [62, 42], f: [38, 84], f2: [62, 80] }, p: [FLOOR], dur: 0.9, lin: 1 },
  knees: { a: { ...STAND, ha: [58, 40], ha2: [46, 56], f: [60, 68], f2: [50, 90] }, b: { ha: [46, 56], ha2: [58, 40], f: [50, 90], f2: [60, 68] }, p: [FLOOR], dur: 0.7, lin: 1 },
  jack: { a: STAND, b: { h: [50, 54], s: [50, 28], ha: [62, 6], ha2: [38, 6], f: [62, 88], f2: [38, 88] }, p: [FLOOR], dur: 0.8 },
  crawl: { a: { h: [42, 68], s: [68, 66], ha: [74, 90], ha2: [64, 90], f: [30, 90], f2: [44, 90] }, b: { ha: [64, 90], ha2: [74, 90], f: [44, 90], f2: [30, 90] }, p: [FLOOR], dur: 1.2, lin: 1 },
  swim: { a: { h: [44, 60], s: [70, 58], ha: [96, 56], ha2: [58, 68], f: [10, 58], f2: [10, 66] }, b: { ha: [58, 68], ha2: [96, 56], f: [10, 66], f2: [10, 58] }, p: [['water', 54]], dur: 1.6, lin: 1 },
  fold: { a: STAND, b: { h: [46, 56], s: [58, 78], ha: [56, 90] }, p: [FLOOR], hold: 1, dur: 4 },
  cobra: { a: { h: [40, 87], s: [64, 80], ha: [68, 89], f: [6, 88] }, b: { s: [58, 64] }, p: [FLOOR], hold: 1, dur: 4 },
  bridge: { a: { ha: [72, 90], s: [68, 64], h: [50, 58], f: [34, 90] }, b: { h: [50, 55] }, p: [FLOOR], hold: 1, kb: 1 },
  pigeon: { a: { h: [44, 82], s: [50, 56], ha: [62, 88], f: [56, 87], f2: [10, 88] }, b: { s: [60, 66], ha: [76, 88] }, p: [FLOOR], hold: 1, dur: 4 },
  butterfly: { a: { h: [44, 86], s: [45, 60], ha: [56, 80], f: [58, 86] }, b: { s: [52, 63] }, p: [FLOOR], hold: 1, dur: 4 },
  pancake: { a: { h: [40, 86], s: [42, 60], ha: [58, 76], f: [74, 86] }, b: { s: [58, 70], ha: [76, 84] }, p: [FLOOR], hold: 1, dur: 4 },
};
const BY_ID = {
  knie_liegestuetz: 'kneepush', archer_liegestuetz: 'archer', pseudo_planche_pu: 'ppush', pike_pu: 'pike', erhoehte_pike_pu: 'pikehi', hspu_frei: 'hspu', hspu_wand: 'hspu',
  stuetz: 'support', dip_neg: 'dipneg', dead_hang: 'hang', scap_pull: 'scap', neg_klimmzug: 'pullneg', explosiv_klimmzug: 'pullhi', band_rudern: 'bandrow', band_curl: 'curl',
  wandsitzen: 'wallsit', shrimp: 'shrimp', pistol: 'pistol', bulgarian_kg: 'bulgarian', cossack: 'cossack', einbein_rdl_kg: 'hinge1', wadenheben: 'calf', hollow: 'hollow',
  knieheben_haeng: 'kneeraise', beinheben_haeng: 'hlegraise', toes_to_bar: 't2b', scheibenwischer: 'wiper', dragon_flag: 'dragon', beinheben_liegend: 'legraise',
  lsit_tuck: 'lsittuck', lsit_ein: 'lsitone', lsit: 'lsit', vsit: 'vsit', crow: 'crow', wall_walk: 'wallwalk', hs_wand: 'hswall', hs_frei: 'hs',
  pl_lean: 'lean', pl_tuck: 'pltuck', pl_adv: 'pladv', pl_straddle: 'planche', planche: 'planche', fl_tuck: 'fltuck', fl_adv: 'fladv', fl_ein: 'flone', fl_straddle: 'fl', front_lever: 'fl',
  skin_cat: 'skincat', bl_tuck: 'bltuck', back_lever: 'bl', stangen_dips: 'bardip', mu_neg: 'muneg', muscle_up: 'mu', ring_mu: 'mu',
  schwimmen: 'swim', high_knees: 'knees', bear_crawl: 'crawl', hampelmann: 'jack', tiefe_hocke: 'deepsquat', taube: 'pigeon', schmetterling: 'butterfly', pancake: 'pancake', hund: 'hund', kobra: 'cobra', bruecke: 'bridge', superman: 'superman',
};
const BY_PAT = { push_h: 'pushup', push_v: 'pike', dip: 'dips', triceps: 'benchdip', pull_v: 'pullup', pull_h: 'row', hang: 'hang', knee: 'squat', quad_iso: 'squat', lunge: 'lunge', hinge: 'hinge', glute: 'bridge_g', ham_iso: 'bridge_g', calves: 'calf', core: 'crunch', core_s: 'plank', back_ext: 'superman', biceps: 'curl', forearm: 'curl', delts: 'raise', reardelt: 'raise', cardio: 'run', carry: 'run', hiit: 'knees', plyo: 'jump', mob: 'fold' };
const BY_MUS = { brust: 'pushup', trizeps: 'benchdip', schulter: 'pike', lat: 'pullup', ruecken: 'row', bizeps: 'curl', bauch: 'crunch', po: 'bridge_g', quad: 'squat', beinb: 'hinge', waden: 'calf', ruecken_u: 'superman' };
export const moveOf = (e) => MOVES[BY_ID[e.id] || BY_PAT[e.p] || BY_MUS[e.m] || 'stand'];

function ik(a, b, len, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.min(Math.hypot(dx, dy), len * 2 - 0.01));
  const a0 = Math.atan2(dy, dx), A = Math.acos(d / (2 * len)) * dir;
  const j = [a[0] + len * Math.cos(a0 + A), a[1] + len * Math.sin(a0 + A)];
  return [j, [a[0] + d * Math.cos(a0), a[1] + d * Math.sin(a0)]];
}
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
function joints(m, t) {
  const a = m.a, b = { ...a, ...m.b }, g = (k, k0) => mix(a[k] || a[k0], b[k] || b[k0] || a[k] || a[k0], t);
  const h = g('h'), s0 = g('s'), d = Math.hypot(s0[0] - h[0], s0[1] - h[1]) || 1, u = [(s0[0] - h[0]) / d, (s0[1] - h[1]) / d];
  const s = [h[0] + u[0] * L.torso, h[1] + u[1] * L.torso], head = [s[0] + u[0] * 9.5, s[1] + u[1] * 9.5];
  const kb = m.kb || -1;
  return { h, s, head, arm: ik(s, g('ha'), L.arm, 1), arm2: ik(s, g('ha2', 'ha'), L.arm, 1), leg: ik(h, g('f'), L.leg, kb), leg2: ik(h, g('f2', 'f'), L.leg, kb) };
}
const P = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
const limb = (r, j, c) => `<path class="${c}" d="M${P(r)}L${P(j[0])}L${P(j[1])}"/>`;
function body(m, t) {
  const J = joints(m, t);
  let band = '';
  if (m.p.some((x) => x[0] === 'band')) band = `<path class="pr thin" d="M${P(J.arm[1])}L${P(J.leg[1])}"/>`;
  return band + limb(J.s, J.arm2, 'far') + limb(J.h, J.leg2, 'far') + `<path class="near" d="M${P(J.h)}L${P(J.s)}"/>` + limb(J.h, J.leg, 'near') + `<circle class="hd" cx="${J.head[0].toFixed(1)}" cy="${J.head[1].toFixed(1)}" r="6.5"/>` + limb(J.s, J.arm, 'near');
}
function props(m, vb) {
  return m.p.map((p) => {
    if (p[0] === 'floor') return `<path class="fl" d="M${vb[0]} 93.5H${vb[0] + vb[2]}"/>`;
    if (p[0] === 'bar') return `<circle class="pr" cx="${p[1]}" cy="${p[2] - 0.5}" r="2.6"/>`;
    if (p[0] === 'bars') return `<path class="pr" d="M${p[1] - 12} ${p[2] + 3}H${p[1] + 12}M${p[1]} ${p[2] + 3}V93"/>`;
    if (p[0] === 'grip') return `<path class="pr" d="M${p[1] - 5} ${p[2] + 3.5}H${p[1] + 5}"/>`;
    if (p[0] === 'box') return `<rect class="bx" x="${p[1]}" y="${p[2] + 3.5}" width="${p[3]}" height="${Math.max(3, 90 - p[2])}" rx="2"/>`;
    if (p[0] === 'wall') return `<path class="fl" d="M${p[1] - 4} ${vb[1]}V93.5"/>`;
    if (p[0] === 'water') return `<path class="pr thin" d="M${vb[0]} ${p[1]}H${vb[0] + vb[2]}"/>`;
    return '';
  }).join('');
}
function box(m) {
  if (m.vb) return m.vb;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (p, r = 5) => { x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
  for (const t of [0, 0.5, 1]) { const J = joints(m, t); add(J.h); add(J.s); add(J.head, 8); [J.arm, J.arm2, J.leg, J.leg2].forEach((l) => { add(l[0]); add(l[1]); }); }
  m.p.forEach((p) => { if (p[0] === 'floor') add([50, 94], 0); if (p[0] === 'bar' || p[0] === 'bars') add([p[1], p[2]], 6); if (p[0] === 'box') { add([p[1], p[2]], 2); add([p[1] + p[3], 92], 2); } if (p[0] === 'wall') add([p[1] - 4, 60], 2); });
  const w = Math.max(x1 - x0, y1 - y0, 70) + 6, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return m.vb = [Math.round(cx - w / 2), Math.round(m.p.some((p) => p[0] === 'floor') ? 98 - w : cy - w / 2), Math.round(w), Math.round(w)];
}
const ease = (x) => x * x * (3 - 2 * x);
function phase(m, time) {
  const d = m.dur || (m.hold ? 3 : 2.4), x = (time / d) % 1;
  if (m.lin) return x < 0.5 ? ease(x * 2) : ease(2 - x * 2);
  if (m.hold) return (1 - Math.cos(x * Math.PI * 2)) / 2;
  return x < 0.4 ? ease(x / 0.4) : x < 0.5 ? 1 : x < 0.9 ? ease(1 - (x - 0.5) / 0.4) : 0;
}
/** SVG-Text einer Übungsfigur. live = animiert (wird von figTick bewegt), sonst ein Standbild. */
export function figure(e, live) {
  const m = moveOf(e), vb = box(m);
  return `<svg class="figure" viewBox="${vb.join(' ')}" ${live ? `data-live="${e.id}"` : ''}>${props(m, vb)}<g class="bd">${body(m, live ? 0 : m.hold ? 0.5 : 0.75)}</g></svg>`;
}
let reg = null;
export function figInit(find) {
  reg = find;
  const loop = (ts) => {
    document.querySelectorAll('svg.figure[data-live]').forEach((el) => { const e = reg(el.dataset.live); if (e) { const m = moveOf(e); el.querySelector('.bd').innerHTML = body(m, phase(m, ts / 1000)); } });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
export const _test = { MOVES, BY_ID, BY_PAT, joints };
