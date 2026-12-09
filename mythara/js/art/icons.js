// Item-Symbole 16×16, aus schattierten Formen gezeichnet (Kristalle mit Facetten, Flaschen, Werkzeuge)
import { Px, ramp } from './px.js';
import { ITEMS } from '../data/data.js';

const INK = [26, 22, 38], W = [255, 255, 255];
const SHAPES = {
  // Siegelkristall: Raute mit vier Facetten, Glanzpunkt, Fassung
  gem(p, c) { const R = ramp(c); p.poly([[8, 1], [13, 7], [8, 14], [3, 7]], R, { t: 2 }); p.poly([[8, 1], [8, 7], [3, 7]], R, { t: 3 }); p.poly([[8, 7], [13, 7], [8, 14]], R, { t: 1 }); p.poly([[8, 1], [10, 7], [8, 7]], R, { t: 4 }); p.line(3, 7, 13, 7, R[0]); p.set(6, 4, W); p.set(7, 3, W); p.set(6, 5, R[4]); },
  bottle(p, c) { const R = ramp(c), G = ramp('#d8e8f0'); p.rect(6, 1, 4, 2, ramp('#b08a5a')[2]); p.rect(6, 3, 4, 3, G[2]); p.ell(8, 10, 5, 4.6, G); p.ell(8, 11, 4, 3.4, R); p.rect(5, 8, 6, 1, R[3]); p.set(5, 9, W); p.set(6, 8, W); p.rect(7, 3, 1, 3, W); },
  cup(p, c) { const R = ramp(c), G = ramp('#f4efe4'); p.rect(3, 6, 9, 7, G[2]); p.rect(3, 6, 9, 1, R[2]); p.rect(4, 7, 7, 1, R[3]); p.rect(3, 12, 9, 1, G[0]); p.rect(12, 8, 2, 1, G[1]); p.rect(13, 9, 1, 2, G[1]); p.rect(12, 11, 2, 1, G[1]); p.rect(5, 2, 1, 3, [230, 230, 240]); p.rect(8, 1, 1, 3, [230, 230, 240]); p.rect(4, 13, 7, 1, G[1]); },
  paper(p, c) { const G = ramp('#f2e8cc'), R = ramp(c); p.rect(3, 2, 10, 12, G[2]); p.rect(3, 2, 10, 1, G[4]); p.rect(12, 2, 1, 12, G[1]); for (let i = 0; i < 4; i++) p.rect(5, 4 + i * 2, 6 - (i === 3 ? 2 : 0), 1, G[0]); p.ell(10, 11, 2, 2, R); },
  book(p, c) { const R = ramp(c), G = ramp('#f2e8cc'); p.rect(3, 2, 10, 12, R[2]); p.rect(3, 2, 2, 12, R[0]); p.rect(5, 2, 8, 1, R[3]); p.rect(6, 12, 7, 1, G[3]); p.rect(7, 5, 4, 1, R[4]); p.rect(7, 7, 4, 1, R[4]); },
  ring(p, c) { const R = ramp(c); p.ell(8, 9, 5, 5, R); p.ell(8, 9, 3, 3, [0, 0, 0]); for (let y = 5; y < 13; y++) for (let x = 4; x < 12; x++) if (Math.hypot(x - 7.5, y - 8.5) < 2.6) { const i = (y * 16 + x) * 4; p.d[i + 3] = 0; } p.rect(7, 2, 2, 2, ramp('#58d8e8')[3]); },
  badge(p, c) { const R = ramp(c), Gd = ramp('#f2c14e'); p.poly([[8, 1], [14, 4], [13, 10], [8, 14], [3, 10], [2, 4]], Gd, { t: 2 }); p.poly([[8, 3], [12, 5], [11, 9], [8, 12], [5, 9], [4, 5]], R, { t: 2 }); p.set(7, 5, W); p.set(6, 6, W); },
  horn(p, c) { const R = ramp(c); p.poly([[2, 5], [6, 4], [13, 9], [13, 13], [9, 12], [3, 8]], R, { t: 2 }); p.rect(1, 4, 2, 5, ramp('#f2c14e')[2]); p.rect(12, 9, 2, 5, R[0]); p.line(5, 5, 11, 9, R[4]); },
  flute(p, c) { const R = ramp(c); p.line(2, 12, 13, 3, R[1], 3); p.line(3, 11, 12, 4, R[3]); for (const [x, y] of [[5, 10], [7, 8], [9, 6]]) p.set(x, y, INK); p.rect(12, 2, 2, 2, ramp('#f2c14e')[2]); },
  blade(p, c) { const R = ramp(c), S = ramp('#c8d0d8'); p.poly([[11, 1], [14, 3], [6, 11], [4, 9]], S, { t: 3 }); p.line(12, 2, 5, 9, W); p.rect(3, 9, 5, 2, R[1]); p.line(2, 14, 5, 11, ramp('#8a5a34')[2], 2); },
  rope(p, c) { const R = ramp(c); p.ell(8, 8, 6, 5, R); p.ell(8, 8, 3, 2.4, R, { sh: -2 }); for (let i = 0; i < 6; i++) p.set(3 + i * 2, 6 + (i % 2), R[4]); p.rect(12, 11, 2, 3, R[1]); },
  bomb(p, c) { const R = ramp('#3a3a48'); p.ell(8, 10, 5, 5, R); p.rect(7, 3, 2, 3, ramp('#8a8a98')[2]); p.line(9, 3, 12, 1, ramp('#c8a060')[2]); p.set(12, 1, [255, 220, 80]); p.set(13, 0, [255, 120, 40]); p.rect(5, 8, 2, 1, ramp(c)[3]); },
  lantern(p, c) { const R = ramp(c), M = ramp('#6a6a78'); p.rect(6, 1, 4, 1, M[2]); p.rect(5, 3, 6, 1, M[1]); p.rect(5, 4, 6, 8, R[3]); p.ell(8, 8, 2, 3, R, { sh: 2 }); p.rect(5, 4, 1, 8, M[2]); p.rect(10, 4, 1, 8, M[2]); p.rect(4, 12, 8, 2, M[1]); p.set(8, 7, W); },
  shard(p, c) { const R = ramp(c); p.poly([[6, 1], [11, 5], [9, 14], [4, 9]], R, { t: 2 }); p.poly([[6, 1], [8, 7], [4, 9]], R, { t: 4 }); p.poly([[8, 7], [11, 5], [9, 14]], R, { t: 1 }); p.set(6, 4, W); p.set(12, 11, R[3]); p.set(13, 12, R[4]); },
  bird(p, c) { const R = ramp(c), B = ramp('#f4f8ff'); p.ell(8, 9, 5, 4, R); p.ell(6, 6, 3, 3, R); p.ell(7, 10, 3, 2, B, { flat: true }); p.rect(2, 6, 2, 1, ramp('#f2b632')[2]); p.set(5, 5, INK); p.rect(11, 8, 3, 1, R[1]); },
  band(p, c) { const R = ramp(c); p.ell(8, 9, 6, 3, R); p.poly([[8, 2], [12, 7], [5, 7]], R, { t: 3 }); p.line(8, 3, 9, 6, R[4]); p.rect(3, 9, 10, 1, R[4]); },
  herb(p, c) { const R = ramp(c); p.line(8, 14, 8, 6, R[0]); p.poly([[8, 9], [2, 6], [3, 2], [8, 6]], R, { t: 3 }); p.poly([[8, 8], [14, 5], [13, 1], [8, 5]], R, { t: 2 }); p.poly([[8, 12], [3, 12], [4, 9]], R, { t: 3 }); p.line(8, 6, 4, 4, R[4]); p.line(8, 5, 12, 3, R[4]); },
  berry(p, c) { const R = ramp(c), G = ramp('#63bd68'); p.ell(6, 10, 3.6, 3.6, R); p.ell(10, 10, 3.6, 3.6, R, { sh: -1 }); p.ell(8, 7, 3.4, 3.4, R, { sh: 1 }); p.poly([[8, 4], [11, 1], [13, 3], [9, 5]], G, { t: 3 }); p.line(8, 5, 7, 2, G[0]); p.set(5, 9, [255, 255, 255]); p.set(7, 6, [255, 255, 255]); },
  device(p, c) { const R = ramp(c), M = ramp('#5a6078'); p.line(11, 1, 9, 5, M[3]); p.set(11, 1, [255, 220, 80]); p.rect(3, 5, 10, 9, M[2]); p.rect(3, 5, 10, 1, M[4]); p.rect(3, 13, 10, 1, M[0]); p.rect(5, 7, 6, 3, R[3]); p.rect(5, 7, 6, 1, R[4]); p.set(5, 11, [240, 90, 90]); p.set(7, 11, [120, 220, 140]); p.rect(9, 11, 2, 1, M[4]); },
};
// Zuordnung: [Form, Farbe]
const MAP = {
  epteiler: ['device', '#58d8e8'], angel: ['flute', '#8a6a48'], lockbeere: ['berry', '#f06a9a'], heilkraut: ['herb', '#63bd68'],
  schlummersiegel: ['gem', '#8ab0d8'], glutsiegel: ['gem', '#f0582a'], windsiegel: ['gem', '#a8e8c8'], schwersiegel: ['gem', '#6a6a78'], kettensiegel: ['gem', '#3fbf7a'], sternsiegel: ['gem', '#fff08a'], waechtersiegel: ['gem', '#ff5ad0'],
  siegelstein: ['gem', '#58d8e8'], glanzsiegel: ['gem', '#f2c14e'], flutsiegel: ['gem', '#3a8ae8'], nachtsiegel: ['gem', '#8a5ad8'], blitzsiegel: ['gem', '#ff8a3a'], hegesiegel: ['gem', '#f08ab8'], echosiegel: ['gem', '#c86aff'], splittersiegel: ['gem', '#e8f0ff'],
  heiltrank: ['bottle', '#58d878'], kraeutertee: ['cup', '#8ac858'], aethertrank: ['bottle', '#b07ae8'],
  bericht: ['paper', '#3f8a5a'], helixpass: ['paper', '#7a4ab0'], tunnelkarte: ['paper', '#c83a3a'], logbuch: ['book', '#3a6ab8'], akte: ['book', '#7a4ab0'],
  pfeife: ['flute', '#c8a060'], sturmpfeife: ['flute', '#8ad8e8'], brechhorn: ['horn', '#d8c8a8'], rankenklinge: ['blade', '#3f9a4a'], flossenband: ['band', '#3a9cf0'],
  seile: ['rope', '#c8a060'], sprengsatz: ['bomb', '#f05a3a'], falkenring: ['ring', '#c8c8d8'], sturmsiegel: ['badge', '#58d8e8'], waechterflamme: ['lantern', '#ffb040'], scheinwerfer: ['lantern', '#e8f4ff'], gezeitensplitter: ['shard', '#58c8f0'], jungvogel: ['bird', '#5a88c8'],
};
const C = new Map();
export function itemIcon(k) {
  if (C.has(k)) return C.get(k);
  const I = ITEMS[k] || {}, [shape, col] = MAP[k] || (I.hold ? [{ type: 'shard', beere: 'berry', klar: 'berry', kraft: 'band', schutz: 'badge', flink: 'flute', kralle: 'horn' }[I.hold.k], I.hold.col] : [I.ball ? 'gem' : I.heal ? 'bottle' : 'paper', '#a9b0c8']), p = new Px(16, 16);
  SHAPES[shape](p, col);
  p.outline(INK);
  const cv = p.canvas(); C.set(k, cv); return cv;
}
// Zeichnet ein Symbol scharf in die hochauflösende Oberfläche
export function drawIcon(c, k, x, y, size = 16) { const s = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(itemIcon(k), x, y, size, size); c.imageSmoothingEnabled = s; }
export const ballColor = k => (MAP[k] || [0, '#58d8e8'])[1];
