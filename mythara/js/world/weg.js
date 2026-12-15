// Minikarte mit Wegweiser: zeigt den Kartenausschnitt um die Figur, das nächste Ziel der Hauptgeschichte und den Weg dorthin.
// Das Ziel kommt aus dem Titel der Ziel-Anzeige (ZIEL), der Weg über die Karten aus den Ausgängen und Türen (hop).
import { E } from '../engine.js';
import { MAPS } from './maps.js';
import { label } from '../ui/ui.js';

const HALLEN = [5, 1, 6, 2, 7, 3, 4, 8], SUED = [3, 4, 8];
// Die Kristallhalle öffnet erst nach der Nebenaufgabe: erst zu Tovin nach Torfstedt, dann zu den Räubern in die Schlucht
const halle = (s, L) => { const n = L.find(n => !s.flags['orden_' + n]), f = s.flags; return !n ? null : n === 8 && !f.raeuber ? (f.tovinMoor ? 'schlucht' : 'torfstedt') : 'arena' + n; };
// Titel der Ziel-Anzeige (Anfang genügt) → Zielkarte
const ZIEL = [
  ['Das Schiff nach Solmere', 'fjordholm'], ['Ankunft in Solmere', 'so_stundenhaus'], ['Der Dünenweg', 'duenenweg'], ['Die Morgenhalle', 'so_halle17'], ['Über die Karawanenstraße', 'karawanenstrasse'], ['Nach Qasr', 'qasr'], ['Die Brunnenhalle', 'so_halle18'], ['Die Stunde, die nicht vergeht (2/8)', 'so_stundenhaus'], ['Die alte Sonnenstraße', 'sonnenstrasse'], ['Nach Mirabad', 'mirabad'], ['Die Mittagshalle', 'so_halle19'], ['In die Schattenschlucht', 'schattenschlucht'], ['Die Schattenhalle', 'so_halle20'], ['Die Stunde, die nicht vergeht (4/8)', 'so_stundenhaus'], ['Über die Salzpfanne', 'tamrit'], ['Die Salzhalle', 'so_halle21'], ['Der Glockensteig', 'glockensteig'], ['Die Glockenhalle', 'so_halle22'], ['Die Stunde, die nicht vergeht (6/8)', 'so_stundenhaus'], ['Die Sonnentreppe', 'sonnentreppe'], ['Nach Hochrast', 'hochrast'], ['Die Zenithalle', 'so_halle23'], ['Hinaufsehen', 'lichttreppe'], ['Der Abendgarten', 'so_halle24'], ['Vor dem Sonnentempel (8/8)', 'so_stundenhaus'], ['Acht Stundengläser', 'so_tempeltor'], ['Der Sonnengipfel', 'so_tempeltor'], ['Der Rat der Stunden', 'so_stundenhaus'], ['Solvane', 'so_tempeltor'], ['Hüter dreier Welten', 'so_stundenhaus'], ['Ankunft in Ysmar', 'ys_langhaus'], ['Die Schollenhalle', 'ys_halle9'], ['Über den Firnpass', 'firnpass'], ['Nach Glimmvik', 'glimmvik'], ['Die Laternenhalle', 'ys_halle10'], ['Die Erzhalle', 'ys_halle11'], ['Das Große Horn', 'stollen'], ['Zum Spiegelsee', 'reusvik'], ['Die Reusenhalle', 'ys_halle12'], ['Ins Ewige Eis', 'ewigeis'], ['Die Harschhalle', 'ys_halle13'], ['Nach Hochwacht', 'hochwacht'], ['Die Prismenhalle', 'ys_halle14'], ['Die Urschrift', 'hw_saal'], ['Die achte Zeile', 'ys_halle16'], ['Der Rat am Kratersee', 'kratersee'], ['Der Eiswächter', 'kratersee'], ['Das Thing von Ysmar', 'ys_langhaus'], ['Ein Schiff aus dem Süden', 'ys_langhaus'], ['Stimme von Ysmar', 'kratersee'], ['Der Gipfelsteig', 'gipfelsteig'], ['Die Nordlichthalle', 'ys_halle15'], ['Zum Kratersee', 'kratersee'], ['Die Wachfeuerhalle', 'ys_halle16'], ['Unter das Eis', 'kratersee'], ['Das Lied unter dem Eis', 'kratersee'], ['Der Firnweg', 'firnweg'], ['Die Fähre nach Ysmar', 'salzwacht'],
  ['Ein besonderer Tag', 'home'], ['Der erste Bund', 'hueterhaus'], ['Tovin wartet', 'lindenhain'], ['Der Bericht', 'station'],
  ['Der Jungvogel', s => (s.flags.falkeTrag === 'gilde' ? 'station' : 'lindenhain')], ['Die Rankenhalle', 'arena5'],
  ['Der gesperrte Pass', s => (s.flags.pass ? 'erlenpass' : 'lindenpfad')], ['Über den Grat', 'erlenfurt'], ['Drei Stimmen', 'erlenfurt'],
  ['Die Windhalle', 'arena1'], ['Die Ätherpumpe', 'aussenposten'], ['Die Funkenhalle', 'arena6'], ['Die Küstenstraße', 'salzwacht'],
  ['Maelis’ Ruf', 'hafenamt'], ['Das erloschene Leuchtfeuer', 'leuchtturm'], ['Die Gezeiteninsel', 'salzwacht'], ['Die Gezeitenhalle', 'arena2'],
  ['Hinaus aufs Meer', 'see'], ['Das Logbuch', 'see'], ['Die Großpumpe', 'plattform'], ['Der dritte Wächter', 'hafenamt'],
  ['Zurück nach Hause', 'lindenhain'], ['Die Felsenhalle', 'arena7'], ['Der alte Hohlweg', 'glutheim'], ['Der Rat von Glutheim', 'ratshaus'],
  ['Die drei Schlösser', s => halle(s, SUED)], ['Die Zentrale', 'zentrale'], ['Unter dem Berg', 'kern'],
  ['Nach der Geschichte – Hallen', s => halle(s, HALLEN)], ['Nach der Geschichte', 'hueterhaus'], ['Die Hüterprüfung', 'glutheim'], ['Die letzte Prüfung', 'hueterhaus'],
];
export function zielKarte(q, s) { if (!q) return null; const z = ZIEL.find(z => q.t.startsWith(z[0])); return z ? (typeof z[1] === 'function' ? z[1](s) : z[1]) : null; }

const NPC_TOR = { zentrale: ['kern', 'varn'] }; // Übergänge, die über ein Gespräch laufen (Aufzug bei Varn)
// Übergänge einer Karte: Ausgänge, Haustüren, Fußmatte nach draußen
function edges(id) {
  const M = MAPS[id], L = []; if (!M) return L;
  for (const e of M.exits || []) if (e.to) L.push({ to: e.to, x: e.x, y: e.y, w: e.w || 1, h: e.h || 1 });
  for (const b of M.houses || []) if (b.to) L.push({ to: b.to, x: b.x + b.door, y: b.y + b.h, w: 1, h: 1, door: true });
  if (M.back) { let mx = M.rows[0].length >> 1, my = M.rows.length - 1; M.rows.forEach((r, y) => { const x = r.indexOf('m'); if (x >= 0) { mx = x; my = y; } }); L.push({ to: M.back.to, x: mx, y: my, w: 1, h: 1 }); }
  const nt = NPC_TOR[id], n = nt && (M.npcs || []).find(n => n.id === nt[1]); if (n) L.push({ to: nt[0], x: n.x, y: n.y + 1, w: 1, h: 1 });
  return L;
}
const FLUG = ['safrana', 'qasr', 'mirabad', 'tamrit', 'hochrast', 'fjordholm', 'glimmvik', 'reusvik', 'hochwacht', 'kratersee', 'lindenhain', 'erlenfurt', 'salzwacht', 'glutheim', 'nebelmoor', 'torfstedt'];
// Erster Übergang auf dem kürzesten Weg von Karte a nach Karte b (Breitensuche über alle Karten)
function hop(a, b) {
  const prev = new Map([[a, null]]), q = [a];
  while (q.length) { const id = q.shift(); if (id === b) break; for (const e of edges(id)) if (!prev.has(e.to)) { prev.set(e.to, [id, e]); q.push(e.to); } }
  if (!prev.has(b)) return null;
  let cur = b, e = null; while (prev.get(cur)) { [cur, e] = [prev.get(cur)[0], prev.get(cur)[1]]; } return e;
}
// Wohin jetzt? { x, y } auf der aktuellen Karte, { hier } wenn man schon da ist, { flug } wenn nur die Windreise hinführt
export function wegweiser(W, s, q) {
  const z = zielKarte(q, s); if (!z || !MAPS[z]) return null;
  if (z === W.id) { const n = W.npcs.find(n => n.id === z + '_boss'); return n ? { x: n.x, y: n.y + 1, name: MAPS[z].name } : { hier: true, name: MAPS[z].name }; }
  const e = hop(W.id, z);
  if (!e) { const f = FLUG.find(f => f !== W.id && (f === z || hop(f, z))); return f ? { flug: MAPS[f].name, name: MAPS[z].name } : null; }
  const p = W.p, x = Math.max(e.x, Math.min(e.x + e.w - 1, p.x)), y = Math.max(e.y, Math.min(e.y + e.h - 1, p.y));
  return { x, y, name: MAPS[z].name };
}

// ---------------------------------------------------------------- Zeichnen
const FARBE = { '.': '#5fae5a', ',': '#66b45e', ':': '#3f8f48', T: '#24663a', P: '#1f5a3c', b: '#2f7a40', f: '#7a5a34', r: '#8a8a98', '=': '#d8c296', s: '#e6d8a0', '~': '#3a86d0', B: '#a07848', X: '#6c6c80', o: '#b08050', W: '#3a3448', c: '#b05858', x: '#9a9aaa', m: '#e0a040', ' ': '#10121c', L: '#5fae5a', '^': '#5fae5a' };
const FARBE_S = { ...FARBE, '.': '#e6eef6', ',': '#e6eef6', ':': '#c4d8ea', T: '#4a7a78', P: '#3f6e70', b: '#8fb0b8', r: '#9aa0b0', f: '#8a7a70', '=': '#8a8088', e: '#a8dcf2' }; // Schnee-Karten
const FARBE_W = { ...FARBE, '.': '#f0dca0', ',': '#f0dca0', ':': '#d8b860', T: '#4a9a58', P: '#5a9a60', b: '#c8a850', r: '#a09880', f: '#a08060', '=': '#d0a870' }; // Wüsten-Karten
const BILD = new Map();
function bild(W) {
  const key = W.id; if (BILD.has(key) && BILD.get(key).rows === W.M.rows) return BILD.get(key).cv;
  const cv = document.createElement('canvas'); cv.width = W.w; cv.height = W.h; const g = cv.getContext('2d');
  W.M.rows.forEach((r, y) => [...r].forEach((ch, x) => { g.fillStyle = (W.M.snow ? FARBE_S : W.M.sand ? FARBE_W : FARBE)[ch] || '#5fae5a'; g.fillRect(x, y, 1, 1); }));
  for (const b of W.M.houses || []) { g.fillStyle = '#e8e0d0'; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = b.roof || '#b05040'; g.fillRect(b.x, b.y, b.w, Math.max(1, b.h - 1)); g.fillStyle = '#3a2a1c'; g.fillRect(b.x + b.door, b.y + b.h - 1, 1, 1); }
  BILD.set(key, { rows: W.M.rows, cv }); return cv;
}
// Weg auf der Karte: Breitensuche über begehbare Felder
const ROUTE = { key: '', path: null };
function route(W, s, tx, ty) {
  const p = W.p, key = `${W.id}:${p.x},${p.y}:${tx},${ty}`; if (ROUTE.key === key) return ROUTE.path; ROUTE.key = key; ROUTE.path = null;
  const w = W.w, h = W.h, f = s.flags, ok = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; if (x === tx && y === ty) return true; const ch = W.rows[y][x];
    if (ch === '~') return !!(f.schwimmen || p.swim); if (ch === 'r') return !!f.brecher; if (ch === 'b') return true; if ('TPfXW '.includes(ch)) return false; return !W.houseAt(x, y) && !W.thingAt(x, y); };
  const prev = new Int32Array(w * h).fill(-1), q = [p.y * w + p.x]; prev[q[0]] = q[0]; const goal = ty * w + tx;
  for (let i = 0; i < q.length; i++) { const c = q[i]; if (c === goal) break; const x = c % w, y = (c - x) / w; for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const nx = x + dx, ny = y + dy, n = ny * w + nx; if (ok(nx, ny) && prev[n] < 0) { prev[n] = c; q.push(n); } } }
  if (prev[goal] < 0) return null;
  const path = []; for (let c = goal; c !== prev[c]; c = prev[c]) path.push([c % w, (c - c % w) / w]); ROUTE.path = path; return path;
}
export const mini = { rect: null };
export function drawMini(c, W, s, q) {
  const S = 46, x0 = E.LW - S - 5, y0 = E.top + 33, k = 2;
  if (s.flags.miniAus) { mini.rect = { x: E.LW - 19, y: y0, w: 14, h: 14 }; c.fillStyle = 'rgba(16,20,38,.7)'; c.fillRect(E.LW - 19, y0, 14, 14); c.strokeStyle = 'rgba(242,193,78,.8)'; c.lineWidth = 1; c.strokeRect(E.LW - 18.5, y0 + 0.5, 13, 13); c.fillStyle = '#f2c14e'; c.fillRect(E.LW - 15, y0 + 4, 6, 6); return; }
  mini.rect = { x: x0, y: y0, w: S, h: S };
  const p = W.p, n = S / k, px = p.px / 16 + 0.5, py = p.py / 16 + 0.5;
  // Ausschnitt: kleine Karten mittig, große folgen der Figur
  const ox = W.w <= n ? (W.w - n) / 2 : Math.max(0, Math.min(W.w - n, px - n / 2)), oy = W.h <= n ? (W.h - n) / 2 : Math.max(0, Math.min(W.h - n, py - n / 2));
  c.save(); c.fillStyle = 'rgba(10,12,24,.85)'; c.fillRect(x0 - 2, y0 - 2, S + 4, S + 4); c.beginPath(); c.rect(x0, y0, S, S); c.clip();
  c.fillStyle = '#10121c'; c.fillRect(x0, y0, S, S); c.imageSmoothingEnabled = false; c.globalAlpha = 0.95; c.drawImage(bild(W), x0 - ox * k, y0 - oy * k, W.w * k, W.h * k); c.globalAlpha = 1;
  const X = tx => x0 + (tx - ox) * k, Y = ty => y0 + (ty - oy) * k, wg = wegweiser(W, s, q);
  if (wg && wg.x !== undefined) {
    const path = route(W, s, wg.x, wg.y);
    if (path) { c.fillStyle = '#ffe890'; path.forEach(([tx, ty], i) => { if ((i + Math.floor(E.t * 4)) % 2 === 0) c.fillRect(X(tx) + 0.5, Y(ty) + 0.5, 1, 1); }); }
    // Zielmarke – am Rand festgehalten, wenn das Ziel außerhalb des Ausschnitts liegt
    const mx = Math.max(x0 + 3, Math.min(x0 + S - 3, X(wg.x) + 1)), my = Math.max(y0 + 3, Math.min(y0 + S - 3, Y(wg.y) + 1)), r = 2.4 + Math.sin(E.t * 5) * 0.6;
    c.fillStyle = '#f2c14e'; c.strokeStyle = '#2a1c08'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(mx, my - r); c.lineTo(mx + r, my); c.lineTo(mx, my + r); c.lineTo(mx - r, my); c.closePath(); c.fill(); c.stroke();
  }
  // Figur
  c.fillStyle = '#1a1626'; c.fillRect(X(px - 0.5) - 0.5, Y(py - 0.5) - 0.5, 3, 3); c.fillStyle = Math.sin(E.t * 6) > 0 ? '#ffffff' : '#bfe8ff'; c.fillRect(X(px - 0.5), Y(py - 0.5), 2, 2);
  c.restore(); c.strokeStyle = 'rgba(242,193,78,.75)'; c.lineWidth = 1; c.strokeRect(x0 - 1.5, y0 - 1.5, S + 3, S + 3);
  // Zeile darunter: wohin es geht
  const txt = !wg ? '' : wg.flug ? '✈ Windreise: ' + wg.flug : wg.hier ? '◆ Ziel ist hier' : '◆ ' + wg.name;
  if (txt) { const tw = Math.min(120, txt.length * 3.6 + 8); c.fillStyle = 'rgba(10,12,24,.8)'; c.fillRect(E.LW - tw - 3, y0 + S + 3, tw, 10); label(c, txt, E.LW - 6, y0 + S + 4.5, 6.5, '#f2c14e', 'right', 600); }
}
