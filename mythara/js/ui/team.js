// Team-Bildschirm: Karten mit lebenden Kreaturen, KP/EP, Attacken; Reihenfolge ändern
import { E, input, pressed, push, pop, sfx, tween, easeOut } from '../engine.js';
import { Beast } from '../art/beasts.js';
import { SPECIES, MOVES, TYPES } from '../data/data.js';
import { maxHp, specOf, monName } from '../data/mon.js';
import { panel, label, font, wrap, COL } from './ui.js';

class Team {
  constructor(G, res) { this.G = G; this.res = res; this.modal = true; this.i = 0; this.k = 0; this.grab = -1; tween(0.2, k => (this.k = k), easeOut); this.beasts = new Map(); }
  get L() { return this.G.state.team; }
  beast(m) { if (!this.beasts.has(m.uid + m.sp)) this.beasts.set(m.uid + m.sp, new Beast(specOf(m))); return this.beasts.get(m.uid + m.sp); }
  rows() { const h = 46, y0 = 32 + E.top; return this.L.map((m, i) => ({ x: 8, y: y0 + i * (h + 3), w: E.LW - 16, h })); }
  act() { const L = this.L; if (this.grab < 0) { this.grab = this.i; sfx.ok(); } else { if (this.grab !== this.i) { [L[this.grab], L[this.i]] = [L[this.i], L[this.grab]]; sfx.get(); } else sfx.back(); this.grab = -1; } }
  update() {
    const n = this.L.length; if (pressed('down')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('up')) { this.i = (this.i + n - 1) % n; sfx.blip(); }
    if (input.tap) { const t = input.tap, r = this.rows().findIndex(r => t.y > r.y && t.y < r.y + r.h); if (r >= 0) { if (r === this.i || this.grab >= 0) { this.i = r; this.act(); } else { this.i = r; sfx.blip(); } } else if (t.y > E.LH - 26) return this.close(); }
    else if (pressed('a')) this.act(); else if (pressed('b') || pressed('menu')) { if (this.grab >= 0) { this.grab = -1; sfx.back(); } else this.close(); }
  }
  close() { sfx.back(); pop(this); this.res(); }
  drawUI(c) {
    const W = E.LW, H = E.LH; c.fillStyle = `rgba(8,10,24,${0.9 * this.k})`; c.fillRect(0, 0, W, H); c.globalAlpha = this.k;
    label(c, 'Dein Team', 12, 8 + E.top, 13, COL.gold, 'left', 800); label(c, this.grab >= 0 ? 'Wähle den Tauschplatz' : 'Antippen: auswählen · nochmal: verschieben', W - 12, 12 + E.top, 6.5, COL.dim, 'right', 500);
    this.rows().forEach((r, i) => { const m = this.L[i], S = SPECIES[m.sp], on = i === this.i, mx = maxHp(m), k = Math.max(0, m.hp / mx);
      panel(c, r.x, r.y, r.w, r.h, { r: 7, line: i === this.grab ? COL.teal : on ? 'rgba(242,193,78,.95)' : 'rgba(255,255,255,.18)', top: on ? 'rgba(52,62,104,.98)' : 'rgba(30,36,64,.95)' });
      c.imageSmoothingEnabled = false; c.globalAlpha = this.k * (m.hp > 0 ? 1 : 0.4); c.drawImage(this.beast(m).render(on ? E.t : 0.5), r.x + 2, r.y - 2, 48, 48); c.globalAlpha = this.k; c.imageSmoothingEnabled = true;
      label(c, monName(m), r.x + 52, r.y + 5, 10, m.star ? COL.gold : COL.ink, 'left', 700); label(c, 'Lv ' + m.lvl, r.x + r.w - 9, r.y + 6, 8, COL.gold, 'right', 700);
      S.types.forEach((t, j) => { c.fillStyle = TYPES[t].c; c.beginPath(); c.roundRect(r.x + 52 + j * 30, r.y + 18.5, 27, 8, 4); c.fill(); label(c, TYPES[t].n, r.x + 65.5 + j * 30, r.y + 19.5, 5.5, '#10141f', 'center', 800); });
      const bx = r.x + 52, bw = r.w - 62; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.roundRect(bx, r.y + 31, bw, 6, 3); c.fill(); if (k > 0) { c.fillStyle = k > 0.5 ? '#4ad87a' : k > 0.2 ? '#f2b632' : '#f05a5a'; c.beginPath(); c.roundRect(bx + 1, r.y + 32, Math.max(3, (bw - 2) * k), 4, 2); c.fill(); }
      label(c, `${Math.max(0, Math.ceil(m.hp))}/${mx} KP`, r.x + r.w - 9, r.y + 19, 7, COL.dim, 'right'); const a = m.lvl ** 3, b = (m.lvl + 1) ** 3; c.fillStyle = COL.teal; c.fillRect(bx, r.y + 40, bw * Math.max(0, Math.min(1, (m.xp - a) / (b - a))), 1.5);
      if (i === 0) label(c, 'SPITZE', r.x + r.w - 40, r.y + 6.5, 5.5, COL.teal, 'right', 800);
    });
    const m = this.L[this.i], y = 32 + E.top + this.L.length * 49 + 2; if (m && y + 80 < H) { panel(c, 8, y, W - 16, H - y - 34, { r: 7 }); c.font = font(7.5, 500); wrap(c, SPECIES[m.sp].lore, W - 36).slice(0, 2).forEach((l, j) => label(c, l, 16, y + 6 + j * 10, 7.5, COL.dim, 'left', 500)); m.moves.forEach((id, j) => { const M = MOVES[id], x = 16 + (j % 2) * ((W - 32) / 2), yy = y + 30 + (j >> 1) * 11; c.fillStyle = TYPES[M.t].c; c.fillRect(x, yy + 1, 2.5, 7); label(c, M.n + (M.p ? '  ' + M.p : ''), x + 6, yy, 7.5, COL.ink, 'left', 600); }); }
    label(c, 'B: zurück', W / 2, H - 13, 6.5, COL.dim, 'center', 500); c.globalAlpha = 1;
  }
}
export const teamScreen = G => new Promise(res => push(new Team(G, res)));
