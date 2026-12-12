// Oberfläche in voller Bildschirmauflösung: Dialog, Auswahl, Hinweise, Ortsbanner, Touch-Knöpfe
import { E, input, pressed, push, pop, buttons, sfx, tween, easeOut, back } from '../engine.js';

export const COL = { ink: '#f4f1e8', dim: '#a9b0c8', gold: '#f2c14e', teal: '#58d8e8', bg: 'rgba(16,20,38,.92)', bg2: 'rgba(30,36,64,.95)', red: '#f06a6a', green: '#6ad88a' };
export const font = (px, w = 600) => `${w} ${px}px "Avenir Next", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
export function panel(c, x, y, w, h, o = {}) {
  const r = o.r ?? 5; c.save(); c.beginPath(); c.roundRect(x, y, w, h, r);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || 'rgba(34,42,76,.95)'); g.addColorStop(1, o.bot || 'rgba(14,18,36,.95)'); c.fillStyle = g;
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 6 * E.S; c.shadowOffsetY = 2 * E.S; c.fill(); c.shadowColor = 'transparent';
  c.lineWidth = 0.8;
  c.strokeStyle = o.line || 'rgba(242,193,78,.75)';
  c.stroke();
  c.beginPath();
  c.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, Math.max(1, r - 1.5));
  c.strokeStyle = 'rgba(255,255,255,.07)';
  c.stroke();
  c.restore();
}
export function wrap(c, text, maxW) { const out = []; for (const para of String(text).split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t; } out.push(line); } return out; }
// Deutliche Auswahl im ganzen Spiel: helle goldene Fläche mit dunkler Schrift (selBox + dark), Zeiger (pointer), leuchtender Rahmen für dunkle Karten (selFrame)
export const SELINK = '#1c1508';
export const dark = (c, t, x, y, px = 9, col = SELINK, al = 'left', w = 800) => { c.font = font(px, w); c.textAlign = al; c.textBaseline = 'top'; c.fillStyle = col; c.fillText(t, x, y); };
export function selBox(c, x, y, w, h, r = 6) { const p = 0.5 + 0.5 * Math.sin(E.t * 5); c.save(); c.shadowColor = 'rgba(255,214,90,.95)'; c.shadowBlur = (5 + p * 7) * E.S; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, '#f2b93a'); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5, r); c.stroke(); c.lineWidth = 1; }
export function selFrame(c, x, y, w, h, r = 7) { const p = 0.5 + 0.5 * Math.sin(E.t * 5); c.save(); c.shadowColor = 'rgba(255,214,90,.95)'; c.shadowBlur = (6 + p * 8) * E.S; c.strokeStyle = '#ffd65a'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 0.8; c.beginPath(); c.roundRect(x + 1.6, y + 1.6, w - 3.2, h - 3.2, Math.max(1, r - 1.5)); c.stroke(); c.lineWidth = 1; }
export function pointer(c, x, y, col = '#b8321f') { const o = Math.sin(E.t * 7) * 1.4; c.fillStyle = col; c.beginPath(); c.moveTo(x + o, y - 4); c.lineTo(x + 6 + o, y); c.lineTo(x + o, y + 4); c.closePath(); c.fill(); }
export const label = (c, t, x, y, px = 9, col = COL.ink, al = 'left', w = 600) => { c.font = font(px, w); c.textAlign = al; c.textBaseline = 'top'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, x + 0.5, y + 0.7); c.fillStyle = col; c.fillText(t, x, y); };

// ---------------------------------------------------------------- Dialog mit Schreibmaschine
class Dialog {
  constructor(pages, o, res) { this.pages = pages; this.o = o; this.res = res; this.i = 0; this.n = 0; this.modal = true; this.in = 0; tween(0.18, k => (this.in = k), back); }
  update(dt) {
    const full = this.pages[this.i]; this.n += dt * 46; if (this.n < full.length && Math.floor(this.n) % 3 === 0 && Math.floor(this.n) !== this.lastN) { this.lastN = Math.floor(this.n); sfx.talk(); }
    if (pressed('a') || pressed('b') || input.tap) { if (this.n < full.length) this.n = full.length; else if (++this.i >= this.pages.length) { pop(this); this.res(); } else { this.n = 0; sfx.blip(); } }
  }
  drawUI(c) {
    const w = E.LW - 12, h = 62, x = 6, y = E.LH - h - 8 + (1 - this.in) * 20; c.globalAlpha = this.in;
    panel(c, x, y, w, h);
    if (this.o.name) { c.font = font(8, 700); const nw = c.measureText(this.o.name).width + 12; panel(c, x + 8, y - 9, nw, 14, { r: 4, top: 'rgba(242,193,78,.98)', bot: 'rgba(214,150,50,.98)', line: 'rgba(60,40,10,.6)' }); c.fillStyle = '#2a1c08'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(this.o.name, x + 14, y - 6.5); }
    c.font = font(9.2, 500); const lines = wrap(c, this.pages[this.i].slice(0, Math.floor(this.n)), w - 22);
    lines.slice(0, 4).forEach((l, k) => label(c, l, x + 11, y + 10 + k * 12.2, 9.2, COL.ink, 'left', 500));
    if (this.n >= this.pages[this.i].length) { const by = y + h - 10 + Math.sin(E.t * 6) * 1.5; c.fillStyle = COL.gold; c.beginPath(); c.moveTo(x + w - 16, by); c.lineTo(x + w - 9, by); c.lineTo(x + w - 12.5, by + 4); c.fill(); }
    c.globalAlpha = 1;
  }
}
// Text so in Seiten teilen, dass jede in den Kasten passt (höchstens 4 Zeilen)
function paginate(text) { const c = document.createElement('canvas').getContext('2d'); c.font = font(9.2, 500); const lines = wrap(c, text, E.LW - 34), out = []; for (let i = 0; i < lines.length; i += 4) out.push(lines.slice(i, i + 4).join('\n')); return out; }
export const say = (t, o = {}) => new Promise(res => push(new Dialog((Array.isArray(t) ? t : [t]).flatMap(paginate), o, res)));

// ---------------------------------------------------------------- Auswahl (große Zeilen für den Daumen)
class Choice {
  constructor(items, o, res) { this.items = items.map(i => (typeof i === 'string' ? { label: i } : i)); this.o = o; this.res = res; this.i = 0; this.modal = true; this.in = 0; tween(0.16, k => (this.in = k), easeOut); }
  geo() { const rh = 23, w = Math.min(E.LW - 24, this.o.w || 150), vis = Math.min(this.items.length, Math.max(4, Math.floor((E.LH - 90 - E.top) / rh))), h = vis * rh + 10 + (this.o.title ? 16 : 0), x = (E.LW - w) / 2, y = Math.max(10, (E.LH - h) / 2 - 20); this.sc = Math.max(Math.min(this.sc || 0, this.i), this.i - vis + 1, 0); return { rh, w, h, x, y: Math.max(y, 6 + E.top), y0: Math.max(y, 6 + E.top) + 5 + (this.o.title ? 16 : 0), vis, sc: this.sc }; }
  update() {
    const n = this.items.length, g = this.geo();
    if (pressed('down')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('up')) { this.i = (this.i + n - 1) % n; sfx.blip(); }
    if (input.tap) { const t = input.tap; if (t.x > g.x && t.x < g.x + g.w && t.y > g.y0 && t.y < g.y0 + g.vis * g.rh) { this.i = g.sc + Math.floor((t.y - g.y0) / g.rh); return this.pick(); } else if (this.o.cancel) return this.close(null); }
    if (pressed('a')) this.pick(); else if (pressed('b') && this.o.cancel) this.close(null);
  }
  pick() { if (this.items[this.i].off) return sfx.bump(); sfx.ok(); this.close(this.i); }
  close(v) { if (v === null) sfx.back(); pop(this); this.res(v); }
  drawUI(c) {
    const g = this.geo(); c.globalAlpha = this.in; c.fillStyle = 'rgba(4,6,14,.45)'; c.fillRect(0, 0, E.LW, E.LH);
    panel(c, g.x, g.y + (1 - this.in) * 8, g.w, g.h);
    if (this.o.title) label(c, this.o.title, g.x + g.w / 2, g.y + 6, 8.5, COL.gold, 'center', 700);
    if (g.sc > 0) label(c, '▲', g.x + g.w - 12, g.y + 5, 6, COL.teal, 'center'); if (g.sc + g.vis < this.items.length) label(c, '▼', g.x + g.w - 12, g.y + g.h - 9, 6, COL.teal, 'center');
    this.items.forEach((it, k) => { if (k < g.sc || k >= g.sc + g.vis) return; const y = g.y0 + (k - g.sc) * g.rh; if (k === this.i) { selBox(c, g.x + 4, y + 1, g.w - 8, g.rh - 2, 5); pointer(c, g.x + 8, y + g.rh / 2); dark(c, it.label, g.x + 18, y + 7, 9.5, it.off ? '#8a7a58' : SELINK); if (it.right) dark(c, it.right, g.x + g.w - 10, y + 7.5, 8, '#6a4a10', 'right'); } else { label(c, it.label, g.x + 18, y + 7, 9.5, it.off ? COL.dim : COL.ink); if (it.right) label(c, it.right, g.x + g.w - 10, y + 7.5, 8, COL.gold, 'right'); } });
    const d = this.items[this.i].desc;
    if (d) { c.font = font(8, 500); const ls = wrap(c, d, E.LW - 40); panel(c, 10, g.y + g.h + 6, E.LW - 20, ls.length * 10.5 + 10, { line: 'rgba(88,216,232,.5)' }); ls.forEach((l, k) => label(c, l, 20, g.y + g.h + 11 + k * 10.5, 8, COL.dim, 'left', 500)); }
    c.globalAlpha = 1;
  }
}
export const choose = (items, o = {}) => new Promise(res => push(new Choice(items, o, res)));
export const ask = async (q, o = {}) => { await say(q, o); return (await choose(['Ja', 'Nein'], { cancel: true, w: 90 })) === 0; };

// ---------------------------------------------------------------- Einblendungen: Ortsbanner, kurze Meldung, „Erhalten!“
export const hud = { banner: null, toast: null, hint: null, quest: null };
export function banner(title, sub, tag) { const b = { title, sub, tag, k: 0 }; hud.banner = b; tween(0.5, k => (b.k = k), easeOut).then(() => tween(1.8, () => { })).then(() => tween(0.4, k => (b.k = 1 - k))).then(() => { if (hud.banner === b) hud.banner = null; }); }
export function toast(text, icon) { const t = { text, icon, k: 0 }; hud.toast = t; tween(0.25, k => (t.k = k), back).then(() => tween(1.6, () => { })).then(() => tween(0.3, k => (t.k = 1 - k))).then(() => { if (hud.toast === t) hud.toast = null; }); }
export function drawHud(c) {
  const b = hud.banner;
  if (b) { c.globalAlpha = b.k; const w = 150, x = -w + b.k * (w + 6), y = 10 + E.top; panel(c, x, y, w, b.sub ? 30 : 20, { r: 4 }); c.fillStyle = COL.gold; c.fillRect(x + 4, y + 4, 2, (b.sub ? 30 : 20) - 8); label(c, b.title, x + 11, y + 5, 10.5, COL.ink, 'left', 700); if (b.sub) label(c, b.sub, x + 11, y + 18, 7, COL.dim, 'left', 500); if (b.tag) { c.font = font(7, 800); const tw = c.measureText(b.tag).width + 10, tx = x + w - tw - 5; c.fillStyle = COL.gold; c.beginPath(); c.roundRect(tx, y - 5, tw, 11, 3); c.fill(); label(c, b.tag, tx + 5, y - 3, 7, '#2a1c08', 'left', 800); } c.globalAlpha = 1; }
  const t = hud.toast;
  if (t) { c.font = font(8.5, 600); const w = c.measureText(t.text).width + 26, x = (E.LW - w) / 2, y = 46 + E.top - (1 - t.k) * 10; c.globalAlpha = Math.min(1, t.k); panel(c, x, y, w, 18, { r: 9, line: 'rgba(88,216,232,.8)' }); c.fillStyle = COL.teal; c.beginPath(); c.arc(x + 10, y + 9, 3, 0, 7); c.fill(); label(c, t.text, x + 18, y + 4.5, 8.5); c.globalAlpha = 1; }
  // Ziel: klappt nur kurz auf (neues Ziel oder Antippen), sonst bleibt eine kleine Marke – die Karte bleibt frei
  const q = hud.quest; if (q) {
    const key = q.t + q.d;
    if (hud.qKey !== key) { hud.qKey = key; hud.qT = 6; } hud.qT = Math.max(0, (hud.qT || 0) - E.dt);
    const k = Math.min(1, hud.qT / 0.35), qy = 34 + E.top;
    hud.qRect = { x: 4, y: qy - 3, w: 26, h: 24 };
    if (k > 0) { c.font = font(7.5, 600); const ls = wrap(c, q.d, 118), h = 17 + ls.length * 9; c.globalAlpha = 0.94 * k; panel(c, 6 - (1 - k) * 20, qy, 132, h, { r: 5, line: 'rgba(242,193,78,.5)', top: 'rgba(20,26,48,.82)', bot: 'rgba(12,16,32,.82)' }); label(c, '◆ ' + q.t, 12 - (1 - k) * 20, qy + 4, 7.5, COL.gold, 'left', 700); ls.forEach((l, n) => label(c, l, 12 - (1 - k) * 20, qy + 14 + n * 9, 7.2, COL.ink, 'left', 500)); c.globalAlpha = 1; }
    if (k < 1) { c.globalAlpha = (1 - k) * 0.9; c.fillStyle = 'rgba(16,20,38,.7)'; c.beginPath(); c.arc(16, qy + 9, 9, 0, 7); c.fill(); c.strokeStyle = 'rgba(242,193,78,.8)'; c.lineWidth = 1; c.stroke(); c.fillStyle = COL.gold; c.beginPath(); c.moveTo(16, qy + 4); c.lineTo(20.5, qy + 9); c.lineTo(16, qy + 14); c.lineTo(11.5, qy + 9); c.fill(); c.globalAlpha = 1; }
  }
  const h = hud.hint;
  if (h) { c.font = font(8, 700); const w = c.measureText(h).width + 24, x = E.LW - w - 8, y = E.LH - 24; panel(c, x, y, w, 16, { r: 8, line: 'rgba(242,193,78,.9)' }); c.fillStyle = COL.gold; c.beginPath(); c.arc(x + 9, y + 8, 5, 0, 7); c.fill(); c.fillStyle = '#2a1c08'; c.font = font(7, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A', x + 9, y + 8.4); label(c, h, x + 18, y + 3.6, 8, COL.ink, 'left', 700); }
}
// Bedienfeld: Steuerkreuz, A/B, START/SELECT. Im Hochformat ein eigenes Feld unter dem Spiel, im Querformat über dem Bild.
export function drawControls(c) {
  const B = buttons(), W = E.LW;
  if (!E.land) { const y = E.LH, g = c.createLinearGradient(0, y, 0, E.FH); g.addColorStop(0, '#1b2140'); g.addColorStop(1, '#0c1020'); c.fillStyle = g; c.fillRect(0, y, W, E.FH - y); c.fillStyle = 'rgba(242,193,78,.55)'; c.fillRect(0, y, W, 1); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y + 1, W, 2); }
  c.globalAlpha = E.land ? 0.6 : 1; c.lineWidth = 1;
  const p = B.pad, arm = p.r * 0.36, held = ['up', 'down', 'left', 'right'].find(k => input.held[k] && input.stick);
  c.fillStyle = 'rgba(8,10,22,.6)'; c.beginPath(); c.arc(p.x, p.y, p.r + 5, 0, 7); c.fill();
  if (E.joy) { // Joystick: Ring + Knauf, der dem Daumen folgt; weit außen = rennen
    const g = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r + 4);
    g.addColorStop(0, '#222a52');
    g.addColorStop(1, '#2c3560');
    c.fillStyle = g;
    c.beginPath();
    c.arc(p.x, p.y, p.r, 0, 7);
    c.fill();
    c.strokeStyle = input.run ? 'rgba(242,193,78,.9)' : 'rgba(255,255,255,.25)';
    c.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const x = p.x + dx * (p.r - 7), y = p.y + dy * (p.r - 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x + dx * 4, y + dy * 4); c.lineTo(x - dx * 2 + dy * 4, y - dy * 2 + dx * 4); c.lineTo(x - dx * 2 - dy * 4, y - dy * 2 - dx * 4); c.fill(); }
    const st = input.stick, d = st ? Math.hypot(st.x, st.y) || 1 : 1, m = st ? Math.min(d, p.r - 12) : 0, kx = p.x + (st ? st.x / d * m : 0), ky = p.y + (st ? st.y / d * m : 0);
    c.fillStyle = 'rgba(0,0,0,.4)';
    c.beginPath();
    c.arc(kx, ky + 2, 16, 0, 7);
    c.fill();
    const kg = c.createLinearGradient(0, ky - 16, 0, ky + 16);
    kg.addColorStop(0, input.run ? '#ffe9a8' : '#8a96c8');
    kg.addColorStop(1, input.run ? '#f2c14e' : '#4a5690');
    c.fillStyle = kg;
    c.beginPath();
    c.arc(kx, ky, 16, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.25)';
    c.beginPath();
    c.arc(kx - 4, ky - 5, 6, 0, 7);
    c.fill();
  } else {
  c.fillStyle = '#2c3560';
  c.strokeStyle = 'rgba(255,255,255,.22)';
  c.beginPath();
  c.roundRect(p.x - arm, p.y - p.r, arm * 2, p.r * 2, 5);
  c.fill();
  c.stroke();
  c.beginPath();
  c.roundRect(p.x - p.r, p.y - arm, p.r * 2, arm * 2, 5);
  c.fill();
  c.stroke();
  c.fillRect(p.x - arm + 0.5, p.y - arm + 0.5, arm * 2 - 1, arm * 2 - 1);
  for (const [k, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) { const x = p.x + dx * p.r * 0.68, y = p.y + dy * p.r * 0.68; c.fillStyle = held === k ? COL.gold : 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x + dx * 5, y + dy * 5); c.lineTo(x - dx * 3 + dy * 5, y - dy * 3 + dx * 5); c.lineTo(x - dx * 3 - dy * 5, y - dy * 3 - dx * 5); c.fill(); }
  }
  const ring = (b, t, on, col) => { c.beginPath(); c.arc(b.x, b.y + 1.5, b.r, 0, 7); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); const g = c.createLinearGradient(0, b.y - b.r, 0, b.y + b.r); g.addColorStop(0, on ? '#ffe9a8' : col[0]); g.addColorStop(1, on ? '#f2c14e' : col[1]); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); c.fillStyle = on ? '#2a1c08' : '#fff'; c.font = font(b.r * 0.85, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, b.x, b.y + 0.5); };
  ring(B.a, 'A', input.btn.a, ['#e8a23a', '#b8661e']); ring(B.b, 'B', input.btn.b, ['#3aa8c0', '#1f6a88']);
  for (const k of ['menu', 'select']) { const b = B[k], on = input.btn[k]; c.beginPath(); c.roundRect(b.x - 19, b.y - 6, 38, 12, 6); c.fillStyle = on ? COL.gold : '#2c3560'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke(); c.fillStyle = on ? '#2a1c08' : COL.dim; c.font = font(5.8, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.pill, b.x, b.y + 0.4); }
  c.globalAlpha = 1;
}
E.overlay = drawControls;
