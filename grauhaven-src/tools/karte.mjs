/**
 * Grundriss je Ebene als SVG – zum Ansehen des Bauplans und der Erreichbarkeit.
 * Aufruf (im Projektordner):  npx vite-node tools/karte.mjs
 * Ausgabe: tests/shots/welt/ebene-<Y>.svg  (Ebenen 0, 3, 6, 9; Halbgeschosse liegen in der Ebene darunter)
 * Grün = von p:start aus mit move erreichbar (Rasterflut 0,15 m), Grau = Wände, Braun = Möbel, Rot = Zäune,
 * Blau = Türen, Punkte = Wegenetz, Kreuze = Punkte des Bauplans.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { BLOCKERS, NAV_EDGES, NAV_NODES, POINTS, SURFACES } from '../src/world/layout.ts';
import { createWorld } from '../src/world/world.ts';
import { flute, zustand, RASTER } from '../tests/world-hilfe.ts';

const OUT = 'tests/shots/welt';
const M = 22;                                     // Pixel je Meter
const X0 = -31, X1 = 31, Z0 = -24, Z1 = 17;       // Ausschnitt
const px = x => ((x - X0) * M).toFixed(1);
const pz = z => ((z - Z0) * M).toFixed(1);
const rect = (b, fill, extra = '') =>
  `<rect x="${px(b.x0)}" y="${pz(b.z0)}" width="${((b.x1 - b.x0) * M).toFixed(1)}" height="${((b.z1 - b.z0) * M).toFixed(1)}" fill="${fill}" ${extra}/>`;

const w = createWorld();
const flut = flute(w, zustand({ dachOffen: true }), POINTS['p:start']);
mkdirSync(OUT, { recursive: true });

const FARBE = { wand: '#5b6470', moebel: '#a8733f', zaun: '#c0392b', tuer: '#2e7bd6', deko: '#999' };
const knoten = new Map(NAV_NODES.map(n => [n.id, n.pos]));

for (const ebene of [0, 3, 6, 9]) {
  const lo = ebene - 0.1, hi = ebene + 2.9;       // Höhenfenster der Ebene (Füße)
  const teile = [`<rect width="100%" height="100%" fill="#1d2330"/>`];
  for (const f of SURFACES) {
    const y = f.ramp ? Math.min(f.ramp.yA, f.ramp.yB) : f.y;
    if (y < lo || y >= hi) continue;
    teile.push(rect(f, f.ramp ? '#3b4a63' : '#2c3648', 'stroke="#46536b" stroke-width="0.5"'));
  }
  // erreichbare Zellen: je Rasterzeile zu Streifen zusammenfassen
  const zeilen = new Map();
  for (const c of flut.zellen) {
    if (c.y < lo || c.y >= hi) continue;
    const kz = Math.round(c.z / RASTER);
    if (!zeilen.has(kz)) zeilen.set(kz, []);
    zeilen.get(kz).push(Math.round(c.x / RASTER));
  }
  for (const [kz, xs] of zeilen) {
    const s = [...new Set(xs)].sort((a, b) => a - b);
    for (let i = 0; i < s.length;) {
      let j = i;
      while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
      teile.push(rect({ x0: (s[i] - 0.5) * RASTER, x1: (s[j] + 0.5) * RASTER, z0: (kz - 0.5) * RASTER, z1: (kz + 0.5) * RASTER }, '#3fa66a', 'opacity="0.55"'));
      i = j + 1;
    }
  }
  for (const b of BLOCKERS) {
    if (b.y1 <= lo + 0.3 || b.y0 >= lo + 1.8) continue;   // sperrt eine Figur, die auf der Ebene steht
    teile.push(rect(b, FARBE[b.kind] ?? '#999', b.kind === 'tuer' ? 'opacity="0.8"' : ''));
  }
  for (const e of NAV_EDGES) {
    const a = knoten.get(e.a), b = knoten.get(e.b);
    if (Math.min(a.y, b.y) < lo || Math.min(a.y, b.y) >= hi) continue;
    teile.push(`<line x1="${px(a.x)}" y1="${pz(a.z)}" x2="${px(b.x)}" y2="${pz(b.z)}" stroke="${e.door ? '#7fb6ff' : '#f2d16b'}" stroke-width="1.2"/>`);
  }
  for (const n of NAV_NODES) {
    if (n.pos.y < lo || n.pos.y >= hi) continue;
    teile.push(`<circle cx="${px(n.pos.x)}" cy="${pz(n.pos.z)}" r="2.6" fill="#f2d16b"/>`);
  }
  for (const [id, p] of Object.entries(POINTS)) {
    if (p.y < lo || p.y >= hi + 0.5) continue;
    teile.push(`<path d="M${px(p.x - 0.12)} ${pz(p.z - 0.12)}L${px(p.x + 0.12)} ${pz(p.z + 0.12)}M${px(p.x - 0.12)} ${pz(p.z + 0.12)}L${px(p.x + 0.12)} ${pz(p.z - 0.12)}" stroke="#fff" stroke-width="1.4"/>`);
    teile.push(`<text x="${px(p.x + 0.2)}" y="${pz(p.z - 0.15)}" font-size="8" fill="#fff" font-family="sans-serif">${id}</text>`);
  }
  teile.push(`<text x="8" y="16" font-size="13" fill="#fff" font-family="sans-serif">Ebene Y ${ebene} · Norden oben · ${flut.zellen.length} erreichbare Zellen, ${flut.sackgassen.length} ohne Rückweg</text>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(X1 - X0) * M}" height="${(Z1 - Z0) * M}">${teile.join('')}</svg>`;
  writeFileSync(`${OUT}/ebene-${ebene}.svg`, svg);
  console.log(`${OUT}/ebene-${ebene}.svg`, Math.round(svg.length / 1024), 'kB');
}
