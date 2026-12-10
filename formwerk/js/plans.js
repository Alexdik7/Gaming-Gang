// Ziele, Schwerpunkte, Skill-Pfade und der Plan-Vorschlag. Reine Daten + Logik, kein DOM.
export const MUS = { brust: 'Brust', lat: 'Latissimus', ruecken: 'Oberer Rücken', schulter: 'Schultern', bizeps: 'Bizeps', trizeps: 'Trizeps', unterarm: 'Unterarme & Griff', bauch: 'Bauch & Rumpf', ruecken_u: 'Unterer Rücken', po: 'Gesäß', quad: 'Oberschenkel', beinb: 'Beinbeuger', waden: 'Waden', ganz: 'Ganzkörper' };
export const EQ = { none: 'Ohne Gerät', bar: 'Klimmzugstange', dip: 'Barren', ring: 'Ringe', kh: 'Kurzhanteln', kb: 'Kettlebell', lh: 'Langhantel', masch: 'Maschinen', kabel: 'Kabelzug', band: 'Bänder', rad: 'Bauchroller', seil: 'Springseil', ausd: 'Cardiogerät' };
export const CAT = { c: 'Calisthenics', k: 'Kraft', a: 'Ausdauer', m: 'Beweglichkeit' };
export const LVL = ['', 'Einsteiger', 'Fortgeschritten', 'Profi'];
export const EQ_SETS = [
  { id: 'nix', n: 'Ohne Geräte', d: 'Nur der eigene Körper', eq: [] },
  { id: 'park', n: 'Calisthenics-Park', d: 'Stange und Barren', eq: ['bar', 'dip'] },
  { id: 'heim', n: 'Zuhause', d: 'Stange, Kurzhanteln, Bänder', eq: ['bar', 'kh', 'band'] },
  { id: 'studio', n: 'Fitnessstudio', d: 'Alles vorhanden', eq: ['bar', 'dip', 'kh', 'kb', 'lh', 'masch', 'kabel', 'band', 'ausd', 'seil', 'rad'] },
];

export const GOALS = [
  { id: 'calis', n: 'Calisthenics', icon: '🤸', star: 1, d: 'Kraft und Körperbeherrschung mit dem eigenen Gewicht – von der ersten Liegestütze bis zu Muscle-up, Handstand und Planche.',
    focus: [
      { id: 'grund', n: 'Grundlagen & Kraft', d: 'Drücken, Ziehen, Beine, Rumpf – das Fundament' },
      { id: 'mu', n: 'Skill: Muscle-up', d: 'Explosive Zugkraft und der Übergang über die Stange' },
      { id: 'hs', n: 'Skill: Handstand', d: 'Balance, Schulterkraft, Handstand-Liegestütze' },
      { id: 'fl', n: 'Skill: Front Lever', d: 'Waagerecht unter der Stange hängen' },
      { id: 'pl', n: 'Skill: Planche', d: 'Waagerecht auf den Händen schweben' },
      { id: 'ls', n: 'Skill: L-Sit & Rumpf', d: 'Stützkraft und ein eiserner Bauch' },
      { id: 'pistol', n: 'Skill: Pistol Squat', d: 'Einbeinige Kniebeuge – starke Beine ohne Gewichte' },
    ] },
  { id: 'muskel', n: 'Muskelaufbau', icon: '💪', d: 'Mehr Muskelmasse: mittlere Wiederholungen, genug Sätze, stetig steigern.',
    focus: [
      { id: 'auto', n: 'Ausgewogen', d: 'Aufteilung passend zu deinen Trainingstagen' },
      { id: 'ok', n: 'Schwerpunkt Oberkörper', d: 'Brust, Rücken, Schultern, Arme' },
      { id: 'uk', n: 'Schwerpunkt Beine & Po', d: 'Oberschenkel, Gesäß, Waden' },
    ] },
  { id: 'kraft', n: 'Maximalkraft', icon: '🏋️', d: 'Stärker werden in den großen Grundübungen: schwere Gewichte, wenige Wiederholungen, lange Pausen.',
    focus: [{ id: 'auto', n: 'Grundübungen 5×5', d: 'Kniebeuge, Drücken, Ziehen, Heben' }] },
  { id: 'fett', n: 'Fettabbau', icon: '🔥', d: 'Viel Energie verbrauchen und Muskeln erhalten: Kraftzirkel mit kurzen Pausen plus Ausdauer.',
    focus: [
      { id: 'zirkel', n: 'Kraftzirkel + HIIT', d: 'Kurze Pausen, hoher Puls' },
      { id: 'mix', n: 'Kraft + Ausdauer im Wechsel', d: 'Krafttage und lockere Ausdauertage' },
    ] },
  { id: 'ausdauer', n: 'Ausdauer', icon: '🏃', d: 'Herz und Kreislauf stärken: längere gleichmäßige Einheiten und knackige Intervalle.',
    focus: [
      { id: 'grund', n: 'Grundlagenausdauer', d: 'Länger und locker' },
      { id: 'hiit', n: 'Intervalle (HIIT)', d: 'Kurz und hart' },
    ] },
  { id: 'beweglich', n: 'Beweglichkeit', icon: '🧘', d: 'Geschmeidiger werden, Verspannungen lösen, besser regenerieren.',
    focus: [
      { id: 'ganz', n: 'Ganzer Körper', d: 'Runde für alle Bereiche' },
      { id: 'unten', n: 'Hüfte & Beine', d: 'Für tiefe Hocke und Spagat-Richtung' },
      { id: 'oben', n: 'Schultern & Rücken', d: 'Gegen den Schreibtisch-Rücken' },
    ] },
  { id: 'fit', n: 'Allgemeine Fitness', icon: '⚡', d: 'Von allem etwas: Kraft, Ausdauer und Beweglichkeit für einen gesunden Alltag.',
    focus: [{ id: 'auto', n: 'Rundum fit', d: 'Ganzkörper-Kraft mit kurzem Ausdauer-Teil' }] },
];

// Skill-Pfade: Stufen von leicht nach schwer
export const SKILLS = {
  mu: { n: 'Muscle-up', chain: ['klimmzug', 'explosiv_klimmzug', 'dips', 'stangen_dips', 'mu_neg', 'muscle_up', 'ring_mu'] },
  hs: { n: 'Handstand', chain: ['pike_pu', 'crow', 'wall_walk', 'hs_wand', 'hs_frei', 'hspu_wand', 'hspu_frei'] },
  fl: { n: 'Front Lever', chain: ['australian', 'klimmzug', 'fl_tuck', 'fl_adv', 'fl_ein', 'fl_straddle', 'front_lever'] },
  pl: { n: 'Planche', chain: ['pl_lean', 'crow', 'pseudo_planche_pu', 'pl_tuck', 'pl_adv', 'pl_straddle', 'planche'] },
  ls: { n: 'L-Sit & Rumpf', chain: ['knieheben_haeng', 'lsit_tuck', 'lsit_ein', 'lsit', 'beinheben_haeng', 'toes_to_bar', 'vsit'] },
  pistol: { n: 'Pistol Squat', chain: ['kniebeuge_kg', 'ausfallschritt', 'bulgarian_kg', 'pistol_box', 'cossack', 'shrimp', 'pistol'] },
  bl: { n: 'Back Lever', chain: ['dead_hang', 'skin_cat', 'bl_tuck', 'back_lever'] },
};

const T = {
  A: ['Ganzkörper A', [['push_h', 'main'], ['pull_v', 'main'], ['knee', 'main'], ['hinge', 'acc'], ['push_v', 'acc'], ['core', 'core']]],
  B: ['Ganzkörper B', [['push_v', 'main'], ['pull_h', 'main'], ['lunge', 'main'], ['glute hinge', 'acc'], ['dip triceps', 'acc'], ['core_s', 'core']]],
  C: ['Ganzkörper C', [['dip push_h', 'main'], ['pull_v', 'main'], ['hinge knee', 'main'], ['lunge', 'acc'], ['reardelt delts', 'iso'], ['core', 'core']]],
  U: ['Oberkörper', [['push_h', 'main'], ['pull_v', 'main'], ['push_v', 'acc'], ['pull_h', 'acc'], ['biceps', 'iso'], ['triceps', 'iso']]],
  L: ['Unterkörper', [['knee', 'main'], ['hinge', 'main'], ['lunge', 'acc'], ['ham_iso glute', 'iso'], ['calves', 'iso'], ['core', 'core']]],
  PUSH: ['Drücken', [['push_h', 'main'], ['push_v', 'main'], ['dip chest_iso push_h', 'acc'], ['delts', 'iso'], ['triceps', 'iso']]],
  PULL: ['Ziehen', [['pull_v', 'main'], ['pull_h', 'main'], ['pull_v lat_iso', 'acc'], ['reardelt', 'iso'], ['biceps', 'iso'], ['core', 'core']]],
  LEGS: ['Beine', [['knee', 'main'], ['hinge', 'main'], ['lunge', 'acc'], ['ham_iso glute', 'iso'], ['calves', 'iso'], ['core_s', 'core']]],
};
const SPLIT = { 2: 'AB', 3: 'ABC', 4: 'ULUL', 5: ['PUSH', 'PULL', 'LEGS', 'U', 'L'], 6: ['PUSH', 'PULL', 'LEGS', 'PUSH', 'PULL', 'LEGS'] };
const CARDIO_MIN = [0, 20, 30, 40];

/** Standard-Vorgabe für eine einzelne Übung (auch beim Hinzufügen von Hand). */
export function defItem(ex, lvl = 2, kind = 'acc', goal = 'muskel') {
  const it = { ex: ex.id, t: ex.t, sets: 3, tgt: 10, w: 0, rest: 90 };
  if (ex.t) {
    if (ex.p === 'cardio') Object.assign(it, { sets: 1, tgt: CARDIO_MIN[lvl] * 60, rest: 0 });
    else if (ex.p === 'mob') Object.assign(it, { sets: 2, tgt: 45, rest: 10 });
    else if (ex.p === 'hiit') Object.assign(it, { sets: 4, tgt: 30, rest: 30 });
    else if (ex.p.startsWith('skill')) Object.assign(it, { sets: 5, tgt: ex.l >= lvl ? 10 : 20, rest: 90 });
    else Object.assign(it, { tgt: ex.l >= lvl && ex.l > 1 ? 25 : [0, 30, 45, 60][lvl], rest: 60 });
    return it;
  }
  const hard = ex.c === 'c' && ex.l >= lvl && ex.l > 1;
  if (goal === 'kraft') Object.assign(it, kind === 'main' ? { sets: 5, tgt: 5, rest: 180 } : kind === 'core' ? { tgt: 12, rest: 60 } : { tgt: 8, rest: 120 });
  else if (goal === 'fett') Object.assign(it, { tgt: 15, rest: 30 });
  else if (goal === 'calis') Object.assign(it, kind === 'main' ? { sets: 4, tgt: 8, rest: 120 } : kind === 'core' ? { tgt: 12, rest: 60 } : { tgt: 10, rest: 90 });
  else if (goal === 'fit') Object.assign(it, { tgt: 12, rest: 60 });
  else Object.assign(it, kind === 'main' ? { sets: lvl > 1 ? 4 : 3, tgt: 8, rest: 120 } : kind === 'iso' ? { tgt: 12, rest: 60 } : kind === 'core' ? { tgt: 15, rest: 45 } : { tgt: 10, rest: 90 });
  if (hard) it.tgt = Math.min(it.tgt, ex.l === 3 ? 5 : kind === 'main' ? 6 : 10);
  if (ex.p === 'plyo' || ex.p === 'hiit') Object.assign(it, { tgt: 12, rest: 45 });
  return it;
}

/** Plan-Vorschlag. o = { goal, focus, lvl, eq: [..], days, done: {id: true} }, all = Übungsliste */
export function generate(o, all) {
  const G = GOALS.find((g) => g.id === o.goal), F = G.focus.find((f) => f.id === o.focus) || G.focus[0];
  const body = o.goal === 'calis', eq = new Set(['none', ...o.eq.filter((x) => !body || ['bar', 'dip', 'ring'].includes(x))]), lvl = o.lvl, by = Object.fromEntries(all.map((e) => [e.id, e]));
  const used = new Set(); let day = new Set();
  const ok = (e) => eq.has(e.e) && e.l <= lvl;
  const pick = (pats, f) => {
    const ps = pats.split(' ');
    let best = null, bs = -1e9;
    all.forEach((e, i) => {
      if (!ps.includes(e.p) || !ok(e) || day.has(e.id)) return;
      let s = e.l * 10 - i * 0.001 - ps.indexOf(e.p) * 3;
      if (body ? e.c === 'c' : e.e !== 'none') s += 100;
      if (!body && o.goal !== 'fett' && (e.e === 'lh' || e.e === 'kh')) s += 4;
      if (used.has(e.id)) s -= 60;
      if (s > bs) bs = s, best = e;
    });
    if (best) used.add(best.id), day.add(best.id);
    return best;
  };
  const build = (key, extra) => {
    const [name, slots] = T[key], items = []; day = new Set();
    for (const [pats, kind] of slots) { const e = pick(pats); if (e) items.push(defItem(e, lvl, kind, o.goal)); }
    return { name, items: items.concat(extra || []) };
  };
  const cardio = (min) => { const e = pick('cardio'); const it = defItem(e, lvl); if (min) it.tgt = min * 60; return it; };
  const hiit = (n) => { const r = []; for (let i = 0; i < n; i++) { const e = pick('hiit plyo'); if (e) r.push(defItem(e, lvl)); } return r; };
  const number = (days) => { const c = {}; days.forEach((d) => c[d.name] = (c[d.name] || 0) + 1); const k = {}; days.forEach((d) => { if (c[d.name] > 1) { k[d.name] = (k[d.name] || 0) + 1; d.name += ' ' + k[d.name]; } }); return days; };
  let days = [];
  const keys = [...SPLIT[o.days]];

  if (o.goal === 'beweglich') {
    const want = { unten: ['quad', 'beinb', 'po', 'waden', 'ruecken_u', 'ganz'], oben: ['schulter', 'brust', 'trizeps', 'unterarm', 'ruecken_u', 'bauch', 'ganz'] }[F.id];
    const pool = all.filter((e) => e.p === 'mob' && ok(e) && (!want || want.includes(e.m)));
    const n = Math.min(o.days, 3), per = Math.max(6, Math.ceil(pool.length / n));
    for (let d = 0; d < o.days; d++) {
      const items = []; for (let k = 0; k < per; k++) items.push(defItem(pool[(d * per + k) % pool.length], lvl));
      days.push({ name: 'Beweglichkeit', items: items.filter((x, i, a) => a.findIndex((y) => y.ex === x.ex) === i) });
    }
  } else if (o.goal === 'ausdauer') {
    for (let d = 0; d < o.days; d++) { day = new Set();
      used.delete([...used].find((id) => by[id].p === 'cardio' && d % 2 === 0));
      if (F.id === 'hiit' ? d % 3 !== 2 : d % 3 === 1) days.push({ name: 'Intervalle', items: [cardio(8), ...hiit(5), defItem(pick('core'), lvl, 'core', 'fit')] });
      else days.push({ name: d % 3 === 2 ? 'Langer Lauf' : 'Grundlage', items: [cardio(CARDIO_MIN[lvl] + (d % 3 === 2 ? 10 : 0)), defItem(pick('core_s core'), lvl, 'core', 'fit')] });
    }
  } else if (o.goal === 'fett') {
    for (let d = 0; d < o.days; d++) {
      day = new Set();
      if (F.id === 'mix' && d % 2) days.push({ name: 'Ausdauer', items: [cardio(CARDIO_MIN[lvl] + 5), defItem(pick('core'), lvl, 'core', 'fett'), defItem(pick('core_s'), lvl, 'core', 'fett')] });
      else days.push(Object.assign(build('ABC'[d % 3], hiit(2)), { name: 'Zirkel ' + 'ABC'[d % 3] }));
    }
  } else if (body && F.id !== 'grund') {
    const ch = SKILLS[F.id].chain.map((id) => by[id]).filter((e) => eq.has(e.e));
    let st = ch.findIndex((e) => !(o.done || {})[e.id]);
    if (!Object.keys(o.done || {}).some((id) => ch.some((e) => e.id === id))) st = [0, 0, 2, 4][lvl];
    st = Math.max(0, Math.min(st < 0 ? ch.length - 2 : st, ch.length - 2));
    for (let d = 0; d < o.days; d++) {
      const items = []; day = new Set();
      if (eq.has('none') && by.handgelenke && ['hs', 'pl', 'ls'].includes(F.id)) items.push(Object.assign(defItem(by.handgelenke, lvl), { sets: 1, tgt: 60 }));
      ch.slice(st, st + 2).reverse().forEach((e, i) => { if (e.l > lvl && !e.p.startsWith('skill')) e = pick(e.p) || e; if (items.some((x) => x.ex === e.id)) return; used.add(e.id); day.add(e.id); const it = defItem(e, lvl, 'main', 'calis'); if (!e.t) it.tgt = i ? 8 : 5, it.sets = 4; else it.tgt = i ? 20 : 10; it.rest = 120; items.push(it); });
      const rest = F.id === 'pistol' ? (d % 2 ? ['push_h', 'pull_v', 'core'] : ['dip push_v', 'pull_h', 'core_s']) : (d % 2 ? ['pull_h', 'push_v', 'lunge', 'core_s'] : ['push_h dip', 'pull_v', 'knee', 'core']);
      rest.forEach((p) => { const e = pick(p); if (e) items.push(defItem(e, lvl, p.startsWith('core') ? 'core' : 'acc', 'calis')); });
      days.push({ name: SKILLS[F.id].n + ' ' + 'ABCDEF'[d % 2], items });
    }
  } else {
    if (F.id === 'ok' && o.days >= 4) keys[keys.lastIndexOf('L') < 0 ? keys.length - 1 : keys.lastIndexOf('L')] = 'U';
    if (F.id === 'uk' && o.days >= 4) keys[keys.lastIndexOf('U') < 0 ? 0 : keys.lastIndexOf('U')] = 'L';
    days = keys.map((k) => { const d = build(k);
      if (F.id === 'ok' && o.days < 4) ['biceps', 'triceps'].forEach((p) => { const e = pick(p); if (e) d.items.splice(-1, 0, defItem(e, lvl, 'iso', o.goal)); });
      if (F.id === 'uk' && o.days < 4) ['glute', 'calves'].forEach((p) => { const e = pick(p); if (e) d.items.splice(-1, 0, defItem(e, lvl, 'iso', o.goal)); });
      if (o.goal === 'fit') d.items.push(cardio(10));
      return d; });
  }
  const eqn = EQ_SETS.find((s) => s.eq.length === o.eq.length && s.eq.every((x) => o.eq.includes(x)));
  return { id: 'p' + Date.now().toString(36), name: G.n + (G.focus.length > 1 && F.id !== 'auto' ? ' – ' + F.n.replace('Skill: ', '') : ''), goal: o.goal, focus: F.id, lvl, info: `${LVL[lvl]} · ${o.days}× pro Woche · ${eqn ? eqn.n : 'Eigene Ausstattung'}`, next: 0, days: number(days) };
}
