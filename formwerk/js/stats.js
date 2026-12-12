// Auswertung: Kalorien (Schätzung über MET), Belastung, Bestwerte, Trends. Kein DOM.
const MET = { laufen: 9, gehen: 4.3, radfahren: 7, schwimmen: 7, ergometer: 7, ruder_ergo: 7, crosstrainer: 5.5, stepper: 8.5, seilspringen: 11 };
const MET_P = { cardio: 7, hiit: 9, plyo: 8, mob: 2.5 };
export const metOf = (e) => !e ? 4.5 : MET[e.id] || MET_P[e.p] || (e.c === 'c' ? 5 : 4.5);

/** Geschätzter Energieverbrauch einer Einheit in kcal: MET × kg × Stunden, mit der Anstrengung (RPE) gewichtet. */
export function kcal(s, kg, by) {
  let w = 0, m = 0, fix = 0, fixT = 0;
  for (const it of s.items) {
    const e = by[it.ex], n = it.sets.filter((x) => x.done);
    if (e && e.t && (e.p === 'cardio')) { const sec = n.reduce((a, x) => a + x.v, 0); fix += metOf(e) * kg * sec / 3600; fixT += sec; }
    else { w += n.length; m += metOf(e) * n.length; }
  }
  const rest = Math.max(0, s.dur - fixT), f = 0.8 + ((s.rpe || 6) - 1) / 9 * 0.45;
  return Math.round(fix * f + (w ? m / w : 0) * kg * rest / 3600 * f * (w ? 1 : 0));
}
/** Belastung nach der Session-RPE-Methode: Anstrengung × Minuten. */
export const load = (s) => Math.round((s.rpe || 6) * s.dur / 60);
/** Bewegtes Gewicht in kg (Gewicht × Wiederholungen). */
export const volume = (s) => Math.round(s.items.reduce((a, it) => a + (it.t ? 0 : it.sets.reduce((b, x) => b + (x.done ? x.v * (x.w || 0) : 0), 0)), 0));
/** Bestwert einer Übung in einer Einheit. unit: 'kg' (geschätzte Maximalkraft), 'wdh' oder 's'. */
export function metric(it, e) {
  const n = it.sets.filter((x) => x.done && x.v > 0);
  if (!n.length) return null;
  if (e ? e.t : it.t) return { v: Math.max(...n.map((x) => x.v)), unit: 's' };
  if (n.some((x) => x.w > 0)) return { v: Math.max(...n.map((x) => (x.w || 0) * (1 + x.v / 30))), unit: 'kg' };
  return { v: Math.max(...n.map((x) => x.v)), unit: 'wdh' };
}
/** Verlauf einer Übung über alle Einheiten: [{d, v, unit}] */
export function series(log, id, by) {
  const r = [];
  for (const s of log) for (const it of s.items) if (it.ex === id) { const m = metric(it, by[id]); if (m) r.push({ d: s.date, ...m }); }
  const u = r.length && r[r.length - 1].unit;
  return r.filter((x) => x.unit === u);
}
/** 1 besser, -1 schlechter, 0 gleich: die letzten bis zu 3 Werte gegen die davor. */
export function trend(v) {
  if (v.length < 2) return 0;
  const k = Math.min(3, Math.floor(v.length / 2)), avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const a = avg(v.slice(-k)), b = avg(v.slice(-2 * k, -k));
  return a > b * 1.02 ? 1 : a < b * 0.98 ? -1 : 0;
}
export function weekStart(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }

// Mitarbeitende Muskeln je Bewegungsmuster (Anteil an einem Satz)
const SIDE = { push_h: { trizeps: 0.5, schulter: 0.4 }, push_v: { trizeps: 0.5, brust: 0.2 }, dip: { brust: 0.5, schulter: 0.4 }, pull_v: { bizeps: 0.5, ruecken: 0.4, unterarm: 0.3 }, pull_h: { bizeps: 0.5, lat: 0.5 }, knee: { po: 0.6 }, lunge: { po: 0.6 }, hinge: { po: 0.6, ruecken_u: 0.5 }, hang: { lat: 0.3 }, core_s: { schulter: 0.2 }, cardio: { quad: 0.5, waden: 0.4 }, hiit: { quad: 0.5, bauch: 0.4, schulter: 0.3 }, plyo: { waden: 0.5, po: 0.4 } };
/** Sätze je Muskel seit einem Zeitpunkt: { muskel: sätze } – Hauptmuskel zählt voll, Helfer anteilig. */
export function muscles(log, since, by) {
  const r = {}, add = (k, v) => { if (k === 'ganz') ['quad', 'po', 'bauch', 'schulter', 'brust', 'lat'].forEach((x) => r[x] = (r[x] || 0) + v * 0.5); else r[k] = (r[k] || 0) + v; };
  for (const s of log) if (s.date >= since) for (const it of s.items) { const e = by[it.ex], n = it.sets.filter((x) => x.done).length; if (!e || !n) continue; add(e.m, n); for (const [k, f] of Object.entries(SIDE[e.p] || (String(e.p).startsWith('skill') ? { bauch: 0.4, schulter: 0.4 } : {}))) if (k !== e.m) add(k, n * f); }
  for (const k in r) r[k] = Math.round(r[k] * 10) / 10;
  return r;
}
/** Wochen in Folge mit mindestens einer Einheit (die laufende zählt, wenn schon trainiert). */
export function streak(log, now) {
  const W = 7 * 864e5, has = (w) => log.some((s) => s.date >= w - 36e5 && s.date < w + W - 36e5); let w = weekStart(now), n = 0;
  if (!has(w)) w -= W;
  while (has(w)) { n++; w -= W; }
  return n;
}
