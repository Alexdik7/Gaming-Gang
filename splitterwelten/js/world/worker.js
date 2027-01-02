// Baut Gelände, Licht und Netze neben dem Spiel her, damit das Bild nie stockt
import { CH, H } from '../config.js';
import { generator } from './gen.js';
import { netz, lichtProbe } from './mesh.js';
let G, teile = new Map(), edits = new Map(), mitte = [0, 0], r = 5, gemacht = new Set(), eilig = [], spaeter = new Set(), lauf = 0;
const kanal = new MessageChannel(); let wach = false;
const weck = () => { if (!wach) { wach = true; kanal.port2.postMessage(0); } };
const key = (x, z) => x + ',' + z;
function teil(x, z) {
  const k = key(x, z); let t = teile.get(k); if (t) return t;
  t = G.stueck(x, z); const e = edits.get(k); if (e) for (let i = 0; i < e.length; i += 2) t.v[e[i]] = e[i + 1];
  teile.set(k, t); const c = t.v.slice(); postMessage({ t: 'teil', k, x, z, v: c, lauf }, [c.buffer]); return t;
}
function bau(x, z) {
  const n = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) n.push(teil(x + a, z + b).v);
  const m = netz(n, teil(x, z).farbe), L = new Uint8Array(CH * CH * H); // Licht fürs Abdunkeln von Figuren
  for (let y = 0; y < H; y++) for (let c = 0; c < CH; c++) for (let a = 0; a < CH; a++) { const l = lichtProbe(a, y, c); L[a + c * CH + y * 256] = l[0] << 4 | l[1]; }
  gemacht.add(key(x, z)); const B = [L.buffer]; for (const p of [m.fest, m.wasser]) B.push(p.p.buffer, p.i.buffer, p.l.buffer, p.c.buffer);
  postMessage({ t: 'netz', k: key(x, z), x, z, m, L, lauf }, B);
}
function schritt() {
  wach = false; if (!G) return;
  if (eilig.length) { const [x, z] = eilig.shift(); bau(x, z); return weck(); }
  let best = null, bd = 1e9;
  for (let z = mitte[1] - r; z <= mitte[1] + r; z++) for (let x = mitte[0] - r; x <= mitte[0] + r; x++) { const d = (x - mitte[0]) ** 2 + (z - mitte[1]) ** 2; if (d <= r * r + 2 && d < bd && !gemacht.has(key(x, z))) { bd = d; best = [x, z]; } }
  if (best && (bd < 9 || !spaeter.size)) { bau(...best); return weck(); }
  if (spaeter.size) { const k = spaeter.values().next().value; spaeter.delete(k); if (gemacht.has(k)) bau(...k.split(',').map(Number)); return weck(); }
}
kanal.port1.onmessage = schritt;
onmessage = ({ data: d }) => {
  if (d.t === 'start') { G = generator(d.saat); lauf = d.lauf; teile.clear(); gemacht.clear(); eilig = []; spaeter.clear(); edits = new Map(d.edits); mitte = d.mitte; r = d.r; }
  else if (d.t === 'mitte') { mitte = d.mitte; r = d.r; for (const k of teile.keys()) { const [x, z] = k.split(',').map(Number); if (Math.max(Math.abs(x - mitte[0]), Math.abs(z - mitte[1])) > r + 3) { teile.delete(k); gemacht.delete(k); } } }
  else if (d.t === 'setz') {
    const sofort = new Set();
    for (const [x, y, z, v] of d.l) {
      const cx = x >> 4, cz = z >> 4, k = key(cx, cz), i = (x & 15) + (z & 15) * CH + y * 256; let e = edits.get(k); if (!e) edits.set(k, e = []); else if (!Array.isArray(e)) edits.set(k, e = [...e]);
      e.push(i, v); const t = teile.get(k); if (t) t.v[i] = v;
      sofort.add(k); if ((x & 15) === 0) sofort.add(key(cx - 1, cz)); if ((x & 15) === 15) sofort.add(key(cx + 1, cz)); if ((z & 15) === 0) sofort.add(key(cx, cz - 1)); if ((z & 15) === 15) sofort.add(key(cx, cz + 1));
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) spaeter.add(key(cx + a, cz + b));
    }
    for (const k of sofort) { spaeter.delete(k); if (gemacht.has(k)) bau(...k.split(',').map(Number)); }
  }
  weck();
};
