// Wie schwer ist Vulkor? Ein Bot kämpft auf ebenem Boden: weicht aus, springt (nicht immer), schlägt zu, wenn die Brust offen ist.
// node tools/kampf.mjs [Waffenwucht] [Anteil verpasster Sprünge] [Spieler] [aurun|mornak]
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
// Aurun auf dem Sturmhorst: Insel mit Rand, zehn Säulen. Der Bot läuft aus den Kreisen und sucht bei Böen eine Säule
export function duellAurun(saat, wucht = 12, patzer = .3, n = 1) {
  const saeule = Array.from({ length: 10 }, (_, i) => [Math.round(Math.cos(i * .628) * 18), Math.round(Math.sin(i * .628) * 18)]), Q = {}, H = new Herde((x, y, z) => y < 1 && y > -9 && Math.hypot(x, z) < 29 || y < 6 && saeule.some(q => q[0] === x && q[1] === z) ? ID.sturmstein : 0, { zufall: zufall(saat) }), r = zufall(saat + 99), P = Array.from({ length: n }, (_, i) => ({ nr: i, x: 6 + i, y: 1, z: 3 * i, vx: 0, vz: 0, hau: 0, leid: 0 })), w = (H.sp = P, H.rufAurun(.5, 1, .5)), Z = {}; let t = 0, faellt = 0, tief = 99, hoch = 0;
  for (; t < 500 && !w.tot; t += .05) {
    H.schritt(.05, { spieler: P, tag: 1 }); Z[w.zu] = (Z[w.zu] || 0) + .05; tief = Math.min(tief, w.y); hoch = Math.max(hoch, w.y);
    for (const e of H.ev.splice(0)) { if (e.t === 'hieb') { P[e.wen].leid += e.n; Q[e.art] = (Q[e.art] || 0) + e.n / n; } if (e.t === 'schub') { P[e.wen].sx = e.x; P[e.wen].sz = e.z; P[e.wen].st = .4; } }
    for (const p of P) { p.hau -= .05; const x0 = p.x, z0 = p.z; let vx = 0, vz = 0; const zu = (x, z, v) => { const d = Math.hypot(x - p.x, z - p.z) || 1; if (d > .2) { vx = (x - p.x) / d * v; vz = (z - p.z) / d * v; } }, weg = H.male?.find(m => { m.plan ||= {}; return Math.hypot(p.x - m.x, p.z - m.z) < m.r + .5 && m.t < m.r / 4 + .45 && (m.plan[p.nr] ??= r() > patzer); });
      if (weg) { const d = Math.hypot(p.x - weg.x, p.z - weg.z) || 1; if (d < .3 || d === 1) { weg.w ??= r() * 6.28; vx = Math.cos(weg.w) * 5; vz = Math.sin(weg.w) * 5; } else { vx = (p.x - weg.x) / d * 5; vz = (p.z - weg.z) / d * 5; } } else if (w.zu === 'boe') { if (p.hinter === undefined) p.hinter = r() > patzer; const q = saeule.reduce((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) < Math.hypot(b[0] - p.x, b[1] - p.z) ? a : b), l = Math.hypot(...q); if (p.hinter) zu(q[0] * (1 + 1.3 / l) + .5, q[1] * (1 + 1.3 / l) + .5, 6); else zu(w.x, w.z, 6); } else if (w.zu === 'offen') { if (Math.hypot(w.x - p.x, w.z - p.z) > 3) zu(w.x, w.z, 5.6); } else zu(.5 + p.nr * 3, .5, 4); if (w.zu !== 'boe') p.hinter = undefined;
      if (p.st > 0) { p.st -= .05; vx += p.sx; vz += p.sz; } p.x += vx * .05; p.z += vz * .05; p.vx = (p.x - x0) / .05; p.vz = (p.z - z0) / .05; if (Math.hypot(p.x, p.z) > 29) { faellt++; p.leid += 4; p.x *= .85; p.z *= .85; }
      const z = [w, ...H.l.filter(q => q !== w && !q.tot)].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) - Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z))[0]; if (p.hau <= 0 && Math.hypot(z.x - p.x, (z.y - p.y) * .8, z.z - p.z) < 3.6) { p.hau = .55; H.treffer(z, wucht, p); } }
  }
  return { sieg: !!w.tot, t, leid: P.map(p => p.leid), leben: w.leben, Q, Z, faellt, tief, hoch };
}
// Mornak im Echodom: runde Halle, vier Klangkristalle. Der Bot schlägt den Kristall der leuchtenden Farbe an, manchmal den falschen
export function duellMornak(saat, wucht = 12, patzer = .3, n = 1) {
  const Q = {}, Z = {}, H = new Herde((x, y, z) => y < 1 || Math.hypot(x, z) > 30 ? ID.tfels : 0, { zufall: zufall(saat) }), r = zufall(saat + 99), P = Array.from({ length: n }, (_, i) => ({ nr: i, x: 8 + i * 2, y: 1, z: 4 * i, vx: 0, vy: 0, vz: 0, hau: 0, leid: 0, plan: {} })), K = [0, 1, 2, 3].map(i => [Math.cos(i * 1.571 + .8) * 15, Math.sin(i * 1.571 + .8) * 15]), w = (H.sp = P, H.rufMornak(.5, 1, .5)); let t = 0, toene = 0, weit = 0;
  for (; t < 500 && !w.tot; t += .05) {
    H.schritt(.05, { spieler: P, tag: 0 }); Z[w.zu] = (Z[w.zu] || 0) + .05; weit = Math.max(weit, Math.hypot(w.x, w.z));
    for (const e of H.ev.splice(0)) if (e.t === 'hieb') { P[e.wen].leid += e.n; Q[e.art + e.n] = (Q[e.art + e.n] || 0) + e.n / n; }
    for (const p of P) { p.hau -= .05; const x0 = p.x, z0 = p.z; let vx = 0, vz = 0; const zu = (x, z, v) => { const d = Math.hypot(x - p.x, z - p.z) || 1; if (d > .2) { vx = (x - p.x) / d * v; vz = (z - p.z) / d * v; } }, weg = H.male?.find(m => { m.plan ||= {}; return Math.hypot(p.x - m.x, p.z - m.z) < m.r + .5 && m.t < .9 && (m.plan[p.nr] ??= r() > patzer); });
      if (w.zu !== 'rennt' && w.zu !== 'scharrt') p.aus = undefined; const dw = Math.hypot(w.x - p.x, w.z - p.z) || 1;
      if (weg) { const d = Math.hypot(p.x - weg.x, p.z - weg.z) || 1; vx = (p.x - weg.x) / d * 5 || 5; vz = (p.z - weg.z) / d * 5; }
      else if ((w.zu === 'rennt' || w.zu === 'scharrt' && w.t < .3) && w.r) { p.aus ??= r() > patzer; if (p.aus) { const s = (p.x - w.x) * -w.r[1] + (p.z - w.z) * w.r[0] >= 0 ? 1 : -1; vx = -w.r[1] * s * 5.6; vz = w.r[0] * s * 5.6; } }
      else if (w.zu === 'offen') { if (dw > 3) zu(w.x, w.z, 5.6); } else if (w.zu === 'hammer' && dw < 5) zu(2 * p.x - w.x, 2 * p.z - w.z, 5);
      else if (w.farbe && p.nr === 0) { p.ziel = p.fuer === w.farbe ? p.ziel : (p.fuer = w.farbe, r() > patzer * .6 ? w.farbe : 1 + (r() * 4 | 0)); const k = K[p.ziel - 1]; if (Math.hypot(k[0] - p.x, k[1] - p.z) < 2.2) { toene++; H.mornakTon(p.ziel, ...k); p.fuer = 0; } else zu(...k, 5.6); } else if (dw < 7) zu(2 * p.x - w.x, 2 * p.z - w.z, 4);
      p.y = Math.max(1, p.y + p.vy * .05); p.vy = p.y > 1 ? p.vy - 1.35 : 0; for (const k of H.ringe || []) { const q = Math.hypot(p.x - k.x, p.z - k.z) - k.r; if (q > 0 && q < 2 && p.y === 1) { k.plan ||= {}; k.plan[p.nr] ??= r() > patzer; if (k.plan[p.nr]) { p.vy = 8; p.y = 1.01; } } }
      p.x += vx * .05; p.z += vz * .05; const R = Math.hypot(p.x, p.z); if (R > 28.5) { p.x *= 28.5 / R; p.z *= 28.5 / R; } p.vx = (p.x - x0) / .05; p.vz = (p.z - z0) / .05; p.laut = Math.hypot(p.vx, p.vz) > 5;
      const q = [w, ...H.l.filter(q => q !== w && !q.tot)].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) - Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z))[0]; if (p.hau <= 0 && Math.hypot(q.x - p.x, (q.y - p.y) * .8, q.z - p.z) < 3.6) { p.hau = .55; H.treffer(q, wucht, p); } }
  }
  return { sieg: !!w.tot, t, leid: P.map(p => p.leid), leben: w.leben, Q, Z, toene, weit };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const B = { aurun: duellAurun, mornak: duellMornak }[process.argv[5]] || duell, [wu = 10, pa = .3, n = 1] = process.argv.slice(2, 5).map(Number), L = Array.from({ length: 30 }, (_, i) => B(i + 1, wu, pa, n)), m = f => (L.reduce((a, q) => a + f(q), 0) / L.length).toFixed(1); console.log(`Wucht ${wu}, Patzer ${pa}, ${n} Spieler: besiegt ${L.filter(q => q.sieg).length}/30, Dauer ${m(q => q.t)} s, Schaden je Kopf ${m(q => q.leid.reduce((a, b) => a + b, 0) / n)} (20 = ein Leben)`, Object.fromEntries([...new Set(L.flatMap(q => Object.keys(q.Q)))].map(k => [k, +m(q => q.Q[k] || 0)]))); if (B === duellAurun) console.log('Zustände', L[0].Z, 'gefallen', m(q => q.faellt), 'Höhe', L[0].tief, L[0].hoch); if (B === duellMornak) console.log('Zustände', L[0].Z, 'Töne', m(q => q.toene), 'weit', Math.max(...L.map(q => q.weit))); void WESEN; }
