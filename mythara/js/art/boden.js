// Bodendetails für Freiluft-Karten: kleine, nicht blockierende Einzelheiten je Geländeart (Wiese, Weg, Sand, Schnee), fest aus dem Karten-Samen berechnet
// und einmal auf das Bodenbild gemalt (world.load). Nur auf Feldern, deren vier Nachbarn dieselbe Geländeart haben – Kanten bleiben ruhig.
import { TERRAIN } from './tiles.js';
import { hash } from '../engine.js';
const T = 16;
export function details(cv, M, seed = 1) {
  const c = cv.getContext('2d'), rows = M.rows, H = rows.length, W = rows[0].length, art = (x, y) => { const k = rows[y]?.[x]; return k === undefined ? null : '.,=s'.includes(k) ? M.terr?.[k] || TERRAIN[k] : 'x' + (M.terr?.[k] || TERRAIN[k]); };
  const d = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const a = art(x, y); if (!a || a[0] === 'x' || hash(x, y, seed + 61) < 0.64) continue; if (art(x - 1, y) !== a || art(x + 1, y) !== a || art(x, y - 1) !== a || art(x, y + 1) !== a) continue;
    const r = hash(x, y, seed + 62), X = x * T + 2 + (hash(x, y, seed + 63) * 8 | 0), Y = y * T + 3 + (hash(x, y, seed + 64) * 8 | 0), n = r * 6 | 0;
    if (a === 'grass') {
      if (n === 0) { const F = ['#f4f0e8', '#f2c8e0', '#f6e070', '#c0d0ff'][(r * 97 | 0) % 4]; for (const [i, j] of [[0, 0], [4, 2], [1, 4]]) { d(X + i, Y + j + 1, 1, 2, '#2f7d4a'); d(X + i - 1, Y + j, 3, 1, F); d(X + i, Y + j - 1, 1, 3, F); d(X + i, Y + j, 1, 1, '#f2a640'); } }
      else if (n === 1) { d(X + 1, Y + 3, 2, 3, '#f0e8d8'); d(X - 1, Y + 1, 6, 2, '#c8483c'); d(X, Y, 4, 1, '#d85a48'); d(X, Y + 1, 1, 1, '#fff4e8'); d(X + 3, Y + 2, 1, 1, '#fff4e8'); d(X - 1, Y + 3, 6, 1, 'rgba(20,40,30,.25)'); }
      else if (n === 2) { for (const [i, j] of [[0, 1], [2, 0], [4, 1], [1, 3], [3, 3]]) { d(X + i, Y + j, 2, 2, '#2f8a4e'); d(X + i, Y + j, 1, 1, '#63bd68'); } }
      else if (n === 3) { d(X, Y + 2, 4, 3, '#8e8ea4'); d(X, Y + 2, 3, 1, '#b8b8c8'); d(X + 5, Y + 4, 2, 2, '#74748a'); d(X, Y + 5, 4, 1, 'rgba(20,40,30,.3)'); }
      else if (n === 4) { for (let i = 0; i < 5; i++) d(X + (hash(i, x, seed) * 9 | 0), Y + (hash(i, y, seed) * 7 | 0), 2, 1, ['#d89a3a', '#c8742c', '#e8c050'][i % 3]); }
      else { for (let i = 0; i < 4; i++) { d(X + i * 2, Y + 2 - (i % 2), 1, 4 + (i % 2), '#63bd68'); d(X + i * 2 + 1, Y + 3, 1, 3, '#2f7d4a'); } }
    } else if (a === 'path') {
      if (n < 2) { d(X, Y + 2, 3, 2, '#a08868'); d(X, Y + 2, 2, 1, '#e6d4b0'); d(X + 5, Y + 5, 2, 1, '#8a7458'); d(X + 7, Y + 1, 1, 1, '#8a7458'); }
      else if (n < 4) { d(X, Y, 1, 7, 'rgba(90,64,36,.28)'); d(X + 6, Y + 1, 1, 7, 'rgba(90,64,36,.28)'); }
      else if (n === 4 && !M.sand && !M.snow) { d(X, Y + 2, 8, 3, 'rgba(70,120,170,.45)'); d(X + 1, Y + 1, 6, 5, 'rgba(70,120,170,.45)'); d(X + 2, Y + 2, 3, 1, 'rgba(220,240,255,.7)'); }
      else { d(X + 1, Y + 3, 5, 1, 'rgba(255,240,210,.35)'); d(X + 3, Y + 5, 4, 1, 'rgba(90,64,36,.25)'); }
    } else if (a === 'sand') {
      if (n === 0) { d(X, Y + 2, 5, 3, '#f8ece0'); d(X + 1, Y + 1, 3, 1, '#f8ece0'); d(X + 1, Y + 2, 1, 3, '#e0b8a8'); d(X + 3, Y + 2, 1, 3, '#e0b8a8'); d(X, Y + 5, 5, 1, 'rgba(120,90,40,.3)'); }
      else if (n === 1) { d(X, Y + 3, 8, 1, '#f4f0e4'); for (const i of [1, 3, 5]) d(X + i, Y + 1, 1, 5, '#f4f0e4'); d(X - 1, Y + 2, 2, 3, '#f4f0e4'); d(X, Y + 6, 8, 1, 'rgba(120,90,40,.25)'); }
      else if (n === 2) { d(X + 3, Y + 3, 1, 4, '#8a6a3a'); d(X + 1, Y + 1, 1, 3, '#a8884a'); d(X + 5, Y, 1, 4, '#a8884a'); d(X + 2, Y + 3, 3, 1, '#8a6a3a'); d(X, Y, 1, 2, '#b89a58'); d(X + 6, Y + 3, 1, 2, '#b89a58'); }
      else if (n === 3) { d(X, Y + 2, 4, 3, '#b8a888'); d(X, Y + 2, 3, 1, '#d8ccb0'); d(X + 6, Y + 4, 2, 2, '#a09070'); }
      else if (n === 4) { d(X, Y + 2, 3, 2, '#c07a48'); d(X + 4, Y, 2, 3, '#b0683a'); d(X + 5, Y + 4, 3, 2, '#c88a58'); d(X, Y + 2, 1, 1, '#e0a878'); }
      else { for (let i = 0; i < 9; i++) d(X + i, Y + 3 + Math.round(Math.sin(i * 0.8) * 1.5), 1, 1, 'rgba(255,250,225,.7)'); for (let i = 0; i < 9; i++) d(X + i, Y + 5 + Math.round(Math.sin(i * 0.8) * 1.5), 1, 1, 'rgba(150,110,50,.22)'); }
    } else if (a === 'snow') {
      if (n < 2) { for (const [i, j] of [[0, 0], [3, 2], [0, 5], [3, 7]]) { d(X + i, Y + j, 2, 2, 'rgba(120,150,190,.5)'); d(X + i, Y + j - 1, 1, 1, 'rgba(120,150,190,.4)'); } }
      else if (n === 2) { d(X, Y + 3, 7, 1, '#6a5240'); d(X + 2, Y + 1, 1, 2, '#6a5240'); d(X + 5, Y + 4, 1, 2, '#6a5240'); d(X + 1, Y + 2, 3, 1, '#ffffff'); }
      else if (n === 3) { d(X, Y + 3, 5, 3, '#7c8498'); d(X, Y + 2, 5, 2, '#ffffff'); d(X + 1, Y + 1, 3, 1, '#ffffff'); d(X, Y + 6, 5, 1, 'rgba(90,120,170,.35)'); }
      else if (n === 4) { d(X + 2, Y, 1, 5, '#ffffff'); d(X, Y + 2, 5, 1, '#ffffff'); d(X + 1, Y + 1, 1, 1, '#dcecff'); d(X + 3, Y + 3, 1, 1, '#dcecff'); }
      else { for (let i = 0; i < 10; i++) d(X + i - 1, Y + 4 - Math.round(Math.sin(i * 0.35) * 2), 1, 2, 'rgba(150,180,220,.35)'); }
    }
  }
}

// Sprungkanten (M.kanten): ein kleiner Absatz mit heller Oberkante, Erdband und Schatten darunter – Farben je Gelände.
const KF = { grass: ['#8fd47a', '#6a4a30', '#4a3222', '#8a6642'], snow: ['#ffffff', '#9ab4cc', '#6f8aa6', '#c4d8ea'], sand: ['#fff0c0', '#b88a52', '#8a6238', '#d8ac70'] };
export function kanten(cv, M) {
  const c = cv.getContext('2d'), S = new Set(M.kanten.map(k => k[0] + ',' + k[1])), art = M.terr?.['.'] || 'grass', F = KF[art] || KF.grass, d = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  for (const [x, y] of M.kanten) { const X = x * T, Y = y * T, l = !S.has(x - 1 + ',' + y), r = !S.has(x + 1 + ',' + y), a = l ? 2 : 0, w = T - a - (r ? 2 : 0);
    d(X + a, Y + 5, w, 2, F[0]); d(X + a, Y + 7, w, 5, F[1]); d(X + a, Y + 11, w, 1, F[2]); d(X + a, Y + 12, w, 2, 'rgba(10,20,30,.22)');
    for (let i = a + 2; i < a + w - 1; i += 5) d(X + i + ((x * 7 + i) % 3), Y + 8 + ((x + i) % 2), 2, 1, F[3]);
    if (l) { d(X + 1, Y + 6, 1, 5, F[1]); d(X + 2, Y + 5, 1, 1, F[0]); } if (r) { d(X + T - 2, Y + 6, 1, 5, F[2]); }
    if ((x * 13 + y * 7) % 4 === 0) { d(X + 7, Y + 3, 2, 2, F[0]); } }
}
