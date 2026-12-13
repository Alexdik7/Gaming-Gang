// Animierte Figur für Übungen ohne Foto. Jede Bewegung besteht aus zwei Haltungen (a → b → a),
// angegeben über Hüfte h, Schulter s, Hand ha, Fuß f (Seitenansicht, Blick nach rechts, Boden bei y = 90).
// Ellbogen und Knie werden berechnet. Neue Bewegungen: Eintrag in MOVES, Zuordnung in BY_ID oder BY_PAT.
export const L = { torso: 26, arm: 13, leg: 17 };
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
  lsittuck: { a: { ha: [50, 78], s: [48, 52], h: [44, 74], f: [62, 74] }, b: { f: [62, 72] }, p: [FLOOR, ['grip', 50, 78]], hold: 1 },
  lsitone: { a: { ha: [50, 78], s: [48, 52], h: [44, 74], f: [78, 72], f2: [62, 74] }, b: { f: [78, 70] }, p: [FLOOR, ['grip', 50, 78]], hold: 1 },
  lsit: { a: { ha: [50, 78], s: [48, 52], h: [44, 74], f: [78, 73] }, b: { f: [78, 71] }, p: [FLOOR, ['grip', 50, 78]], hold: 1 },
  vsit: { a: { ha: [46, 78], s: [42, 52], h: [48, 74], f: [70, 48] }, b: { f: [69, 46] }, p: [FLOOR, ['grip', 46, 78]], hold: 1 },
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
  mu: { a: { ha: [50, 50], s: [50, 76], h: [50, 102], f: [50, 136] }, k: [{ s: [47, 55], h: [50, 81], f: [56, 113] }, { s: [57, 42], h: [45, 64], f: [36, 94] }], b: { s: [50, 24], h: [47, 50], f: [44, 84] }, p: [['bar', 50, 50]], dur: 4 },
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
// ---------- Bewegungen mit Geräten, Ausdauer, Dehnen (dritte Zahl = seitlicher Abstand in Metern) ----------
const BENCH = ['box', 24, 72, 44, 0.34], SEAT = ['box', 34, 70, 18], LIE = { h: [58, 68], s: [32, 68], f: [74, 90] }, SIT = { h: [44, 66], s: [44, 40], f: [61, 90] }, BENT = { h: [44, 58], s: [66, 45], f: [50, 90] }, SUP = { h: [50, 86], s: [24, 86] };
Object.assign(MOVES, {
  pushwide: { a: { ...PUSH, ha: [72, 90, 0.4] }, b: { h: [44, 82], s: [70, 80] }, p: [FLOOR] },
  pushclose: { a: { ...PUSH, ha: [72, 90, 0.07] }, b: { h: [44, 82], s: [70, 80] }, p: [FLOOR] },
  pushfast: { a: PUSH, b: { h: [44, 82], s: [70, 80] }, p: [FLOOR], dur: 1.3 },
  pushone: { a: { ...PUSH, ha: [72, 90, 0.05], ha2: [46, 66], f: [14, 90, 0.3] }, b: { h: [44, 82], s: [70, 80] }, p: [FLOOR] },
  pushring: { a: { ...PUSH, ha: [72, 84] }, b: { h: [44, 80], s: [70, 76] }, p: [FLOOR, ['ring']], an: 'f', c2: 'ha' },
  inclpush: { a: { h: [42, 66], s: [66, 50], ha: [72, 72], f: [14, 90] }, b: { h: [43, 72], s: [69, 63] }, p: [FLOOR, ['box', 64, 72, 22]] },
  declpush: { a: { h: [44, 66], s: [70, 62], ha: [72, 90], f: [14, 68] }, b: { h: [44, 73], s: [70, 80] }, p: [FLOOR, ['box', 0, 72, 22]] },
  hspuwall: { a: { ha: [42, 90], s: [40, 64], h: [38, 38], f: [33, 5] }, b: { s: [40, 79], h: [38, 53], f: [33, 20] }, p: [FLOOR, ['wall', 30]] },
  ringdip: { a: SUPPORT, b: { s: [55, 45], h: [48, 69], f: [34, 92] }, p: [['ring']] },
  bench: { a: { ...LIE, ha: [35, 65, 0.33] }, b: { ha: [33, 44, 0.3] }, p: [FLOOR, BENCH, ['bb']], an: 'h' },
  benchclose: { a: { ...LIE, ha: [37, 63, 0.13] }, b: { ha: [33, 44, 0.13] }, p: [FLOOR, BENCH, ['bb', 'k']], an: 'h' },
  benchdb: { a: { ...LIE, ha: [35, 65, 0.34] }, b: { ha: [33, 44, 0.2] }, p: [FLOOR, BENCH, ['db']], an: 'h' },
  incline: { a: { h: [56, 74], s: [36, 54], f: [72, 90], ha: [42, 52, 0.33] }, b: { ha: [38, 30, 0.3] }, p: [FLOOR, ['box', 46, 78, 18, 0.34], ['slab', 30, 52, 54, 78], ['bb']], an: 'h' },
  inclinedb: { a: { h: [56, 74], s: [36, 54], f: [72, 90], ha: [42, 52, 0.34] }, b: { ha: [38, 30, 0.2] }, p: [FLOOR, ['box', 46, 78, 18, 0.34], ['slab', 30, 52, 54, 78], ['db']], an: 'h' },
  floorpress: { a: { ...SUP, h: [58, 86], s: [32, 86], f: [76, 89], ha: [35, 82, 0.34] }, b: { ha: [33, 62, 0.2] }, p: [FLOOR, ['db']], an: 'h' },
  chestpress: { a: { ...SIT, ha: [50, 43, 0.3] }, b: { ha: [68, 43, 0.26] }, p: [FLOOR, SEAT, ['slab', 39, 34, 39, 68]], an: 'h' },
  fly: { a: { ...LIE, ha: [32, 62, 0.64] }, b: { ha: [32, 45, 0.08] }, p: [FLOOR, BENCH, ['db', 'z']], an: 'h', view: 'front' },
  crossover: { a: { ...STAND, s: [53, 30], ha: [50, 32, 0.66] }, b: { ha: [66, 50, 0.05] }, p: [FLOOR], view: 'front' },
  pecdeck: { a: { ...SIT, ha: [52, 38, 0.6] }, b: { ha: [66, 40, 0.06] }, p: [FLOOR, SEAT, ['slab', 39, 34, 39, 68]], an: 'h', view: 'front' },
  ohp: { a: { ...STAND, ha: [57, 31, 0.3] }, b: { ha: [50, 5, 0.3] }, p: [FLOOR, ['bb']] },
  ohpdb: { a: { ...STAND, ha: [53, 29, 0.36] }, b: { ha: [50, 5, 0.24] }, p: [FLOOR, ['db']], view: 'front' },
  ohpkb: { a: { ...STAND, ha: [55, 32, 0.26] }, b: { ha: [50, 5, 0.22] }, p: [FLOOR, ['kb', 2]] },
  ohpseat: { a: { ...SIT, ha: [50, 39, 0.36] }, b: { ha: [45, 15, 0.26] }, p: [FLOOR, SEAT, ['slab', 39, 30, 39, 68]], an: 'h', view: 'front' },
  latraise: { a: { ...STAND, ha: [52, 55, 0.24] }, b: { ha: [52, 31, 0.76] }, p: [FLOOR, ['db', 'z']], view: 'front' },
  latraiseband: { a: { ...STAND, ha: [52, 55, 0.24] }, b: { ha: [52, 31, 0.76] }, p: [FLOOR, ['band']], view: 'front' },
  frontraise: { a: { ...STAND, ha: [54, 55] }, b: { ha: [75, 30] }, p: [FLOOR, ['db']] },
  revfly: { a: { ...BENT, ha: [67, 70, 0.14] }, b: { ha: [66, 47, 0.74] }, p: [FLOOR, ['db', 'z']], view: 'front' },
  facepull: { a: { ...STAND, ha: [75, 33, 0.1] }, b: { ha: [57, 27, 0.36] }, p: [FLOOR, ['cable', 100, 28]] },
  pullapart: { a: { ...STAND, ha: [74, 32, 0.1] }, b: { ha: [66, 32, 0.66] }, p: [FLOOR, ['bandh']], view: 'front' },
  revpec: { a: { ...SIT, s: [46, 40], ha: [68, 38, 0.08] }, b: { ha: [48, 38, 0.74] }, p: [FLOOR, SEAT], an: 'h', view: 'front' },
  shrug: { a: { ...STAND, ha: [52, 55, 0.24] }, b: { shr: 22, ha: [52, 52, 0.24] }, p: [FLOOR, ['db', 'z']], view: 'front' },
  pullwide: { a: { ...HANG, ha: [50, 8, 0.44] }, b: { s: [46, 15], h: [47, 41], f: [44, 75] }, p: [BAR], view: 'back' },
  pullclose: { a: { ...HANG, ha: [50, 8, 0.12] }, b: { s: [46, 13], h: [47, 39], f: [44, 73] }, p: [BAR] },
  pullarcher: { a: { ...HANG, ha: [50, 8, 0.2], ha2: [50, 8, 0.6] }, b: { s: [46, 14], h: [47, 40], f: [44, 74] }, p: [BAR], view: 'back' },
  pullone: { a: { ...HANG, ha: [50, 8, 0.05], ha2: [53, 58] }, b: { s: [46, 13], h: [47, 39], f: [44, 73], ha2: [56, 30] }, p: [BAR] },
  pulldown: { a: { ...SIT, ha: [48, 14, 0.42] }, b: { ha: [50, 37, 0.36] }, p: [FLOOR, SEAT, ['cable', 48, -8]], an: 'h', view: 'back' },
  pulldownclose: { a: { ...SIT, ha: [48, 14, 0.13] }, b: { ha: [52, 40, 0.13] }, p: [FLOOR, SEAT, ['cable', 48, -8]], an: 'h' },
  sapd: { a: { ...STAND, s: [54, 31], ha: [70, 20, 0.2] }, b: { ha: [58, 56, 0.2] }, p: [FLOOR, ['cable', 84, 2]] },
  rowring: { a: { ha: [46, 52], s: [36, 76], h: [60, 82], f: [90, 90] }, b: { s: [41, 60], h: [63, 72] }, p: [FLOOR, ['ring']], an: 'ha', c2: 'f' },
  bentrow: { a: { ...BENT, ha: [65, 71, 0.26] }, b: { ha: [57, 57, 0.26] }, p: [FLOOR, ['bb']] },
  bentrowdb: { a: { ...BENT, ha: [65, 71, 0.22] }, b: { ha: [56, 56, 0.24] }, p: [FLOOR, ['db', 'z']] },
  bentrowkb: { a: { ...BENT, ha: [65, 71, 0.22] }, b: { ha: [56, 56, 0.24] }, p: [FLOOR, ['kb', 2]] },
  cablerow: { a: { h: [40, 84], s: [45, 58], ha: [68, 68, 0.1], f: [76, 86] }, b: { s: [39, 58], ha: [50, 70, 0.1] }, p: [FLOOR, ['cable', 98, 70]], an: 'h' },
  machrow: { a: { ...SIT, s: [47, 40], ha: [72, 44, 0.2] }, b: { s: [44, 40], ha: [52, 46, 0.22] }, p: [FLOOR, SEAT, ['cable', 96, 44]], an: 'h' },
  backext: { a: { h: [50, 64], s: [70, 80], ha: [66, 74, 0.1], f: [18, 80] }, b: { s: [76, 60], ha: [70, 58, 0.1] }, p: [FLOOR, ['box', 38, 68, 16]], an: 'h' },
  curldb: { a: { ...STAND, ha: [54, 56, 0.22] }, b: { ha: [59, 37, 0.22] }, p: [FLOOR, ['db']] },
  curlham: { a: { ...STAND, ha: [54, 56, 0.22] }, b: { ha: [59, 37, 0.22] }, p: [FLOOR, ['db', 'z']] },
  curlbb: { a: { ...STAND, ha: [54, 56, 0.2] }, b: { ha: [59, 37, 0.2] }, p: [FLOOR, ['bb', 'k']] },
  curlcable: { a: { ...STAND, ha: [54, 56, 0.12] }, b: { ha: [59, 37, 0.12] }, p: [FLOOR, ['cable', 66, 90]] },
  pushdown: { a: { ...STAND, s: [52, 30], ha: [61, 38, 0.1] }, b: { ha: [57, 55, 0.1] }, p: [FLOOR, ['cable', 64, -2]] },
  tricepoh: { a: { ...STAND, ha: [40, 20, 0.07] }, b: { ha: [50, 5, 0.07] }, p: [FLOOR, ['db', 'z']] },
  skull: { a: { ...LIE, ha: [21, 61, 0.12] }, b: { ha: [32, 44, 0.12] }, p: [FLOOR, BENCH, ['bb', 'k']], an: 'h' },
  kickback: { a: { ...BENT, ha: [58, 62, 0.24] }, b: { ha: [38, 43, 0.24] }, p: [FLOOR, ['db', 'z']] },
  wristcurl: { a: { ...SIT, s: [50, 42], ha: [66, 63, 0.14] }, b: { ha: [66, 60, 0.14] }, p: [FLOOR, SEAT, ['db']], an: 'h' },
  walk: { a: { h: [50, 56], s: [51, 30], ha: [57, 54], ha2: [47, 55], f: [60, 89], f2: [42, 90] }, b: { ha: [47, 55], ha2: [57, 54], f: [42, 90], f2: [60, 89] }, p: [FLOOR], dur: 1.3, lin: 1, an: 'h' },
  farmer: { a: { h: [50, 56], s: [51, 30], ha: [52, 55, 0.26], f: [60, 89], f2: [42, 90] }, b: { f: [42, 90], f2: [60, 89] }, p: [FLOOR, ['db', 'z']], dur: 1.3, lin: 1, an: 'h' },
  squatbb: { a: { ...STAND, ha: [47, 31, 0.42] }, b: { h: [38, 76], s: [52, 54], ha: [49, 55, 0.42] }, p: [FLOOR, ['bb']] },
  squatfront: { a: { ...STAND, ha: [57, 31, 0.26] }, b: { h: [39, 76], s: [48, 52], ha: [55, 53, 0.26] }, p: [FLOOR, ['bb']] },
  goblet: { a: { ...STAND, ha: [58, 38, 0.07] }, b: { h: [38, 76], s: [49, 53], ha: [57, 61, 0.07] }, p: [FLOOR, ['kb', 1]] },
  legpress: { a: { h: [40, 80], s: [20, 64], ha: [42, 84], f: [60, 58] }, b: { f: [70, 50] }, p: [FLOOR, ['slab', 14, 60, 44, 86], ['slab', 66, 36, 82, 66]], an: 'h' },
  legext: { a: { ...SIT, s: [42, 40], ha: [46, 68], f: [61, 84] }, b: { f: [78, 67] }, p: [FLOOR, SEAT, ['slab', 39, 34, 39, 68]], an: 'h' },
  legcurlseat: { a: { ...SIT, s: [42, 40], ha: [46, 68], f: [78, 67] }, b: { f: [56, 84] }, p: [FLOOR, SEAT, ['slab', 39, 34, 39, 68]], an: 'h' },
  legcurl: { a: { h: [50, 68], s: [76, 68], ha: [86, 74], f: [16, 69] }, b: { f: [34, 52] }, p: [FLOOR, ['box', 28, 72, 58, 0.34]], an: 'h' },
  sissy: { a: { ...STAND, ha: [66, 46] }, b: { h: [44, 66], s: [33, 43], ha: [56, 40] }, p: [FLOOR] },
  lungedb: { a: { ...STAND, ha: [52, 55, 0.24], f: [58, 90], f2: [42, 90] }, b: { h: [50, 70], s: [50, 44], ha: [52, 69, 0.24], f: [66, 90], f2: [30, 90] }, p: [FLOOR, ['db', 'z']] },
  lungebb: { a: { ...STAND, ha: [47, 31, 0.42], f: [58, 90], f2: [42, 90] }, b: { h: [50, 70], s: [50, 44], ha: [47, 45, 0.42], f: [66, 90], f2: [30, 90] }, p: [FLOOR, ['bb']] },
  bulgariandb: { a: { h: [48, 58], s: [49, 32], ha: [52, 57, 0.24], f: [58, 90], f2: [24, 66] }, b: { h: [46, 72], s: [48, 46], ha: [50, 71, 0.24] }, p: [FLOOR, ['box', 6, 66, 22], ['db', 'z']] },
  stepup: { a: { h: [52, 56], s: [54, 30], ha: [56, 55], f: [62, 72], f2: [46, 90] }, b: { h: [62, 38], s: [62, 12], ha: [65, 37], f: [62, 72], f2: [60, 72] }, p: [FLOOR, ['box', 54, 72, 22]], an: 'h' },
  bridge1: { a: { s: [24, 86], ha: [44, 88], h: [50, 86], f: [68, 90], f2: [84, 70] }, b: { h: [50, 70], f2: [80, 54] }, p: [FLOOR] },
  donkey: { a: { h: [42, 68], s: [68, 66], ha: [72, 90], f: [24, 88], f2: [24, 88] }, b: { f: [12, 58] }, p: [FLOOR] },
  hipthrust: { a: { s: [30, 70], h: [52, 84], ha: [52, 80, 0.3], f: [70, 90] }, b: { h: [54, 70], ha: [54, 66, 0.3] }, p: [FLOOR, ['box', 12, 72, 20], ['bb', 'k']] },
  slider: { a: { s: [24, 86], ha: [44, 88], h: [50, 72], f: [68, 90] }, b: { h: [50, 80], f: [84, 90] }, p: [FLOOR] },
  nordic: { a: { h: [40, 71], s: [40, 45], ha: [50, 50], f: [22, 88] }, b: { h: [52, 76], s: [74, 64], ha: [82, 84] }, p: [FLOOR], dur: 3.6 },
  hingedb: { a: { ...STAND, ha: [54, 56, 0.22] }, b: { h: [44, 58], s: [67, 46], ha: [64, 72, 0.22] }, p: [FLOOR, ['db']] },
  hingebb: { a: { ...STAND, ha: [54, 56, 0.24] }, b: { h: [44, 58], s: [67, 46], ha: [64, 72, 0.24] }, p: [FLOOR, ['bb']] },
  hinge1kb: { a: { ...STAND, f2: [48, 90] }, b: { s: [75, 52], ha: [72, 78], f2: [17, 52] }, p: [FLOOR, ['kb', 2]] },
  deadlift: { a: { h: [38, 70], s: [60, 54], ha: [59, 79, 0.25], f: [50, 90] }, b: { h: [50, 56], s: [50, 30], ha: [54, 56, 0.25] }, p: [FLOOR, ['bb']] },
  sumo: { a: { h: [44, 72], s: [58, 50], ha: [56, 79, 0.14], f: [50, 90, 0.42] }, b: { h: [50, 58], s: [50, 32], ha: [54, 58, 0.14] }, p: [FLOOR, ['bb']], view: 'front' },
  goodmorning: { a: { ...STAND, ha: [47, 31, 0.42] }, b: { h: [44, 58], s: [67, 47], ha: [66, 51, 0.42] }, p: [FLOOR, ['bb']] },
  swing: { a: { h: [42, 60], s: [62, 49], ha: [48, 72, 0.05], f: [50, 90, 0.22] }, b: { h: [50, 56], s: [50, 30], ha: [77, 32, 0.05] }, p: [FLOOR, ['kb', 1]], dur: 1.6 },
  abduct: { a: { ...SIT, s: [42, 40], ha: [48, 68], f: [61, 88, 0.12] }, b: { f: [61, 88, 0.46] }, p: [FLOOR, SEAT], an: 'h', view: 'front' },
  adduct: { a: { ...SIT, s: [42, 40], ha: [48, 68], f: [61, 88, 0.46] }, b: { f: [61, 88, 0.1] }, p: [FLOOR, SEAT], an: 'h', view: 'front' },
  calfdb: { a: { ...STAND, ha: [52, 55, 0.24] }, b: { h: [50, 52], s: [50, 26], ha: [52, 51, 0.24], f: [50, 87] }, p: [FLOOR, ['db', 'z']] },
  calfsit: { a: { ...SIT, ha: [58, 66] }, b: { f: [61, 86] }, p: [FLOOR, SEAT], an: 'h' },
  sideplank: { a: { h: [44, 76], s: [68, 64], ha: [69, 90], ha2: [68, 24], f: [14, 90], tw: 90 }, b: { h: [44, 74] }, p: [FLOOR], hold: 1, an: 'f', c2: null },
  crunch2: { a: { h: [52, 86], s: [26, 86], ha: [18, 80, 0.2], f: [72, 89] }, b: { s: [27, 80], ha: [20, 70, 0.2], c: 55 }, p: [FLOOR], an: 'h' },
  situp: { a: { h: [52, 86], s: [26, 86], ha: [18, 80, 0.2], f: [72, 89] }, b: { s: [46, 61], ha: [44, 52, 0.2], c: 20 }, p: [FLOOR], an: 'h' },
  revcrunch: { a: { ...SUP, ha: [44, 88], f: [70, 69] }, b: { h: [49, 80], f: [40, 58], c: 25 }, p: [FLOOR], an: 'h' },
  bicycle: { a: { h: [52, 86], s: [27, 80], ha: [20, 72, 0.2], f: [86, 80], f2: [62, 68], c: 30, tw: 18 }, b: { f: [62, 68], f2: [86, 80], tw: -18 }, p: [FLOOR], lin: 1, dur: 1.6, an: 'h' },
  twist: { a: { h: [48, 86], s: [36, 62], ha: [56, 66, 0.03], f: [72, 78], tw: 38 }, b: { tw: -38 }, p: [FLOOR], lin: 1, dur: 1.8, an: 'h' },
  flutter: { a: { ...SUP, ha: [44, 88], f: [86, 83], f2: [86, 75] }, b: { f: [86, 75], f2: [86, 83] }, p: [FLOOR], lin: 1, dur: 0.8, an: 'h' },
  vup: { a: { ...SUP, ha: [0, 84], f: [84, 85] }, b: { s: [34, 66], ha: [54, 52], f: [70, 56] }, p: [FLOOR], an: 'h' },
  deadbug: { a: { ...SUP, ha: [24, 62], ha2: [0, 84], f: [84, 84], f2: [67, 69] }, b: { ha: [0, 84], ha2: [24, 62], f: [67, 69], f2: [84, 84] }, p: [FLOOR], lin: 1, dur: 3, an: 'h' },
  climber: { a: { ...PUSH, f: [40, 86], f2: [14, 90] }, b: { f: [14, 90], f2: [40, 86] }, p: [FLOOR], lin: 1, dur: 0.7 },
  wheel: { a: { h: [42, 72], s: [60, 56], ha: [62, 80], f: [22, 88] }, b: { h: [52, 80], s: [78, 76], ha: [98, 82] }, p: [FLOOR, ['wheel']], dur: 3.2 },
  cablecrunch: { a: { h: [40, 70], s: [42, 46], ha: [47, 40, 0.1], f: [22, 88] }, b: { s: [56, 58], ha: [60, 60, 0.1], c: 45 }, p: [FLOOR, ['cable', 50, -6]] },
  pallof: { a: { ...STAND, ha: [58, 40, 0.03] }, b: { ha: [76, 40, 0.03] }, p: [FLOOR] },
  sprint: { a: { h: [50, 54], s: [55, 30], ha: [64, 40], ha2: [42, 46], f: [64, 78], f2: [36, 82] }, b: { ha: [42, 46], ha2: [64, 40], f: [36, 82], f2: [64, 78] }, p: [FLOOR], dur: 0.55, lin: 1 },
  cycle: { a: { h: [42, 58], s: [56, 36], ha: [72, 46], f: [56, 86], f2: [48, 72] }, b: { f: [48, 72], f2: [56, 86] }, p: [FLOOR, ['box', 37, 64, 10, 0.16], ['pad', 72, 49, 3, 3, 0.5]], lin: 1, dur: 1, an: 'h' },
  rowergo: { a: { h: [48, 80], s: [54, 56], ha: [74, 64, 0.1], f: [70, 84] }, b: { h: [36, 80], s: [30, 57], ha: [42, 66, 0.1] }, p: [FLOOR, ['cable', 88, 66], ['box', 30, 84, 22, 0.3]], an: 'h', dur: 2.2 },
  stride: { a: { h: [50, 56], s: [52, 30], ha: [66, 40], ha2: [44, 50], f: [60, 86], f2: [40, 88] }, b: { ha: [44, 50], ha2: [66, 40], f: [40, 88], f2: [60, 86] }, p: [FLOOR], dur: 1.1, lin: 1, an: 'h' },
  step: { a: { h: [50, 54], s: [52, 28], ha: [58, 44], ha2: [48, 54], f: [56, 76], f2: [50, 90] }, b: { ha: [48, 54], ha2: [58, 44], f: [50, 90], f2: [56, 76] }, p: [FLOOR], dur: 1, lin: 1, an: 'h' },
  rope: { a: { ...STAND, ha: [56, 52, 0.36] }, b: { h: [50, 52], s: [50, 26], ha: [56, 48, 0.36], f: [50, 86] }, p: [FLOOR, ['rope']], dur: 0.5 },
  burpee: { a: { h: [50, 40], s: [50, 14], ha: [52, -10], f: [50, 78] }, k: [{ ...STAND }, { h: [42, 76], s: [60, 62], ha: [66, 90], f: [50, 90] }, { ...PUSH }], b: { h: [44, 82], s: [70, 80], ha: [72, 90], f: [14, 90] }, p: [FLOOR], dur: 3.4, an: 'h' },
  jackx: { a: { ...STAND, ha: [52, 55, 0.24] }, b: { h: [50, 54], s: [50, 28], ha: [50, 4, 0.3], f: [50, 89, 0.42] }, p: [FLOOR], dur: 0.8, view: 'front', an: 'h' },
  boxing: { a: { h: [50, 57], s: [52, 32], ha: [78, 34], ha2: [58, 38], f: [60, 90], f2: [40, 90] }, b: { ha: [58, 38], ha2: [78, 34] }, p: [FLOOR], dur: 0.6, lin: 1 },
  boxjump: { a: { h: [36, 72], s: [47, 50], ha: [32, 66], f: [40, 90] }, b: { h: [66, 40], s: [66, 14], ha: [69, 39], f: [66, 74] }, p: [FLOOR, ['box', 56, 72, 24]], an: 'h', dur: 1.8 },
  skater: { a: { h: [50, 62], s: [55, 38], ha: [62, 50], f: [50, 90, 0.4], f2: [40, 76, -0.1] }, b: { f: [40, 76, -0.1], f2: [50, 90, 0.4] }, p: [FLOOR], view: 'front', dur: 1.2, lin: 1, an: 'h' },
  thruster: { a: { h: [38, 76], s: [50, 53], ha: [56, 50, 0.22], f: [50, 90] }, k: [{ h: [50, 56], s: [50, 30], ha: [55, 31, 0.22] }], b: { h: [50, 56], s: [50, 30], ha: [50, 5, 0.22] }, p: [FLOOR, ['kb', 2]] },
  catcow: { a: { h: [40, 70], s: [66, 68], ha: [68, 90], f: [20, 88], c: -28, hd: -20 }, b: { c: 50, hd: 30 }, p: [FLOOR], hold: 1, dur: 4, an: 'ha' },
  child: { a: { h: [38, 79], s: [61, 82], ha: [86, 88], f: [22, 88], c: 30 }, b: { s: [61, 83] }, p: [FLOOR], hold: 1, an: 'f' },
  wgs: { a: { h: [48, 74], s: [64, 58], ha: [66, 88], ha2: [66, 88], f: [66, 90], f2: [20, 90] }, b: { ha2: [58, 26], tw: -50 }, p: [FLOOR], hold: 1, dur: 4 },
  hipflex: { a: { h: [48, 72], s: [48, 46], ha: [52, 70], f: [66, 90], f2: [24, 88] }, b: { h: [53, 74], s: [52, 48] }, p: [FLOOR], hold: 1, dur: 4 },
  seatfold: { a: { h: [40, 86], s: [42, 60], ha: [58, 76], f: [74, 86] }, b: { s: [58, 70], ha: [76, 84], c: 30 }, p: [FLOOR], hold: 1, dur: 4, an: 'h' },
  quadst: { a: { ...STAND, f2: [40, 66], ha2: [42, 62] }, b: { f2: [38, 62], ha2: [40, 58] }, p: [FLOOR], hold: 1 },
  calfst: { a: { h: [46, 58], s: [58, 34], ha: [74, 34], f: [52, 90], f2: [30, 90] }, b: { h: [48, 58] }, p: [FLOOR, ['wall', 86]], hold: 1 },
  fig4: { a: { ...SUP, ha: [60, 68, 0.1], f: [66, 64], f2: [58, 72, -0.12] }, b: { f: [64, 62] }, p: [FLOOR], hold: 1, an: 'h' },
  chestst: { a: { ...STAND, ha: [50, 32, 0.72] }, b: { ha: [42, 32, 0.66] }, p: [FLOOR], hold: 1, view: 'front' },
  shst: { a: { ...STAND, ha: [60, 34, -0.12], ha2: [60, 40, 0.02] }, b: { ha: [60, 34, -0.2] }, p: [FLOOR], hold: 1, view: 'front' },
  trist: { a: { ...STAND, ha: [44, 20, 0.04], ha2: [48, 8, 0.0] }, b: { ha: [43, 22, 0.0] }, p: [FLOOR], hold: 1, view: 'back' },
  armcirc: { a: { ...STAND, ha: [51, 31, 0.76] }, b: { ha: [50, 5, 0.3] }, p: [FLOOR], lin: 1, dur: 2, view: 'front' },
  wrist: { a: { ...STAND, ha: [74, 36, 0.14] }, b: { ha: [74, 41, 0.14] }, p: [FLOOR], hold: 1, dur: 2 },
  pancake2: { a: { h: [40, 86], s: [42, 60], ha: [58, 76], f: [70, 86, 0.62] }, b: { s: [58, 70], ha: [76, 84], c: 25 }, p: [FLOOR], hold: 1, dur: 4, an: 'h', view: 'front' },
  inch: { a: { ...STAND }, k: [{ h: [46, 56], s: [58, 78], ha: [58, 90], f: [50, 90] }, { h: [62, 62], s: [84, 70], ha: [86, 90] }], b: { h: [80, 74], s: [106, 62], ha: [108, 90] }, p: [FLOOR], dur: 3.4 },
});
Object.assign(BY_ID, {
  liegestuetz: 'pushup', erhoehte_liegestuetz: 'inclpush', weite_liegestuetz: 'pushwide', decline_liegestuetz: 'declpush', explosiv_liegestuetz: 'pushfast', einarm_liegestuetz: 'pushone', ring_liegestuetz: 'pushring', enge_liegestuetz: 'pushclose',
  bank_dips: 'benchdip', dips: 'dips', ring_dips: 'ringdip', bankdruecken: 'bench', schraegbank_lh: 'incline', kh_bankdruecken: 'benchdb', kh_schraegbank: 'inclinedb', kh_bodenpresse: 'floorpress', brustpresse: 'chestpress', kh_fliegende: 'fly', kabel_cross: 'crossover', butterfly: 'pecdeck', enges_bankdruecken: 'benchclose',
  hspu_wand: 'hspuwall', schulterdruecken_lh: 'ohp', kh_schulterdruecken: 'ohpdb', arnold_press: 'ohpdb', schulterpresse: 'ohpseat', kb_press: 'ohpkb', seitheben: 'latraise', frontheben: 'frontraise', kabel_seitheben: 'latraise', band_seitheben: 'latraiseband', reverse_fly: 'revfly', face_pull: 'facepull', band_pull_apart: 'pullapart', reverse_butterfly: 'revpec', schulterheben: 'shrug',
  band_klimmzug: 'pullup', chinup: 'pullclose', klimmzug: 'pullup', weite_klimmzug: 'pullwide', archer_klimmzug: 'pullarcher', gewichts_klimmzug: 'pullup', einarm_klimmzug: 'pullone', latzug: 'pulldown', latzug_eng: 'pulldownclose', ueberzug_kabel: 'sapd',
  tisch_rudern: 'row', australian: 'row', ring_rudern: 'rowring', lh_rudern: 'bentrow', kh_rudern: 'bentrowdb', kabelrudern: 'cablerow', tbar: 'bentrow', ruder_masch: 'machrow', kb_rudern: 'bentrowkb', rueckenstrecker: 'backext',
  kh_curl: 'curldb', hammer_curl: 'curlham', konz_curl: 'curldb', lh_curl: 'curlbb', sz_curl: 'curlbb', kabel_curl: 'curlcable', trizeps_kabel: 'pushdown', trizeps_seil: 'pushdown', kh_trizeps_kopf: 'tricepoh', skullcrusher: 'skull', kickback: 'kickback', handgelenk_curl: 'wristcurl', farmers: 'farmer',
  kniebeuge_kg: 'squat', sprungkniebeuge: 'jump', pistol_box: 'pistol', goblet: 'goblet', kniebeuge: 'squatbb', frontkniebeuge: 'squatfront', beinpresse: 'legpress', hackenschmidt: 'legpress', beinstrecker: 'legext', sissy: 'sissy',
  ausfallschritt: 'lunge', step_up: 'stepup', kh_ausfallschritt: 'lungedb', bulgarian: 'bulgariandb', lh_ausfall: 'lungebb', glute_bridge: 'bridge_g', einbein_bridge: 'bridge1', kickback_po: 'donkey', hip_thrust: 'hipthrust', slider_curl: 'slider', nordic: 'nordic',
  kh_rdl: 'hingedb', einbein_rdl: 'hinge1kb', kb_swing: 'swing', kreuzheben: 'deadlift', rdl: 'hingebb', sumo: 'sumo', good_morning: 'goodmorning', beinbeuger: 'legcurl', beinbeuger_sitz: 'legcurlseat', abduktor: 'abduct', adduktor: 'adduct',
  kh_wadenheben: 'calfdb', wadenheben_masch: 'calf', wadenheben_sitz: 'calfsit', plank: 'plank', seitstuetz: 'sideplank', dead_bug: 'deadbug', crunch: 'crunch2', situp: 'situp', reverse_crunch: 'revcrunch', bicycle: 'bicycle', russian_twist: 'twist', flutter: 'flutter', v_ups: 'vup',
  ab_wheel: 'wheel', kabel_crunch: 'cablecrunch', pallof: 'pallof', laufen: 'run', gehen: 'walk', radfahren: 'cycle', ergometer: 'cycle', ruder_ergo: 'rowergo', crosstrainer: 'stride', stepper: 'step', sprints: 'sprint', seilspringen: 'rope',
  burpees: 'burpee', hampelmann: 'jackx', mountain: 'climber', schattenboxen: 'boxing', box_jump: 'boxjump', skater: 'skater', kb_thruster: 'thruster',
  katze_kuh: 'catcow', kindhaltung: 'child', weltbeste: 'wgs', hueftbeuger: 'hipflex', beinb_dehnen: 'seatfold', quad_dehnen: 'quadst', waden_dehnen: 'calfst', po_dehnen: 'fig4', pancake: 'pancake2', brust_dehnen: 'chestst', schulter_dehnen: 'shst', trizeps_dehnen: 'trist', armkreisen: 'armcirc', handgelenke: 'wrist', inchworm: 'inch',
});
export const moveOf = (e) => MOVES[e.mv] || MOVES[BY_ID[e.id] || BY_PAT[e.p] || BY_MUS[e.m] || 'stand'];

// ---------- Beschreibung → Bewegung (für eigene Übungen) ----------
// Kein Sprachmodell: Die Beschreibung wird nach Schlüsselwörtern durchsucht und der passendsten Bewegung zugeordnet.
const WORDS = {
  pushup: 'liegestütz push-up pushup drücken boden brust', pushwide: 'liegestütz weit breit', pushclose: 'liegestütz eng diamant trizeps', inclpush: 'liegestütz erhöht hände bank schräg', declpush: 'liegestütz füße erhöht decline',
  pike: 'pike schulter liegestütz hüfte hoch', hspuwall: 'handstand liegestütz wand drücken kopfüber', hs: 'handstand kopfüber halten', dips: 'dips barren stütz beugen', benchdip: 'dips bank stuhl trizeps', ringdip: 'dips ringe',
  bench: 'bankdrücken langhantel bank liegen drücken brust', benchdb: 'bankdrücken kurzhantel bank liegen drücken', incline: 'schrägbank langhantel drücken', inclinedb: 'schrägbank kurzhantel drücken', floorpress: 'boden liegen drücken kurzhantel', fly: 'fliegende flys bank kurzhantel arme öffnen', crossover: 'kabel cross brust zusammenführen stehen', chestpress: 'brustpresse maschine sitzen drücken',
  ohp: 'schulterdrücken überkopf langhantel stehen drücken', ohpdb: 'schulterdrücken überkopf kurzhantel drücken', ohpkb: 'kettlebell drücken überkopf', latraise: 'seitheben seitlich arme heben kurzhantel schulter', frontraise: 'frontheben vorne arme heben', revfly: 'reverse fly vorgebeugt hintere schulter arme öffnen', facepull: 'face pull kabel gesicht ziehen', pullapart: 'band auseinander ziehen pull apart', shrug: 'shrugs schultern heben nacken',
  hang: 'hängen stange aushängen halten', pullup: 'klimmzug stange hochziehen pull-up', pullwide: 'klimmzug weit breit', pullclose: 'klimmzug eng untergriff chin', pulldown: 'latzug latziehen kabel sitzen ziehen', row: 'rudern tisch stange körper hochziehen australian', rowring: 'rudern ringe', bentrow: 'rudern vorgebeugt langhantel ziehen', bentrowdb: 'rudern vorgebeugt kurzhantel ziehen', cablerow: 'rudern kabel sitzen ziehen', backext: 'rückenstrecker hyperextension oberkörper heben', mu: 'muscle-up stange über',
  curldb: 'curl bizeps kurzhantel arme beugen', curlbb: 'curl bizeps langhantel sz', curlcable: 'curl kabel band bizeps', pushdown: 'trizeps drücken kabel seil runter', tricepoh: 'trizeps über kopf strecken', skull: 'stirndrücken skullcrusher liegen trizeps', kickback: 'kickback trizeps vorgebeugt strecken', farmer: 'tragen gehen gewichte farmer walk',
  squat: 'kniebeuge hocke beugen beine squat', squatbb: 'kniebeuge langhantel nacken squat', squatfront: 'frontkniebeuge langhantel vorne', goblet: 'goblet kniebeuge kettlebell sandsack vor brust halten', jump: 'sprung kniebeuge springen hoch', pistol: 'einbeinig kniebeuge pistol', legpress: 'beinpresse maschine drücken beine', legext: 'beinstrecker sitzen strecken', legcurl: 'beinbeuger liegen beugen', wallsit: 'wandsitzen wand halten sitzen',
  lunge: 'ausfallschritt schritt nach vorne lunge', lungedb: 'ausfallschritt kurzhantel gewichte', bulgariandb: 'bulgarian split fuß erhöht hinten', stepup: 'step up aufsteigen kiste bank steigen', bridge_g: 'beckenheben brücke po glute bridge hüfte heben liegen', hipthrust: 'hip thrust langhantel hüfte bank', donkey: 'vierfüßler bein nach hinten kick po', nordic: 'nordic knien nach vorne ablassen',
  hinge: 'vorbeugen hüfte kreuzheben ohne gewicht', hingedb: 'rumänisch kreuzheben kurzhantel vorbeugen', hingebb: 'rumänisch kreuzheben langhantel', deadlift: 'kreuzheben langhantel boden heben deadlift', sumo: 'sumo kreuzheben breit', goodmorning: 'good morning langhantel nacken vorbeugen', swing: 'kettlebell swing schwingen', calf: 'wadenheben zehenspitzen fersen heben', calfdb: 'wadenheben kurzhantel',
  plank: 'plank unterarmstütz stütz halten brett', sideplank: 'seitstütz seitlich plank', hollow: 'hollow body schiffchen halten rücken liegen', crunch2: 'crunch bauch aufrollen', situp: 'sit-up situp aufsetzen', revcrunch: 'reverse crunch knie zur brust becken heben', legraise: 'beinheben liegen beine heben', bicycle: 'fahrrad crunch ellbogen knie', twist: 'russian twist drehen sitzen rotation', flutter: 'flutter kicks beine wechselnd', vup: 'klappmesser v-up', deadbug: 'dead bug käfer arm bein strecken rücken', climber: 'mountain climber bergsteiger knie ziehen stütz', wheel: 'bauchroller ab wheel ausrollen', kneeraise: 'hängen knie heben stange', hlegraise: 'hängen beine heben stange', lsit: 'l-sit stütz beine gestreckt halten', pallof: 'pallof anti rotation kabel band vor brust',
  run: 'laufen joggen rennen', walk: 'gehen spazieren wandern marschieren', sprint: 'sprint schnell rennen intervall', cycle: 'rad fahrrad ergometer treten spinning', rowergo: 'rudergerät ruderergometer', stride: 'crosstrainer ellipse', step: 'stepper treppe steigen', rope: 'seilspringen seil springen', burpee: 'burpee', jackx: 'hampelmann jumping jack', boxing: 'boxen schlagen schattenboxen sandsack', boxjump: 'box jump kiste springen aufspringen', skater: 'skater seitlich springen', thruster: 'thruster kniebeuge drücken überkopf', swim: 'schwimmen kraulen wasser',
  catcow: 'katze kuh vierfüßler rücken rund', child: 'kindhaltung knien ablegen dehnen', hipflex: 'hüftbeuger dehnen kniend', seatfold: 'vorbeuge sitzen beinbeuger dehnen', quadst: 'oberschenkel dehnen ferse po stehen', calfst: 'wade dehnen wand', chestst: 'brust dehnen arme öffnen', armcirc: 'armkreisen arme kreisen', inch: 'inchworm hände vorlaufen', deepsquat: 'tiefe hocke halten', stand: 'stehen stand',
};
const norm = (t) => (t || '').toLowerCase().replace(/[^a-zäöüß0-9]+/g, ' ').trim();
/** Liefert die passendsten Bewegungen zu einem Text: [{ k, score }], beste zuerst. */
export function guess(text, e = {}) {
  const ws = norm(text).split(' ').filter((w) => w.length > 2), out = [];
  for (const [k, kw] of Object.entries(WORDS)) {
    if (!MOVES[k]) continue; const ks = norm(kw).split(' '); let sc = 0;
    ks.forEach((key, i) => { if (ws.some((w) => w === key || (key.length > 2 && w.startsWith(key)) || (key.length > 4 && w.includes(key)) || (w.length > 4 && key.startsWith(w.slice(0, -1))))) sc += i === 0 ? 3 : 1; });
    if (sc) out.push({ k, score: sc });
  }
  out.sort((a, b) => b.score - a.score);
  const fb = BY_PAT[e.p] || BY_MUS[e.m] || 'stand'; if (!out.find((o) => o.k === fb)) out.push({ k: fb, score: 0 });
  return out.slice(0, 5);
}
export const moveName = (k) => { const w = (WORDS[k] || k).split(' ')[0]; return w[0].toUpperCase() + w.slice(1); };

function ik(a, b, len, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.min(Math.hypot(dx, dy), len * 2 - 0.01));
  const a0 = Math.atan2(dy, dx), A = Math.acos(d / (2 * len)) * dir;
  const j = [a[0] + len * Math.cos(a0 + A), a[1] + len * Math.sin(a0 + A)];
  return [j, [a[0] + d * Math.cos(a0), a[1] + d * Math.sin(a0)]];
}
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export function joints(m, t) {
  let a = m.a, b = { ...a, ...m.b };
  if (m.k) { const seq = [m.a, ...m.k.map((p) => ({ ...m.a, ...p })), b], x = Math.min(0.9999, Math.max(0, t)) * (seq.length - 1), i = Math.floor(x); a = seq[i]; b = { ...a, ...seq[i + 1] }; t = x - i; t = t * t * (3 - 2 * t); }
  const g = (k, k0) => mix(a[k] || a[k0], b[k] || b[k0] || a[k] || a[k0], t);
  const h = g('h'), s0 = g('s'), d = Math.hypot(s0[0] - h[0], s0[1] - h[1]) || 1, u = [(s0[0] - h[0]) / d, (s0[1] - h[1]) / d];
  const s = [h[0] + u[0] * L.torso, h[1] + u[1] * L.torso], head = [s[0] + u[0] * 9.5, s[1] + u[1] * 9.5];
  const kb = m.kb || -1;
  const eb = m.eb || 1, lat = (k, k0) => { const p = a[k] || a[k0], q = b[k] || b[k0] || p, x = p && p[2], y = q && q[2]; return x == null && y == null ? null : (x ?? y) + ((y ?? x) - (x ?? y)) * t; };
  return { h, s, head, arm: ik(s, g('ha'), L.arm, eb), arm2: ik(s, g('ha2', 'ha'), L.arm, eb), leg: ik(h, g('f'), L.leg, kb), leg2: ik(h, g('f2', 'f'), L.leg, kb),
    raw: { ha: g('ha'), ha2: g('ha2', 'ha'), f: g('f'), f2: g('f2', 'f') }, lat: { ha: lat('ha'), ha2: lat('ha2', 'ha'), f: lat('f'), f2: lat('f2', 'f') } };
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
/** true, wenn die Bewegung von Haltung a nach b ein Ablassen ist (größeres y = tiefer). */
export const lowers = (m) => { const b = { ...m.a, ...m.b }; let d = b.s[1] - m.a.s[1]; if (Math.abs(d) < 2 && b.ha && m.a.ha) d = b.ha[1] - m.a.ha[1]; return d >= 0; };
export function phase(m, time) {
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
    if (!document.hidden) document.querySelectorAll('svg.figure[data-live]').forEach((el) => { const e = reg(el.dataset.live); if (e) { const m = moveOf(e); el.querySelector('.bd').innerHTML = body(m, phase(m, ts / 1000)); } });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
export const _test = { MOVES, BY_ID, BY_PAT, joints, WORDS };
