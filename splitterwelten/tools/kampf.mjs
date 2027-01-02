// Wie schwer ist Vulkor? Ein Bot kämpft auf ebenem Boden: weicht aus, springt (nicht immer), schlägt zu, wenn die Brust offen ist.
// node tools/kampf.mjs [Waffenwucht] [Anteil verpasster Sprünge] [Spieler]
import { ID } from '../js/data/blocks.js'; import { Herde } from '../js/sim/wesen.js'; import { zufall } from '../js/world/noise.js'; import { WESEN } from '../js/data/wesen.js'; const WELLE = 3; import { pathToFileURL } from 'node:url';
export function duell(saat, wucht = 10, patzer = .3, n = 1) {
  const Q = {}, H = new Herde((x, y) => y < 1 ? ID.glutstein : 0, { zufall: zufall(saat) }), r = zufall(saat + 99), P = Array.from({ length: n }, (_, i) => ({ nr: i, x: 6 + i, y: 1, z: 3 * i, vy: 0, hau: 0, leid: 0 })), w = H.rufBoss(.5, 1, .5); let t = 0;
  for (; t < 400 && !w.tot; t += .05) {
    H.schritt(.05, { spieler: P, tag: 1 });
    for (const e of H.ev.splice(0)) if (e.t === 'hieb') { P[e.wen].leid += e.n; const k = e.von?.length === 2 && e.art === 'vulkor' && e.n === WELLE ? 'welle' : e.art; Q[k] = (Q[k] || 0) + e.n / n; }
    for (const p of P) { p.hau -= .05; const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz), geh = v => { p.x += dx / d * v * .05; p.z += dz / d * v * .05; };
      if (w.zu === 'hammer') { if (d < 6) geh(-4); } else if (d > 2.7) geh(4.5); for (const q of H.l) if (q.art === 'schlackling' && !q.tot && (q.zu === 'scharrt' || q.zu === 'rennt')) { if (q.zu === 'scharrt' && q.t > .1) q.weicht = r() > patzer; else if (q.weicht && q.r) { p.x += -q.r[1] * 4.5 * .05; p.z += q.r[0] * 4.5 * .05; } } p.y = Math.max(1, p.y + p.vy * .05); p.vy = p.y > 1 ? p.vy - 1.35 : 0;
      for (const k of H.ringe || []) { const q = Math.hypot(p.x - k.x, p.z - k.z) - k.r; if (q > 0 && q < 2 && p.y === 1) { k.plan ||= {}; k.plan[p.nr] ??= r() > patzer; if (k.plan[p.nr]) { p.vy = 8; p.y = 1.01; } } }
      const z = [w, ...H.l.filter(q => q !== w && !q.tot)].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (p.hau <= 0 && Math.hypot(z.x - p.x, z.z - p.z) < 3.4) { p.hau = .55; H.treffer(z, wucht, p); } }
  }
  return { sieg: !!w.tot, t, leid: P.map(p => p.leid), leben: w.leben, Q };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const [wu = 10, pa = .3, n = 1] = process.argv.slice(2).map(Number), L = Array.from({ length: 30 }, (_, i) => duell(i + 1, wu, pa, n)), m = f => (L.reduce((a, q) => a + f(q), 0) / L.length).toFixed(1); console.log(`Wucht ${wu}, Patzer ${pa}, ${n} Spieler: besiegt ${L.filter(q => q.sieg).length}/30, Dauer ${m(q => q.t)} s, Schaden je Kopf ${m(q => q.leid.reduce((a, b) => a + b, 0) / n)} (20 = ein Leben)`, Object.fromEntries(['welle', 'vulkor', 'schlackling'].map(k => [k, +m(q => q.Q[k] || 0)]))); void WESEN; }
