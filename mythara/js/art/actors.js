// Figuren 24×32 aus Teilen: Stand, Gehen (4), Rennen (4), Reiten – je drei Blickrichtungen (rechts = gespiegelt). Dazu Reittier und kleine Begleiter.
import { Px, ramp, flip } from './px.js';

export const LOOKS = {
  hero: { skin: '#f2c8a0', hair: '#5a3a2a', style: 'short', top: '#3a6ad8', bottom: '#2a3050', scarf: '#f2b632' },
  heroine: { skin: '#f2c8a0', hair: '#8a3a4a', style: 'pony', top: '#d8504a', bottom: '#2a3050', scarf: '#58c8d8' },
  maelis: { skin: '#e0b088', hair: '#e8e4dc', style: 'long', top: '#2f7d5a', bottom: '#4a3a2a', cape: '#1f5a44' },
  tovin: { skin: '#c89468', hair: '#e8c040', style: 'spiky', top: '#e07030', bottom: '#3a3a4a', scarf: '#f0f0f0' },
  brakk: { skin: '#f0c8a8', hair: '#3a3a44', style: 'short', top: '#7a4ab0', bottom: '#2a2a34', hat: '#2a2a34' },
  mum: { skin: '#f2c8a0', hair: '#6a4030', style: 'long', top: '#e8a0b0', bottom: '#f4f0e8' },
  elder: { skin: '#e8c0a0', hair: '#d8d8e0', style: 'short', top: '#8a6a4a', bottom: '#5a4a3a' },
  kid: { skin: '#f2c8a0', hair: '#e09040', style: 'spiky', top: '#58b868', bottom: '#3a5a8a', small: true },
  girl: { skin: '#e0b088', hair: '#2a2a3a', style: 'pony', top: '#f0d050', bottom: '#b85a8a', small: true },
  ranger: { skin: '#c89468', hair: '#4a3020', style: 'short', top: '#2f7d5a', bottom: '#4a3a2a', hat: '#3a6a4a' },
  smith: { skin: '#d8a078', hair: '#a84a2a', style: 'short', top: '#5a5a66', bottom: '#3a3030' },
  sela: { skin: '#c89468', hair: '#58c8d8', style: 'pony', top: '#e8e4dc', bottom: '#2f7d5a', cape: '#2f7d5a' },
  vey: { skin: '#f0d0b8', hair: '#c83a5a', style: 'short', top: '#f4f0f8', bottom: '#4a3a6a', scarf: '#7a4ab0' },
  helix: { skin: '#e0b088', hair: '#3a3a44', style: 'short', top: '#7a4ab0', bottom: '#2a2a34', hat: '#4a3a6a' },
  brigga: { skin: '#d8a078', hair: '#c8c8d0', style: 'pony', top: '#f4f0e8', bottom: '#2f5a7d', hat: '#2f5a7d' },
  kron: { skin: '#f0d0b8', hair: '#8a8a94', style: 'short', top: '#4a3a6a', bottom: '#2a2a34', scarf: '#f2c14e' },
  nessa: { skin: '#b07850', hair: '#2a2a3a', style: 'long', top: '#c83a3a', bottom: '#3a3030', hat: '#a82a2a' },
  oll: { skin: '#e8c0a0', hair: '#f0f0f0', style: 'short', top: '#3a5a8a', bottom: '#4a4a54', hat: '#2a3a5a' },
  // Ysmar (Welt 2): Pelzkapuzen und dicke Mäntel
  so_mann: { skin: '#b07850', hair: '#2a2028', style: 'short', top: '#f0e8d8', bottom: '#8a6a4a', scarf: '#c84a3a' },
  so_frau: { skin: '#b88058', hair: '#2a2028', style: 'long', top: '#d87a3a', bottom: '#f0e0c0', scarf: '#f0d060' },
  so_kind: { skin: '#b88058', hair: '#3a2a28', style: 'short', top: '#3aa0a8', bottom: '#f0e0c0', small: true },
  so_zafira: { skin: '#a87048', hair: '#e8e4dc', style: 'pony', top: '#3a4a8a', bottom: '#2a2a44', cape: '#f0c040' },
  so_kapitaen: { skin: '#b07850', hair: '#5a5a66', style: 'short', top: '#a83a2a', bottom: '#2a2a34', scarf: '#f0e8d8' },
  so_waechter: { skin: '#a87048', hair: '#2a2028', style: 'short', top: '#f0c040', bottom: '#8a5a2a', cape: '#f0e8d8' },
  ys_ragna: { skin: '#f0d0b8', hair: '#e8e4dc', style: 'long', top: '#3a6a9a', bottom: '#3a3040', cape: '#2a4a70', fur: '#f4f0e8' },
  ys_abt: { skin: '#e8c8b0', hair: '#f0ece4', style: 'short', top: '#6a5a3a', bottom: '#4a4030', cape: '#8a7448', fur: '#f4f0e8' },
  ys_mann: { skin: '#e8c0a0', hair: '#8a5a34', style: 'short', top: '#7a5a42', bottom: '#3a3030', fur: '#e8dcc8' },
  ys_frau: { skin: '#f0d0b8', hair: '#c8a050', style: 'pony', top: '#8a3a4a', bottom: '#3a3040', fur: '#f4f0e8' },
  ys_kind: { skin: '#f0d0b8', hair: '#e8c040', style: 'short', top: '#3a8a8a', bottom: '#3a3a4a', fur: '#f4f0e8', small: true },
  ys_seemann: { skin: '#d8a078', hair: '#5a5a66', style: 'short', top: '#2a4a70', bottom: '#2a2a34', fur: '#c8c0b0', scarf: '#c83a3a' },
  soot: { skin: '#e8c8b0', hair: '#1a1a22', style: 'long', top: '#2a2a34', bottom: '#1a1a22', scarf: '#c83a3a', mask: true },
};
const INK = [30, 24, 40];
function human(L, dir, pose, ph) {
  const p = new Px(24, 32), S = ramp(L.skin), H = ramp(L.hair), Tp = ramp(L.top), Bt = ramp(L.bottom), small = L.small ? 2 : 0;
  const walk = pose === 'walk' || pose === 'run', run = pose === 'run', ride = pose === 'ride';
  const step = walk ? [0, 1, 0, -1][ph] : 0, bob = walk ? (ph % 2 ? (run ? 2 : 1) : 0) : (pose === 'idle' && ph ? 1 : 0), by = -bob + small;
  const side = dir === 'side', up = dir === 'up', cx = 12;
  // Umhang hinten
  if (L.cape && !up) p.poly([[cx - 6, 17 + by], [cx + 6, 17 + by], [cx + 7 + (side ? 2 : 0), 27], [cx - 7 + (side ? 2 : 0), 27]], ramp(L.cape), { t: 1 });
  // Schal-Ende (weht): Markenzeichen
  if (L.scarf && !ride) { const Sc = ramp(L.scarf), wv = [0, 1, 2, 1][ph % 4] + (run ? 2 : 0); if (side) { p.poly([[cx + 2, 15 + by], [cx + 7 + wv, 14 + by - (wv >> 1)], [cx + 9 + wv, 17 + by - (wv >> 1)], [cx + 3, 18 + by]], Sc, { t: 2 }); } else if (up) { p.poly([[cx - 1, 15 + by], [cx + 3, 15 + by], [cx + 4 + (wv >> 1), 23 + by], [cx, 23 + by]], Sc, { t: 2 }); } else p.poly([[cx + 3, 15 + by], [cx + 6, 15 + by], [cx + 8 + (wv >> 1), 21 + by], [cx + 5, 21 + by]], Sc, { t: 2 }); }
  // Beine
  if (ride) { if (side) { p.rect(cx - 2, 22 + by, 5, 3, Bt[2]); p.rect(cx - 4, 24 + by, 4, 4, Bt[1]); p.rect(cx - 5, 27 + by, 4, 2, INK); } else { p.rect(cx - 7, 22 + by, 4, 5, Bt[1]); p.rect(cx + 3, 22 + by, 4, 5, Bt[1]); p.rect(cx - 8, 26 + by, 4, 2, INK); p.rect(cx + 4, 26 + by, 4, 2, INK); } }
  else if (side) { const st = step * (run ? 4 : 3); p.rect(cx - 2 + st, 23 + small, 4, 6 - (step > 0 ? 1 : 0) - small, Bt[1]); p.rect(cx - 2 + st - 1, 28 - (step > 0 ? 1 : 0), 5, 2, INK); p.rect(cx - 1 - st, 23 + small, 4, 6 - (step < 0 ? 1 : 0) - small, Bt[2]); p.rect(cx - 2 - st, 28 - (step < 0 ? 1 : 0), 5, 2, INK); }
  else { const l = step > 0 ? 1 : 0, r = step < 0 ? 1 : 0; p.rect(cx - 5, 23 + small, 4, 6 - small - r * 2, Bt[2]); p.rect(cx + 1, 23 + small, 4, 6 - small - l * 2, Bt[1]); p.rect(cx - 5, 28 - r * 2, 4, 2, INK); p.rect(cx + 1, 28 - l * 2, 4, 2, INK); }
  // Rumpf
  p.ell(cx, 20 + by, side ? 4.4 : 5.4, 4.6, Tp); p.rect(cx - (side ? 4 : 5), 22 + by, side ? 8 : 10, 2, Tp[1]);
  // Arme
  const sw = walk ? step * (run ? 3 : 2) : 0;
  if (side) { p.rect(cx - 1 - sw, 17 + by, 3, run ? 5 : 6, Tp[3]); p.rect(cx - 1 - sw - (run ? 1 : 0), 22 + by - (run ? 1 : 0), 3, 2, S[2]); }
  else if (!ride) { p.rect(cx - 8, 17 + by + (sw > 0 ? 1 : 0), 3, 6, Tp[up ? 2 : 3]); p.rect(cx + 5, 17 + by + (sw < 0 ? 1 : 0), 3, 6, Tp[1]); p.rect(cx - 8, 23 + by + (sw > 0 ? 1 : 0), 3, 2, S[2]); p.rect(cx + 5, 23 + by + (sw < 0 ? 1 : 0), 3, 2, S[1]); }
  else { p.rect(cx - 7, 17 + by, 3, 5, Tp[3]); p.rect(cx + 4, 17 + by, 3, 5, Tp[1]); }
  // Schal am Hals
  if (L.scarf) p.rect(cx - 4, 15 + by, 8 + (side ? -1 : 0), 2, ramp(L.scarf)[3]);
  // Kopf
  const hx = cx - (side ? 1 : 0) - (run && side ? 1 : 0), hy = 9 + by + small;
  p.ell(hx, hy, 6.4, 6, S);
  // Haare
  const hb = up ? 5 : 0;
  p.ell(hx + (side ? 1 : 0), hy - 4 + (up ? 3 : 0), 6.8, 3.4 + hb * 0.8, H);
  if (!up) { p.rect(hx - 6, hy - 3, side ? 3 : 2, 3, H[2]); if (!side) p.rect(hx + 4, hy - 3, 2, 3, H[1]); p.rect(hx - 2, hy - 2, 3, 1, H[2]); p.rect(hx - 3, hy - 5, 4, 1, H[4]); }
  if (L.style === 'spiky') { for (const [dx, dy] of [[-5, -8], [-1, -10], [3, -9], [6, -6]]) p.poly([[hx + dx - 2, hy + dy + 4], [hx + dx, hy + dy], [hx + dx + 2, hy + dy + 4]], H, { t: 3 }); }
  if (L.style === 'long') { p.rect(hx - 7 + (side ? 3 : 0), hy - 1, side ? 9 : 3, 9, H[1]); if (!side) p.rect(hx + 4, hy - 1, 3, 9, H[0]); if (up) p.rect(hx - 6, hy - 1, 12, 9, H[2]); }
  if (L.style === 'pony') { const wv = walk ? [0, 1, 0, -1][ph] : 0; if (side) p.ell(hx + 7, hy + 1 + wv, 2.6, 4, H); else p.ell(hx + (up ? 0 : 6), hy + (up ? 5 : 2) + wv, 2.6, up ? 5 : 4, H); }
  if (L.fur) { const F = ramp(L.fur); p.rect(hx - 7, hy - 9, 14, 3, F[3]); p.rect(hx - 8, hy - 7, 2, 8, F[2]); p.rect(hx + 6, hy - 7, 2, 8, F[2]); p.rect(hx - 6, hy - 10, 12, 1, F[4]); for (let i = 0; i < 6; i++) p.set(hx - 6 + i * 2 + (i % 2), hy - 6, F[1]); }
  if (L.hat) { const Ht = ramp(L.hat); p.ell(hx, hy - 5, 7.5, 2.6, Ht); p.rect(hx - 5, hy - 9, 10, 4, Ht[2]); p.rect(hx - 5, hy - 9, 10, 1, Ht[4]); }
  if (!up) {
    if (side) { p.rect(hx - 4, hy + 1, 2, 3, INK); p.set(hx - 4, hy + 1, [255, 255, 255]); p.set(hx - 5, hy + 4, S[1]); if (L.mask) p.rect(hx - 6, hy + 2, 6, 4, [40, 40, 52]); }
    else { p.rect(hx - 4, hy + 1, 2, 3, INK); p.rect(hx + 2, hy + 1, 2, 3, INK); p.set(hx - 4, hy + 1, [255, 255, 255]); p.set(hx + 2, hy + 1, [255, 255, 255]); p.set(hx - 5, hy + 4, [240, 150, 140]); p.set(hx + 4, hy + 4, [240, 150, 140]); p.set(hx - 1, hy + 5, S[0]); p.set(hx, hy + 5, S[0]); if (L.mask) p.rect(hx - 6, hy + 2, 12, 4, [40, 40, 52]); }
  }
  p.outline(INK); return p;
}
const AC = new Map();
// Liefert Bild für Blickrichtung (up/down/left/right), Pose und Phase
export function actor(lookId, dir, pose = 'idle', ph = 0) {
  const k = lookId + dir + pose + ph; if (AC.has(k)) return AC.get(k);
  const L = typeof lookId === 'string' ? LOOKS[lookId] : lookId, base = human(L, dir === 'left' || dir === 'right' ? 'side' : dir, pose, ph).canvas();
  const c = dir === 'right' ? flip(base) : base; AC.set(k, c); return c;
}

// ---------------------------------------------------------------- Reittier „Windläufer“ (36×30), Galopp in 4 Phasen
const MC = new Map();
export function mount(dir, ph = 0, col = '#e8e4f0', glow = '#58d8e8') {
  const k = dir + ph + col; if (MC.has(k)) return MC.get(k);
  const p = new Px(36, 30), B = ramp(col), Gl = ramp(glow), D = ramp('#5a5a78'), side = dir === 'left' || dir === 'right', g = [0, 1, 0, -1][ph], lift = ph % 2 ? -1 : 0;
  if (side) {
    const legs = [[8, 1], [12, -1], [22, -1], [26, 1]];
    for (const [x, s] of legs) { const o = Math.round(g * s * 3); p.rect(x + o, 19 + lift, 3, 8 - Math.abs(o > 0 ? 1 : 0), s > 0 ? B[1] : B[2]); p.rect(x + o, 26 - (o > 0 ? 1 : 0) + lift, 3, 2, D[0]); }
    p.ell(18, 16 + lift, 11, 6, B); p.ell(27, 15 + lift, 5, 5, B, { sh: -1 });
    p.poly([[28, 16 + lift], [32, 12 + lift + g], [35, 14 + lift + g], [30, 19 + lift]], Gl, { t: 3 }); // Schweif leuchtet
    p.poly([[9, 12 + lift], [5, 4 + lift], [9, 5 + lift], [12, 11 + lift]], B, { t: 2 }); p.ell(6, 6 + lift, 4.2, 3.4, B); p.ell(3, 7 + lift, 2.2, 2, B, { sh: 1 });
    p.rect(4, 5 + lift, 2, 2, INK); p.set(4, 5 + lift, [255, 255, 255]); p.set(1, 8 + lift, D[0]);
    p.line(7, 3 + lift, 5, -1 + lift + 1, Gl[3]); p.line(5, 0 + lift, 3, 1 + lift, Gl[4]); p.line(8, 3 + lift, 10, 0 + lift, Gl[3]); p.line(10, 0 + lift, 12, 1 + lift, Gl[4]);
    for (let i = 0; i < 4; i++) p.set(10 + i * 1, 8 + i + lift, Gl[3]);
  } else {
    const up = dir === 'up';
    p.rect(11, 19 + lift + (g > 0 ? 1 : 0), 4, 8, B[1]); p.rect(21, 19 + lift + (g < 0 ? 1 : 0), 4, 8, B[1]); p.rect(11, 26 + lift + (g > 0 ? 1 : 0), 4, 2, D[0]); p.rect(21, 26 + lift + (g < 0 ? 1 : 0), 4, 2, D[0]);
    p.ell(18, 16 + lift, 9, 8, B);
    if (up) { p.poly([[16, 20 + lift], [18, 28 + lift + g], [20, 20 + lift]], Gl, { t: 3 }); p.ell(18, 7 + lift, 5, 4.4, B); }
    else { p.ell(18, 9 + lift, 5.6, 5, B); p.ell(18, 12 + lift, 3, 2.4, B, { sh: 1 }); p.rect(14, 8 + lift, 2, 2, INK); p.rect(20, 8 + lift, 2, 2, INK); p.set(14, 8 + lift, [255, 255, 255]); p.set(20, 8 + lift, [255, 255, 255]); p.set(17, 13 + lift, D[0]); p.set(18, 13 + lift, D[0]); }
    const ay = (up ? 4 : 5) + lift; p.line(14, ay, 10, ay - 5, Gl[3]); p.line(10, ay - 5, 8, ay - 3, Gl[4]); p.line(22, ay, 26, ay - 5, Gl[3]); p.line(26, ay - 5, 28, ay - 3, Gl[4]);
  }
  p.outline(INK); const c = dir === 'right' ? flip(p.canvas()) : p.canvas(); MC.set(k, c); return c;
}
// Kleiner Begleiter (20×18) für Feldkräfte: hüpft in 2 Phasen, Farben der Art
const CC = new Map();
export function critter(main, accent, ph = 0, face = 'left') {
  const k = main + accent + ph + face; if (CC.has(k)) return CC.get(k);
  const p = new Px(20, 18), M = ramp(main), A = ramp(accent), j = ph ? -2 : 0;
  p.rect(5, 13 + j, 3, 3 - j, M[1]); p.rect(12, 13 + j, 3, 3 - j, M[1]); p.ell(10, 10 + j, 6, 4.4, M); p.ell(15, 9 + j, 3, 2, A, { rot: -0.5 }); p.ell(6, 7 + j, 4.4, 4, M);
  p.poly([[3, 4 + j], [4, 0 + j], [6, 4 + j]], A, { t: 3 });
  p.poly([[7, 4 + j], [9, 0 + j], [10, 4 + j]], A, { t: 2 });
  p.rect(4, 7 + j, 2, 2, INK);
  p.set(4, 7 + j, [255, 255, 255]);
  p.ell(8, 12 + j, 3, 1.6, A, { flat: true });
  p.outline(INK); const c = face === 'right' ? flip(p.canvas()) : p.canvas(); CC.set(k, c); return c;
}
