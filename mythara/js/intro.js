// Vorspann: Hüterin Maelis stellt Vaelis vor, dann Figur und Name wählen
import { E, input, pressed, push, pop, sfx, tween, wait, easeOut, back, fadeTo } from './engine.js';
import { actor } from './art/actors.js';
import { Beast } from './art/beasts.js';
import { SPECIES } from './data/data.js';
import { say, choose, ask, panel, label, COL } from './ui/ui.js';

class Stage {
  constructor() { this.modal = true; this.who = 'maelis'; this.wk = 0; this.bk = 0; this.beast = new Beast(SPECIES.spross); this.pair = 0; this.sel = 0; }
  update() { }
  drawWorld(c) {
    const W = E.LW, H = E.LH, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1230'); g.addColorStop(0.55, '#243a6a'); g.addColorStop(1, '#3a6a78'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(255,255,255,${0.35 + Math.sin(E.t * 1.7 + i * 2.1) * 0.3})`; c.fillRect((i * 67) % W, (i * 37) % Math.floor(H * 0.6), 1, 1); }
    for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(88,216,232,${0.05 + i * 0.02})`; c.beginPath(); for (let x = 0; x <= W; x += 4) c.lineTo(x, H * 0.24 + i * 12 + Math.sin(x / 34 + E.t * 0.5 + i) * 10); c.lineTo(W, H * 0.24 + i * 12 + 26); c.lineTo(0, H * 0.24 + i * 12 + 26); c.fill(); }
    c.fillStyle = '#16332a'; for (let x = 0; x < W; x++) c.fillRect(x, H * 0.68 + Math.sin(x / 23) * 5 + Math.sin(x / 9) * 2, 1, H);
    c.fillStyle = '#1f4a3a'; c.beginPath(); c.ellipse(W / 2, H * 0.72, 86, 16, 0, 0, 7); c.fill();
    const cx = W / 2, fy = Math.round(H * 0.72);
    if (this.pair) { for (const [i, look] of [[0, 'hero'], [1, 'heroine']]) { const on = this.sel === i, a = actor(look, 'down', on ? 'walk' : 'idle', on ? Math.floor(E.t * 5) % 4 : 0), x = cx + (i ? 18 : -90); c.globalAlpha = this.pair * (on ? 1 : 0.5); c.drawImage(a, x, fy - 96 - (on ? 4 : 0), 72, 96); } c.globalAlpha = 1; return; }
    if (this.wk > 0) { const a = actor(this.who, 'down', 'idle', 0); c.globalAlpha = Math.min(1, this.wk); c.drawImage(a, Math.round(cx - 48 - this.bk * 26), fy - 128 + Math.round((1 - this.wk) * 10), 96, 128); c.globalAlpha = 1; }
    if (this.bk > 0) { c.globalAlpha = Math.min(1, this.bk * 1.5); c.drawImage(this.beast.render(E.t), Math.round(cx - 6 + (1 - this.bk) * 60), fy - 108 - Math.round(Math.abs(Math.sin(this.bk * Math.PI * 2)) * 14 * (1 - this.bk))); c.globalAlpha = 1; }
  }
}
// Namenseingabe mit Bildschirm-Tastatur
const KEYS = ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', 'VWXYZÄÖ', 'Ü-’ ←←✓'].map(r => [...r]);
class NameEntry {
  constructor(def, res, title = 'Wie heißt du?') { this.title = title; this.modal = true; this.name = ''; this.def = def; this.res = res; this.x = 0; this.y = 0; this.k = 0; tween(0.2, k => (this.k = k), easeOut); }
  geo() { const w = Math.min(30, (E.LW - 24) / 7), x0 = (E.LW - w * 7) / 2, y0 = E.LH - 5 * (w + 2) - 16; return { w, x0, y0 }; }
  hit(ch) { if (ch === '←') { this.name = this.name.slice(0, -1); return sfx.back(); } if (ch === '✓') { sfx.ok(); pop(this); return this.res(this.name.trim() || this.def); } if (this.name.length >= 8) return sfx.bump(); this.name += this.name.length && this.name.slice(-1) !== ' ' && this.name.slice(-1) !== '-' ? ch.toLowerCase() : ch; sfx.blip(); }
  update() {
    if (pressed('right')) { this.x = (this.x + 1) % 7; sfx.blip(); } if (pressed('left')) { this.x = (this.x + 6) % 7; sfx.blip(); } if (pressed('down')) { this.y = (this.y + 1) % 5; sfx.blip(); } if (pressed('up')) { this.y = (this.y + 4) % 5; sfx.blip(); }
    if (input.tap) { const g = this.geo(), cx = Math.floor((input.tap.x - g.x0) / g.w), cy = Math.floor((input.tap.y - g.y0) / (g.w + 2)); if (cx >= 0 && cx < 7 && cy >= 0 && cy < 5) { this.x = cx; this.y = cy; this.hit(KEYS[cy][cx]); } return; }
    if (pressed('a')) this.hit(KEYS[this.y][this.x]); else if (pressed('b')) this.hit('←'); else if (pressed('menu')) this.hit('✓');
  }
  drawUI(c) {
    const g = this.geo(), W = E.LW; c.globalAlpha = this.k; c.fillStyle = 'rgba(8,10,24,.55)'; c.fillRect(0, 0, W, E.LH);
    const py = g.y0 - 58; panel(c, 20, py, W - 40, 46, { r: 8 }); label(c, this.title, W / 2, py + 6, 8, COL.gold, 'center', 700);
    const shown = this.name || this.def; label(c, shown + (Math.floor(E.t * 2) % 2 && this.name.length < 8 ? '_' : ''), W / 2, py + 20, 15, this.name ? COL.ink : 'rgba(255,255,255,.3)', 'center', 800);
    KEYS.forEach((row, y) => row.forEach((ch, x) => { const on = x === this.x && y === this.y, rx = g.x0 + x * g.w, ry = g.y0 + y * (g.w + 2); panel(c, rx + 1, ry, g.w - 2, g.w, { r: 6, line: on ? 'rgba(242,193,78,.95)' : 'rgba(255,255,255,.16)', top: ch === '✓' ? 'rgba(40,110,80,.98)' : ch === '←' ? 'rgba(110,50,60,.98)' : on ? 'rgba(58,66,112,.98)' : 'rgba(30,36,64,.95)' }); label(c, ch === ' ' ? '␣' : ch, rx + g.w / 2, ry + g.w / 2 - 6.5, 11, COL.ink, 'center', 700); }));
    c.globalAlpha = 1;
  }
}
export const nameEntry = (def, title) => new Promise(res => push(new NameEntry(def, res, title)));

export async function intro(state) {
  const S = new Stage(); push(S); await fadeTo(0, 0.8); await tween(0.6, k => (S.wk = k), easeOut);
  const N = { name: 'Hüterin Maelis' };
  await say(['Guten Abend. Schön, dass du da bist.', 'Mein Name ist Maelis. Ich bin Hüterin – so nennt man in Vaelis die Menschen, die über das Gleichgewicht zwischen uns und den Mythen wachen.'], N);
  sfx.cry(SPECIES.spross.cry); await tween(0.7, k => (S.bk = k), easeOut);
  await say(['Das hier ist eine Mythe. Sie leben in Wäldern, Flüssen, Stürmen – überall, wo der Äther fließt.', 'Wer ihr Vertrauen gewinnt, schließt mit ihnen einen Bund. Kein Käfig, kein Befehl: ein Versprechen.', 'Drei uralte Wächter hielten einst das Wetter dieser Welt im Lot. Einer von ihnen, der Sturmwächter, ist verstummt. Seitdem gerät vieles aus den Fugen.', 'Ich suche jemanden, der herausfindet, warum. Aber zuerst – erzähl mir von dir.'], N);
  await tween(0.3, k => { S.wk = 1 - k; S.bk = 1 - k; }); S.wk = S.bk = 0; await tween(0.3, k => (S.pair = k));
  for (;;) {
    for (;;) { const c = await choose([{ label: 'Junge', desc: 'Blauer Mantel, gelber Schal.' }, { label: 'Mädchen', desc: 'Roter Mantel, türkiser Schal.' }], { title: 'Wer bist du?', w: 120 }); S.sel = c ?? 0; sfx.ok(); if (await ask('So siehst du aus?')) break; S.sel ^= 1; }
    state.look = S.sel ? 'heroine' : 'hero'; state.name = await nameEntry(S.sel ? 'Mira' : 'Kai');
    if (await ask(`Du heißt also ${state.name}?`, N)) break;
  }
  await tween(0.3, k => (S.pair = 1 - k)); S.who = 'tovin'; await tween(0.4, k => (S.wk = k), back);
  await say(['Und das ist Tovin, dein bester Freund seit dem Sandkasten. Laut, ungeduldig, treu.', 'Ihr habt euch geschworen, eines Tages gemeinsam die Sturminseln zu sehen.'], N);
  await tween(0.25, k => (S.wk = 1 - k)); S.who = 'maelis'; await tween(0.4, k => (S.wk = k), easeOut);
  await say([`${state.name}. Morgen früh erwarte ich dich im Hüterhaus von Lindenhain.`, 'Schlaf gut. Ab morgen zählt jede deiner Entscheidungen – für mehr Leute, als du denkst.'], N);
  await fadeTo(1, 0.8); pop(S);
}
