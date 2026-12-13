// Rasthaus-Pflege: Die Siegel des Teams kommen auf ein Tablett, leuchten reihum auf – dann ist alles ausgeruht.
import { E, push, pop, sfx, tween, wait, easeOut } from '../engine.js';
import { SPECIES, TYPES } from '../data/data.js';
import { restore } from '../data/mon.js';
import { panel, label, COL, toast } from './ui.js';

class Pflege {
  constructor(team) { this.modal = true; this.team = team; this.k = 0; this.n = 0; this.glow = 0; this.t = 0; }
  update(dt) { this.t += dt; }
  drawUI(c) { const W = E.LW, n = this.team.length, w = Math.max(96, n * 26 + 30), x = (W - w) / 2, y = Math.max(60 + E.top, E.LH / 2 - 60), k = this.k;
    c.globalAlpha = k * 0.6; c.fillStyle = '#05060c'; c.fillRect(0, 0, W, E.LH); c.globalAlpha = k;
    panel(c, x, y + (1 - k) * 10, w, 62, { line: 'rgba(242,193,78,.8)' }); label(c, this.glow >= 1 ? 'Ausgeruht!' : 'Einen Moment …', W / 2, y + 8, 9, COL.gold, 'center', 800);
    c.fillStyle = '#3a2a1c'; c.beginPath(); c.roundRect(x + 10, y + 42, w - 20, 9, 4); c.fill(); c.fillStyle = '#6a4c30'; c.fillRect(x + 12, y + 43, w - 24, 2);
    this.team.forEach((m, i) => { if (i >= this.n) return; const cx = W / 2 + (i - (n - 1) / 2) * 26, cy = y + 36, T = TYPES[SPECIES[m.sp].type] || {}, col = T.col || T.c || '#58d8e8', pulse = this.glow > 0 && this.glow < 1 ? 0.5 + 0.5 * Math.sin(this.t * 14 - i * 0.9) : this.glow >= 1 ? 1 : 0;
      if (pulse) { c.globalAlpha = k * 0.35 * pulse; c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill(); c.globalAlpha = k; }
      c.fillStyle = '#10142a'; c.beginPath(); c.moveTo(cx, cy - 9); c.lineTo(cx + 8, cy); c.lineTo(cx, cy + 9); c.lineTo(cx - 8, cy); c.fill();
      c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy - 7); c.lineTo(cx + 6, cy); c.lineTo(cx, cy + 7); c.lineTo(cx - 6, cy); c.fill();
      c.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * pulse})`; c.beginPath(); c.moveTo(cx, cy - 7); c.lineTo(cx + 2, cy - 1); c.lineTo(cx - 4, cy - 1); c.fill(); });
    c.globalAlpha = 1; }
}
export async function pflege(G, o = {}) { const team = G.state.team; if (!team.length) return;
  const P = push(new Pflege(team)); await tween(0.2, k => (P.k = k), easeOut);
  for (let i = 0; i < team.length; i++) { P.n = i + 1; sfx.blip(); await wait(0.16); }
  P.glow = 0.5; sfx.heal(); await wait(0.9); team.forEach(restore); P.glow = 1; await wait(0.55);
  await tween(0.18, k => (P.k = 1 - k)); pop(P); if (!o.still) toast('Dein Team ist ausgeruht.'); }
