// Hallen-Schmuck: jede Arena bekommt innen ein eigenes Bodenmuster (sechs Arten nach Hallennummer), eine farbige Bodenkante
// und Banner an der Rückwand in ihrer Hallenfarbe. Wird einmal auf das fertige Bodenbild gemalt (world.load) – rein optisch, ändert kein Rätsel.
import { ramp, css } from './px.js';
const T = 16, BODEN = new Set(['x', 'o', '.', '=', 's', 'c', ',']);
export function schmuck(cv, rows, id, col) {
  const c = cv.getContext('2d'), n = +(id.match(/\d+/) || [0])[0], R = ramp(col), art = n % 6, H = rows.length, W = rows[0].length, at = (x, y) => rows[y]?.[x], fl = (x, y) => BODEN.has(at(x, y));
  const dunkel = css(R[0], 0.26), hell = css(R[4], 0.3), mx = W * T / 2, my = H * T / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!fl(x, y)) continue; const X = x * T, Y = y * T;
    if (art === 0) { c.fillStyle = dunkel; for (let k = 0; k < 7; k++) { c.fillRect(X + 8 - k, Y + 1 + k, 1, 1); c.fillRect(X + 8 + k, Y + 1 + k, 1, 1); c.fillRect(X + 2 + k, Y + 8 + k, 1, 1); c.fillRect(X + 14 - k, Y + 8 + k, 1, 1); } c.fillStyle = hell; c.fillRect(X + 7, Y + 7, 2, 2); }
    else if (art === 1) { if ((x + y) % 2) { c.fillStyle = css(R[1], 0.2); c.fillRect(X, Y, T, T); } else { c.fillStyle = hell; c.fillRect(X + 6, Y + 6, 4, 4); } }
    else if (art === 2) { for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const d = Math.hypot(X + i - mx, Y + j - my) % 26; if (d < 2) { c.fillStyle = d < 1 ? dunkel : hell; c.fillRect(X + i, Y + j, 1, 1); } } }
    else if (art === 3) { for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const d = (X + i + Y + j) % 14; if (d < 2) { c.fillStyle = d ? hell : dunkel; c.fillRect(X + i, Y + j, 1, 1); } } }
    else if (art === 4) { c.fillStyle = dunkel; for (const [i, j] of [[0, 0], [13, 0], [0, 13], [13, 13]]) c.fillRect(X + i, Y + j, 3, 3); c.fillStyle = hell; c.fillRect(X + 7, Y + 7, 2, 2); }
    else if ((x + y) % 2 === 0) { c.fillStyle = dunkel; c.fillRect(X + 7, Y + 3, 2, 10); c.fillRect(X + 3, Y + 7, 10, 2); c.fillStyle = hell; c.fillRect(X + 7, Y + 7, 2, 2); }
    // farbige Kante, wo der Boden an Leere oder Wand stößt
    c.fillStyle = css(R[1], 0.55); const leer = (i, j) => { const k = at(i, j); return k === undefined || k === ' ' || k === 'W'; };
    if (leer(x - 1, y)) c.fillRect(X, Y, 2, T); if (leer(x + 1, y)) c.fillRect(X + T - 2, Y, 2, T); if (leer(x, y + 1)) c.fillRect(X, Y + T - 2, T, 2); if (at(x, y - 1) === 'W') c.fillRect(X, Y, T, 1); }
  // Banner an der Rückwand, in der Mitte das Hallenzeichen
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (at(x, y) !== 'W' || !fl(x, y + 1) && at(x, y + 1) !== 'W') continue; const X = x * T, Y = y * T, mitte = x === W >> 1;
    if (mitte) { c.fillStyle = css(R[0]); c.fillRect(X + 2, Y + 1, 12, 10); c.fillStyle = css(R[2]); c.fillRect(X + 3, Y + 2, 10, 8); c.fillStyle = css(R[4]); c.fillRect(X + 6, Y + 3, 4, 6); c.fillRect(X + 5, Y + 5, 6, 2); c.fillStyle = '#fadc78'; c.fillRect(X + 7, Y + 5, 2, 2); }
    else if ((x + (W >> 1)) % 2 === 0) { c.fillStyle = css(R[0]); c.fillRect(X + 4, Y + 1, 8, 10); c.fillStyle = css(R[2]); c.fillRect(X + 5, Y + 1, 6, 9); c.fillStyle = css(R[4]); c.fillRect(X + 5, Y + 1, 6, 1); c.fillRect(X + 5, Y + 2, 1, 8); c.fillStyle = '#fadc78'; c.fillRect(X + 7, Y + 4, 2, 2); c.clearRect(X + 7, Y + 10, 2, 1); c.fillStyle = css(R[0]); c.fillRect(X + 7, Y + 9, 2, 1); } }
}
