// START-Menü (Kacheln) mit Beutel, Karte, Sammelbuch und Hüterpass · SELECT-Gadget „Hüterkompass“
import { E, input, pressed, push, pop, sfx, tween, easeOut } from '../engine.js';
import { Beast } from '../art/beasts.js';
import { actor } from '../art/actors.js';
import { drawIcon } from '../art/icons.js';
import { SPECIES, ITEMS, TYPES, WILD, FISH } from '../data/data.js';
import { maxHp, roleOf } from '../data/mon.js';
import { MAPS } from '../world/maps.js';
import { panel, label, font, wrap, COL, choose, say, ask, toast, selBox, selFrame, pointer, dark, SELINK } from './ui.js';
import { teamScreen } from './team.js';
import { feldMenu } from '../world/feld.js';
import { ARENEN } from '../story/arena.js';
import { rast } from '../world/ysmar4.js';
import { YS_HALLEN } from '../world/ysmar2.js';
import { SO_HALLEN } from '../world/solmere2.js';
import { exportCode, importCode, friends, HILFE } from '../story/extras.js';
import { music } from '../audio/music.js';
import { REP } from '../story/kap1b.js';
import { TRAVEL } from '../story/kap3.js';

// Gemeinsames Gerüst: abgedunkelter Hintergrund, Titel, B/Tippen unten = zurück
class Screen {
  constructor(res) { this.res = res; this.modal = true; this.k = 0; tween(0.2, k => (this.k = k), easeOut); }
  close(v) { sfx.back(); pop(this); this.res(v); }
  // Jeder Bildschirm hat sein eigenes Gesicht: Rucksack (bag), Buch (dex), Landkarte (map), Ausweis (pass)
  head(c, title, hint, theme) { const W = E.LW, H = E.LH, k = this.k, top = E.top; c.globalAlpha = Math.min(1, k * 1.5);
    const stitch = (x, y, w, h, r, col) => { c.save(); c.setLineDash([4, 3]); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); c.restore(); };
    if (theme === 'bag') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a3c24'); g.addColorStop(1, '#2a1a0e'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); stitch(7, 4 + top, W - 14, H - 10 - top, 8, 'rgba(232,190,120,.55)');
      // Klappe: beim Öffnen schlägt sie nach oben zurück und wird zur Kopfleiste mit Schnalle
      const fh = 27 + top + (1 - k) * (H * 0.7);
      c.fillStyle = '#7a5230';
      c.beginPath();
      c.roundRect(-4, -10, W + 8, fh + 10, 14);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.08)';
      c.fillRect(0, 0, W, 3 + top);
      stitch(4, 3 + top, W - 8, fh - 7 - top, 10, 'rgba(255,220,160,.6)');
      c.fillStyle = '#f2c14e';
      c.beginPath();
      c.roundRect(W / 2 - 9, fh - 6, 18, 11, 3);
      c.fill();
      c.fillStyle = '#5a3c24';
      c.fillRect(W / 2 - 5, fh - 3, 10, 5);
      c.fillStyle = '#fff0c0';
      c.fillRect(W / 2 - 1, fh - 5, 2, 9);
      }
    else if (theme === 'dex') { c.fillStyle = '#12301f'; c.fillRect(0, 0, W, H); c.fillStyle = '#0c2216'; c.fillRect(0, 0, 9, H); c.fillStyle = '#f2c14e'; c.fillRect(9, 0, 1.5, H); c.fillStyle = '#e8dcc0'; c.fillRect(W - 4, 6 + top, 4, H - 12 - top); c.fillStyle = '#c8b890'; for (let y = 8 + top; y < H - 8; y += 3) c.fillRect(W - 4, y, 4, 1); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(W - 34, H); c.lineTo(W - 34, H - 22 * k); c.lineTo(W - 29.5, H - 22 * k - 4); c.lineTo(W - 25, H - 22 * k); c.lineTo(W - 25, H); c.fill(); if (k < 1) { c.fillStyle = `rgba(244,236,214,${0.5 * (1 - k)})`; c.fillRect(W * k, 0, W * 0.25, H); } }
    else if (theme === 'map') { c.fillStyle = '#16263a'; c.fillRect(0, 0, W, H); const hh = (H - 8) * k; c.strokeStyle = '#d8c89a'; c.lineWidth = 2; c.strokeRect(4, 4 + top * 0.5, W - 8, hh - top * 0.5); c.lineWidth = 1; c.strokeStyle = 'rgba(216,200,154,.4)'; c.strokeRect(7.5, 7.5 + top * 0.5, W - 15, Math.max(0, hh - 7 - top * 0.5)); c.fillStyle = '#b89a5a'; c.beginPath(); c.roundRect(1, 1 + top * 0.5, W - 2, 5, 2.5); c.fill(); c.beginPath(); c.roundRect(1, hh, W - 2, 5, 2.5); c.fill(); }
    else if (theme === 'pass') { c.fillStyle = '#0e2a22'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f6a4a'; c.beginPath(); c.roundRect(5, 4 + top * 0.6 + (1 - k) * 30, W - 10, H - 9 - top * 0.6, 10); c.fill(); c.fillStyle = '#0e2a22'; c.beginPath(); c.roundRect(8, 26 + top + (1 - k) * 30, W - 16, H - 34 - top, 8); c.fill(); c.fillStyle = '#0e2a22'; c.beginPath(); c.roundRect(W / 2 - 10, 7 + top * 0.6, 20, 4, 2); c.fill(); }
    else { c.fillStyle = `rgba(8,10,24,${0.93 * k})`; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, 30 + top); g.addColorStop(0, 'rgba(60,74,140,.75)'); g.addColorStop(1, 'rgba(60,74,140,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 30 + top); }
    c.globalAlpha = k;
    label(c, title, 12, 8 + E.top, 13, COL.gold, 'left', 800);
    if (hint) label(c, hint, W - 12, 12 + E.top, 6.5, COL.dim, 'right', 500);
    label(c, 'B: zurück', W / 2, E.LH - 13, 6.5, COL.dim, 'center', 500);
    return 30 + E.top;
    }
  back() { return pressed('b') || pressed('menu') || (input.tap && input.tap.y > E.LH - 22); }
}
const ICON = {
  team(c, x, y) { c.fillStyle = '#f08a4a'; c.beginPath(); c.arc(x, y + 2, 7, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 7, y - 1); c.lineTo(x - 6, y - 9); c.lineTo(x - 1, y - 4); c.fill(); c.beginPath(); c.moveTo(x + 7, y - 1); c.lineTo(x + 6, y - 9); c.lineTo(x + 1, y - 4); c.fill(); c.fillStyle = '#1a1626'; c.fillRect(x - 4, y, 2, 3); c.fillRect(x + 2, y, 2, 3); },
  bag(c, x, y) { c.fillStyle = '#c8983a'; c.beginPath(); c.roundRect(x - 8, y - 4, 16, 13, 4); c.fill(); c.strokeStyle = '#8a6020'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 4, 5, Math.PI, 0); c.stroke(); c.lineWidth = 1; c.fillStyle = '#fff0c0'; c.fillRect(x - 2, y, 4, 4); },
  map(c, x, y) { c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(x - 9, y - 6); c.lineTo(x - 3, y - 8); c.lineTo(x + 3, y - 6); c.lineTo(x + 9, y - 8); c.lineTo(x + 9, y + 6); c.lineTo(x + 3, y + 8); c.lineTo(x - 3, y + 6); c.lineTo(x - 9, y + 8); c.fill(); c.fillStyle = '#f05a5a'; c.beginPath(); c.arc(x + 2, y - 1, 2.4, 0, 7); c.fill(); c.strokeStyle = '#8a7a58'; c.beginPath(); c.moveTo(x - 6, y + 3); c.lineTo(x - 1, y + 1); c.lineTo(x + 2, y - 1); c.stroke(); },
  dex(c, x, y) { c.fillStyle = '#3f8a5a'; c.beginPath(); c.roundRect(x - 8, y - 9, 16, 18, 2); c.fill(); c.fillStyle = '#f4f0e0'; c.fillRect(x - 5, y - 7, 11, 14); c.fillStyle = '#58d8e8'; c.beginPath(); c.arc(x, y - 1, 3.4, 0, 7); c.fill(); c.fillStyle = '#8a8a8a'; c.fillRect(x - 3, y + 4, 7, 1); },
  pass(c, x, y) { c.fillStyle = '#2f7d5a'; c.beginPath(); c.roundRect(x - 10, y - 7, 20, 14, 3); c.fill(); c.fillStyle = '#f2c8a0'; c.beginPath(); c.arc(x - 4, y - 1, 3, 0, 7); c.fill(); c.fillStyle = '#f4f0e0'; c.fillRect(x + 1, y - 4, 7, 1.6); c.fillRect(x + 1, y, 7, 1.6); c.fillStyle = '#f2c14e'; c.fillRect(x - 8, y + 4, 16, 1.6); },
  save(c, x, y) { c.fillStyle = '#58a8e8'; c.beginPath(); c.roundRect(x - 8, y - 8, 16, 16, 2); c.fill(); c.fillStyle = '#f4f0e0'; c.fillRect(x - 5, y - 8, 10, 6); c.fillStyle = '#1f3a68'; c.fillRect(x - 5, y + 1, 10, 7); c.fillRect(x + 1, y - 7, 2, 4); },
  opt(c, x, y) { c.fillStyle = '#a9b0c8'; for (let i = 0; i < 8; i++) { const a = i * 0.785; c.fillRect(x + Math.cos(a) * 7 - 2, y + Math.sin(a) * 7 - 2, 4, 4); } c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.fillStyle = '#1b2140'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); },
  exit(c, x, y) { c.strokeStyle = '#f06a6a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); c.lineWidth = 1; },
};
// ---------------------------------------------------------------- Hauptmenü
class Main extends Screen {
  constructor(G, res) { super(res); this.G = G; this.i = G.menuI || 0; this.items = [['team', 'Mythen', `${G.state.team.length}/6 im Team`], ['bag', 'Beutel', 'Tränke und Steine'], ['map', 'Karte', G.state.flags.welt === 3 ? 'Solmere – der Süden' : G.state.flags.welt === 2 ? 'Ysmar – der Norden' : 'Vaelis – Lindenmark'], ['dex', 'Sammelbuch', `${Object.keys(G.state.caught).length} gebunden`], ['pass', 'Hüterpass', G.state.name], ['save', 'Speichern', 'Spielstand sichern'], ['opt', 'Optionen', 'Musik, Steuerung'], ['exit', 'Schließen', '']]; }
  rects() { const y0 = 34 + E.top, w = (E.LW - 30) / 2, h = Math.min(44, (E.LH - y0 - 24) / 4 - 6); return this.items.map((_, i) => ({ x: 10 + (i % 2) * (w + 10), y: y0 + (i >> 1) * (h + 6), w, h })); }
  update() {
    const n = this.items.length;
    if (pressed('right') || pressed('left')) { this.i ^= 1; sfx.blip(); } if (pressed('down')) { this.i = (this.i + 2) % n; sfx.blip(); } if (pressed('up')) { this.i = (this.i + n - 2) % n; sfx.blip(); }
    if (input.tap) { const t = input.tap, r = this.rects().findIndex(r => t.x > r.x && t.x < r.x + r.w && t.y > r.y && t.y < r.y + r.h); if (r >= 0) { this.i = r; return this.go(); } }
    if (pressed('a')) return this.go(); if (this.back()) this.close(null);
  }
  go() { this.G.menuI = this.i; sfx.ok(); pop(this); this.res(this.items[this.i][0]); }
  drawUI(c) {
    const s = this.G.state; this.head(c, 'Menü', `${s.money} Kronen`);
    this.rects().forEach((r, i) => { const it = this.items[i], on = i === this.i; const yy = r.y + (1 - this.k) * (6 + i * 2); if (on) selBox(c, r.x, yy, r.w, r.h, 8); else panel(c, r.x, yy, r.w, r.h, { r: 8, line: 'rgba(255,255,255,.18)', top: 'rgba(30,36,64,.95)' }); ICON[it[0]](c, r.x + 18, r.y + r.h / 2); (on ? dark : label)(c, it[1], r.x + 34, r.y + r.h / 2 - (it[2] ? 10 : 5), 10, on ? SELINK : COL.ink, 'left', on ? 800 : 700); if (it[2]) (on ? dark : label)(c, it[2], r.x + 34, r.y + r.h / 2 + 3, 6.5, on ? '#5a4210' : COL.dim, 'left', on ? 700 : 500); });
    c.globalAlpha = 1;
  }
}
// ---------------------------------------------------------------- Beutel mit Taschen
const POCKETS = [['Heilung', k => ITEMS[k].heal || ITEMS[k].apfill || ITEMS[k].cure || ITEMS[k].hold], ['Fangen', k => ITEMS[k].ball || ITEMS[k].bait], ['Wichtiges', k => ITEMS[k].key]];
class Bag extends Screen {
  constructor(G, res) { super(res); this.G = G; this.t = 0; this.i = 0; this.top = 0; }
  vis() { return Math.max(1, Math.floor((E.LH - 98 - (56 + E.top)) / 22) + 1); }
  list() { const b = this.G.state.bag; return Object.keys(b).filter(k => b[k] > 0 && ITEMS[k] && POCKETS[this.t][1](k)); }
  update() {
    const L = this.list(), n = Math.max(1, L.length);
    if (pressed('right')) { this.t = (this.t + 1) % 3; this.i = 0; sfx.blip(); } if (pressed('left')) { this.t = (this.t + 2) % 3; this.i = 0; sfx.blip(); } if (pressed('down')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('up')) { this.i = (this.i + n - 1) % n; sfx.blip(); }
    if (input.tap) { const t = input.tap, y0 = 30 + E.top; if (t.y > y0 && t.y < y0 + 18) { this.t = Math.min(2, Math.floor(t.x / (E.LW / 3))); this.i = 0; sfx.blip(); return; } const r = Math.floor((t.y - y0 - 26) / 22); if (r >= 0 && r < this.vis() && r + this.top < L.length) { const q = r + this.top; if (q === this.i) return this.menu(L[q]); this.i = q; sfx.blip(); return; } }
    this.top = Math.max(0, Math.min(this.top, L.length - this.vis())); if (this.i < this.top) this.top = this.i; if (this.i >= this.top + this.vis()) this.top = this.i - this.vis() + 1;
    if (pressed('a') && L.length) return this.menu(L[this.i]); if (this.back()) this.close();
  }
  // Auswahlfenster wie beim Team: erst das Item wählen, dann entscheiden, was damit geschieht
  async menu(k) { const s = this.G.state, I = ITEMS[k], b = s.bag; sfx.ok();
    const tun = k === 'epteiler' ? ['Umschalten', 'EP-Teiler an- oder ausschalten.'] : k === 'angel' ? ['Angeln', 'Die Angel am Wasser auswerfen.'] : I.hold ? ['Geben', 'Einer Mythe zum Tragen geben.'] : I.heal || I.cure || I.apfill ? ['Benutzen', 'Bei einer Mythe im Team anwenden.'] : null;
    const O = [...(tun ? [{ label: tun[0], desc: tun[1], f: 'use' }] : []), ...(I.key ? [] : [{ label: 'Wegwerfen', desc: 'Aus dem Beutel entfernen. Das lässt sich nicht rückgängig machen.', f: 'weg' }]), { label: 'Zurück', f: 0 }];
    if (O.length === 1) { sfx.bump(); return toast('Das kannst du hier nicht benutzen.'); }
    const c = await choose(O, { title: I.n + (I.key ? '' : '  ×' + b[k]), cancel: true, w: 130 }); if (c === null || !O[c].f) return;
    if (O[c].f === 'use') return this.use(k);
    let n = 1; if (b[k] > 1) { const Q = [1, ...(b[k] > 5 ? [5] : []), b[k]], j = await choose(Q.map((q, x) => ({ label: x === Q.length - 1 ? `Alle (${q})` : q + ' Stück' })), { title: 'Wie viele wegwerfen?', cancel: true, w: 130 }); if (j === null) return; n = Q[j]; }
    if (!(await ask(`${n}× ${I.n} wirklich wegwerfen?`))) return;
    b[k] -= n; sfx.bump(); toast(`${n}× ${I.n} weggeworfen`); this.i = Math.min(this.i, Math.max(0, this.list().length - 1)); }
  async use(k) {
    const s = this.G.state, I = ITEMS[k];
    if (k === 'epteiler') { s.flags.epOff = !s.flags.epOff; sfx.ok(); return say(s.flags.epOff ? 'Der EP-Teiler ist jetzt AUS. Nur Mythen, die kämpfen, bekommen EP.' : 'Der EP-Teiler ist jetzt AN. Das ganze Team bekommt EP!'); }
    if (k === 'angel') { this.close(); this.G.fishNow = true; return; }
    if (I.hold) { const c = await choose(s.team.map(m => ({ label: `${m.name}  Lv ${m.lvl}`, right: m.item ? ITEMS[m.item].n : '–' })), { title: `${I.n} geben an …`, cancel: true, w: 200 }); if (c === null) return; const m = s.team[c]; if (m.item) s.bag[m.item] = (s.bag[m.item] || 0) + 1; m.item = k; s.bag[k]--; sfx.get(); toast(`${m.name} trägt jetzt ${I.n}`); this.i = Math.min(this.i, Math.max(0, this.list().length - 1)); return; }
    if (I.cure) { const L = s.team.filter(m => m.status); if (!L.length) { sfx.bump(); return toast('Niemand im Team hat einen Zustand.'); } const c = await choose(L.map(m => ({ label: `${m.name}  Lv ${m.lvl}`, right: m.status })), { title: `${I.n} für …`, cancel: true, w: 190 }); if (c === null) return; delete L[c].status; delete L[c].sleep; s.bag[k]--; sfx.heal(); toast(`${L[c].name} ist wieder gesund`); this.i = Math.min(this.i, Math.max(0, this.list().length - 1)); return; }
    if (I.apfill) { const c = await choose(s.team.map(m => ({ label: `${m.name}  Lv ${m.lvl}` })), { title: `${I.n} für …`, cancel: true, w: 190 }); if (c === null) return; s.team[c].ap = {}; s.bag[k]--; sfx.heal(); toast(`AP von ${s.team[c].name} aufgefüllt`); this.i = Math.min(this.i, Math.max(0, this.list().length - 1)); return; }
    if (!I.heal) { sfx.bump(); return toast(I.ball || I.bait ? 'Das benutzt du im Kampf gegen wilde Mythen.' : 'Das kannst du hier nicht benutzen.'); }
    const L = s.team.filter(m => m.hp > 0 && m.hp < maxHp(m)); if (!L.length) { sfx.bump(); return toast('Gerade braucht niemand Heilung.'); }
    const c = await choose(L.map(m => ({ label: `${m.name}  Lv ${m.lvl}`, right: `${Math.ceil(m.hp)}/${maxHp(m)}` })), { title: `${I.n} für …`, cancel: true, w: 190 }); if (c === null) return;
    L[c].hp = Math.min(maxHp(L[c]), L[c].hp + I.heal); s.bag[k]--; sfx.heal(); toast(`${L[c].name} wurde geheilt`); this.i = Math.min(this.i, Math.max(0, this.list().length - 1));
  }
  drawUI(c) {
    const W = E.LW, y0 = this.head(c, 'Beutel', '◀ ▶ Tasche wechseln', 'bag') + 4, L = this.list(), b = this.G.state.bag;
    POCKETS.forEach(([n], i) => { const w = (W - 20) / 3, x = 10 + i * w, on = i === this.t; if (on) selBox(c, x + 2, y0, w - 4, 17, 6); else { c.fillStyle = '#6a4628'; c.beginPath(); c.roundRect(x + 2, y0, w - 4, 17, 6); c.fill(); c.save(); c.setLineDash([3, 2]); c.strokeStyle = 'rgba(255,220,160,.5)'; c.beginPath(); c.roundRect(x + 4, y0 + 2, w - 8, 13, 4); c.stroke(); c.restore(); } (on ? dark : label)(c, n, x + w / 2, y0 + 4.5, 7.5, on ? SELINK : '#f0dcb8', 'center', 800); });
    if (!L.length) label(c, 'Diese Tasche ist leer.', W / 2, y0 + 50, 8.5, COL.dim, 'center', 500);
    const V = this.vis(); L.forEach((k, i) => { if (i < this.top || i >= this.top + V) return; const y = y0 + 26 + (i - this.top) * 22, on = i === this.i; if (on) { selBox(c, 10, y, W - 20, 19, 6); pointer(c, 3, y + 9.5, '#fff0b0'); } else panel(c, 10, y, W - 20, 19, { r: 6, line: 'rgba(255,220,160,.25)', top: 'rgba(58,40,26,.95)', bot: 'rgba(38,26,16,.95)' }); drawIcon(c, k, 13, y + 1.5, 16); (on ? dark : label)(c, ITEMS[k].n, 31, y + 5, 9, on ? SELINK : COL.ink, 'left', on ? 800 : 700); if (!ITEMS[k].key) (on ? dark : label)(c, '×' + b[k], W - 18, y + 5.5, 8, on ? '#5a4210' : COL.gold, 'right', 800); else if (k === 'epteiler') label(c, this.G.state.flags.epOff ? 'AUS' : 'AN', W - 18, y + 5.5, 8, this.G.state.flags.epOff ? COL.dim : COL.green, 'right', 800); });
    if (this.top > 0) label(c, '▲', W / 2, y0 + 18.5, 7, COL.gold, 'center', 800); if (this.top + V < L.length) label(c, '▼ ' + (L.length - this.top - V) + ' weitere', W / 2, y0 + 26 + V * 22 - 1, 7, COL.gold, 'center', 800);
    const k = L[this.i];
    if (k) { c.font = font(8, 500); const ls = wrap(c, ITEMS[k].d, W - 40); panel(c, 10, E.LH - 26 - ls.length * 10.5 - 10, W - 20, ls.length * 10.5 + 10, { line: 'rgba(88,216,232,.5)' }); ls.forEach((l, j) => label(c, l, 20, E.LH - 31 - ls.length * 10.5 + j * 10.5, 8, COL.dim, 'left', 500)); }
    c.globalAlpha = 1;
  }
}
// ---------------------------------------------------------------- Karte der Lindenmark
const NODES = [['lindenhain', 58, 208, 'Dein Heimatdorf unter den alten Linden.'], ['lindenpfad', 72, 162, 'Waldweg mit Hüterstation. Hohes Gras, Dornbüsche, ein alter Schrein.'], ['erlenpass', 100, 112, 'Steiler Bergweg über den Grat.'], ['erlenforst', 114, 92, 'Dichter Wald zwischen Pass und Stadt. Der Weg windet sich um stille Lichtungen.'], ['erlenfurt', 128, 72, 'Stadt am Fluss: Gilde, Helix und die Freien unter einem Dach.'], ['aussenposten', 132, 34, 'Helix-Gelände mit der Ätherpumpe.'], ['kuestenweg', 160, 70, 'Küstenstraße zwischen Klippe und Brandung.'], ['salzwacht', 190, 60, 'Hafenstadt mit Leuchtturm. Davor liegt die Gezeiteninsel.'], ['see', 214, 110, 'Offene See mit Riff und Wrack.'], ['plattform', 218, 160, 'Großpumpe 7 auf Stelzen.'], ['hohlweg', 54, 232, 'Schlucht südlich von Lindenhain. Felsbrocken versperren Abzweige.'], ['glutheim', 80, 236, 'Bergstadt am Fuß des Glutbergs.'], ['zentrale', 110, 232, 'Die Helix-Zentrale an der Flanke des Glutbergs.'], ['nebelmoor', 150, 188, 'Moor im Südosten. Nebel, Irrlichter und Wege, die sich verlaufen.'], ['torfstedt', 178, 184, 'Dorf am Moorrand mit Laden, Gasthof und der Nebelhalle.'], ['schlucht', 150, 220, 'Kristallschlucht unter dem Moor. Am Ende ruht der Moorahn.']];
const rootMap = id => { let m = MAPS[id], n = id; while (m?.back) { n = m.back.to; m = MAPS[n]; } return n; };
const NODES_YS = [['fjordholm', 120, 216, 'Hafenstadt am Fjord. Hier legt die Fähre aus Salzwacht an.'], ['firnweg', 122, 186, 'Verschneiter Weg nach Norden. Hohes Gras unter dem Schnee.'], ['firnpass', 108, 156, 'Pass mit blankem Eisfeld. Nur mit Schlitten.'], ['glimmvik', 92, 128, 'Die Stadt der tausend Lampen am Fuß des Berges.'], ['stollen', 100, 100, 'Dunkler Stollen durch den Berg. Hier stand das Große Horn.'], ['reusvik', 126, 80, 'Fischerdorf am Spiegelsee. An den Eislöchern beißt es.'], ['ewigeis', 134, 52, 'Eis, das nie getaut hat. Mittendrin die Harschhalle.'], ['hochwacht', 152, 34, 'Kloster über dem Ewigen Eis. Hier liegt die Urschrift des Lieds.'], ['gipfelsteig', 176, 26, 'Steiler Steig in Kehren. Auf halber Höhe die Nordlichthalle.'], ['kratersee', 200, 14, 'Der Gipfel von Ysmar. Lager der Wachenden – und darunter die Schlafstätte.']];
const NODES_SO = [['safrana', 120, 214, 'Hafenstadt aus Sandstein. Hier ist seit hundert Jahren Mittag.'], ['duenenweg', 122, 180, 'Trockenes Gras, eine kleine Oase, Mythen der Wüste.'], ['karawanenstrasse', 112, 140, 'Sechs Stunden ohne Schatten. Nur mit Wasserschlauch, von Brunnen zu Brunnen.'], ['qasr', 100, 104, 'Stadt der Zisternen. Hier läuten die Glöckner.'], ['sonnenstrasse', 108, 76, 'Der Weg, den Solvane jeden Tag ging. Ruinen und Wegschreine.'], ['mirabad', 124, 52, 'Stadt der tausend Spiegel. Hier läutet niemand.'], ['schattenschlucht', 146, 34, 'Der einzige Schatten von Solmere. Vorsicht, Luftspiegelungen.'], ['salzpfanne', 172, 30, 'Ein Tagesmarsch, zwei Brunnen. Nur mit Schattentuch.'], ['tamrit', 198, 40, 'Stadt der Salzsieder. Ihr Archiv vergisst nichts – fast nichts.'], ['glockensteig', 216, 62, 'Der Fels der Glöckner. Hier schweigt es nie.'], ['sonnentreppe', 214, 88, 'Vierhundert Stufen. Lastträger, Pilger, Stufenschreine.'], ['hochrast', 200, 112, 'Pilgerstation unter dem Zenit. Hier setzt jeder ab.'], ['lichttreppe', 180, 132, 'Die letzten Stufen. Nur mit Rußglas.'], ['tempelhof', 160, 150, 'Der Abendgarten und der versiegelte Sonnentempel.']];
class MapScr extends Screen {
  constructor(G, res) { super(res); this.G = G; this.here = rootMap(G.state.map); this.ys = MAPS[this.here]?.welt === 2; this.so = MAPS[this.here]?.welt === 3; this.i = Math.max(0, this.N.findIndex(n => n[0] === this.here)); }
  get N() { return this.so ? NODES_SO : this.ys ? NODES_YS : NODES; }
  flip() { const f = this.G.state.flags; if (!f.ysmar) return; const n = f.solmere ? 3 : 2, p = ((this.so ? 2 : this.ys ? 1 : 0) + 1) % n; this.ys = p === 1; this.so = p === 2; this.i = Math.max(0, this.N.findIndex(n => n[0] === this.here)); sfx.blip(); }
  update() { const n = this.N.length; if (pressed('select') || (input.tap && this.G.state.flags.ysmar && input.tap.y < this.geo().y + 16 && input.tap.y > this.geo().y - 4)) return this.flip(); if (pressed('up') || pressed('right')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('down') || pressed('left')) { this.i = (this.i + n - 1) % n; sfx.blip(); } if (input.tap) { const g = this.geo(), t = input.tap, r = this.N.findIndex(nd => Math.hypot(t.x - g.x - nd[1] * g.s, t.y - g.y - nd[2] * g.s) < 16); if (r >= 0) { if (r === this.i) return this.fly(); this.i = r; sfx.blip(); return; } } if (pressed('a')) return this.fly(); if (this.back()) this.close(); }
  // Schnellreise: A oder zweites Antippen auf einem Ort, den der Gildenfalke anfliegt
  canFly(id) { const s = this.G.state, W = this.G.world; return s.flags.reise && !W.M.indoor && !W.p.swim && id !== W.id && (s.visited || {})[id] && TRAVEL.some(t => t[0] === id); }
  fly() { const id = this.N[this.i][0], s = this.G.state; if (!this.canFly(id)) { sfx.bump(); toast(!s.flags.reise ? 'Für die Windreise brauchst du die Sturmpfeife.' : !TRAVEL.some(t => t[0] === id) ? 'Diesen Ort fliegt der Falke nicht an.' : !(s.visited || {})[id] ? 'Dort warst du noch nicht.' : id === this.G.world.id ? 'Du bist schon hier.' : 'Nur im Freien und an Land.'); return; } this.G.flyTo = TRAVEL.find(t => t[0] === id); this.close(); }
  geo() { const y = 30 + E.top, h = E.LH - y - 78, s = Math.min((E.LW - 20) / 240, h / 240); return { x: (E.LW - 240 * s) / 2, y, s, h: 240 * s }; }
  drawUI(c) {
    const g = this.geo(), s = this.G.state, vis = s.visited || {}; this.head(c, 'Karte', this.canFly(this.N[this.i][0]) ? 'A: Windreise hierher' : this.so ? 'Solmere' : this.ys ? 'Ysmar' : 'Lindenmark', 'map');
    c.save(); c.translate(g.x, g.y); c.scale(g.s, g.s); c.beginPath(); c.roundRect(0, 0, 240, 240, 8); c.clip();
    if (this.so) { c.fillStyle = '#f0d490'; c.fillRect(0, 0, 240, 240); c.fillStyle = '#e4c078'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse((i * 73) % 240, (i * 41) % 220, 16 + i % 7, 4, 0, 0, 7); c.fill(); }
      c.fillStyle = '#3a8ad8'; c.beginPath(); c.moveTo(0, 240); c.lineTo(0, 228); c.bezierCurveTo(60, 218, 100, 234, 120, 222); c.bezierCurveTo(150, 232, 200, 218, 240, 230); c.lineTo(240, 240); c.fill();
      c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(120, 22, 10, 0, 7); c.fill(); c.fillStyle = '#3a9a8a'; c.beginPath(); c.ellipse(140, 182, 7, 3, 0, 0, 7); c.fill();
      c.strokeStyle = '#a07840'; c.lineWidth = 3; c.setLineDash([]); c.beginPath(); NODES_SO.forEach((n, i) => (i ? c.lineTo(n[1], n[2]) : c.moveTo(n[1], n[2]))); c.stroke();
    } else if (this.ys) { c.fillStyle = '#dce8f4'; c.fillRect(0, 0, 240, 240); c.fillStyle = '#c4d6ea'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 73) % 240, (i * 41) % 240, 9 + i % 5, 0, 7); c.fill(); }
      c.fillStyle = '#3a78c0'; c.beginPath(); c.moveTo(0, 240); c.lineTo(0, 226); c.bezierCurveTo(60, 214, 96, 232, 112, 222); c.lineTo(128, 200); c.lineTo(138, 224); c.bezierCurveTo(170, 236, 200, 216, 240, 228); c.lineTo(240, 240); c.fill();
      for (let i = 0; i < 11; i++) { const x = 20 + i * 20, y = 104 + (i % 3) * 5 - Math.abs(i - 5) * 2; if (i === 4) continue; c.fillStyle = '#7a8498'; c.beginPath(); c.moveTo(x - 14, y + 13); c.lineTo(x, y - 13); c.lineTo(x + 14, y + 13); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 6, y - 2); c.lineTo(x, y - 13); c.lineTo(x + 6, y - 2); c.fill(); }
      c.fillStyle = '#9cd0ec'; c.beginPath(); c.ellipse(126, 70, 26, 9, 0, 0, 7); c.fill(); c.fillStyle = '#bce4f6'; c.beginPath(); c.ellipse(134, 46, 44, 12, -0.15, 0, 7); c.fill();
      c.fillStyle = '#2f6a50'; for (let i = 0; i < 26; i++) { const x = 20 + (i * 53) % 200, y = 150 + (i * 29) % 60; if (Math.abs(x - 118) < 16) continue; c.beginPath(); c.moveTo(x - 4, y + 5); c.lineTo(x, y - 6); c.lineTo(x + 4, y + 5); c.fill(); }
      c.strokeStyle = '#8a7a68'; c.lineWidth = 3; c.setLineDash([]); c.beginPath(); NODES_YS.forEach((n, i) => (i ? c.lineTo(n[1], n[2]) : c.moveTo(n[1], n[2]))); c.stroke();
    } else {
    c.fillStyle = '#3f8a56'; c.fillRect(0, 0, 240, 240); c.fillStyle = '#35784a'; for (let i = 0; i < 70; i++) { c.beginPath(); c.arc((i * 73) % 240, (i * 41) % 240, 9 + i % 5, 0, 7); c.fill(); }
    c.fillStyle = '#8a8e98';
    for (let i = 0; i < 9; i++) { const x = 40 + i * 14, y = 118 - Math.abs(i - 4) * 3; c.beginPath(); c.moveTo(x - 12, y + 12); c.lineTo(x, y - 12); c.lineTo(x + 12, y + 12); c.fill(); c.fillStyle = '#e8ecf4'; c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x, y - 12); c.lineTo(x + 4, y - 4); c.fill(); c.fillStyle = '#8a8e98'; }
    c.fillStyle = '#3a8ad8';
    c.fillRect(196, 0, 44, 240);
    c.fillStyle = '#e8d8a0';
    c.fillRect(190, 0, 6, 240);
    c.strokeStyle = '#4aa8e8';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 66);
    c.bezierCurveTo(60, 50, 110, 96, 196, 78);
    c.stroke();
    c.strokeStyle = '#e8d0a0';
    c.lineWidth = 3;
    c.setLineDash([]);
    c.beginPath();
    this.N.slice(0, 5).forEach((n, i) => (i ? c.lineTo(n[1], n[2]) : c.moveTo(n[1], n[2])));
    c.stroke();
    c.beginPath();
    c.moveTo(128, 72);
    c.lineTo(160, 70);
    c.lineTo(190, 60);
    c.stroke();
    c.beginPath();
    c.moveTo(58, 208);
    c.lineTo(54, 232);
    c.lineTo(80, 236);
    c.lineTo(110, 232);
    c.stroke();
    c.setLineDash([3, 4]);
    c.strokeStyle = '#bfe6ff';
    c.beginPath();
    c.moveTo(190, 60);
    c.lineTo(214, 110);
    c.lineTo(218, 160);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = 'rgba(70,96,84,.85)';
    c.beginPath();
    c.ellipse(158, 196, 34, 26, 0, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(120,170,190,.6)';
    c.beginPath();
    c.ellipse(144, 198, 7, 4, 0, 0, 7);
    c.fill();
    c.beginPath();
    c.ellipse(166, 204, 6, 3.5, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#e8d0a0';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(150, 220);
    c.lineTo(150, 188);
    c.lineTo(178, 184);
    c.stroke();
    }
    c.setLineDash([]); this.N.forEach((n, i) => { const seen = vis[n[0]] || n[0] === this.here, on = i === this.i; c.fillStyle = '#1a1626'; c.beginPath(); c.arc(n[1], n[2], 7, 0, 7); c.fill(); c.fillStyle = seen ? (/hain|furt|wacht|holm|vik/.test(n[0]) ? '#f2c14e' : '#f4f1e8') : '#5a6078'; c.beginPath(); c.arc(n[1], n[2], 5, 0, 7); c.fill(); if (on) { c.strokeStyle = COL.teal; c.lineWidth = 2; c.beginPath(); c.arc(n[1], n[2], 10 + Math.sin(E.t * 5), 0, 7); c.stroke(); } if (n[0] === this.here) { const b = Math.sin(E.t * 6) * 2; c.fillStyle = '#f05a5a'; c.beginPath(); c.moveTo(n[1], n[2] - 8 + b); c.lineTo(n[1] - 5, n[2] - 18 + b); c.lineTo(n[1] + 5, n[2] - 18 + b); c.fill(); } });
    c.restore(); c.lineWidth = 1; if (s.flags.ysmar) { c.fillStyle = 'rgba(10,14,30,.72)'; c.beginPath(); c.roundRect(g.x + 4, g.y + 4, 112, 12, 4); c.fill(); label(c, `SELECT: ${this.ys ? 'Lindenmark' : 'Ysmar'} zeigen`, g.x + 9, g.y + 6.5, 6.5, '#ffffff', 'left', 700); }
    const n = this.N[this.i], seen = vis[n[0]] || n[0] === this.here, y = g.y + g.h + 6;
    panel(c, 10, y, E.LW - 20, 44, { r: 7 });
    label(c, seen ? MAPS[n[0]]?.name || 'Salzwacht' : '???', 20, y + 6, 10, COL.gold, 'left', 700);
    if (n[0] === this.here) label(c, 'Du bist hier', E.LW - 20, y + 7.5, 7, COL.red, 'right', 700);
    c.font = font(7.5, 500);
    wrap(c, seen ? n[3] : 'Noch nicht besucht.', E.LW - 44).slice(0, 2).forEach((l, j) => label(c, l, 20, y + 21 + j * 10, 7.5, COL.dim, 'left', 500));
    c.globalAlpha = 1;
  }
}
// ---------------------------------------------------------------- Sammelbuch
const THUMB = new Map();
const thumb = id => { if (!THUMB.has(id)) { const b = new Beast(SPECIES[id]); b.seed = 0.4; const cv = document.createElement('canvas'); cv.width = cv.height = 128; cv.getContext('2d').drawImage(b.render(0.5), 0, 0); THUMB.set(id, cv); } return THUMB.get(id); };
class Dex extends Screen {
  constructor(G, res) { super(res); this.G = G; this.all = Object.keys(SPECIES); this.num = Object.fromEntries(this.all.map((k, i) => [k, i + 1])); this.i = 0; this.live = null; this.f = 0; this.ty = 0; this.so = 0; this.apply(); }
  // Filter (Alle/Gebunden/Nur gesehen/Fehlt noch), Typ und Sortierung (Nummer/Name/Stärke). Unbekannte Arten verraten weder Typ noch Namen.
  apply() { const s = this.G.state, kn = k => s.seen[k] || s.caught[k], F = [() => true, k => s.caught[k], k => kn(k) && !s.caught[k], k => !s.caught[k]][this.f], T = [null, ...Object.keys(TYPES)][this.ty], sum = k => (s.caught[k] ? SPECIES[k].b.reduce((a, b) => a + b, 0) : -1); let L = this.all.filter(k => F(k) && (!T || (kn(k) && SPECIES[k].types.includes(T))));
    if (this.so === 1) L.sort((a, b) => (kn(a) ? SPECIES[a].name : '~').localeCompare(kn(b) ? SPECIES[b].name : '~', 'de') || this.num[a] - this.num[b]);
    if (this.so === 2) L.sort((a, b) => sum(b) - sum(a) || this.num[a] - this.num[b]);
    const cur = this.ids?.[this.i];
    this.ids = L;
    this.i = Math.max(0, L.indexOf(cur));
    }
  chips() { const y = 30 + E.top + 90, w = (E.LW - 20) / 3; return [['Filter', ['Alle', 'Gebunden', 'Nur gesehen', 'Fehlt noch'][this.f]], ['Typ', this.ty ? TYPES[Object.keys(TYPES)[this.ty - 1]].n : 'alle'], ['Sortiert', ['Nummer', 'Name', 'Stärke'][this.so]]].map(([a, b], i) => ({ x: 10 + i * w, y, w, h: 16, a, b })); }
  cycle(i) { if (i === 0) this.f = (this.f + 1) % 4; else if (i === 1) this.ty = (this.ty + 1) % (Object.keys(TYPES).length + 1); else this.so = (this.so + 1) % 3; sfx.blip(); this.apply(); }
  get page() { return Math.floor(this.i / 20); } get pages() { return Math.ceil(this.ids.length / 20); }
  geo() { const y = 30 + E.top + 110, cols = 5, w = (E.LW - 20) / cols; return { y, cols, w, h: Math.min(w, (E.LH - y - 38) / 4) }; }
  update() { const n = this.ids.length, g = this.geo(); if (this.busy) return; if (pressed('select')) return this.cycle(0); if (input.tap) { const t = input.tap, ci = this.chips().findIndex(r => t.x >= r.x && t.x < r.x + r.w && t.y >= r.y - 2 && t.y < r.y + r.h + 2); if (ci >= 0) return this.cycle(ci); } if (!n) { if (this.back()) this.close(); return; } if (pressed('a')) return this.info(); if (pressed('right')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('left')) { this.i = (this.i + n - 1) % n; sfx.blip(); } if (pressed('down')) { this.i = Math.min(n - 1, this.i + g.cols); sfx.blip(); } if (pressed('up')) { this.i = Math.max(0, this.i - g.cols); sfx.blip(); }
    if (input.tap) { const t = input.tap, cx = Math.floor((t.x - 10) / g.w), cy = Math.floor((t.y - g.y) / g.h), r = this.page * 20 + cy * g.cols + cx, py = g.y + 4 * g.h + 2; if (t.y > g.y && cy < 4 && cx >= 0 && cx < g.cols && r < n) { if (this.i === r) return this.info(); this.i = r; sfx.blip(); return; } if (t.y < g.y - 20 && t.y > 30 + E.top) return this.info(); if (t.y >= py - 4 && t.y < py + 22) { this.i = Math.max(0, Math.min(n - 1, (this.page + (t.x > E.LW / 2 ? 1 : this.pages - 1)) % this.pages * 20)); sfx.blip(); return; } } if (this.back()) this.close();
    }
  async info() { const s = this.G.state, id = this.ids[this.i]; if (!id) return; if (!(s.seen[id] || s.caught[id])) { sfx.bump(); return; } this.busy = true; sfx.ok(); await say(dexInfo(id, s)); this.busy = false; }
  drawUI(c) {
    const s = this.G.state, y0 = this.head(c, 'Sammelbuch', `gesehen ${Object.keys(s.seen).length} · gebunden ${Object.keys(s.caught).length} / ${this.all.length}`, 'dex'), g = this.geo(), id = this.ids[this.i], S = SPECIES[id], seen = id && (s.seen[id] || s.caught[id]), got = s.caught[id];
    panel(c, 10, y0, E.LW - 20, 86, { r: 8 });
    if (seen) { if (this.live?.id !== id) this.live = { id, b: new Beast(S) }; c.imageSmoothingEnabled = false; c.drawImage(this.live.b.render(E.t), 8, y0 - 4, 96, 96); c.imageSmoothingEnabled = true; label(c, S.name, 104, y0 + 8, 11, COL.ink, 'left', 800); let px = 104; S.types.forEach(t => { c.font = font(6, 800); const w = Math.max(31, c.measureText(TYPES[t].n).width + 10); c.fillStyle = TYPES[t].c; c.beginPath(); c.roundRect(px, y0 + 24, w, 9, 4.5); c.fill(); c.fillStyle = '#10141f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(TYPES[t].n, px + w / 2, y0 + 28.8); px += w + 3; }); c.font = font(7, 500); wrap(c, got ? S.lore : 'Schließe einen Bund, um mehr zu erfahren.', E.LW - 124).slice(0, 4).forEach((l, j) => label(c, l, 104, y0 + 38 + j * 9.5, 7, COL.dim, 'left', 500)); if (seen) label(c, 'A: Fundort und Entwicklung', E.LW - 18, y0 + 76, 6, COL.teal, 'right', 700); } else { label(c, '???', 104, y0 + 8, 11, COL.dim, 'left', 800); label(c, 'Noch nie gesehen.', 104, y0 + 26, 7.5, COL.dim, 'left', 500); }
    if (id) label(c, 'Nr. ' + String(this.num[id]).padStart(3, '0'), E.LW - 18, y0 + 9, 7, COL.gold, 'right', 700);
    for (const r of this.chips()) { panel(c, r.x + 1.5, r.y, r.w - 3, r.h, { r: 6, line: 'rgba(88,216,232,.55)' }); label(c, r.a, r.x + 7, r.y + 5, 5.5, COL.dim, 'left', 600); label(c, r.b + ' ▸', r.x + r.w - 7, r.y + 4, 7, r.b === 'Alle' || r.b === 'alle' || r.b === 'Nummer' ? COL.ink : COL.gold, 'right', 800); }
    if (!this.ids.length) label(c, 'Keine Einträge für diese Auswahl.', E.LW / 2, g.y + 30, 8, COL.dim, 'center', 600);
    this.ids.slice(this.page * 20, this.page * 20 + 20).forEach((k, n) => { const i = this.page * 20 + n, x = 10 + (n % g.cols) * g.w, y = g.y + Math.floor(n / g.cols) * g.h, on = i === this.i, sn = s.seen[k] || s.caught[k]; panel(c, x + 1.5, y + 1.5, g.w - 3, g.h - 3, { r: 6, line: 'rgba(255,255,255,.12)', top: on ? 'rgba(90,104,170,.98)' : 'rgba(26,32,58,.9)' }); if (on) selFrame(c, x + 1.5, y + 1.5, g.w - 3, g.h - 3, 6); const z = Math.min(g.w, g.h) - 8; if (sn) { c.imageSmoothingEnabled = false; c.globalAlpha = this.k * (s.caught[k] ? 1 : 0.45); c.drawImage(thumb(k), x + (g.w - z) / 2, y + (g.h - z) / 2 - 2, z, z); c.globalAlpha = this.k; c.imageSmoothingEnabled = true; } else label(c, '?', x + g.w / 2, y + g.h / 2 - 7, 12, 'rgba(255,255,255,.2)', 'center', 800); if (s.caught[k]) { c.fillStyle = COL.teal; c.beginPath(); c.arc(x + g.w - 8, y + 8, 2.4, 0, 7); c.fill(); } });
    const py = g.y + 4 * g.h + 4;
    label(c, '◀', 16, py, 9, COL.gold, 'left', 800);
    label(c, '▶', E.LW - 16, py, 9, COL.gold, 'right', 800);
    label(c, `Seite ${this.page + 1} / ${Math.max(1, this.pages)}  ·  ${this.ids.length} Einträge`, E.LW / 2, py + 1, 7.5, COL.ink, 'center', 700);
    c.globalAlpha = 1;
  }
}
// Fundorte und Entwicklungsweg einer Art als Text (Sammelbuch → A)
const COND = c => (!c ? '' : c === 'night' ? ' (nachts)' : c === 'day' ? ' (tags)' : c.startsWith('wx:') ? ` (bei ${{ regen: 'Regen', sturm: 'Sturm', hitze: 'Hitze', nebel: 'Nebel' }[c.slice(3)]})` : c.startsWith('flag:') ? ' (nach dem Abspann)' : '');
const ALT = { wispel: ['glanzgeist', 'bei hoher Bindung (ab 2 Herzen)'], staubwusel: ['filzbrocken', 'bei jedem Wesen außer Flink, Scheu, Klug und Mild'], glutling: ['kohlwicht', 'wenn es dabei einen Schattenstein trägt'], tangling: ['riffwurzel', 'wenn es dabei einen Felsstein trägt'] };
const SPECIAL = { spross: 'Starter von Hüterin Maelis', glimmko: 'Starter von Hüterin Maelis', wellox: 'Starter von Hüterin Maelis', sturmgroll: 'Nach der Hüterprüfung am Außenposten', maregon: 'Nach der Hüterprüfung an der Plattform', ignarok: 'Nach der Hüterprüfung im Hohlweg', moorahn: 'Im Kristallkranz der Kristallschlucht' };
export function dexInfo(id, s) {
  const S = SPECIES[id], got = s.caught[id], where = [];
  for (const [key, L] of Object.entries(WILD)) for (const e of L) if (e[0] === id) { const names = Object.values(MAPS).filter(M => M.wild === key || M.wildWater === key).map(M => (M.route ? `Route ${M.route} ` : '') + M.name + (M.wildWater === key && M.wild !== key ? ', Wasser' : '')); for (const n of names) { const t = n + COND(e[4]) + (e[1] <= 4 ? ' – selten' : ''); if (!where.includes(t)) where.push(t); } }
  if (FISH.some(e => e[0] === id)) where.push('mit der Angel' + COND(FISH.find(e => e[0] === id)[3])); if (SPECIAL[id]) where.unshift(SPECIAL[id]);
  const from = Object.keys(SPECIES).find(k => SPECIES[k].evo?.[0] === id) || Object.keys(ALT).find(k => ALT[k][0] === id), out = [`${S.name}\nKampfrolle: ${roleOf(id)}\n\nFundorte:\n` + (where.length ? where.slice(0, 7).map(w => '• ' + w).join('\n') : from ? '• nur durch Entwicklung' : '• unbekannt')];
  let evo = '';
  if (from) evo += `Entsteht aus ${s.seen[from] || s.caught[from] ? SPECIES[from].name : '???'}${SPECIES[from].evo ? ' ab Level ' + SPECIES[from].evo[1] : ''}${ALT[from]?.[0] === id ? ', ' + ALT[from][1] : ''}.\n`;
  if (S.evo) { const to = S.evo[0], A = ALT[id], nm = k => (s.seen[k] || s.caught[k] ? SPECIES[k].name : 'einer unbekannten Form'); evo += !got ? 'Schließe einen Bund, um den Entwicklungsweg zu erfahren.' : A ? `Entwickelt sich ab Level ${S.evo[1]}: ${A[1]} zu ${nm(A[0])}, sonst zu ${nm(to)}.` : `Entwickelt sich ab Level ${S.evo[1]} zu ${nm(to)}.`; } else if (got) evo += 'Entwickelt sich nicht weiter.';
  if (evo) out.push(`${S.name} – Entwicklung\n\n${evo.trim()}`);
  return out;
}
// ---------------------------------------------------------------- Hüterpass
class Pass extends Screen {
  constructor(G, res) { super(res); this.G = G; this.pg = 0; }
  update() { if (this.back()) return this.close(); if (pressed('a') || pressed('left') || pressed('right') || input.tap) { this.pg ^= 1; sfx.blip(); } }
  // Seite 2: Ordenskasten – je Welt acht Fächer, leere Fächer zeigen nur den Umriss
  orden(c, y0) { const s = this.G.state, f = s.flags, W = E.LW, cw = (W - 28) / 4; let y = y0 + 8;
    const welten = [['Vaelis', [...ARENEN].sort((a, b) => a.n - b.n), true], ['Ysmar', YS_HALLEN, f.ysmar], ['Solmere', SO_HALLEN, f.solmere]];
    for (const [name, L, da] of welten) { const got = L.filter(A => f['orden_' + A.n]).length;
      label(c, name, 14, y, 9, COL.gold, 'left', 800); label(c, da ? `${got} von 8` : 'noch unentdeckt', W - 14, y + 1, 7, COL.dim, 'right', 600); y += 14;
      panel(c, 10, y, W - 20, 70, { r: 8, line: 'rgba(242,193,78,.35)', top: 'rgba(10,34,26,.95)', bot: 'rgba(6,22,18,.95)' });
      for (let i = 0; i < 8; i++) { const A = L[i], on = da && A && f['orden_' + A.n], x = 14 + (i % 4) * cw + cw / 2, yy = y + 14 + (i >> 2) * 33;
        c.fillStyle = on ? A.col : 'rgba(0,0,0,.4)'; c.beginPath(); if (name === 'Ysmar') { c.moveTo(x, yy - 9); c.lineTo(x + 8, yy); c.lineTo(x, yy + 9); c.lineTo(x - 8, yy); } else if (name === 'Solmere') { for (let k = 0; k < 8; k++) { const r = k % 2 ? 5.5 : 9, a = k * Math.PI / 4 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, yy + Math.sin(a) * r); } } else c.arc(x, yy, 8, 0, 7); c.fill();
        if (on) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x - 2.5, yy - 2.5, 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(x, yy, 4, 0, 7); c.stroke(); } else { c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.stroke(); }
        label(c, on ? A.orden.replace(/orden$/, '') : da && A ? '???' : '·', x, yy + 11, 6, on ? COL.ink : COL.dim, 'center', on ? 700 : 500); }
      y += 78; }
    c.globalAlpha = 1; }
  drawUI(c) {
    const s = this.G.state, f = s.flags, W = E.LW, y0 = this.head(c, 'Hüterpass', `◀ ▶ Seite ${this.pg + 1}/2`, 'pass'), sec = Math.floor(s.play || 0);
    if (this.pg) return this.orden(c, y0);
    const g = c.createLinearGradient(0, y0, W, y0 + 110);
    g.addColorStop(0, '#2f7d5a');
    g.addColorStop(1, '#1f4a58');
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(10, y0, W - 20, 110, 10);
    c.fill();
    c.strokeStyle = 'rgba(242,193,78,.8)';
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.07)';
    c.beginPath();
    c.arc(W - 40, y0 + 20, 60, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(8,10,24,.45)';
    c.beginPath();
    c.roundRect(18, y0 + 10, 60, 76, 6);
    c.fill();
    c.imageSmoothingEnabled = false;
    c.drawImage(actor(s.look, 'down', 'idle', 0), 24, y0 + 12, 48, 64);
    c.imageSmoothingEnabled = true;
    label(c, 'HÜTER-GILDE VAELIS', 86, y0 + 10, 6, 'rgba(255,255,255,.7)', 'left', 800);
    label(c, s.name, 86, y0 + 20, 14, COL.ink, 'left', 800);
    label(c, 'aus Lindenhain', 86, y0 + 38, 7, 'rgba(255,255,255,.75)', 'left', 500);
    [['Kronen', s.money], ['Spielzeit', `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}`], ['Gebunden', Object.keys(s.caught).length], ['Gesehen', Object.keys(s.seen).length]].forEach(([k, v], i) => { const x = 86 + (i % 2) * ((W - 106) / 2), y = y0 + 52 + (i >> 1) * 20; label(c, k, x, y, 6, 'rgba(255,255,255,.65)', 'left', 600); label(c, String(v), x, y + 7, 9.5, COL.gold, 'left', 800); });
    label(c, 'Abzeichen', 20, y0 + 93, 6, 'rgba(255,255,255,.65)', 'left', 700);
    [['sturmsiegel', '#58d8e8'], ['helixpass', '#b07ae8'], ['tunnelkarte', '#f06a6a']].forEach(([k, col], i) => { c.fillStyle = s.bag[k] ? col : 'rgba(0,0,0,.35)'; c.beginPath(); const x = 66 + i * 16, y = y0 + 97; c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.fill(); });
    label(c, 'Orden', 122, y0 + 93, 6, 'rgba(255,255,255,.65)', 'left', 700);
    ARENEN.forEach((A, i) => { const x = 148 + (i % 4) * 11, y = y0 + 92 + (i >> 2) * 10; c.fillStyle = s.flags['orden_' + A.n] ? A.col : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); if (s.flags['orden_' + A.n]) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 1.2, y - 1.2, 1.3, 0, 7); c.fill(); } });
    if (s.flags.solmere) { label(c, 'Solmere', 122, y0 + 125, 6, 'rgba(255,255,255,.65)', 'left', 700); for (let i = 0; i < 8; i++) { const A = SO_HALLEN[i], on = A && s.flags['orden_' + A.n], x = 148 + i * 10.5, yy = y0 + 126; c.fillStyle = on ? A.col : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, yy, 4, 0, 7); c.fill(); if (on) { c.fillStyle = '#ffffff'; c.fillRect(x - 1.5, yy - 2, 1.4, 1.4); } } }
    if (s.flags.ysmar) { label(c, 'Ysmar', 122, y0 + 113, 6, 'rgba(255,255,255,.65)', 'left', 700); for (let i = 0; i < 8; i++) { const A = YS_HALLEN[i], on = A && s.flags['orden_' + A.n], x = 148 + i * 10.5, yy = y0 + 114; c.fillStyle = on ? A.col : 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(x, yy - 4.6); c.lineTo(x + 4.2, yy); c.lineTo(x, yy + 4.6); c.lineTo(x - 4.2, yy); c.fill(); if (on) { c.fillStyle = '#ffffff'; c.fillRect(x - 1.5, yy - 2, 1.4, 1.4); } } }
    let y = y0 + (s.flags.ysmar ? 128 : 120); label(c, 'Ruf in Vaelis', 12, y, 8.5, COL.gold, 'left', 800); y += 14;
    Object.entries(REP).forEach(([k, n], i) => { const v = s.rep[k] || 0, col = ['#6ad88a', '#b07ae8', '#f06a6a'][i], bw = W - 110; label(c, n, 12, y, 7.5, COL.ink, 'left', 600); c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(90, y + 2, bw, 5, 2.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(90 + bw / 2, y, 1, 9); c.fillStyle = col; const d = Math.max(-1, Math.min(1, v / 6)) * bw / 2; c.fillRect(d > 0 ? 90 + bw / 2 : 90 + bw / 2 + d, y + 2, Math.abs(d), 5); label(c, (v > 0 ? '+' : '') + v, W - 12, y, 7.5, col, 'right', 800); y += 14; });
    y += 4; label(c, 'Deine Entscheidungen', 12, y, 8.5, COL.gold, 'left', 800); y += 13;
    const L = [];
    if (f.falke && f.falke !== 'unterwegs') L.push({ gilde: 'Den Jungfalken der Gilde anvertraut.', helix: 'Den Jungfalken an Helix verkauft.', frei: 'Den Jungfalken gepflegt und freigelassen.' }[f.falke]);
    if (f.pass) L.push({ gilde: 'Den Pass mit Gildenseilen geräumt.', helix: 'Den Pass gesprengt.', frei: 'Den Schmugglerpfad der Freien genommen.' }[f.pass]);
    if (f.pumpe) L.push({ aus: 'Die Ätherpumpe abgeschaltet.', drossel: 'Die Ätherpumpe gedrosselt.', kaputt: 'Die Ätherpumpe zerstört.' }[f.pumpe]);
    if (!L.length) L.push('Noch keine. Vaelis wartet.');
    L.forEach(t => { c.fillStyle = COL.teal; c.fillRect(13, y + 3, 3, 3); label(c, t, 21, y, 7.5, COL.ink, 'left', 500); y += 11; });
    c.globalAlpha = 1;
  }
}
// ---------------------------------------------------------------- Speichern: Übersicht mit Rückfrage
class SaveScr extends Screen {
  constructor(G, res) { super(res); this.G = G; this.i = 0; this.done = 0; }
  box() { const W = E.LW, w = Math.min(W - 24, 220), x = (W - w) / 2, y = Math.max(40 + E.top, E.LH / 2 - 100); return { x, y, w, h: 150, bw: (w - 30) / 2, by: y + 116 }; }
  save() { this.G.autosave(); sfx.get(); this.done = 1; setTimeout(() => { if (this.done) { this.done = 0; pop(this); this.res(true); } }, 900); }
  update() { if (this.done) return; const B = this.box();
    if (pressed('left') || pressed('right')) { this.i ^= 1; sfx.blip(); }
    if (input.tap) { const t = input.tap; if (t.y > B.by && t.y < B.by + 24 && t.x > B.x && t.x < B.x + B.w) { this.i = t.x < B.x + B.w / 2 ? 0 : 1; return this.i ? this.close() : this.save(); } if (t.y > E.LH - 22) return this.close(); }
    if (pressed('a')) return this.i ? this.close() : this.save(); if (pressed('b') || pressed('menu')) this.close(); }
  drawUI(c) { const s = this.G.state, f = s.flags, W = E.LW, k = this.k, B = this.box(), sec = Math.floor(s.play || 0);
    c.globalAlpha = k; c.fillStyle = 'rgba(8,10,24,.72)'; c.fillRect(0, 0, W, E.LH);
    panel(c, B.x, B.y + (1 - k) * 12, B.w, B.h, { line: 'rgba(242,193,78,.8)' }); label(c, this.done ? 'Gespeichert!' : 'Spielstand sichern?', W / 2, B.y + 9, 10.5, COL.gold, 'center', 800);
    const ort = MAPS[rootMap(s.map)] || {}, orden = Object.keys(f).filter(q => /^orden_\d+$/.test(q) && f[q]).length;
    [['Hüter', s.name], ['Ort', (ort.route ? 'Route ' + ort.route + ' · ' : '') + (ort.name || '–')], ['Orden', orden + ' von 24'], ['Sammelbuch', Object.keys(s.caught).length + ' gebunden'], ['Spielzeit', `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')} Std.`]].forEach(([a, b], i) => { const y = B.y + 30 + i * 16; label(c, a, B.x + 14, y, 8, COL.dim, 'left', 600); label(c, String(b), B.x + B.w - 14, y, 8.5, COL.ink, 'right', 700); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(B.x + 12, y + 12, B.w - 24, 1); });
    if (!this.done) ['Ja', 'Nein'].forEach((t, i) => { const x = B.x + 10 + i * (B.bw + 10), on = i === this.i; if (on) selBox(c, x, B.by, B.bw, 22, 7); else panel(c, x, B.by, B.bw, 22, { r: 7 }); (on ? dark : label)(c, t, x + B.bw / 2, B.by + 6, 9.5, on ? SELINK : COL.ink, 'center', 800); });
    else label(c, 'Dein Abenteuer ist gesichert.', W / 2, B.by + 6, 8.5, COL.green, 'center', 700);
    c.globalAlpha = 1; }
}
// ---------------------------------------------------------------- Optionen: Schalter mit ◀ ▶, bleibt offen
class Opt extends Screen {
  constructor(G, res) { super(res); this.G = G; this.i = G.optI || 0; const f = G.state.flags;
    this.rows = [
      { n: 'Anspruch', v: () => (f.leicht ? 'Entspannt' : 'Fordernd'), set: () => (f.leicht = !f.leicht), d: 'Fordernd: Gegner wachsen mit deinem Team mit, Hallenmeister tragen Items, denken jeden Zug durch und erlauben nur 3 Items. Entspannt: wie früher.' },
      { n: 'Kampftempo', v: () => (f.fast ? 'Schnell' : 'Normal'), set: () => (f.fast = !f.fast), d: 'Schnell: Kampftexte laufen zügig und blättern von selbst weiter.' },
      { n: 'Musik', v: () => (music.on ? 'An' : 'Aus'), set: () => music.toggle(), d: 'Musik an- oder ausschalten.' },
      { n: 'Steuerung', v: () => (E.joy ? 'Joystick' : 'Steuerkreuz'), set: () => { E.joy = !E.joy; try { localStorage.setItem('mythara-ctl', E.joy ? 'joy' : 'pad'); } catch { } }, d: 'Joystick: weit nach außen drücken = rennen. Steuerkreuz: B halten = rennen.' },
      { n: 'Minikarte', v: () => (f.miniAus ? 'Aus' : 'An'), set: () => (f.miniAus = !f.miniAus), d: 'Die kleine Karte oben rechts mit dem Wegweiser zum Ziel.' },
      { n: 'Spielhilfe', act: 'hilfe', d: 'Kurz erklärt: Fangen, Typen, Wesen, Bindung, Entwicklung, Wetter, Arenen.' },
      { n: 'Mit Freunden: Tausch und Kampf', act: 'freunde', d: 'Mythen per Code verschicken und empfangen oder gegen das Team eines Freundes antreten – ganz ohne Internet-Konto.' },
      { n: 'Spielstand-Code kopieren', act: 'kopie', d: 'Sichert deinen Spielstand als Text – zum Aufbewahren oder für ein anderes Gerät.' },
      { n: 'Spielstand-Code laden', act: 'laden', d: 'Ersetzt den Spielstand auf diesem Gerät durch einen gesicherten Code.' }]; }
  go() { const r = this.rows[this.i]; this.G.optI = this.i; if (r.act) { sfx.ok(); pop(this); return this.res(r.act); } r.set(); sfx.ok(); }
  update() { const n = this.rows.length, y0 = 34 + E.top;
    if (pressed('down')) { this.i = (this.i + 1) % n; sfx.blip(); } if (pressed('up')) { this.i = (this.i + n - 1) % n; sfx.blip(); }
    if (input.tap) { const r = Math.floor((input.tap.y - y0) / 24); if (r >= 0 && r < n) { this.i = r; return this.go(); } }
    if (pressed('a') || ((pressed('left') || pressed('right')) && !this.rows[this.i].act)) return this.go(); if (this.back()) { this.G.optI = this.i; this.close(null); } }
  drawUI(c) { const W = E.LW, y0 = this.head(c, 'Optionen', '◀ ▶ umschalten') + 4;
    this.rows.forEach((r, i) => { const y = y0 + i * 24 + (1 - this.k) * (4 + i), on = i === this.i; if (on) { selBox(c, 10, y, W - 20, 21, 6); pointer(c, 3, y + 10.5, '#fff0b0'); } else panel(c, 10, y, W - 20, 21, { r: 6, line: 'rgba(255,255,255,.16)', top: 'rgba(30,36,64,.95)' });
      (on ? dark : label)(c, r.n, 18, y + 6, 8.5, on ? SELINK : COL.ink, 'left', on ? 800 : 700);
      if (r.v) (on ? dark : label)(c, (on ? '◀ ' : '') + r.v() + (on ? ' ▶' : ''), W - 18, y + 6.5, 8, on ? '#5a4210' : COL.gold, 'right', 800); else (on ? dark : label)(c, '›', W - 18, y + 5, 10, on ? '#5a4210' : COL.dim, 'right', 800); });
    const r = this.rows[this.i]; c.font = font(8, 500); const ls = wrap(c, r.d, W - 40), py = Math.max(y0 + this.rows.length * 24 + 4, E.LH - 26 - ls.length * 10.5 - 10); panel(c, 10, py, W - 20, ls.length * 10.5 + 10, { line: 'rgba(88,216,232,.5)' }); ls.forEach((l, j) => label(c, l, 20, py + 5 + j * 10.5, 8, COL.dim, 'left', 500));
    c.globalAlpha = 1; }
}
const open = (C, G) => new Promise(res => push(new C(G, res)));
export async function mainMenu(G) {
  for (;;) {
    const c = await open(Main, G); if (!c || c === 'exit') return;
    if (c === 'team') { if (G.state.team.length) await teamScreen(G); else await say('Du hast noch keine Mythe.'); }
    if (c === 'bag') { await open(Bag, G); if (G.fishNow) return; } if (c === 'map') { await open(MapScr, G); if (G.flyTo) return; continue; } if (c === 'map') await open(MapScr, G);
    if (c === 'dex') await open(Dex, G);
    if (c === 'pass') await open(Pass, G);
    if (c === 'save') await open(SaveScr, G);
    if (c === 'opt') for (;;) { const o = await open(Opt, G); if (!o) break;
      if (o === 'hilfe') await say(HILFE); if (o === 'freunde') await friends(G);
      if (o === 'kopie') { G.autosave(); const code = exportCode(G.state); let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch { } if (ok) toast('Code in die Zwischenablage kopiert'); else window.prompt('Code markieren und kopieren:', code); }
      if (o === 'laden') { const code = window.prompt('Spielstand-Code einfügen:'); if (code) { if (importCode(code)) { location.reload(); return; } sfx.bump(); toast('Dieser Code ist ungültig.'); } } }
  }
}
// SELECT: Hüterkompass – Schnellzugriff
export async function doFly(G) { const t = G.flyTo; if (!t) return; G.flyTo = null; const W = G.world, s = G.state; W.p.ride = false; s.riding = false; sfx.cry(760); sfx.whoosh(); await W.warp(t[0], t[1], t[2], 'down'); toast(`Gelandet in ${t[3]}`); }
export async function gadget(G) {
  const s = G.state, W = G.world, q = G.goal(), t = s.time, tag = t < 5.5 ? 'Nacht' : t < 9 ? 'Morgen' : t < 17.5 ? 'Tag' : t < 20 ? 'Abend' : 'Nacht', can = s.flags.reiten && !W.M.indoor && !W.p.swim, fly = s.flags.reise && !W.M.indoor && !W.p.swim;
  const items = [{ k: 'ride', label: W.p.ride ? 'Absteigen' : 'Windläufer rufen', off: !can, desc: can ? 'Böe trägt dich schneller durchs Land. Auch mit B.' : s.flags.reiten ? 'Hier kannst du nicht reiten.' : 'Dafür brauchst du die Windpfeife.' }];
  if (s.flags.reise) items.push({ k: 'fly', label: 'Windreise', off: !fly, desc: fly ? 'Ein Gildenfalke trägt dich zu einem Ort, den du schon besucht hast.' : 'Nur im Freien und an Land.' });
  if (s.team.length) items.push({ k: 'feld', label: '★ Feldkräfte', desc: 'Je nach Typ können deine Mythen in der Welt helfen: Wetter rufen, Mythen anlocken, Fundstücke aufspüren …' });
  if (s.flags.lagerfeuer) { const ok = !W.M.indoor && W.M.welt === 2 && !W.p.swim, rest = (s.rastAb || 0) - (s.steps || 0); items.push({ k: 'rast', label: 'Lagerfeuer', off: !ok || rest > 0, desc: !ok ? 'Nur draußen im Schnee von Ysmar.' : rest > 0 ? `Das Holz ist verbraucht – noch etwa ${rest} Schritte.` : 'Rasten: Dein Team erholt sich, und du kannst bis zur Nacht oder zum Morgen warten.' }); }
  items.push({ k: 'map', label: 'Karte', desc: 'Wo bin ich?' }, { k: 'goal', label: 'Aktuelles Ziel', desc: q ? `${q.t}: ${q.d}` : 'Kein Ziel.' }, { k: 'save', label: 'Schnell speichern', desc: 'Sichert deinen Spielstand sofort.' }, { k: 'x', label: 'Schließen' });
  const c = await choose(items, { title: `Hüterkompass · ${tag}`, cancel: true, w: 170 }), k = c === null ? 'x' : items[c].k;
  if (k === 'feld') return feldMenu(G);
  if (k === 'rast') return rast(G);
  if (k === 'ride') return W.toggleRide();
  if (k === 'map') { await open(MapScr, G); return doFly(G); } if (k === 'goal' && q) return say(`${q.t}\n${q.d}`);
  if (k === 'save') { G.autosave(); sfx.ok(); toast('Gespeichert'); }
  if (k === 'fly') { const L = TRAVEL.filter(([id]) => (s.visited || {})[id] && id !== W.id); if (!L.length) return say('Du kennst noch keinen anderen Ort, zu dem ein Falke dich tragen könnte.'); const d = await choose([...L.map(([, , , n]) => ({ label: n })), { label: 'Doch nicht' }], { title: 'Wohin?', cancel: true, w: 150 }); if (d === null || d === L.length) return; W.p.ride = false; s.riding = false; sfx.cry(760); sfx.whoosh(); await W.warp(L[d][0], L[d][1], L[d][2], 'down'); toast(`Gelandet in ${L[d][3]}`); }
}
