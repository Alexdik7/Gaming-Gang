// Stuben-Schmuck: Wohnhäuser, Läden und Gasthöfe sehen je Welt und je Haus anders aus. Wird einmal auf das fertige Bodenbild
// gemalt (world.load) – rein optisch: Dielen/Fliesen, Wandfarbe, Fenster mit Lichtfleck, Bilder, Fußmatte, Teppich oder Fell.
const T = 16;
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; n = ((n ^ (n >>> 13)) * 1274126177) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const WAND = [['#efe4c8', '#d8c8a4'], ['#dfe8d2', '#b9c8a8'], ['#dce4ee', '#b4c0d2'], ['#f0dcd0', '#d8b8a4'], ['#ece6da', '#c8beac']];
const TEPPICH = [['#a83838', '#e8c060'], ['#3a6a9a', '#e8e0c8'], ['#4a8a5a', '#f0d890'], ['#7a4a8a', '#e8c8a0'], ['#c87830', '#fff0c0']];

export function stube(cv, M, id) {
  const rows = M.rows, H = rows.length, W = rows[0].length, at = (x, y) => rows[y]?.[x];
  let holz = 0, stein = 0; for (const r of rows) for (const ch of r) { if (ch === 'o') holz++; else if (ch === 'x') stein++; }
  if (M.raetsel || holz <= stein) return;                       // Keller, Labore, Rätselhallen bleiben, wie sie sind
  const c = cv.getContext('2d'), s = M.seed || 1, welt = M.welt || 1, R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const voll = new Set(); for (const o of M.things || []) { voll.add(o.x + ',' + o.y); if (o.t === 'counter' || o.t === 'table') voll.add(o.x + 1 + ',' + o.y); } for (const n of M.npcs || []) voll.add(n.x + ',' + n.y);
  // Boden und Wand
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = at(x, y), X = x * T, Y = y * T;
    if (k === 'o' || k === 'm') {
      if (welt === 2) { for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const gx = X + i, gy = Y + j, b = gy >> 3, fuge = gy % 8 === 7 || (gx + b * 13) % 28 === 0, v = h2(gx >> 2, b, s); R(fuge ? '#3c2a22' : v > 0.6 ? '#74553e' : v < 0.25 ? '#5e4332' : '#6a4c38', gx, gy, 1, 1); } }
      else if (welt === 3) { for (let j = 0; j < T; j += 8) for (let i = 0; i < T; i += 8) { const gx = (X + i) >> 3, gy = (Y + j) >> 3, v = h2(gx, gy, s), blau = v > 0.965; R('#8a5a3c', X + i, Y + j, 8, 8); R(blau ? '#3a8a9a' : (gx + gy) % 2 ? '#cf9462' : '#c08454', X + i, Y + j, 7, 7); R(blau ? '#6ac0c8' : '#dca878', X + i, Y + j, 7, 1); if (blau) R('#e8f4e8', X + i + 3, Y + j + 3, 1, 1); } }
      else { const a = s % 3; if (a === 1) R('rgba(70,36,14,0.2)', X, Y, T, T); else if (a === 2) R('rgba(255,226,160,0.17)', X, Y, T, T); }
    } else if (k === 'W') {
      if (welt === 2) { for (let j = 0; j < 12; j++) R(j % 4 === 3 ? '#4a3226' : j % 4 === 0 ? '#9a7450' : '#86623f', X, Y + j, T, 1); if (h2(x, 0, s) > 0.5) R('#4a3226', X + 5 + (x % 3) * 3, Y + 4, 1, 3); }
      else if (welt === 3) { R('#eedcb4', X, Y, T, 12); R('#d4bc8c', X, Y, T, 1); R('#2a8a94', X, Y + 8, T, 3); for (let i = 0; i < T; i += 4) { R('#e8f0d8', X + i + 1, Y + 9, 2, 1); } R('#1c6068', X, Y + 11, T, 1); }
      else { const [hell, dunkel] = WAND[s % WAND.length]; R(dunkel, X, Y, T, 2); R(hell, X, Y + 2, T, 8); R(dunkel, X, Y + 10, T, 2); if (s % 2) for (let i = 3; i < T; i += 8) R(dunkel, X + i, Y + 4, 1, 4); }
    } }
  // Wandschmuck: Fenster und Bilder, wo nichts davorsteht
  let n = 0;
  for (let x = 1; x < W - 1; x++) { if (at(x, 0) !== 'W' || voll.has(x + ',0') || voll.has(x - 1 + ',0') && h2(x, 3, s) < 0.5) continue; const X = x * T, v = h2(x, 1, s), art = (x + s) % 3;
    if (art === 0) { n++;                                       // Fenster
      if (welt === 3) { R('#8a6a44', X + 4, 3, 8, 8); R('#fff4c8', X + 5, 4, 6, 7); R('#8a6a44', X + 4, 3, 1, 1); R('#8a6a44', X + 11, 3, 1, 1); for (let i = 0; i < 6; i += 2) for (let j = 0; j < 7; j += 2) R('#c8a060', X + 5 + i, 4 + j, 1, 1); }
      else if (welt === 2) { R('#3c2a22', X + 4, 3, 8, 7); R('#bcdcf0', X + 5, 4, 6, 5); R('#eef8ff', X + 5, 7, 6, 2); R('#3c2a22', X + 8, 4, 1, 5); R('#6a4c38', X + 2, 3, 2, 7); R('#6a4c38', X + 12, 3, 2, 7); }
      else { R('#6a4a34', X + 3, 2, 10, 8); R('#9ad0f0', X + 4, 3, 8, 6); R('#d8f0ff', X + 4, 3, 8, 2); R('#6a4a34', X + 8, 3, 1, 6); R('#6a4a34', X + 4, 6, 8, 1); R(TEPPICH[(s + x) % 5][0], X + 3, 2, 2, 5); R(TEPPICH[(s + x) % 5][0], X + 11, 2, 2, 5); }
      if (at(x, 1) === 'o' && !voll.has(x + ',1')) { c.fillStyle = welt === 2 ? 'rgba(210,235,255,0.16)' : 'rgba(255,240,180,0.2)'; c.beginPath(); c.moveTo(X + 4, 16); c.lineTo(X + 12, 16); c.lineTo(X + 17, 30); c.lineTo(X - 1, 30); c.fill(); }
    } else if (art === 1 && v > 0.35) {                           // Bild, Wandteppich oder Geweih
      const [a, b] = TEPPICH[(s + x * 3) % 5];
      if (welt === 2) { R('#e8e0d0', X + 3, 5, 2, 1); R('#e8e0d0', X + 11, 5, 2, 1); R('#e8e0d0', X + 2, 3, 1, 3); R('#e8e0d0', X + 13, 3, 1, 3); R('#e8e0d0', X + 5, 4, 1, 2); R('#e8e0d0', X + 10, 4, 1, 2); R('#5a3c2a', X + 6, 5, 4, 3); }
      else if (welt === 3) { R(a, X + 4, 2, 8, 7); R(b, X + 5, 3, 6, 1); R(b, X + 5, 7, 6, 1); R(b, X + 7, 4, 2, 3); R(a, X + 4, 9, 1, 1); R(a, X + 7, 9, 1, 1); R(a, X + 11, 9, 1, 1); }
      else { R('#5a3c2a', X + 4, 3, 8, 6); R(v > 0.7 ? '#8ac0e0' : '#e8dcb8', X + 5, 4, 6, 4); R(v > 0.7 ? '#5a9a5a' : a, X + 5, 6, 6, 2); if (v > 0.7) R('#f8f0a0', X + 9, 4, 1, 1); }
    } }
  // Fußmatte vor der Tür
  const tx = W >> 1, ty = H - 2; if (at(tx, ty) === 'o') { const [a, b] = TEPPICH[(s + 2) % 5], X = tx * T, Y = ty * T; R(welt === 2 ? '#5a4a3a' : a, X + 2, Y + 8, 12, 7); R(welt === 2 ? '#8a7a62' : b, X + 3, Y + 9, 10, 5); R(welt === 2 ? '#5a4a3a' : a, X + 5, Y + 11, 6, 1); }
  if (M.dienst && at(tx, ty) === 'o') { const X = tx * T, Y = ty * T, heal = M.dienst === 'heal', BM = heal ? ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'] : ['0010100', '0001000', '0111110', '1111111', '1111111', '0111110']; R(heal ? '#8a2c34' : '#24507c', X + 1, Y + 6, 14, 9); R('#fff4e0', X + 2, Y + 7, 12, 7); BM.forEach((r, y) => [...r].forEach((ch, x) => ch === '1' && R(heal ? '#d84058' : '#2c68aa', X + 5 + x, Y + 8 + y, 1, 1))); }
  // Teppich oder Fell auf freiem Boden, wenn das Haus noch keinen Teppich hat
  if (!rows.some(r => r.includes('c'))) { let ort = null;
    for (let y = 3; y < H - 2 && !ort; y++) for (let x = 1; x < W - 3 && !ort; x++) { let ok = true; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) if (at(x + i, y + j) !== 'o' || voll.has(x + i + ',' + (y + j))) ok = false; if (ok && h2(x, y, s) > 0.35) ort = [x, y]; }
    if (ort) { const X = ort[0] * T, Y = ort[1] * T, [a, b] = TEPPICH[s % 5];
      if (welt === 2) { c.fillStyle = '#d8d0c0'; c.beginPath(); c.ellipse(X + 24, Y + 16, 20, 11, 0, 0, 7); c.fill(); c.fillStyle = '#f0ebe0'; c.beginPath(); c.ellipse(X + 23, Y + 15, 16, 8, 0, 0, 7); c.fill(); for (const [i, j] of [[3, 5], [42, 5], [3, 25], [42, 25]]) R('#d8d0c0', X + i, Y + j, 4, 3); for (let k = 0; k < 14; k++) R('#c8beac', X + 10 + Math.floor(h2(k, 1, s) * 28), Y + 9 + Math.floor(h2(k, 2, s) * 13), 1, 2); }
      else { R(a, X + 2, Y + 3, 44, 26); R(b, X + 4, Y + 5, 40, 1); R(b, X + 4, Y + 26, 40, 1); R(b, X + 4, Y + 5, 1, 22); R(b, X + 43, Y + 5, 1, 22); for (let i = 0; i < 5; i++) { const mx = X + 8 + i * 8; if (welt === 3) { R(b, mx, Y + 15, 1, 1); R(b, mx - 1, Y + 14, 3, 3); R(a, mx, Y + 15, 1, 1); R(b, mx - 3, Y + 10, 1, 1); R(b, mx + 3, Y + 20, 1, 1); } else { R(b, mx - 2, Y + 15, 5, 1); R(b, mx, Y + 13, 1, 5); } } for (let i = 2; i < 46; i += 3) { R(b, X + i, Y + 2, 1, 1); R(b, X + i, Y + 29, 1, 1); } } } }
  return n;
}
