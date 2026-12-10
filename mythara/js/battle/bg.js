// Kampf-Hintergründe je Gebiet (Pixel-Ebene). Thema aus der aktuellen Karte: wiese, fels, strand, see, glut, halle, hoehle, stadt
import { E } from '../engine.js';

const BY_MAP = { firnweg: 'schnee', fjordholm: 'schnee', firnpass: 'schnee', glimmvik: 'schnee', reusvik: 'schnee', ewigeis: 'schnee', hochwacht: 'schnee', gipfelsteig: 'schnee', kratersee: 'schnee', unter_spiegel: 'see', unter_krater: 'see', stollen: 'fels', erlenpass: 'fels', hohlweg: 'glutfels', kuestenweg: 'strand', salzwacht: 'strand', see: 'see', plattform: 'see', glutheim: 'glutfels', zentrale: 'halle', kern: 'hoehle', aussenposten: 'wiese', schlucht: 'fels', arena1: 'halle', arena2: 'halle', arena3: 'halle' };
export function bgTheme(G) { const W = G.world, M = W?.M; if (!M) return 'wiese'; if (W.p?.swim) return 'see'; if (BY_MAP[W.id]) return BY_MAP[W.id]; if (M.sand) return 'wueste'; return M.indoor ? 'halle' : 'wiese'; }
const mix = (a, b, k) => { const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
// Himmel nach Tageszeit
function sky(c, W, H, time, top, low) {
  const night = time >= 20 || time < 5.5, dusk = time >= 17.5 && time < 20, g = c.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, night ? '#101634' : dusk ? '#e8845a' : top); g.addColorStop(1, night ? '#2a3a68' : dusk ? '#f8d8a0' : low); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (night) { for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + Math.sin(E.t * 2 + i) * 0.3})`; c.fillRect((i * 67) % W, (i * 41) % (H * 0.5), 1, 1); } c.fillStyle = '#f4f0d8'; c.beginPath(); c.arc(W * 0.2, H * 0.16, 9, 0, 7); c.fill(); c.fillStyle = '#101634'; c.beginPath(); c.arc(W * 0.2 + 4, H * 0.16 - 2, 8, 0, 7); c.fill(); }
  else { c.fillStyle = dusk ? 'rgba(255,220,160,.9)' : 'rgba(255,250,220,.95)'; c.beginPath(); c.arc(W * (dusk ? 0.78 : 0.2), H * (dusk ? 0.36 : 0.14), dusk ? 11 : 8, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { const cx = ((i * 97 + E.t * (3 + i)) % (W + 80)) - 40, cy = H * (0.1 + i * 0.09); c.fillStyle = dusk ? 'rgba(255,230,210,.7)' : 'rgba(255,255,255,.8)'; for (const [dx, r] of [[0, 9], [10, 7], [-10, 6], [19, 5]]) { c.beginPath(); c.ellipse(cx + dx, cy, r, r * 0.5, 0, 0, 7); c.fill(); } } }
  return { night, dusk };
}
const dim = (col, night, dusk) => (night ? mix(col, '#101830', 0.55) : dusk ? mix(col, '#c8683a', 0.22) : col);
function ridge(c, W, y0, amp, col, seed, step = 1) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y0 + 200); for (let x = 0; x <= W; x += step) c.lineTo(x, y0 + Math.sin(x / 31 + seed) * amp + Math.sin(x / 13 + seed * 2) * amp * 0.5 + Math.sin(x / 5 + seed) * amp * 0.12); c.lineTo(W, y0 + 200); c.fill(); }
function peaks(c, W, y0, h, col, snow, seed) { for (let i = 0; i < 6; i++) { const x = ((i * 53 + seed * 31) % (W + 40)) - 20, ph = h * (0.6 + ((i * 7 + seed) % 5) * 0.1), w = ph * 0.9; c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y0); c.lineTo(x, y0 - ph); c.lineTo(x + w, y0); c.fill(); if (snow) { c.fillStyle = snow; c.beginPath(); c.moveTo(x - w * 0.28, y0 - ph * 0.72); c.lineTo(x, y0 - ph); c.lineTo(x + w * 0.28, y0 - ph * 0.72); c.lineTo(x + w * 0.1, y0 - ph * 0.64); c.lineTo(x - w * 0.08, y0 - ph * 0.76); c.fill(); } } }
function pads(c, B, col, sh = 'rgba(0,20,20,.25)') { for (const side of ['f', 'p']) { const p = B.pos(side), rx = side === 'f' ? 46 : 58, ry = side === 'f' ? 11 : 14; c.fillStyle = col; c.beginPath(); c.ellipse(p.x, p.y, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = sh; c.beginPath(); c.ellipse(p.x, p.y + 1, rx * 0.6, ry * 0.42, 0, 0, 7); c.fill(); } }

export function drawBg(c, B, W, H) {
  const th = B.theme, time = B.G.state.time, full = H + 150;
  if (th === 'halle') { // Innenraum: Wandtäfelung, Lampen, Fliesen in Perspektive
    const hz = H * 0.5;
    c.fillStyle = '#2a3048';
    c.fillRect(0, 0, W, hz);
    for (let x = 0; x < W; x += 26) { c.fillStyle = (x / 26) % 2 ? '#323a58' : '#2e3552'; c.fillRect(x, 0, 25, hz); c.fillStyle = '#1e2438'; c.fillRect(x + 25, 0, 1, hz); } c.fillStyle = '#4a5478';
    c.fillRect(0, hz - 6, W, 6);
    c.fillStyle = '#1a2034';
    c.fillRect(0, hz - 1, W, 2);
    for (let i = 0; i < 3; i++) { const lx = W * (0.2 + i * 0.3); c.fillStyle = '#58d8e8'; c.fillRect(lx - 8, 12, 16, 3); const g = c.createRadialGradient(lx, 14, 1, lx, 14, 50); g.addColorStop(0, 'rgba(120,230,255,.35)'); g.addColorStop(1, 'rgba(120,230,255,0)'); c.fillStyle = g; c.fillRect(lx - 50, 0, 100, 70); }
    c.fillStyle = '#5a6078';
    c.fillRect(0, hz, W, full);
    c.strokeStyle = '#484e66';
    c.lineWidth = 1;
    for (let i = 0; i < 9; i++) { const y = hz + (i * i) * (H - hz) / 49; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(W / 2 + i * 14, hz); c.lineTo(W / 2 + i * 60, full); c.stroke(); }
    return pads(c, B, '#747c98', 'rgba(0,0,20,.3)');
  }
  if (th === 'hoehle') { // Kernbohrung: schwarzes Glas, Lavaglut, Kristalle
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#120a10');
    g.addColorStop(1, '#3a1410');
    c.fillStyle = g;
    c.fillRect(0, 0, W, full);
    ridge(c, W, H * 0.3, 14, '#1c1016', 3);
    ridge(c, W, H * 0.44, 9, '#2a1418', 5);
    const gl = c.createRadialGradient(W / 2, H * 0.52, 4, W / 2, H * 0.52, W * 0.7);
    gl.addColorStop(0, `rgba(255,120,40,${0.35 + Math.sin(E.t * 2) * 0.08})`);
    gl.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = gl;
    c.fillRect(0, 0, W, full);
    c.fillStyle = '#241418';
    c.fillRect(0, H * 0.54, W, full);
    for (let i = 0; i < 8; i++) { const x = (i * 71) % W, y = H * 0.6 + (i * 37) % (H * 0.4); c.strokeStyle = `rgba(255,${130 + (i % 3) * 30},40,${0.5 + Math.sin(E.t * 3 + i) * 0.25})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 3); c.lineTo(x + 22, y - 2); c.lineTo(x + 36, y + 4); c.stroke(); }
    for (let i = 0; i < 5; i++) { const x = (i * 59 + 20) % W, y = H * 0.5; c.fillStyle = i % 2 ? '#58d8e8' : '#b07ae8'; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x, y - 14 - (i % 3) * 5); c.lineTo(x + 4, y); c.fill(); }
    return pads(c, B, '#3a2428', 'rgba(255,120,40,.18)');
  }
  if (th === 'see') { // offenes Wasser bis zum Horizont
    const { night, dusk } = sky(c, W, H, time, '#6ab8f0', '#d8f0fa'), hz = H * 0.42;
    const g = c.createLinearGradient(0, hz, 0, H);
    g.addColorStop(0, dim('#3a8ad8', night, dusk));
    g.addColorStop(1, dim('#1f5aa8', night, dusk));
    c.fillStyle = g;
    c.fillRect(0, hz, W, full);
    for (let i = 0; i < 26; i++) { const y = hz + 3 + (i * i) * (H - hz) / 676, w = 8 + i * 1.4, x = ((i * 47 + E.t * (6 + i * 0.6)) % (W + w)) - w; c.fillStyle = `rgba(255,255,255,${0.18 + (i % 3) * 0.1})`; c.fillRect(x, y, w, 1); c.fillRect((x + W * 0.5) % W, y + 2, w * 0.6, 1); }
    for (const side of ['f', 'p']) { const p = B.pos(side), rx = side === 'f' ? 44 : 56, k = (E.t * 0.7) % 1; c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(p.x, p.y, rx * (0.6 + k * 0.5), rx * 0.22 * (0.6 + k * 0.5), 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(p.x, p.y, rx * 0.7, rx * 0.16, 0, 0, 7); c.fill(); }
    return;
  }
  if (th === 'strand') { // Meer am Horizont, Sand
    const { night, dusk } = sky(c, W, H, time, '#6ab8f0', '#e0f4fa'), hz = H * 0.44;
    c.fillStyle = dim('#3a8ad8', night, dusk);
    c.fillRect(0, hz, W, H * 0.14);
    for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(((i * 61 + E.t * 8) % (W + 20)) - 20, hz + 2 + (i % 4) * 3, 12, 1); }
    c.fillStyle = dim('#f4fbff', night, dusk);
    c.fillRect(0, hz + H * 0.13 + Math.sin(E.t * 1.4) * 1.5, W, 2);
    c.fillStyle = dim('#e8d498', night, dusk);
    c.fillRect(0, hz + H * 0.14, W, full);
    c.fillStyle = dim('#d8c080', night, dusk);
    for (let i = 0; i < 70; i++) c.fillRect((i * 53) % W, hz + H * 0.16 + (i * 29) % (H * 0.5), 2, 1);
    for (let i = 0; i < 4; i++) { const x = (i * 83 + 30) % W, y = hz + H * 0.2 + (i * 41) % (H * 0.3); c.fillStyle = dim('#f8ecd0', night, dusk); c.beginPath(); c.ellipse(x, y, 4, 2, 0.4, 0, 7); c.fill(); }
    return pads(c, B, dim('#f2e2b0', night, dusk), 'rgba(80,60,20,.2)');
  }
  if (th === 'wueste') { // Solmere: stehende Sonne, Dünenkämme, flirrende Luft
    const { night, dusk } = sky(c, W, H, time, '#f0c070', '#fff0c8');
    c.fillStyle = 'rgba(255,250,220,.9)'; c.beginPath(); c.arc(W * 0.5, H * 0.13, 9, 0, 7); c.fill(); c.fillStyle = 'rgba(255,240,180,.25)'; c.beginPath(); c.arc(W * 0.5, H * 0.13, 16 + Math.sin(E.t * 1.2) * 1.5, 0, 7); c.fill();
    ridge(c, W, H * 0.44, 9, dim('#d8a860', night, dusk), 3); ridge(c, W, H * 0.49, 6, dim('#e8c078', night, dusk), 8);
    c.fillStyle = dim('#f0d490', night, dusk); c.fillRect(0, H * 0.54, W, full);
    for (let i = 0; i < 30; i++) { const x = (i * 47) % W, y = H * 0.58 + (i * 31) % (H * 0.45); c.fillStyle = dim('#dcb870', night, dusk); c.fillRect(x, y, 10 + (i % 4) * 5, 1); }
    c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 5; i++) c.fillRect(0, H * 0.5 + i * 3 + Math.sin(E.t * 2 + i) * 1, W, 1);
    return pads(c, B, dim('#f8e4b0', night, dusk), 'rgba(120,80,20,.22)');
  }
  if (th === 'schnee') { // Ysmar: Firngipfel, Schneefeld, treibende Flocken
    const { night, dusk } = sky(c, W, H, time, '#9cc8ec', '#eef6fc');
    peaks(c, W, H * 0.47, 46, dim('#8a9cb8', night, dusk), dim('#ffffff', night, dusk), 2); ridge(c, W, H * 0.46, 6, dim('#c4d4e4', night, dusk), 4);
    c.fillStyle = dim('#e8f0f8', night, dusk);
    c.fillRect(0, H * 0.54, W, full);
    for (let i = 0; i < 22; i++) { const x = (i * 47) % W, y = H * 0.58 + (i * 31) % (H * 0.45), r = 4 + (i % 4) * 2; c.fillStyle = dim('#c8d8ea', night, dusk); c.beginPath(); c.ellipse(x, y, r * 1.8, r * 0.5, 0, 0, 7); c.fill(); c.fillStyle = dim('#ffffff', night, dusk); c.fillRect(x - r, y - r * 0.5, r, 1); }
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 26; i++) { const x = ((i * 61 + E.t * (6 + i % 5)) % (W + 8)) - 4, y = (i * 37 + E.t * (14 + i % 7)) % (H * 0.95); c.fillRect(x, y, 1, 1); }
    return pads(c, B, dim('#f6fafe', night, dusk), 'rgba(60,90,130,.22)');
  }
  if (th === 'fels' || th === 'glutfels') { // Gebirge; glutfels: Vulkan mit Glut am Horizont
    const hot = th === 'glutfels', { night, dusk } = sky(c, W, H, time, hot ? '#c8947a' : '#8ac0e8', hot ? '#f0d0a8' : '#e0f0f8');
    if (hot) { const vx = W * 0.68, vy = H * 0.46; c.fillStyle = dim('#5a4448', night, dusk); c.beginPath(); c.moveTo(vx - 70, vy); c.lineTo(vx - 12, vy - 62); c.lineTo(vx + 12, vy - 62); c.lineTo(vx + 76, vy); c.fill(); const g = c.createRadialGradient(vx, vy - 64, 2, vx, vy - 64, 34); g.addColorStop(0, `rgba(255,150,50,${0.7 + Math.sin(E.t * 2.4) * 0.15})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(vx - 40, vy - 100, 80, 70); for (let i = 0; i < 5; i++) { const k = (E.t * 0.25 + i * 0.2) % 1; c.fillStyle = `rgba(90,80,90,${0.35 * (1 - k)})`; c.beginPath(); c.arc(vx + Math.sin(i * 3 + k * 4) * 8 + k * 16, vy - 66 - k * 46, 5 + k * 9, 0, 7); c.fill(); } }
    peaks(c, W, H * 0.47, 44, dim(hot ? '#6a5258' : '#7a8498', night, dusk), hot ? null : dim('#f0f4fa', night, dusk), 2); ridge(c, W, H * 0.46, 6, dim(hot ? '#5a4648' : '#8a8478', night, dusk), 4);
    c.fillStyle = dim(hot ? '#6a5a54' : '#a89c88', night, dusk);
    c.fillRect(0, H * 0.54, W, full);
    for (let i = 0; i < 26; i++) { const x = (i * 43) % W, y = H * 0.58 + (i * 31) % (H * 0.45), r = 2 + (i % 4); c.fillStyle = dim(hot ? '#4a3c3c' : '#8a7e6c', night, dusk); c.beginPath(); c.ellipse(x, y, r * 1.6, r * 0.7, 0, 0, 7); c.fill(); c.fillStyle = dim(hot ? '#8a7468' : '#c8bca4', night, dusk); c.fillRect(x - r, y - r * 0.6, r, 1); }
    if (hot) for (let i = 0; i < 4; i++) { const x = (i * 97 + 20) % W, y = H * 0.66 + (i * 43) % (H * 0.3); c.strokeStyle = `rgba(255,130,40,${0.45 + Math.sin(E.t * 3 + i) * 0.2})`; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10, y + 2); c.lineTo(x + 18, y - 1); c.stroke(); }
    return pads(c, B, dim(hot ? '#8a7468' : '#c0b49c', night, dusk), 'rgba(40,30,20,.25)');
  }
  // wiese (Standard): Hügel, Baumreihe, Grasbüschel
  const { night, dusk } = sky(c, W, H, time, '#7cc4f0', '#d8f0f8'); ridge(c, W, H * 0.4, 9, dim('#8ac8a0', night, dusk), 1); ridge(c, W, H * 0.46, 7, dim('#6aa87a', night, dusk), 3);
  for (let i = 0; i < 12; i++) { const x = ((i * 37) % (W + 20)) - 10, y = H * 0.5 + Math.sin(i * 2.3) * 3, r = 9 + (i % 3) * 3; c.fillStyle = dim('#2f7d4a', night, dusk); c.beginPath(); c.arc(x, y - r * 0.8, r, 0, 7); c.fill(); c.fillStyle = dim('#3a9455', night, dusk); c.beginPath(); c.arc(x - 2, y - r, r * 0.6, 0, 7); c.fill(); c.fillStyle = dim('#5a3a24', night, dusk); c.fillRect(x - 1, y - 2, 2, 6); }
  c.fillStyle = dim('#48a85c', night, dusk);
  c.fillRect(0, H * 0.54, W, full);
  for (let i = 0; i < 60; i++) { const x = (i * 53) % W, y = H * 0.58 + (i * 29) % (H * 0.5); c.fillStyle = dim(i % 3 ? '#3a9455' : '#63bd68', night, dusk); c.fillRect(x, y, 1, 2); c.fillRect(x + 2, y - 1, 1, 3); c.fillRect(x + 4, y, 1, 2); }
  for (let i = 0; i < 8; i++) { const x = (i * 71 + 12) % W, y = H * 0.62 + (i * 47) % (H * 0.36); c.fillStyle = ['#f06a80', '#f2e060', '#ffffff'][i % 3]; c.fillRect(x, y, 2, 2); }
  pads(c, B, dim('#63bd68', night, dusk));
}
