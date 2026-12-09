// Team-Bildschirm: Karten mit lebenden Kreaturen, KP/EP, Attacken; Reihenfolge ändern
import { E, input, pressed, push, pop, sfx, tween, easeOut } from '../engine.js';
import { Beast } from '../art/beasts.js';
import { SPECIES, MOVES, TYPES, STATUS, ABIL, ITEMS, STATN } from '../data/data.js';
import { stat, roleOf, maxHp, specOf, monName, restore, natText, abilOf, hearts } from '../data/mon.js';
import { FELD } from '../world/feld.js';
import { panel, label, font, wrap, COL, ask, toast, selFrame, pointer } from './ui.js';

const chip = (c, st, x, y) => { const S = STATUS[st]; c.fillStyle = S.c; c.beginPath(); c.roundRect(x, y, 19, 8, 4); c.fill(); label(c, S.k, x + 9.5, y + 1, 5.5, '#10141f', 'center', 800); };
// Mythen-Lager: oben das Team (6 Plätze), darunter das Lager als Raster. A greift, A auf einem zweiten Platz tauscht/verschiebt, SELECT lässt frei.
class Box {
  constructor(G, res, team) { this.G = G; this.res = res; this.team = team; this.modal = true; this.i = 0; this.k = 0; this.grab = -1; this.busy = false; tween(0.2, k => (this.k = k), easeOut); }
  get T() { return this.G.state.team; } get B() { return this.G.state.box; }
  get n() { return 6 + Math.max(12, Math.ceil((this.B.length + 1) / 6) * 6); }
  get(i) { return i < 6 ? this.T[i] : this.B[i - 6]; }
  geo() { const W = E.LW, s = Math.floor((W - 16) / 6), x0 = (W - s * 6) / 2, yT = 30 + E.top, yB = yT + s + 22, rows = Math.max(1, Math.floor((E.LH - yB - 96) / s)); return { s, x0, yT, yB, rows }; }
  cell(i) { const g = this.geo(); if (i < 6) return { x: g.x0 + i * g.s, y: g.yT, s: g.s }; const r = ((i - 6) / 6 | 0) - this.scroll(), cx = (i - 6) % 6; return r < 0 || r >= g.rows ? null : { x: g.x0 + cx * g.s, y: g.yB + r * g.s, s: g.s }; }
  scroll() { const g = this.geo(), r = this.i < 6 ? 0 : (this.i - 6) / 6 | 0; this.sc = Math.max(Math.min(this.sc || 0, r), r - g.rows + 1, 0); return this.sc; }
  move(a, b) {
    const T = this.T, B = this.B, A = this.get(a), Z = this.get(b); if (!A || a === b) return sfx.back();
    const inT = i => i < 6; let ok = true;
    if (inT(a) === inT(b)) { const L = inT(a) ? T : B, ia = inT(a) ? a : a - 6, ib = inT(b) ? b : b - 6; if (Z) [L[ia], L[ib]] = [L[ib], L[ia]]; else { L.splice(ia, 1); L.push(A); } }
    else if (inT(a)) { if (Z) { T[a] = Z; B[b - 6] = A; restore(A); } else if (T.length > 1) { T.splice(a, 1); B.push(A); restore(A); } else ok = false; }
    else if (Z) { B[a - 6] = Z; T[b] = A; restore(Z); } else if (T.length < 6) { B.splice(a - 6, 1); T.push(A); } else ok = false;
    if (!ok) { sfx.bump(); return toast('Mindestens ein Mythos muss im Team bleiben.'); }
    if (!T.some(m => m.hp > 0)) restore(T[0]); sfx.get();
  }
  act() { if (this.grab < 0) { if (this.get(this.i)) { this.grab = this.i; sfx.ok(); } else sfx.bump(); } else { this.move(this.grab, this.i); this.grab = -1; } }
  async free() { const m = this.get(this.i); if (!m || this.grab >= 0) return; if (this.i < 6) { sfx.bump(); return toast('Freilassen geht nur aus dem Lager.'); } this.busy = true; if (await ask(`${monName(m)} (Lv ${m.lvl}) wirklich in die Wildnis entlassen? Das lässt sich nicht rückgängig machen.`)) { this.B.splice(this.i - 6, 1); sfx.get(); toast(`Leb wohl, ${m.name}!`); } this.busy = false; }
  update() {
    if (this.busy) return; const n = this.n; let i = this.i;
    if (pressed('right')) i = i % 6 === 5 ? i - 5 : i + 1; if (pressed('left')) i = i % 6 === 0 ? i + 5 : i - 1; if (pressed('down')) i = i + 6 < n ? i + 6 : i % 6; if (pressed('up')) i = i - 6 >= 0 ? i - 6 : i;
    if (i !== this.i) { this.i = i; sfx.blip(); }
    if (input.tap) { const t = input.tap; let hit = -1; for (let j = 0; j < n; j++) { const r = this.cell(j); if (r && t.x >= r.x && t.x < r.x + r.s && t.y >= r.y && t.y < r.y + r.s) hit = j; } if (hit >= 0) { if (hit === this.i || this.grab >= 0) { this.i = hit; this.act(); } else { this.i = hit; sfx.blip(); } } else if (t.y > E.LH - 26) return t.x > E.LW / 2 ? this.free() : this.close(); }
    else if (pressed('select')) this.free(); else if (pressed('a')) this.act(); else if (pressed('b') || pressed('menu')) { if (this.grab >= 0) { this.grab = -1; sfx.back(); } else this.close(); }
  }
  close() { sfx.back(); pop(this); this.res(); }
  drawUI(c) {
    const W = E.LW, H = E.LH, g = this.geo(), sc = this.scroll(); c.fillStyle = '#0a0d1e'; c.globalAlpha = Math.min(1, this.k * 1.6); c.fillRect(0, 0, W, H); c.globalAlpha = this.k;
    label(c, 'Mythen-Lager', 12, 8 + E.top, 13, COL.gold, 'left', 800); label(c, this.grab >= 0 ? 'Wähle den Zielplatz' : 'A: greifen · nochmal A: ablegen', W - 12, 12 + E.top, 6.5, COL.dim, 'right', 500);
    label(c, 'TEAM', g.x0 + 2, g.yT - 9, 6, COL.teal, 'left', 800);
    label(c, `LAGER  ${this.B.length}`, g.x0 + 2, g.yB - 9, 6, COL.teal, 'left', 800);
    const rowsAll = (this.n - 6) / 6;
    if (rowsAll > g.rows) label(c, `Reihe ${sc + 1}–${Math.min(rowsAll, sc + g.rows)} / ${rowsAll}`, W - g.x0 - 2, g.yB - 9, 6, COL.dim, 'right', 600);
    for (let j = 0; j < this.n; j++) { const r = this.cell(j); if (!r) continue; const m = this.get(j), on = j === this.i;
      panel(c, r.x + 1, r.y + 1, r.s - 2, r.s - 2, { r: 5, line: j === this.grab ? COL.teal : 'rgba(255,255,255,.14)', top: on ? 'rgba(74,86,150,.98)' : j < 6 ? 'rgba(34,42,76,.95)' : 'rgba(24,28,52,.95)' });
      if (on) selFrame(c, r.x + 1, r.y + 1, r.s - 2, r.s - 2, 5);
      if (!m) continue;
      c.imageSmoothingEnabled = false;
      c.globalAlpha = this.k * (j === this.grab ? 0.5 : m.hp > 0 ? 1 : 0.4);
      c.drawImage(this.team.beast(m).render(on ? E.t : 0.5), r.x + 1, r.y - 1, r.s - 2, r.s - 2);
      c.globalAlpha = this.k;
      c.imageSmoothingEnabled = true;
      label(c, '' + m.lvl, r.x + r.s - 4, r.y + r.s - 10, 5.5, m.star ? COL.gold : COL.ink, 'right', 800); if (m.star) label(c, '★', r.x + 4, r.y + 3, 6, COL.gold, 'left', 800); }
    const m = this.get(this.i), y = g.yB + g.rows * g.s + 6; panel(c, 8, y, W - 16, H - y - 26, { r: 7 });
    if (m) { const S = SPECIES[m.sp], mx = maxHp(m); label(c, monName(m), 16, y + 6, 10, m.star ? COL.gold : COL.ink, 'left', 700); label(c, 'Lv ' + m.lvl, W - 16, y + 7, 8, COL.gold, 'right', 700);
      S.types.forEach((t, j) => { c.fillStyle = TYPES[t].c; c.beginPath(); c.roundRect(16 + j * 30, y + 20, 27, 8, 4); c.fill(); label(c, TYPES[t].n, 29.5 + j * 30, y + 21, 5.5, '#10141f', 'center', 800); });
      if (m.status) chip(c, m.status, 16 + S.types.length * 30, y + 20);
      label(c, `${Math.max(0, Math.ceil(m.hp))}/${mx} KP`, W - 16, y + 20, 7, COL.dim, 'right');
      m.moves.forEach((id, j) => { const M = MOVES[id], x = 16 + (j % 2) * ((W - 32) / 2), yy = y + 33 + (j >> 1) * 11; c.fillStyle = TYPES[M.t].c; c.fillRect(x, yy + 1, 2.5, 7); label(c, M.n + (M.p ? '  ' + M.p : ''), x + 6, yy, 7.5, COL.ink, 'left', 600); });
      if (H - y - 26 > 82) { label(c, roleOf(m) + ' · ' + natText(m), 16, y + 58, 7, COL.teal, 'left', 600); label(c, ABIL[abilOf(m)].n + ' – ' + ABIL[abilOf(m)].d, 16, y + 68, 6.5, COL.gold, 'left', 600); } }
    else label(c, this.i < 6 ? 'Freier Platz im Team' : 'Freier Platz im Lager. Mythen im Lager ruhen sich aus und sind wieder fit.', 16, y + 8, 7, COL.dim, 'left', 500);
    label(c, 'B: zurück', W / 4, H - 13, 6.5, COL.dim, 'center', 500); label(c, 'SELECT: freilassen', W * 0.75, H - 13, 6.5, this.i >= 6 && m ? COL.red : COL.dim, 'center', 600); c.globalAlpha = 1;
  }
}
// Vergleich zweier Mythen: Werte nebeneinander, der höhere Wert ist grün; darunter die Attacken
class Compare {
  constructor(a, b) { this.a = a; this.b = b; this.modal = true; this.k = 0; tween(0.2, k => (this.k = k), easeOut); this.ba = new Beast(specOf(a)); this.bb = new Beast(specOf(b)); }
  update() { if (pressed('a') || pressed('b') || pressed('menu') || input.tap) { sfx.back(); pop(this); } }
  drawUI(c) {
    const W = E.LW, H = E.LH, t = E.top, k = this.k;
    c.fillStyle = `rgba(8,10,24,${0.96 * k})`;
    c.fillRect(0, 0, W, H);
    c.globalAlpha = k;
    label(c, 'Vergleich', 12, 8 + t, 13, COL.gold, 'left', 800);
    label(c, 'Tippen: zurück', W - 12, 12 + t, 6.5, COL.dim, 'right', 500);
    [[this.a, this.ba, W * 0.25], [this.b, this.bb, W * 0.75]].forEach(([m, b, x]) => { const S = SPECIES[m.sp]; panel(c, x - W * 0.25 + 6, 28 + t, W / 2 - 12, 112, { r: 8 }); c.imageSmoothingEnabled = false; c.drawImage(b.render(E.t), x - 34, 28 + t, 68, 68); c.imageSmoothingEnabled = true; label(c, monName(m), x, 96 + t, 9.5, m.star ? COL.gold : COL.ink, 'center', 800); label(c, 'Lv ' + m.lvl + '  ·  ' + roleOf(m), x, 109 + t, 6.5, COL.teal, 'center', 700);
      const tw = S.types.length * 30 - 3;
      S.types.forEach((ty, j) => { c.fillStyle = TYPES[ty].c; c.beginPath(); c.roundRect(x - tw / 2 + j * 30, 121 + t, 27, 8, 4); c.fill(); label(c, TYPES[ty].n, x - tw / 2 + j * 30 + 13.5, 122 + t, 5.5, '#10141f', 'center', 800); });
      });
    const y0 = 148 + t, rh = Math.min(17, (H - y0 - 96) / 6), bw = W / 2 - 62; panel(c, 6, y0 - 4, W - 12, rh * 6 + 8, { r: 8 });
    for (let i = 0; i < 6; i++) { const va = i ? stat(this.a, i) : maxHp(this.a), vb = i ? stat(this.b, i) : maxHp(this.b), mx = Math.max(va, vb, 1), y = y0 + i * rh, ca = va > vb ? COL.green : va < vb ? COL.dim : COL.ink, cb = vb > va ? COL.green : vb < va ? COL.dim : COL.ink;
      label(c, STATN[i], W / 2, y + rh / 2 - 4, 6.5, COL.ink, 'center', 700); label(c, String(va), 14, y + rh / 2 - 4.5, 8, ca, 'left', 800); label(c, String(vb), W - 14, y + rh / 2 - 4.5, 8, cb, 'right', 800);
      c.fillStyle = 'rgba(0,0,0,.4)';
      c.fillRect(W / 2 - 30 - bw, y + rh / 2 - 2, bw, 4);
      c.fillRect(W / 2 + 30, y + rh / 2 - 2, bw, 4);
      c.fillStyle = ca;
      c.fillRect(W / 2 - 30 - bw * k * va / mx, y + rh / 2 - 2, bw * k * va / mx, 4);
      c.fillStyle = cb;
      c.fillRect(W / 2 + 30, y + rh / 2 - 2, bw * k * vb / mx, 4);
      }
    const my = y0 + rh * 6 + 10;
    [[this.a, 6], [this.b, W / 2 + 3]].forEach(([m, x]) => { panel(c, x, my, W / 2 - 9, 66, { r: 8 }); label(c, ABIL[abilOf(m)].n, x + 8, my + 5, 6.5, COL.gold, 'left', 700); m.moves.forEach((id, j) => { const M = MOVES[id]; c.fillStyle = TYPES[M.t].c; c.fillRect(x + 8, my + 17 + j * 11, 2.5, 7); label(c, M.n + (M.p ? '  ' + M.p : ''), x + 14, my + 16 + j * 11, 7, COL.ink, 'left', 600); }); });
    c.globalAlpha = 1;
  }
}
class Team {
  constructor(G, res) { this.G = G; this.res = res; this.modal = true; this.i = 0; this.k = 0; this.cmp = -1; this.grab = -1; tween(0.2, k => (this.k = k), easeOut); this.beasts = new Map(); }
  get L() { return this.G.state.team; }
  beast(m) { if (!this.beasts.has(m.uid + m.sp)) this.beasts.set(m.uid + m.sp, new Beast(specOf(m))); return this.beasts.get(m.uid + m.sp); }
  rows() { const h = 46, y0 = 32 + E.top; return this.L.map((m, i) => ({ x: 8, y: y0 + i * (h + 3), w: E.LW - 16, h })); }
  cmpStart() { if (this.L.length < 2) return sfx.bump(); this.grab = -1; this.cmp = this.i; sfx.ok(); }
  act() { const L = this.L; if (this.cmp >= 0) { const a = this.cmp; this.cmp = -1; if (a !== this.i) { sfx.ok(); push(new Compare(L[a], L[this.i])); } else sfx.back(); return; } if (this.grab < 0) { this.grab = this.i; sfx.ok(); } else { if (this.grab !== this.i) { [L[this.grab], L[this.i]] = [L[this.i], L[this.grab]]; sfx.get(); } else { const m = L[this.i], b = this.G.state.bag; if (m.item) { b[m.item] = (b[m.item] || 0) + 1; toast(`${ITEMS[m.item].n} abgenommen`); delete m.item; sfx.get(); } else sfx.back(); } this.grab = -1; } }
  update() {
    const n = this.L.length; if (pressed('down')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('up')) { this.i = (this.i + n - 1) % n; sfx.blip(); }
    if (input.tap) { const t = input.tap, r = this.rows().findIndex(r => t.y > r.y && t.y < r.y + r.h); if (r >= 0) { if (r === this.i || this.grab >= 0 || this.cmp >= 0) { this.i = r; this.act(); } else { this.i = r; sfx.blip(); } } else if (t.y > E.LH - 26) return t.x > E.LW * 2 / 3 ? this.box() : t.x > E.LW / 3 ? this.cmpStart() : this.close(); }
    else if (pressed('select')) this.box();
    else if (pressed('right')) this.cmpStart();
    else if (pressed('a')) this.act();
    else if (pressed('b') || pressed('menu')) { if (this.grab >= 0 || this.cmp >= 0) { this.grab = this.cmp = -1; sfx.back(); } else this.close(); }
  }
  close() { sfx.back(); pop(this); this.res(); }
  async box() { sfx.ok(); this.grab = -1; await new Promise(res => push(new Box(this.G, res, this))); this.i = Math.min(this.i, this.L.length - 1); }
  drawUI(c) {
    const W = E.LW, H = E.LH; c.fillStyle = `rgba(8,10,24,${0.9 * this.k})`; c.fillRect(0, 0, W, H); c.globalAlpha = this.k;
    label(c, 'Dein Team', 12, 8 + E.top, 13, COL.gold, 'left', 800);
    label(c, this.cmp >= 0 ? 'Wähle die zweite Mythe zum Vergleich' : this.grab >= 0 ? 'Wähle den Tauschplatz' : 'Antippen: auswählen · nochmal: verschieben', W - 12, 12 + E.top, 6.5, COL.dim, 'right', 500);
    this.rows().forEach((r, i) => { const m = this.L[i], S = SPECIES[m.sp], on = i === this.i, mx = maxHp(m), k = Math.max(0, m.hp / mx);
      panel(c, r.x, r.y, r.w, r.h, { r: 7, line: i === this.grab ? COL.teal : i === this.cmp ? COL.gold : 'rgba(255,255,255,.18)', top: on ? 'rgba(74,86,150,.98)' : 'rgba(30,36,64,.95)', bot: on ? 'rgba(40,48,96,.98)' : undefined });
      if (on) { selFrame(c, r.x, r.y, r.w, r.h, 7); pointer(c, 1, r.y + r.h / 2, '#ffd65a'); } if (i === this.grab) { c.strokeStyle = COL.teal; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 6); c.stroke(); c.setLineDash([]); c.lineWidth = 1; }
      c.imageSmoothingEnabled = false; c.globalAlpha = this.k * (m.hp > 0 ? 1 : 0.4); c.drawImage(this.beast(m).render(on ? E.t : 0.5), r.x + 2, r.y - 2, 48, 48); c.globalAlpha = this.k; c.imageSmoothingEnabled = true;
      label(c, monName(m), r.x + 52, r.y + 5, 10, m.star ? COL.gold : COL.ink, 'left', 700); label(c, 'Lv ' + m.lvl, r.x + r.w - 9, r.y + 6, 8, COL.gold, 'right', 700);
      S.types.forEach((t, j) => { c.fillStyle = TYPES[t].c; c.beginPath(); c.roundRect(r.x + 52 + j * 30, r.y + 18.5, 27, 8, 4); c.fill(); label(c, TYPES[t].n, r.x + 65.5 + j * 30, r.y + 19.5, 5.5, '#10141f', 'center', 800); });
      const bx = r.x + 52, bw = r.w - 62;
      c.fillStyle = 'rgba(0,0,0,.5)';
      c.beginPath();
      c.roundRect(bx, r.y + 31, bw, 6, 3);
      c.fill();
      if (k > 0) { c.fillStyle = k > 0.5 ? '#4ad87a' : k > 0.2 ? '#f2b632' : '#f05a5a'; c.beginPath(); c.roundRect(bx + 1, r.y + 32, Math.max(3, (bw - 2) * k), 4, 2); c.fill(); }
      label(c, `${Math.max(0, Math.ceil(m.hp))}/${mx} KP`, r.x + r.w - 9, r.y + 19, 7, COL.dim, 'right');
      const a = m.lvl ** 3, b = (m.lvl + 1) ** 3;
      c.fillStyle = COL.teal;
      c.fillRect(bx, r.y + 40, bw * Math.max(0, Math.min(1, (m.xp - a) / (b - a))), 1.5);
      if (i === 0) label(c, 'SPITZE', r.x + r.w - 40, r.y + 6.5, 5.5, COL.teal, 'right', 800); if (m.status) chip(c, m.status, r.x + 52 + S.types.length * 30, r.y + 18.5);
    });
    const m = this.L[this.i], y = 32 + E.top + this.L.length * 49 + 2;
    if (m && y + 80 < H) { panel(c, 8, y, W - 16, H - y - 34, { r: 7 }); c.font = font(7.5, 500); label(c, roleOf(m) + ' · ' + natText(m), 16, y + 6, 7, COL.teal, 'left', 600); label(c, ABIL[abilOf(m)].n + ' – ' + ABIL[abilOf(m)].d, 16, y + 16, 6.5, COL.gold, 'left', 600); m.moves.forEach((id, j) => { const M = MOVES[id], x = 16 + (j % 2) * ((W - 32) / 2), yy = y + 30 + (j >> 1) * 11; c.fillStyle = TYPES[M.t].c; c.fillRect(x, yy + 1, 2.5, 7); label(c, M.n + (M.p ? '  ' + M.p : ''), x + 6, yy, 7.5, COL.ink, 'left', 600); }); label(c, 'Bindung ' + hearts(m), 16, y + 56, 7.5, '#f08ab8', 'left', 700); label(c, 'Feldkraft: ' + [...new Set(SPECIES[m.sp].types.map(t => FELD[t]?.[0]).filter(Boolean))].join(' · ') + '  (SELECT in der Welt)', 16, y + 68, 6.5, COL.teal, 'left', 600); label(c, m.item ? 'Trägt: ' + ITEMS[m.item].n + '  (2× A: abnehmen)' : 'Trägt nichts (Beutel → Item geben)', W - 16, y + 57, 6.5, COL.dim, 'right', 500); }
    label(c, 'B: zurück', W / 6, H - 13, 6.5, COL.dim, 'center', 500);
    panel(c, W / 3 + 2, H - 21, W / 3 - 4, 17, { r: 6, line: this.cmp >= 0 ? COL.gold : 'rgba(242,193,78,.6)' });
    label(c, 'Vergleichen', W / 2, H - 16, 6.5, COL.gold, 'center', 700);
    panel(c, W * 2 / 3 + 2, H - 21, W / 3 - 10, 17, { r: 6, line: 'rgba(88,216,232,.8)' });
    label(c, `Lager (${this.G.state.box.length})`, W * 5 / 6 - 3, H - 16, 6.5, COL.teal, 'center', 700);
    c.globalAlpha = 1;
  }
}
export const teamScreen = G => new Promise(res => push(new Team(G, res)));
