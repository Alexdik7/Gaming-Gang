// Gebäude in vielen Bauarten: Fachwerk, Steinhaus, Reetdach, Blockhaus, Langhaus (Ysmar), Lehmhaus und Kuppelhaus (Solmere) und vier Arena-Fassaden.
// stilVon() verteilt die Bauarten je Stadt, damit kein Haus dem Nachbarn gleicht; b.style überschreibt. Rückgabe wie früher: { img, lights, ox, oy, w, h } + smoke (Schornstein).
import { ramp, sprite } from './px.js';
import { hash } from '../engine.js';

const T = 16, BC = new Map(), ST = ramp('#8a8a94'), GOLD = [250, 220, 120], GLAS = [150, 200, 236], GLANZ = [214, 238, 252];
export const STIL = { fach: ['putz', 'schindel'], stein: ['stein', 'schiefer'], reet: ['kalk', 'reet'], giebel: ['kalk', 'schindel'], gras: ['holz', 'gras'], holz: ['holz', 'bretter'], lang: ['holz', 'schindel'], lehm: ['lehm', 'flach'], kuppel: ['lehm', 'kuppel'] };
export function stilVon(b, M, i, id) {
  if (b.style) return b.style; if (/halle|arena/.test(b.to || '')) return 'arena';
  const set = M.sand ? ['lehm', 'kuppel'] : M.snow ? ['holz', 'lang', 'stein'] : ['fach', 'stein', 'giebel', 'holz'];
  return set[(i + id.length + id.charCodeAt(0)) % set.length];
}
const num = s => [...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0);

function arena(p, b, W, wallH, roofH, door, Rf, lights) {
  const x0 = 2, y0 = 1, wy = y0 + roofH, by = wy + wallH, Wl = ramp('#d6d0c4'), art = num(b.to) % 4, mid = x0 + W / 2;
  p.rect(x0, wy, W, wallH, Wl[2]); for (let y = 0; y < wallH; y += 5) p.rect(x0, wy + y, W, 1, Wl[1]); for (let y = 0; y < wallH; y++) for (let x = (y / 5 | 0) % 2 * 5; x < W; x += 10) if (y % 5) p.set(x0 + x, wy + y, Wl[1]);
  p.rect(x0 - 1, by - 4, W + 2, 4, ST[1]); p.rect(x0 - 1, by - 4, W + 2, 1, ST[3]); // Stufen
  p.rect(x0, wy, W, 3, Rf[1]); p.rect(x0, wy + 3, W, 1, Rf[0]);
  // großes Tor mit Schein in der Hallenfarbe
  const dx = x0 + door - 1, dy = by - 24; p.rect(dx, dy + 3, 18, 21, ST[0]); p.rect(dx + 2, dy, 14, 4, ST[0]); p.rect(dx + 2, dy + 3, 14, 21, Rf[0]); p.rect(dx + 4, dy + 2, 10, 2, Rf[0]); p.rect(dx + 4, dy + 6, 10, 18, Rf[1]); p.rect(dx + 6, dy + 10, 6, 14, Rf[3]); p.rect(dx + 8, dy + 14, 2, 10, Rf[4]); lights.push([dx + 7, dy + 12]);
  // Säulen und Banner
  const cols = [3, door - 9, door + 21, W - 8].filter((x, i, a) => x >= 2 && x <= W - 6 && (i === 0 || x - a[i - 1] > 7));
  for (const cx of cols) { p.rect(x0 + cx, wy + 4, 5, wallH - 8, Wl[3]); p.rect(x0 + cx, wy + 4, 1, wallH - 8, Wl[4]); p.rect(x0 + cx + 4, wy + 4, 1, wallH - 8, Wl[1]); p.rect(x0 + cx - 1, wy + 4, 7, 2, Wl[4]); p.rect(x0 + cx - 1, by - 6, 7, 2, Wl[1]); }
  for (let i = 0; i + 1 < cols.length; i++) { const a = cols[i] + 5, e = cols[i + 1], m = x0 + ((a + e) >> 1); if (e - a < 9 || Math.abs(m - (dx + 9)) < 12) continue; p.rect(m - 3, wy + 6, 7, 13, Rf[2]); p.rect(m - 3, wy + 6, 7, 2, Rf[4]); p.rect(m - 3, wy + 6, 1, 13, Rf[3]); p.set(m, wy + 18, Wl[2]); p.set(m - 1, wy + 18, Wl[2]); p.set(m + 1, wy + 18, Wl[2]); p.set(m, wy + 17, Wl[2]); p.rect(m - 1, wy + 10, 3, 3, GOLD); }
  const gem = (x, y) => { p.ell(x, y, 5, 5, ST, { sh: -1 }); p.ell(x, y, 3.4, 3.4, Rf, { sh: 1 }); p.set(x - 1, y - 2, [255, 255, 255]); };
  if (art === 0) { p.poly([[x0 - 2, wy], [mid, y0 + 2], [x0 + W + 2, wy]], Rf, { t: 2 }); p.line(x0 - 2, wy, mid, y0 + 2, Rf[4]); p.line(mid, y0 + 2, x0 + W + 2, wy, Rf[0]); p.rect(x0 - 2, wy - 2, W + 4, 2, Rf[0]); gem(mid, y0 + roofH * 0.62 | 0); }
  else if (art === 1) { p.rect(x0 + 6, wy - 6, W - 12, 6, Wl[1]); p.rect(x0 + 6, wy - 6, W - 12, 1, Wl[4]); p.ell(mid, wy - 6, W / 2 - 8, roofH - 9, Rf); p.rect(x0, wy - 6, W, 0, Rf[0]); for (let k = -2; k <= 2; k++) p.line(mid + k * 3, y0 + 5, mid + k * (W / 5 - 3), wy - 7, Rf[k < 0 ? 3 : 1]); p.rect(x0 + 4, wy - 6, W - 8, 6, Wl[2]); p.rect(x0 + 4, wy - 6, W - 8, 1, Wl[4]); p.rect(mid - 1, y0, 2, 5, GOLD); gem(mid, wy - 3); p.rect(x0 - 2, wy - 1, W + 4, 2, Wl[0]); }
  else if (art === 2) { const h = Math.min(roofH - 4, 14); p.rect(x0, wy - h, W, h, Wl[2]); p.rect(x0, wy - h, W, 1, Wl[4]); for (let x = 0; x < W; x += 8) p.rect(x0 + x, wy - h - 4, 5, 4, Wl[3]); for (const tx of [x0 - 1, x0 + W - 13]) { p.rect(tx, wy - h - 6, 14, h + 8, Wl[3]); p.rect(tx, wy - h - 6, 1, h + 8, Wl[4]); p.rect(tx + 13, wy - h - 6, 1, h + 8, Wl[1]); p.poly([[tx - 1, wy - h - 6], [tx + 7, y0], [tx + 15, wy - h - 6]], Rf, { t: 2 }); p.rect(tx + 5, wy - h, 4, 6, ST[0]); } p.rect(mid, y0 + 1, 1, wy - h - y0 - 1, ST[0]); p.rect(mid + 1, y0 + 1, 8, 5, Rf[2]); p.rect(mid + 1, y0 + 1, 8, 1, Rf[4]); gem(mid, wy - h / 2 | 0); }
  else { const tier = (yy, hw, hh) => { p.poly([[mid - hw - 3, yy], [mid - hw + 4, yy - hh], [mid + hw - 4, yy - hh], [mid + hw + 3, yy]], Rf, { t: 2 }); p.rect(mid - hw - 4, yy - 1, hw * 2 + 8, 2, Rf[0]); p.set(mid - hw - 5, yy - 2, Rf[3]); p.set(mid + hw + 5, yy - 2, Rf[3]); p.rect(mid - hw + 4, yy - hh, hw * 2 - 8, 1, Rf[4]); }; const h1 = roofH * 0.45 | 0; tier(wy, W / 2, h1); p.rect(mid - W / 4, wy - h1 - 5, W / 2, 5, Wl[2]); tier(wy - h1 - 5, W / 4 + 2, roofH - h1 - 9); p.rect(mid - 1, y0, 2, 4, GOLD); gem(mid, wy - h1 / 2 | 0); }
}

export function house(b) {
  const key = JSON.stringify([b.w, b.h, b.roof, b.wall, b.door, b.kind, b.style, b.v, b.sign, b.style === 'arena' ? b.to : 0]); if (BC.has(key)) return BC.get(key);
  const W = b.w * T, wallH = Math.max(20, (b.h - 1.2) * T | 0), roofH = b.h * T - wallH + 12, H = wallH + roofH, lights = [], v = b.v || 0;
  const [wand, dach] = STIL[b.style] || STIL.fach, Rf = ramp(b.roof || '#b84a3a'), Wl = ramp(b.wall || '#f0e4c8'), Tm = ramp('#6a4428'), door = (b.door ?? (b.w >> 1)) * T; let smoke = null;
  const img = sprite(W + 4, H + 2, p => {
    const x0 = 2, y0 = 1, wy = y0 + roofH, by = wy + wallH;
    if (b.style === 'arena') return arena(p, b, W, wallH, roofH, door, Rf, lights);
    const flach = dach === 'flach' || dach === 'kuppel', top = flach ? wy - Math.min(10, roofH - 12) : wy; // Lehmhäuser: Wand reicht höher, Dach ist eine Brüstung
    // ---------- Wand
    if (wand === 'putz') { p.rect(x0, wy, W, wallH, Wl[2]); p.rect(x0, wy, W, 3, Wl[0]); for (let y = 0; y < wallH; y++) for (let x = 0; x < W; x++) if (hash(x >> 1, y >> 1, 77) > 0.9) p.set(x0 + x, wy + y, Wl[3]);
      for (let x = 0; x <= W - 1; x += Math.max(16, (W / Math.round(W / 24)) | 0)) p.rect(x0 + Math.min(x, W - 2), wy, 2, wallH, Tm[1]); p.rect(x0 + W - 2, wy, 2, wallH, Tm[1]); p.rect(x0, by - 3, W, 3, Tm[0]); p.rect(x0, wy + (wallH >> 1) - 5, W, 2, Tm[1]);
      if (v % 2) for (let x = 2; x + 12 < W; x += 16) { if (Math.abs(x - door) < 14) continue; p.line(x0 + x, wy + (wallH >> 1) - 3, x0 + x + 12, by - 4, Tm[1]); } }
    else if (wand === 'stein') { const S = ramp(v % 2 ? '#9a938a' : '#a8a49c'); p.rect(x0, wy, W, wallH, S[2]); for (let y = 0; y < wallH; y += 4) { p.rect(x0, wy + y + 3, W, 1, S[1]); for (let x = ((y >> 2) % 2) * 4; x < W; x += 8) { p.rect(x0 + x, wy + y, 1, 3, S[1]); if (hash(x, y, 9) > 0.7) p.rect(x0 + x + 1, wy + y, Math.min(6, W - x - 1), 1, S[3]); if (hash(x, y, 4) > 0.86) p.rect(x0 + x + 2, wy + y + 1, 3, 2, S[1]); } } p.rect(x0, wy, 3, wallH, S[3]); p.rect(x0 + W - 3, wy, 3, wallH, S[1]); p.rect(x0, wy, W, 2, S[0]); p.rect(x0, by - 2, W, 2, S[0]); }
    else if (wand === 'kalk') { p.rect(x0, wy, W, wallH, Wl[3]); p.rect(x0 + W - 4, wy, 4, wallH, Wl[2]); p.rect(x0, wy, W, 3, Wl[1]); p.rect(x0, by - 5, W, 5, ST[2]); p.rect(x0, by - 5, W, 1, ST[3]); for (let x = 3; x < W; x += 7) p.rect(x0 + x, by - 4, 1, 4, ST[1]); for (let i = 0; i < W / 6; i++) { const x = hash(i, 1, 31) * W | 0, y = hash(i, 2, 31) * (wallH - 8) | 0; p.set(x0 + x, wy + 3 + y, Wl[2]); } }
    else if (wand === 'holz') { const L = ramp(v % 2 ? '#7a5230' : '#8a6238'); for (let y = 0; y < wallH; y++) { const k = y % 5; p.rect(x0, wy + y, W, 1, L[k === 0 ? 4 : k === 1 ? 3 : k === 4 ? 0 : 2]); } for (let i = 0; i < W / 5; i++) { const x = hash(i, 5, 12) * W | 0, y = (hash(i, 6, 12) * (wallH / 5 | 0) | 0) * 5 + 2; p.rect(x0 + x, wy + y, 3, 1, L[1]); } for (const ex of [x0 - 1, x0 + W - 3]) for (let y = 1; y + 3 < wallH; y += 5) { p.rect(ex, wy + y, 4, 4, L[1]); p.rect(ex + 1, wy + y + 1, 2, 2, L[4]); } p.rect(x0, wy, W, 2, L[0]); }
    else { p.rect(x0, top, W, by - top, Wl[2]); p.rect(x0, top, 2, by - top, Wl[4]); p.rect(x0 + W - 3, top, 3, by - top, Wl[1]); p.rect(x0, by - 3, W, 3, Wl[1]); for (let i = 0; i < W / 4; i++) { const x = hash(i, 3, 51) * (W - 6) | 0, y = hash(i, 4, 51) * (by - top - 8) | 0; p.rect(x0 + 3 + x, top + 4 + y, 2, 1, Wl[i % 3 ? 3 : 1]); }
      for (let x = 5; x < W - 3; x += 9) { p.rect(x0 + x, wy + 1, 3, 3, Tm[0]); p.set(x0 + x + 1, wy + 2, Tm[3]); } } // Balkenköpfe
    // ---------- Tür
    const D = ramp(b.kind === 'shop' ? '#3a78b8' : b.kind === 'heal' ? '#d85a6a' : wand === 'lehm' ? '#5a7a8a' : '#8a5a34'), dy = by - 17, dx = x0 + door + 2, rund = wand === 'stein' || wand === 'lehm';
    p.rect(dx, dy + (rund ? 2 : 0), 12, 17 - (rund ? 2 : 0), rund ? ST[0] : Tm[0]); if (rund) p.rect(dx + 2, dy, 8, 2, ST[0]);
    p.rect(dx + 1, dy + (rund ? 3 : 1), 10, rund ? 14 : 16, D[2]); if (rund) p.rect(dx + 3, dy + 1, 6, 2, D[2]); p.rect(dx + 1, dy + (rund ? 3 : 1), 10, 2, D[4]); p.rect(dx + 1, dy + 9, 10, 1, D[0]); if (wand === 'holz') p.rect(dx + 5, dy + 1, 1, 16, D[0]); p.set(dx + 9, dy + 9, GOLD); p.set(dx + 9, dy + 10, GOLD);
    if (v % 3 === 1 && !b.sign) { p.rect(dx + 14, dy + 2, 1, 5, Tm[0]); p.rect(dx + 13, dy + 6, 3, 4, GOLD); lights.push([dx + 12, dy + 6]); } // Laterne neben der Tür
    // ---------- Fenster
    for (let i = 0; i < b.w; i++) { if (i * T === door) continue; if (b.w > 3 && i % 2 === (door / T) % 2 && Math.abs(i * T - door) > T) continue; const wx = x0 + i * T + 3, wyy = wy + (wallH >> 1) - 2; if (wyy + 10 > by - 4) continue;
      if (wand === 'lehm') { p.rect(wx + 2, wyy, 6, 9, Tm[1]); p.rect(wx + 3, wyy - 1, 4, 1, Tm[1]); p.rect(wx + 3, wyy + 1, 4, 7, [70, 52, 44]); p.rect(wx + 3, wyy + 4, 4, 1, Tm[2]); p.rect(wx + 5, wyy + 1, 1, 7, Tm[2]); lights.push([wx + 3, wyy + 3]); continue; }
      const F = wand === 'stein' ? ST : Tm; p.rect(wx, wyy, 10, 9, F[0]); if (wand === 'stein') { p.rect(wx + 2, wyy - 1, 6, 1, F[0]); } p.rect(wx + 1, wyy + 1, 8, 7, GLAS); p.rect(wx + 1, wyy + 1, 3, 3, GLANZ); p.rect(wx + 5, wyy + 1, 1, 7, F[1]); p.rect(wx + 1, wyy + 4, 8, 1, F[1]); p.rect(wx - 1, wyy + 9, 12, 2, F[2]); lights.push([wx + 3, wyy + 4]);
      if ((v + i) % 2 && wand !== 'holz') { p.rect(wx - 2, wyy, 2, 9, Rf[1]); p.rect(wx + 10, wyy, 2, 9, Rf[1]); p.rect(wx - 2, wyy + 4, 2, 1, Rf[3]); p.rect(wx + 10, wyy + 4, 2, 1, Rf[3]); } // Fensterläden
      if ((v + i) % 3 === 0 && wand !== 'holz') { p.rect(wx - 1, wyy + 9, 12, 3, Tm[1]); for (let k = 0; k < 4; k++) { p.set(wx + k * 3, wyy + 8, [80, 160, 80]); p.set(wx + 1 + k * 3, wyy + 8, k % 2 ? [240, 120, 140] : [250, 220, 110]); } } } // Blumenkasten
    // ---------- Dach
    if (dach === 'schindel' || dach === 'schiefer' || dach === 'bretter') { const st = dach === 'schiefer' ? 0.55 : 0.35, R = Rf;
      for (let y = 0; y < roofH; y++) { const ins = Math.max(0, (roofH - y) * st - 2) | 0; for (let x = -2 + ins; x < W + 2 - ins; x++) { const row = y >> 2, sh = dach === 'bretter' ? (x % 5 === 0 ? 0 : x % 5 === 1 ? 3 : y % 9 === 8 ? 1 : 2) : dach === 'schiefer' ? ((x + y + (row % 2) * 2) % 4 === 0 ? 1 : y % 4 === 0 ? 3 : 2) : ((x + (row % 2) * 3) % 6 === 0) || y % 4 === 3 ? 1 : (y % 4 === 0 ? 3 : 2); p.set(x0 + x, y0 + y, R[y < 2 ? 4 : sh]); } }
      p.rect(x0 - 2, wy - 2, W + 4, 2, R[0]);
      if (b.style === 'lang') { const m = x0 + W / 2; p.line(m - 7, y0 + 7, m + 5, y0 - 1, Tm[1], 2); p.line(m + 7, y0 + 7, m - 5, y0 - 1, Tm[1], 2); p.rect(m + 4, y0 - 1, 3, 2, Tm[3]); p.rect(m - 7, y0 - 1, 3, 2, Tm[3]); p.poly([[m - 9, wy - 2], [m, y0 + roofH * 0.45], [m + 9, wy - 2]], Tm, { t: 1 }); p.rect(m - 1, wy - 8, 3, 4, GOLD); }
      else if (b.style === 'giebel') { const m = x0 + door + 8, g = Math.min(15, roofH - 4); p.poly([[m - g, wy - 2], [m, wy - 2 - g * 1.2], [m + g, wy - 2]], Wl, { t: 3 }); p.line(m - g - 1, wy - 2, m, wy - 3 - g * 1.2, R[1], 2); p.line(m + g + 1, wy - 2, m, wy - 3 - g * 1.2, R[0], 2); p.ell(m, wy - 8, 3, 3, [GLAS, GLAS, GLAS, GLANZ, GLANZ]); p.rect(m - 3, wy - 8, 7, 1, Tm[1]); p.rect(m, wy - 11, 1, 7, Tm[1]); lights.push([m - 2, wy - 10]); }
      else if (v % 3 === 2 && W >= 64) { const m = x0 + (door > W / 2 ? 14 : W - 26); p.rect(m, wy - 13, 12, 11, Wl[2]); p.rect(m + 2, wy - 11, 8, 7, GLAS); p.rect(m + 2, wy - 11, 3, 3, GLANZ); p.poly([[m - 2, wy - 13], [m + 6, wy - 19], [m + 14, wy - 13]], R, { t: 3 }); lights.push([m + 4, wy - 9]); } } // Gaube
    else if (dach === 'reet') { const R = ramp('#c8a45a'); for (let y = 0; y < roofH; y++) { const k = 1 - y / roofH, ins = Math.round(k * k * (W * 0.16 + 4)) - 3; for (let x = ins; x < W - ins; x++) { const h = hash(x, y >> 2, 61); p.set(x0 + x, y0 + y, R[y < 2 ? 4 : h > 0.75 ? 3 : h < 0.2 ? 1 : 2]); } }
      p.rect(x0 - 3, wy - 3, W + 6, 3, R[1]); for (let x = -3; x < W + 3; x += 2) p.set(x0 + x, wy, R[0]); p.rect(x0 + 6, y0, W - 12, 2, R[4]); for (let x = 10; x < W - 8; x += 9) { p.line(x0 + x - 2, y0 + 3, x0 + x + 2, y0 - 1, Tm[1]); p.line(x0 + x + 2, y0 + 3, x0 + x - 2, y0 - 1, Tm[1]); } }
    else if (dach === 'gras') { const G = ramp('#5a9a4a'); for (let y = 0; y < roofH; y++) { const ins = Math.max(0, (roofH - y) * 0.3 - 2) | 0; for (let x = -2 + ins; x < W + 2 - ins; x++) { const h = hash(x, y, 43); p.set(x0 + x, y0 + y, G[y < 2 ? 4 : h > 0.8 ? 3 : h < 0.18 ? 1 : 2]); } }
      for (let x = 4; x < W - 4; x += 3) if (hash(x, 0, 44) > 0.4) p.set(x0 + x, y0 - 1 + (hash(x, 1, 44) > 0.5 ? 0 : 1), G[3]); for (let i = 0; i < W / 9; i++) { const x = 4 + hash(i, 7, 45) * (W - 8) | 0, y = 4 + hash(i, 8, 45) * (roofH - 10) | 0; p.set(x0 + x, y0 + y, i % 2 ? [250, 230, 120] : [255, 255, 255]); }
      p.rect(x0 - 2, wy - 3, W + 4, 3, Tm[1]); p.rect(x0 - 2, wy - 3, W + 4, 1, Tm[3]); }
    else { p.rect(x0 - 1, top - 3, W + 2, 4, Wl[3]); p.rect(x0 - 1, top - 3, W + 2, 1, Wl[4]); for (let x = 0; x < W; x += 6) p.rect(x0 + x, top - 6, 4, 3, Wl[3]); // Brüstung
      if (dach === 'kuppel') { const m = x0 + (v % 2 ? W * 0.3 : W * 0.5) | 0, r = Math.min(W / 3.2, top - y0 - 4) | 0; for (let y = -r; y <= 0; y++) { const hw = Math.sqrt(r * r - y * y) | 0; for (let x = -hw; x <= hw; x++) { const d = Math.hypot(x + r * 0.35, y + r * 0.45) / r; p.set(m + x, top - 6 + y, Rf[d < 0.3 ? 4 : d < 0.62 ? 3 : d < 1.0 ? 2 : d < 1.25 ? 1 : 0]); } } p.rect(m - r - 1, top - 6, r * 2 + 3, 2, Wl[1]); p.rect(m, top - 6 - r - 3, 1, 4, GOLD); p.set(m, top - 6 - r - 4, GOLD); }
      else if (v % 3 === 0) { for (const [x, c] of [[8, Rf[2]], [15, Wl[4]], [22, Rf[3]]]) if (x + 6 < W) { p.rect(x0 + x, top - 13, 5, 7, c); p.rect(x0 + x, top - 13, 5, 1, Tm[1]); } p.rect(x0 + 5, top - 14, Math.min(26, W - 8), 1, Tm[0]); p.rect(x0 + 5, top - 14, 1, 9, Tm[0]); p.rect(x0 + Math.min(30, W - 4), top - 14, 1, 9, Tm[0]); } // Wäscheleine
      else if (v % 3 === 1) { for (const x of [W - 16, W - 9]) { p.ell(x0 + x, top - 9, 3, 4, ramp('#b8683a')); p.rect(x0 + x - 1, top - 14, 3, 2, ramp('#b8683a')[1]); } } // Krüge
      else { const m = x0 + W - 12; p.rect(m - 4, top - 16, 9, 12, Wl[2]); p.rect(m - 4, top - 16, 1, 12, Wl[4]); p.rect(m - 2, top - 12, 4, 6, [70, 52, 44]); p.rect(m - 5, top - 18, 11, 2, Wl[4]); } // Dachaufbau
      const mw = Math.min(W - 6, 30), mx = Math.max(x0 + 1, Math.min(x0 + W - mw - 1, dx + 6 - mw / 2 | 0)), my = wy + 5; for (let x = 0; x < mw; x++) { const c = (x >> 2) % 2 ? Rf[2] : Wl[4]; p.rect(mx + x, my, 1, 5, c); p.set(mx + x, my + 5 + ((x >> 1) % 2), c); } p.rect(mx, my, mw, 1, Rf[0]); } // Markise
    // ---------- Schornstein
    if (!flach && (b.h > 3 || v % 2 === 0)) { const cx = v % 2 ? x0 + 9 : x0 + W - 15; p.rect(cx, y0 + 1, 6, 9, ST[1]); p.rect(cx, y0 + 1, 2, 9, ST[2]); p.rect(cx - 1, y0, 8, 2, ST[3]); smoke = [cx + 3, y0 - 1]; }
    // ---------- Markise am Laden, Schild
    const dienst = b.kind === 'shop' || b.kind === 'heal';
    if (dienst) { const my = Math.max(wy + 3, dy - 8); for (let x = 0; x < 26; x++) { const c = (x >> 2) % 2 ? [244, 240, 232] : D[2]; p.rect(dx - 7 + x, my, 1, 5, c); p.set(dx - 7 + x, my + 5 + ((x >> 1) % 2), c); } p.rect(dx - 7, my, 26, 1, D[0]);
      // Hängeschild: überall dasselbe Zeichen – Herz = heilen, Beutel = kaufen
      const re = dx + 33 <= x0 + W - 1, sx = re ? dx + 21 : dx - 20, sy = dy - 1, ic = b.kind === 'heal' ? [216, 64, 88] : [44, 104, 170], BM = b.kind === 'heal' ? ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'] : ['0010100', '0001000', '0111110', '1111111', '1111111', '0111110'];
      p.rect(sx + 1, sy - 2, 9, 1, Tm[0]); p.rect(sx + 5, sy - 2, 1, 2, Tm[0]);
      p.rect(sx + 1, sy, 9, 11, Tm[0]); p.rect(sx, sy + 1, 11, 9, Tm[0]); p.rect(sx + 1, sy + 1, 9, 9, [255, 248, 232]); p.rect(sx + 1, sy + 9, 9, 1, [226, 212, 186]);
      BM.forEach((r, y) => [...r].forEach((ch, x) => ch === '1' && p.set(sx + 2 + x, sy + 3 + y, ic))); p.set(sx + 3, sy + 4, [255, 255, 255]);
      lights.push([sx + 4, sy + 4]); }
    else if (b.sign) { const sx = x0 + door - 4, sy = wy + 2; p.rect(sx, sy, 24, 8, Tm[0]); p.rect(sx + 1, sy + 1, 22, 6, ramp('#fff6d8')[3]); p.rect(sx + 10, sy + 2, 4, 4, [120, 90, 50]); }
  });
  const r = { img, lights, ox: -2, oy: -(H + 2 - b.h * T), w: W + 4, h: H + 2, smoke }; BC.set(key, r); return r;
}
