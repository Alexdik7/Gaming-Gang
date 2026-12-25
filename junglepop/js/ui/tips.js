// Einstiegshinweise: jeder nur einmal, höchstens einer gleichzeitig, verschwinden durch die passende Handlung.
import { MAP } from '../data/map.js';
import { TOWERS } from '../data/towers.js';
const $ = s => document.querySelector(s);
const s3 = a => { const t = a.w.tower(a.hud.tid); return t ? t.tiers.findIndex((n, p) => n === 2 && !a.w.upBlock(t, p) && a.w.coins >= a.w.upCost(t, p)) : -1; }; // bezahlbare dritte Stufe
const T = [ // [Kennung, Bedingung, Text, Anker, fertig, Dauer]
  ['zieh', a => a.w.round === 1 && !a.w.towers.length, 'Zieh mich auf die Wiese.', { card: 'nuss', spot: 'nuss' }, a => a.w.towers.length, 1e9],
  ['start', a => a.w.towers.length && a.w.phase === 'build' && a.w.round === 1 && !a.hud.tid, 'Los geht’s! Hier startest du die Runde.', { go: 1 }, a => a.w.phase === 'fight' || a.hud.tid, 1e9],
  ['seiten', a => a.w.coins >= TOWERS.trommel.cost && !a.w.towers.some(t => t.type === 'trommel') && a.w.canPlace(...MAP.spots.trommel), 'Hier trifft der Trommler beide Seiten.', { card: 'trommel', spot: 'trommel' }, a => a.w.towers.some(t => t.type === 'trommel') || !a.w.canPlace(...MAP.spots.trommel), 9],
  ['orange', a => a.w.gels.some(g => g.c === 2), 'Orange hat zwei Schichten.', { map: a => { const g = a.w.gels.find(g => g.c === 2); return g ? [g.x, g.y, 34] : null; } }, a => !a.w.gels.some(g => g.c === 2), 4],
  ['ausbau', a => a.w.round >= 2 && !a.hud.tid && a.w.towers.some(t => [0, 1, 2].some(p => !a.w.upBlock(t, p) && a.w.coins >= a.w.upCost(t, p))), 'Tippe mich zum Ausbauen an.', { map: a => { const t = a.w.towers[0]; return t ? [t.x, t.y, 104] : null; } }, a => a.hud.tid, 9],
  ['pfade', a => a.hud.tid && a.w.tower(a.hud.tid)?.tiers.filter(Boolean).length === 1, 'Zwei Pfade gehen je Affe, der dritte bleibt dann zu.', { panel: 1 }, a => !a.hud.tid || a.w.tower(a.hud.tid)?.tiers.filter(Boolean).length !== 1, 7],
  ['stufe3', a => a.hud.tid && s3(a) >= 0, a => 'Stufe 3: ' + TOWERS[a.w.tower(a.hud.tid).type].paths[s3(a)].ups[2].d, { panel: 1 }, a => !a.hud.tid || s3(a) < 0, 8],
  ['abil', a => a.w.abo.length && a.w.phase === 'fight' && !a.hud.tid && a.w.next(a.w.abo[0]).cd <= 0, 'Neue Fähigkeit! Tippen löst sie aus, Halten zeigt den Affen.', { abil: 1 }, a => !a.w.abo.length || a.hud.tid, 9],
  ['ziel', a => a.hud.tid && a.w.round >= 4 && a.w.phase === 'fight', '„Erster“ schützt den Ausgang.', { mode: 1 }, a => !a.hud.tid, 5],
  ['tempo', a => a.w.round >= 3 && a.w.phase === 'fight' && a.speed === 1, 'Zu gemütlich? Tippe für mehr Tempo.', { go: 1 }, a => a.speed > 1, 6],
];
export class Tips {
  constructor(app) { this.a = app; this.cur = null; this.wait = 0; }
  stop() { if (!this.cur) return; this.cur = null; $('#say').classList.add('off'); this.a.view.hint = null; for (const c of document.querySelectorAll('.card.tip')) c.classList.remove('tip'); }
  done(id) { if (this.cur?.d[0] === id) { this.a.set.tips[id] = 1; this.a.keepSet(); this.stop(); this.wait = 1; } }
  tick(dt) {
    const a = this.a, F = a.set.tips; if (this.wait > 0) { this.wait -= dt; return; }
    if (this.cur) { const c = this.cur; c.t += dt; if (c.d[4](a) || c.t > c.d[5]) { if (!(c.t < .3)) { F[c.d[0]] = 1; a.keepSet(); } this.stop(); this.wait = .5; return; } this.place(); return; }
    if (a.place || a.modal) return; for (const d of T) if (!F[d[0]] && d[1](a)) { this.cur = { d, t: 0 }; const s = $('#say'); s.textContent = typeof d[2] === 'function' ? d[2](a) : d[2]; s.classList.remove('off'); if (d[3].spot) a.view.hint = MAP.spots[d[3].spot]; if (d[3].card) document.querySelector(`.card[data-t="${d[3].card}"]`)?.classList.add('tip'); if (d[3].go) for (const b of document.querySelectorAll('.go')) { b.classList.remove('puls'); void b.offsetWidth; b.classList.add('puls'); } this.place(); return; }
  }
  place() {
    const s = $('#say'), A = this.cur.d[3], a = this.a; let x, y, c = 'd', el; s.style.visibility = a.place || a.modal ? 'hidden' : '';
    if (A.map) { const p = A.map(a); if (!p) return; [x, y] = a.view.st.toPx(p[0], p[1], p[2]); }
    else { el = A.card ? document.querySelector(`.card[data-t="${A.card}"]`) : A.go ? [...document.querySelectorAll('.go')].find(e => e.offsetParent) : A.mode ? $('.md') : A.abil ? $('.ab') : $('.rows'); if (!el || !el.offsetParent) { s.style.visibility = 'hidden'; return; } const r = el.getBoundingClientRect(); if (A.panel || A.mode) { const R = a.hud.right; x = R ? r.left - 12 : r.right + 12; y = r.top + r.height / 2; if (A.mode) { c = 'd'; x = r.left + r.width / 2; y = r.top; } else c = R ? 'r' : 'l'; } else if (A.abil) { x = r.left + r.width / 2; y = r.top; } else if (A.go) { x = r.left + r.width / 2; y = r.top; } else { x = r.left; y = r.top + r.height / 2; c = 'r'; } }
    s.className = c; const w = s.offsetWidth, h = s.offsetHeight; let L = c === 'r' ? x - w - 14 : c === 'l' ? x + 8 : x - w / 2, O = c === 'd' ? y - h - 12 : c === 'u' ? y + 12 : y - h / 2; L = Math.max(a.safe.sl + 4, Math.min(a.W - a.safe.sr - w - 4, L)); s.style.setProperty('--ax', Math.max(12, Math.min(w - 28, x - L - 10)) + 'px'); O = Math.max(6, Math.min(a.H - h - 6, O)); s.style.left = L + 'px'; s.style.top = O + 'px';
  }
}
