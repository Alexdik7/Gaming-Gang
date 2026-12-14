// Oberwelt: Bewegung (Gehen/Rennen/Reiten), Kamera, tiefensortierte Objekte, Licht & Tageszeit, Partikel, Feldkräfte
import { bereit } from './rueck.js';
import { FISH } from '../data/data.js';
import { mkMon } from '../data/mon.js';
import { rollWx, drawWx } from './wx.js';
import { E, input, pressed, tween, wait, easeOut, sfx, hash, rnd, fadeTo, top } from '../engine.js';
import { paintGround, obj as obj0, waterFrame, snowy, dry, T } from '../art/tiles.js';
import { house, stilVon } from '../art/haus.js';
import { schmuck } from '../art/halle.js';
import { details, kanten } from '../art/boden.js';
import { stube } from '../art/stube.js';
let SNOW = false, SAND = false; const obj = (n, v) => (n === 'well' ? obj0('well', v) : SAND ? (n === 'tree' ? obj0('palm', v) : n === 'pine' ? obj0('cactus', v) : 'bush tall'.includes(n) ? dry(obj0(n, v)) : obj0(n, v)) : SNOW && 'tree pine bush rock fence tall sign lamp stump crate'.includes(n) ? snowy(obj0(n, v), n === 'tall' ? 1 : 3) : obj0(n, v)); // Ysmar: verschneite Fassungen
import { actor, mount, critter } from '../art/actors.js';
import { MAPS } from './maps.js';
import { drawMini, mini } from './weg.js';
import { say, drawHud, drawControls, hud, banner, toast, label, panel, COL } from '../ui/ui.js';

const DX = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const SOLID = 'TPbrfX~WO ', SIZE = { stall: [2, 1], table: [2, 1], machine: [2, 1], shrine: [2, 1], bed: [1, 2] };
const GC = new Map();

export class World {
  constructor(G) { this.G = G; this.parts = []; this.busy = false; this.cam = { x: 0, y: 0 }; }
  get s() { return this.G.state; }
  load(id, x, y, dir = 'down') {
    const M = MAPS[id], s = this.s; this.id = id; this.M = M; s.map = id;
    this.rows = M.rows.map((r, yy) => [...r].map((c, xx) => ((c === 'b' && s.flags[`cut:${id}:${xx},${yy}`]) || (c === 'r' && s.flags[`brk:${id}:${xx},${yy}`]) ? (M.terr && c === 'r' ? '=' : '.') : c)));
    this.w = this.rows[0].length; this.h = this.rows.length;
    this.KS = M.kanten ? new Set(M.kanten.map(k => k[0] + ',' + k[1])) : null;
    if (!GC.has(id)) { const g = paintGround(M.rows, M.seed || 1, !!M.indoor, M.terr); if (M.indoor && /arena|halle\d/.test(id)) schmuck(g.base, M.rows, id, Object.values(MAPS).flatMap(m => m.houses || []).find(h => h.to === id)?.roof || '#c8a850'); else if (M.indoor) stube(g.base, M, id); if (!M.indoor && !M.sea) details(g.base, M, M.seed || 1); if (M.kanten) kanten(g.base, M); GC.set(id, g); } this.ground = GC.get(id);
    this.p = { x, y, px: x * T, py: y * T, dir, moving: false, k: 0, fx: x, fy: y, ph: 0, jump: 0, ride: !M.indoor && !!s.riding };
    this.npcs = (M.npcs || []).filter(n => !n.show || n.show(s)).map(n => ({ ...n, px: n.x * T, py: n.y * T, ox: n.x, oy: n.y, moving: false, k: 0, ph: 0, wt: rnd(1, 4) }));
    this.items = (M.items || []).filter(i => !s.flags[i.id] && (!i.show || i.show(s)));
    this.things = (M.things || []).filter(t => !t.show || t.show(s)).map(t => ({ ...t, w: (SIZE[t.t] || [1, 1])[0], hh: (SIZE[t.t] || [1, 1])[1] }));
    SNOW = !!M.snow; SAND = !!M.sand; this.houses = (M.houses || []).map((b0, i) => { const b = { ...b0, style: stilVon(b0, M, i, id), v: b0.v ?? i + id.length }; return { ...b, art: M.snow ? { ...house(b), img: snowy(house(b).img, 4) } : house(b) }; });
    this.p.swim = this.ch(x, y) === '~'; if (this.p.swim) this.p.ride = false;
    this.parts = []; this.centerCam(true);
    if (!M.indoor && !this.quiet) banner(M.name, M.sub, M.route ? 'ROUTE ' + M.route : null);
    rollWx(this.s, id, this.M.indoor); this.G.onMap?.(id);
  }
  ch(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? ' ' : this.rows[y][x]; }
  houseAt(x, y) { return this.houses.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); }
  thingAt(x, y) { return this.things.find(t => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.hh); }
  npcAt(x, y) { return this.npcs.find(n => (n.x === x && n.y === y) || (n.moving && n.tx === x && n.ty === y)); }
  kante(x, y) { return !!this.KS && this.KS.has(x + ',' + y); }
  solid(x, y, forNpc) {
    if (forNpc && this.kante(x, y)) return true;
    const c = this.ch(x, y); if (SOLID.includes(c) && !(c === '~' && !forNpc && this.p.swim)) return true;
    if (this.houseAt(x, y) || this.thingAt(x, y) || this.npcAt(x, y) || this.items.some(i => i.x === x && i.y === y)) return true;
    if (forNpc && ((this.p.x === x && this.p.y === y) || (this.p.fx === x && this.p.fy === y) || c === 'm' || c === '=')) return true;
    return false;
  }
  // ---------------------------------------------------------------- Ablauf
  update(dt) {
    const s = this.s, p = this.p; s.time = (s.time + dt / 30) % 24; if (this.M.welt === 3 && !s.flags.so_nacht) s.time = 12.5; // Solmere: die Sonne steht still s.play = (s.play || 0) + dt;
    for (const q of this.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; q.l -= dt; } this.parts = this.parts.filter(q => q.l > 0);
    this.ambient(dt); this.updNpcs(dt);
    if (p.moving) {
      const dur = p.hop ? 0.34 : p.slide ? 0.085 : p.ride ? 0.105 : p.run ? 0.15 : 0.23; p.k += dt / dur; if (p.hop) p.jump = Math.sin(Math.min(1, p.k) * Math.PI) * 8; p.ph = Math.floor(p.k * 2 + p.steps * 2) % 4;
      const k = Math.min(1, p.k); p.px = (p.x + (p.fx - p.x) * k) * T; p.py = (p.y + (p.fy - p.y) * k) * T;
      if (k >= 1) { p.x = p.fx; p.y = p.fy; p.moving = false; p.steps++; if (p.hop) { p.hop = false; p.jump = 0; sfx.bump(); for (let i = 0; i < 5; i++) this.parts.push({ x: p.x * T + rnd(3, 13), y: p.y * T + 14, vx: rnd(-22, 22), vy: -rnd(8, 22), l: 0.3, ml: 0.3, c: '#e8e4d0', z: 2 }); } this.arrive(); }
    } else if (!this.busy && top() === this) this.control();
    this.centerCam(false, dt); this.hint();
  }
  control() {
    const p = this.p, s = this.s;
    if (pressed('menu')) return this.G.menu?.();
    if (pressed('select')) return this.G.gadget?.();
    if (input.tap && mini.rect) { const t = input.tap, r = mini.rect; if (t.x > r.x && t.x < r.x + r.w && t.y > r.y && t.y < r.y + r.h) { this.s.flags.miniAus = !this.s.flags.miniAus; sfx.get?.(); } }
    if (input.tap && hud.qRect) { const t = input.tap, r = hud.qRect; if (t.x > r.x && t.x < r.x + (hud.qT > 0 ? 136 : r.w) && t.y > r.y && t.y < r.y + (hud.qT > 0 ? 50 : r.h)) hud.qT = hud.qT > 0.4 ? 0.35 : 6; }
    if (pressed('a')) return this.interact();
    if (pressed('b') && !this.M.indoor && s.flags.reiten && !input.stick && !p.swim) return this.toggleRide();
    const d = ['up', 'down', 'left', 'right'].find(k => input.held[k]); if (!d) { p.run = false; p.steps = 0; return; }
    p.dir = d; const [dx, dy] = DX[d], nx = p.x + dx, ny = p.y + dy;
    const b = this.houseAt(nx, ny); if (b && d === 'up' && nx === b.x + b.door && ny === b.y + b.h - 1) { if (b.need && !s.flags[b.need]) { this.deny(b.deny); return; } if (b.gate && !b.gate(s)) { this.deny(typeof b.gateDeny === 'function' ? b.gateDeny(s) : b.gateDeny); return; } return this.enter(b); }
    const ex = (this.M.exits || []).find(e => ny >= e.y && ny < e.y + (e.h || 1) && nx >= e.x && nx < e.x + (e.w || 1)); if (ex && (!ex.to || (ex.need && !s.flags[ex.need]))) { this.deny(ex.deny); return; }
    if (ex?.gate && !ex.gate(s)) { this.deny(ex.gateDeny); return; }
    if (this.M.glatt && !this.M.indoor && this.ch(nx, ny) === 'e' && !s.flags.schlitten) { this.deny('Blankes Eis, glatt wie Glas. Ohne Schlitten rutschst du hier nur aus.'); return; }
    // Sprungkante: nur von oben nach unten, die Figur landet zwei Felder weiter
    if (this.kante(nx, ny)) { if (d === 'down' && !this.solid(nx, ny) && !this.solid(nx, ny + 1) && !this.kante(nx, ny + 1)) { p.run = false; p.ox = p.x; p.oy = p.y; p.fx = nx; p.fy = ny + 1; p.k = 0; p.moving = true; p.hop = true; p.steps ||= 0; sfx.step(); return; } if (!this.bumpT || E.t - this.bumpT > 0.4) { this.bumpT = E.t; sfx.bump(); } p.ph = 0; return; }
    if (this.solid(nx, ny)) { if (!this.bumpT || E.t - this.bumpT > 0.4) { this.bumpT = E.t; sfx.bump(); } p.ph = 0; return; }
    p.run = !p.ride && !!(input.held.b || input.run); p.ox = p.x; p.oy = p.y; p.fx = nx; p.fy = ny; p.k = 0; p.moving = true; p.steps ||= 0;
    if (p.run || p.ride) for (let i = 0; i < 2; i++) this.parts.push({ x: p.px + 8 + rnd(-3, 3), y: p.py + 14, vx: -dx * 20 + rnd(-8, 8), vy: -dy * 20 - rnd(4, 14), l: 0.35, ml: 0.35, c: this.ch(p.x, p.y) === '=' ? '#d9c39a' : '#bfe6a8', z: 2 });
    if ((p.steps + 1) % 2 === 0) sfx.step();
  }
  async deny(text) { if (this.busy) return; this.busy = true; if (text) await say(text); this.busy = false; }
  async arrive() {
    const p = this.p, c = this.ch(p.x, p.y), M = this.M;
    if (c === 'm' && M.back) return this.warp(M.back.to, M.back.x, M.back.y, 'down');
    // Dünnes Eis (M.duenn, Kachel 'd'): bricht hinter der Figur zu einem Loch 'O'. Erst wenn alles gebrochen ist, gilt die Halle als gelöst.
    if (M.duenn && !M.duenn.fest(this.s) && this.ch(p.ox, p.oy) === 'd' && (p.ox !== p.x || p.oy !== p.y)) { this.rows[p.oy][p.ox] = 'O'; sfx.bump(); for (let i = 0; i < 7; i++) this.parts.push({ x: p.ox * T + rnd(2, 14), y: p.oy * T + rnd(4, 12), vx: rnd(-30, 30), vy: rnd(-55, -20), g: 170, l: 0.45, ml: 0.45, c: i % 2 ? '#ffffff' : '#bfe6ff', z: 2 });
      const frei = () => { this.rows = M.rows.map(r => [...r]); };
      if (!this.rows.some(r => r.includes('d'))) { this.busy = true; frei(); await M.duenn.voll(this.G, this); this.busy = false; }
      else if (c !== 'd') { frei(); sfx.bump(); toast('Eis übrig – alles friert wieder zu'); }
      else if (Object.values(DX).every(([dx, dy]) => this.solid(p.x + dx, p.y + dy))) { this.busy = true; await say('Rundherum nur noch Wasser. Du springst hinein, watest zum Eingang zurück – und hinter dir friert alles wieder zu.'); await fadeTo(1, 0.2); this.load(this.id, M.duenn.start[0], M.duenn.start[1], 'up'); await fadeTo(0, 0.25); this.busy = false; return; } }
    const ex = (M.exits || []).find(e => p.y >= e.y && p.y < e.y + (e.h || 1) && p.x >= e.x && p.x < e.x + (e.w || 1));
    if (ex?.to) return this.warp(ex.to, ex.tx + (ex.h ? 0 : p.x - ex.x), ex.ty + (ex.h ? p.y - ex.y : 0), p.dir);
    // Glatteis (M.glatt): auf Eis rutscht die Figur weiter, bis etwas im Weg ist
    const strom = { 1: 'up', 2: 'down', 3: 'left', 4: 'right' }[c]; if (strom) p.dir = strom; // Strömung: trägt die Figur in Pfeilrichtung
    if ((M.glatt && c === 'e') || strom) { const [dx, dy] = DX[p.dir]; if (!this.solid(p.x + dx, p.y + dy)) { p.fx = p.x + dx; p.fy = p.y + dy; p.k = 0; p.moving = true; p.slide = true; p.run = false; if (!M.indoor) p.ride = false; this.parts.push({ x: p.px + 8 + rnd(-3, 3), y: p.py + 14, vx: -dx * 30 + rnd(-8, 8), vy: -dy * 30 - rnd(2, 10), l: 0.3, ml: 0.3, c: '#ffffff', z: 2 }); return; } if (p.slide) sfx.bump(); }
    p.slide = false;
    if (p.swim && c !== '~') { p.swim = false; sfx.step(); for (let i = 0; i < 8; i++) this.parts.push({ x: p.px + rnd(2, 14), y: p.py + 12, vx: rnd(-30, 30), vy: rnd(-50, -20), g: 160, l: 0.4, ml: 0.4, c: '#bfe6ff', z: 2 }); }
    if (c === '~' && M.wildWater && !((this.s.veil || 0) > (this.s.steps || 0)) && Math.random() < 0.06) { this.busy = true; await this.G.wild?.(M.wildWater); this.busy = false; }
    if (c === ':') { for (let i = 0; i < 3; i++) this.parts.push({ x: p.px + rnd(2, 14), y: p.py + 12, vx: rnd(-20, 20), vy: rnd(-40, -15), g: 90, l: 0.4, ml: 0.4, c: '#8fd870', z: 2 }); if (M.wild && !((this.s.veil || 0) > (this.s.steps || 0)) && Math.random() < (p.ride ? 0.05 : 0.11)) { this.busy = true; await this.G.wild?.(M.wild); this.busy = false; } }
    if (M.wildAll && M.wild && !((this.s.veil || 0) > (this.s.steps || 0)) && Math.random() < M.wildAll) { this.busy = true; await this.G.wild?.(M.wild); this.busy = false; } // Höhlen: Begegnungen auf jedem Schritt
    await M.schritt?.(this.G, this); // Karten mit eigener Schrittlogik (z. B. Flamme tragen in der Wachfeuerhalle)
    this.s.steps = (this.s.steps || 0) + 1; await this.G.onStep?.(this);
  }
  async warp(to, x, y, dir) { this.busy = true; sfx.whoosh(); await fadeTo(1, 0.22); this.load(to, x, y, dir); await fadeTo(0, 0.25); this.busy = false; this.G.autosave?.(); }
  async enter(b) { this.busy = true; this.p.dir = 'up'; sfx.ok(); await this.warp(b.to, b.tx, b.ty, 'up'); }
  // Über einen Tresen hinweg ansprechen: steht hinter der Theke jemand, gilt das Gespräch ihm
  overCounter(x, y, t) { if (t?.t !== 'counter' && t?.t !== 'table') return null; const [dx, dy] = DX[this.p.dir]; return this.npcAt(x + dx, y + dy) || null; }
  front() { const [dx, dy] = DX[this.p.dir]; return [this.p.x + dx, this.p.y + dy]; }
  hint() {
    hud.hint = null; if (this.busy || this.p.moving || top() !== this) return;
    const [x, y] = this.front(), t = this.thingAt(x, y), n = this.npcAt(x, y) || this.overCounter(x, y, t);
    if (n) hud.hint = n.beast ? 'Ansehen' : 'Sprechen'; else if (this.items.some(i => i.x === x && i.y === y)) hud.hint = 'Aufheben'; else if (t?.lager) hud.hint = 'Lager'; else if (t?.beere) hud.hint = (this.s.beeren?.[t.beere] || 0) > (this.s.steps || 0) ? 'Ansehen' : 'Pflücken'; else if (t?.text) hud.hint = 'Lesen';
    else if (this.ch(x, y) === 'b') hud.hint = this.s.flags.schneiden ? 'Schneiden' : 'Ansehen';
    else if (this.ch(x, y) === 'r') hud.hint = this.s.flags.brecher ? 'Zerschlagen' : 'Ansehen';
    else if (this.ch(x, y) === '~' && this.M.fisch && this.ch(this.p.x, this.p.y) === 'e') hud.hint = this.M.tauch && this.s.flags.tauchen ? 'Eisloch' : this.s.flags.eisbohrer ? 'Eisfischen' : 'Ansehen';
    else if (this.ch(x, y) === '~' && !this.p.swim && this.s.flags.schwimmen && !this.solid(x, y, true) ) hud.hint = 'Wellenritt';
  }
  async interact() {
    const [x, y] = this.front(), s = this.s, n = this.npcAt(x, y) || this.overCounter(x, y, this.thingAt(x, y)); this.busy = true; hud.hint = null;
    if (n) { if (!n.beast) n.dir = OPP[this.p.dir]; await this.G.talk(n, this); }
    else if (await this.G.secret?.(this, x, y, this.thingAt(x, y))) { /* Etappe 6: Male und Verstecke */ }
    else { const it = this.items.find(i => i.x === x && i.y === y), t = this.thingAt(x, y);
      if (it) { s.flags[it.id] = true; this.items = this.items.filter(i => i !== it); await this.G.give(it.item, it.n); }
      else if (t?.lager) { const { lager } = await import('../ui/team.js'); await say('Die Lagertruhe der Hüter. Hier ruhen deine Mythen, die gerade nicht im Team sind.'); await lager(this.G); }
      else if (t?.beere) { const { pfluecken } = await import('./beeren.js'); await pfluecken(this.G, t); }
      else if (t?.text) await say(t.text);
      else if (this.ch(x, y) === '~' && this.M.fisch && this.ch(this.p.x, this.p.y) === 'e') { if (this.M.tauch && s.flags.tauchen && await this.M.tauch(this.G, this)) { /* getaucht */ } else if (s.flags.eisbohrer) { this.busy = false; await this.fish(); } else await say('Ein Loch im Eis, frisch gesägt. Darunter zieht etwas Silbernes vorbei. Ohne Eisangel kommst du nicht heran.'); }
      else if (this.ch(x, y) === '~' && !this.p.swim) { if (s.flags.schwimmen) await this.swimStart(x, y); else await say('Das Wasser ist tief und die Strömung stark. Ohne Hilfe kommst du hier nicht weiter.'); }
      else if (this.ch(x, y) === 'r') { if (s.flags.brecher) await this.smash(x, y); else await say('Ein schwerer Felsbrocken. Mit bloßen Händen bewegst du den nicht.'); }
      else if (this.ch(x, y) === 'b') { if (s.flags.schneiden) await this.cut(x, y); else await say('Ein dichter Dornbusch versperrt den Weg. Mit der richtigen Feldkraft ließe er sich zerschneiden.'); }
    }
    this.busy = false;
  }
  // Feldkraft SCHNEIDEN: die eigene Kreatur springt vor, Klingenbogen, Blätterregen
  async cut(x, y) {
    const p = this.p, lead = this.G.lead(), sp = lead ? this.G.species(lead.sp) : { main: '#e8904a', accent: '#fff0c8', name: 'Kreatur' };
    const h = { x: p.px, y: p.py, sp, ph: 0, face: x < p.x ? 'left' : 'right' }; this.helper = h; sfx.cry(520);
    await tween(0.26, k => { h.x = p.px + (x * T - p.px) * k * 0.7; h.y = p.py + (y * T - p.py) * k * 0.7 - Math.sin(k * Math.PI) * 12; h.ph = k > 0.5 ? 1 : 0; }, easeOut);
    this.arc = { x: x * T + 8, y: y * T + 8, k: 0 }; sfx.slash(); E.shake = 0.35; tween(0.22, k => (this.arc.k = k)).then(() => (this.arc = null));
    await wait(0.09);
    this.rows[y][x] = '.'; this.s.flags[`cut:${this.id}:${x},${y}`] = true;
    for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(30, 110); this.parts.push({ x: x * T + 8, y: y * T + 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 220, l: rnd(0.4, 0.8), ml: 0.8, c: ['#63bd68', '#3a9455', '#9fe07a', '#f06a80'][i % 4], z: 3, leaf: true }); }
    await tween(0.3, k => { h.x = p.px + (x * T - p.px) * 0.7 * (1 - k); h.y = p.py + (y * T - p.py) * 0.7 * (1 - k) - Math.sin(k * Math.PI) * 8; });
    this.helper = null; toast(`${lead?.name || sp.name} hat den Busch zerschnitten!`);
  }
  // Feldkraft FELSBRECHER: die Kreatur nimmt Anlauf und zertrümmert den Brocken
  async smash(x, y) {
    const p = this.p, lead = this.G.lead(), sp = this.G.species(lead.sp), h = { x: p.px, y: p.py, sp, ph: 0, face: x < p.x ? 'left' : 'right' }; this.helper = h; sfx.cry(sp.cry * 0.7);
    await tween(0.18, k => { h.x = p.px - (x * T - p.px) * k * 0.4; h.y = p.py - (y * T - p.py) * k * 0.4; });
    await tween(0.16, k => { h.x = p.px + (x * T - p.px) * (k * 1.1 - 0.4); h.y = p.py + (y * T - p.py) * (k * 1.1 - 0.4); h.ph = 1; }, easeOut);
    sfx.strong(); E.shake = 0.8; this.rows[y][x] = this.M.terr ? '=' : '.'; this.s.flags[`brk:${this.id}:${x},${y}`] = true;
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(30, 130); this.parts.push({ x: x * T + 8, y: y * T + 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: 260, l: rnd(0.4, 0.9), ml: 0.9, c: ['#8e8ea4', '#5a5a6a', '#b8b8c8', '#d9c39a'][i % 4], z: 3 }); }
    await tween(0.3, k => { h.x = p.px + (x * T - p.px) * 0.7 * (1 - k); h.y = p.py + (y * T - p.py) * 0.7 * (1 - k) - Math.sin(k * Math.PI) * 6; });
    this.helper = null; toast(`${lead.name} hat den Fels zertrümmert!`);
  }
  // Feldkraft WELLENRITT: die Spitzen-Mythe trägt dich übers Wasser
  // Angeln: am Ufer aufs Wasser schauen, warten, beim Zucken schnell A drücken
  async fish() {
    const [x, y] = this.front(), s = this.s; if (this.ch(x, y) !== '~' || this.p.swim) return say('Hier gibt es nichts zu angeln. Stell dich ans Ufer und schau aufs Wasser.');
    this.busy = true;
    toast(this.M.fisch ? 'Du lässt die Schnur ins Eisloch …' : 'Du wirfst die Angel aus …');
    await wait(1.2 + Math.random() * 2.6);
    sfx.bump();
    E.shake = 0.4;
    toast('!  Es zuckt – schnell A drücken!');
    let hit = false;
    await tween(0.75, () => { if (pressed('a') || input.tap) hit = true; });
    if (!hit) { this.busy = false; return say('Zu langsam – der Haken ist leer.'); }
    const night = this.night(), ci = this.M.fisch ? 4 : 3, L = (this.M.fisch || FISH).filter(e => !e[ci] || (e[ci].startsWith('wx:') ? s.wx === e[ci].slice(3) : (e[ci] === 'night') === night)), tot = L.reduce((a, e) => a + e[1], 0);
    let r = Math.random() * tot, e = L[0];
    for (const f of L) { r -= f[1]; if (r <= 0) { e = f; break; } }
    const avg = s.team.reduce((a, m) => a + m.lvl, 0) / Math.max(1, s.team.length), lvl = this.M.fisch ? e[2] + Math.floor(Math.random() * (e[3] - e[2] + 1)) : Math.max(4, Math.min(45, Math.round(avg * 0.75) + e[2] + Math.floor(Math.random() * 3)));
    sfx.get(); await say('Etwas hängt am Haken!'); await this.G.fight({ foes: [mkMon(e[0], lvl)], wild: true }); this.busy = false;
  }
  async swimStart(x, y) {
    const p = this.p, lead = this.G.lead(); p.ride = false; this.s.riding = false; sfx.cry(this.G.species(lead.sp).cry); toast(`${lead.name} trägt dich über die Wellen!`);
    p.swim = true;
    p.fx = x;
    p.fy = y;
    const x0 = p.px, y0 = p.py;
    await tween(0.3, k => { p.px = x0 + (x * T - x0) * k; p.py = y0 + (y * T - y0) * k; p.jump = Math.sin(k * Math.PI) * 10; });
    p.jump = 0;
    p.x = x;
    p.y = y;
    sfx.whoosh();
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; this.parts.push({ x: p.px + 8, y: p.py + 12, vx: Math.cos(a) * 40, vy: Math.sin(a) * 18 - 14, g: 60, l: 0.5, ml: 0.5, c: i % 2 ? '#ffffff' : '#9ad4ff', z: 2 }); }
  }
  async toggleRide() {
    const p = this.p; this.busy = true; sfx.mount(); p.ride = !p.ride; this.s.riding = p.ride;
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; this.parts.push({ x: p.px + 8, y: p.py + 10, vx: Math.cos(a) * 46, vy: Math.sin(a) * 22 - 10, l: 0.45, ml: 0.45, c: i % 2 ? '#ffffff' : '#9fe8f4', z: 3 }); }
    await tween(0.28, k => (p.jump = Math.sin(k * Math.PI) * 9)); p.jump = 0; this.busy = false;
  }
  updNpcs(dt) {
    for (const n of this.npcs) {
      if (n.moving) { n.k += dt / 0.3; const k = Math.min(1, n.k); n.px = (n.x + (n.tx - n.x) * k) * T; n.py = (n.y + (n.ty - n.y) * k) * T; n.ph = Math.floor(n.k * 2) % 4; if (k >= 1) { n.x = n.tx; n.y = n.ty; n.moving = false; n.ph = 0; } continue; }
      if (!n.wander || this.busy || top() !== this) continue; n.wt -= dt; if (n.wt > 0) continue; n.wt = rnd(1.5, 4);
      const d = ['up', 'down', 'left', 'right'][Math.floor(rnd(4))], [dx, dy] = DX[d], nx = n.x + dx, ny = n.y + dy; n.dir = d;
      if (Math.abs(nx - n.ox) + Math.abs(ny - n.oy) <= n.wander && !this.solid(nx, ny, true)) { n.tx = nx; n.ty = ny; n.k = 0; n.moving = true; }
    }
  }
  ambient(dt) {
    if (this.M.indoor) return; const night = this.night(), cx = this.cam.x, cy = this.cam.y;
    const M = this.M; this.smT = (this.smT || 0) - dt; // Rauch aus Schornsteinen, Vögel, Falter
    if (this.smT <= 0) { this.smT = 0.4; for (const b of this.houses) if (b.art.smoke) { const x = b.x * T + b.art.ox + b.art.smoke[0], y = b.y * T + b.art.oy + b.art.smoke[1]; if (x > cx - 20 && x < cx + E.LW + 20 && y > cy - 30 && y < cy + E.LH + 70) this.parts.push({ x: x + rnd(-1, 1), y, vx: rnd(3, 9), vy: -rnd(9, 15), l: 2.4, ml: 2.4, c: '#f0f0f6', z: 4, smoke: true }); } }
    if (!night && Math.random() < dt * 0.1) { const n = 1 + Math.floor(rnd(3)), y = cy + rnd(E.LH * 0.7), d = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) this.parts.push({ x: d > 0 ? cx - 12 - i * 9 : cx + E.LW + 12 + i * 9, y: y + (i % 2 ? 5 : -4) * i, vx: d * rnd(58, 64), vy: rnd(-5, 2), l: 7, ml: 7, c: M.snow ? '#f4f8ff' : M.sand ? '#5a4030' : '#3a3448', z: 4, bird: rnd(6.28) }); }
    if (!night && !M.snow && Math.random() < dt * 0.45) this.parts.push({ x: cx + rnd(E.LW), y: cy + rnd(E.LH), vx: rnd(-9, 9), vy: rnd(-7, 7), l: 5, ml: 5, c: ['#ffe070', '#ff9ac0', '#9ad8ff', '#ffffff'][Math.floor(rnd(4))], z: 4, bfly: rnd(6.28) });
    if (!night && M.snow) return;
    if (Math.random() < dt * (night ? 2.2 : 1.6)) this.parts.push(night ? { x: cx + rnd(E.LW), y: cy + rnd(E.LH), vx: rnd(-6, 6), vy: rnd(-8, 4), l: 3, ml: 3, c: '#e8ff9a', z: 4, fly: rnd(6.28) } : { x: cx - 10, y: cy + rnd(E.LH), vx: rnd(26, 44), vy: rnd(6, 16), l: 7, ml: 7, c: (M.sand ? ['#e8d098', '#d8b878', '#f4e4b8'] : ['#9fe07a', '#63bd68', '#f2c14e'])[Math.floor(rnd(3))], z: 4, leaf: true, sw: rnd(6.28) });
  }
  night() { const t = this.s.time; return t >= 20 || t < 5.5; }
  centerCam(snap, dt = 0) {
    const p = this.p, tx = p.px + 8 - E.LW / 2, ty = p.py + 4 - E.LH * 0.46, W = this.w * T, H = this.h * T;
    const cx = W <= E.LW ? (W - E.LW) / 2 : Math.max(0, Math.min(W - E.LW, tx)), cy = H <= E.LH ? (H - E.LH) / 2 : Math.max(0, Math.min(H - E.LH, ty));
    if (snap) { this.cam.x = cx; this.cam.y = cy; } else { const k = Math.min(1, dt * 9); this.cam.x += (cx - this.cam.x) * k; this.cam.y += (cy - this.cam.y) * k; }
  }
  // ---------------------------------------------------------------- Zeichnen (Pixel-Ebene)
  drawWorld(c) {
    const cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), p = this.p, M = this.M, t = E.t;
    c.fillStyle = M.indoor ? '#0a0a12' : '#1c3a2a'; c.fillRect(0, 0, E.LW, E.LH);
    c.drawImage(this.ground.base, -cx, -cy);
    // Außerhalb der Karte geht der Wald einfach weiter (keine schwarzen Ränder)
    const out = !M.indoor, x0 = Math.floor(cx / T) - 2, x1 = Math.floor((cx + E.LW) / T) + 2, y0 = Math.floor(cy / T) - 1, y1 = Math.floor((cy + E.LH) / T) + 3;
    if (out) { c.fillStyle = M.sea ? '#2f80cc' : '#3a9455'; if (cx < 0) c.fillRect(0, 0, -cx, E.LH); if (cy < 0) c.fillRect(0, 0, E.LW, -cy); const rx = this.w * T - cx, by = this.h * T - cy; if (rx < E.LW) c.fillRect(rx, 0, E.LW - rx, E.LH); if (by < E.LH) c.fillRect(0, by, E.LW, E.LH - by); }
    const D = [], wf = Math.floor(t * 3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const inside = x >= 0 && y >= 0 && x < this.w && y < this.h; if (!inside && !out) continue;
      const ch = inside ? this.rows[y][x] : '~B'.includes(this.rows[Math.max(0, Math.min(this.h - 1, y))][Math.max(0, Math.min(this.w - 1, x))]) ? '~' : ((x * 7 + y * 13) % 5 === 0 ? 'P' : 'T'), X = x * T - cx, Y = y * T - cy;
      if (ch === 'm') { // Ausgang: Türöffnung mit Tageslicht, Matte und wippendem Pfeil
        const g = c.createLinearGradient(0, Y + T, 0, Y + T + 14);
        g.addColorStop(0, '#fff2c0');
        g.addColorStop(1, 'rgba(255,242,192,0)');
        c.fillStyle = '#3a2a1c';
        c.fillRect(X - 3, Y + T - 2, T + 6, 4);
        c.fillStyle = g;
        c.fillRect(X - 1, Y + T, T + 2, 14);
        c.fillStyle = '#1a1626'; c.fillRect(X + 1, Y + 3, 14, 11); c.fillStyle = '#c83a3a'; c.fillRect(X + 2, Y + 4, 12, 9); c.fillStyle = '#f2c14e'; c.fillRect(X + 2, Y + 4, 12, 1); c.fillRect(X + 2, Y + 12, 12, 1);
        const b = Math.round(Math.sin(t * 5) * 1.5);
        c.fillStyle = '#ffffff';
        c.fillRect(X + 7, Y + 5 + b, 2, 4);
        c.fillRect(X + 5, Y + 8 + b, 6, 1);
        c.fillRect(X + 6, Y + 9 + b, 4, 1);
        c.fillRect(X + 7, Y + 10 + b, 2, 1);
        }
      if (ch === '~') c.drawImage(waterFrame(Math.abs(wf + x + y * 2)), X, Y);
      else if (ch === 'O') { c.drawImage(waterFrame(Math.abs(wf + x + y * 2)), X, Y); c.fillStyle = 'rgba(4,12,40,.74)'; c.fillRect(X, Y, 16, 16); c.fillStyle = '#e4f6ff'; c.fillRect(X, Y, 16, 1); c.fillRect(X, Y, 1, 16); c.fillStyle = '#78b4dc'; c.fillRect(X, Y + 15, 16, 1); c.fillRect(X + 15, Y, 1, 16); c.fillStyle = '#ffffff'; c.fillRect(X + 3 + (x * 5 + y) % 7, Y + 4 + (x + y * 3) % 6, 3, 2); }
      else if (ch === 'd' && this.M.duenn && !this.M.duenn.fest(this.s)) { const k = (x * 7 + y * 13) % 4; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(X + 1, Y + 1, 14, 14); c.fillStyle = '#3a78b0'; c.fillRect(X + 3 + k, Y + 2, 1, 5); c.fillRect(X + 4 + k, Y + 6, 4, 1); c.fillRect(X + 8 + k, Y + 7, 1, 5); c.fillRect(X + 2, Y + 11 - k, 4, 1); c.fillRect(X + 10, Y + 3 + k, 3, 1); }
      else if (ch >= '1' && ch <= '4') { c.drawImage(waterFrame(Math.abs(wf + x + y * 2)), X, Y); const [ax, ay] = DX[{ 1: 'up', 2: 'down', 3: 'left', 4: 'right' }[ch]], k = (t * 1.2 + (x + y) * 0.25) % 1, mx = X + 8 + ax * (k * 4 - 2), my = Y + 8 + ay * (k * 4 - 2); for (const [col, o] of [['rgba(16,40,90,.55)', 1], ['rgba(255,255,255,.92)', 0]]) { c.fillStyle = col; c.beginPath(); c.moveTo(mx + ax * 5, my + ay * 5 + o); c.lineTo(mx - ax * 3 + ay * 5, my - ay * 3 + ax * 5 + o); c.lineTo(mx - ax * 1, my - ay * 1 + o); c.lineTo(mx - ax * 3 - ay * 5, my - ay * 3 - ax * 5 + o); c.closePath(); c.fill(); } }
      else if (ch === 'B') { c.fillStyle = '#8a5a34'; c.fillRect(X, Y, 16, 16); c.fillStyle = '#b47e4e'; for (let i = 0; i < 4; i++) c.fillRect(X, Y + i * 4, 16, 3); c.fillStyle = '#5a3a20'; c.fillRect(X, Y, 1, 16); c.fillRect(X + 15, Y, 1, 16); }
      else if (ch === ',' && SNOW) { /* im Schnee blüht nichts */ }
      else if (ch === ',') c.drawImage(obj('flower', (x * 3 + y) % 4 * 2 + (Math.floor(t * 1.5 + x) % 2)), X, Y);
      else if (ch === 'T') { const v = (((x * 7 + y * 3) % 3) + 3) % 3, s = obj('tree', v), sw = Math.round(Math.sin(t * 0.9 + x * 0.7 + y) * 0.6); D.push([y * T + 15, s, X - 9 + sw, Y - 30]); }
      else if (ch === 'P') { const s = obj('pine'); D.push([y * T + 15, s, X - 6, Y - 30]); }
      else if (ch === 'b') D.push([y * T + 14, obj('bush'), X, Y]); else if (ch === 'r') D.push([y * T + 14, obj('rock'), X, Y]); else if (ch === 'f') D.push([y * T + 14, obj('fence'), X, Y]);
      else if (ch === ':') { const near = Math.abs(p.px - x * T) < 10 && Math.abs(p.py - y * T) < 10 && p.moving; D.push([y * T + 15.5, obj('tall', ((Math.floor(t * 2.2 + x * 1.3 + y) % 3) + (near ? 1 : 0)) + 4 * ((x * 5 + y * 3) % 4)), X, Y]); }
    }
    for (const b of this.houses) D.push([(b.y + b.h) * T - 2, b.art.img, b.x * T + b.art.ox - cx, b.y * T + b.art.oy - cy]);
    for (const o of this.things) { const s = obj(o.t, o.t === 'machine' || o.t === 'stove' ? Math.floor(t * 3) % 4 : o.dry ? 1 : o.beere ? o.art * 2 + ((this.s.beeren?.[o.beere] || 0) > (this.s.steps || 0) ? 1 : 0) : o.v || 0); D.push([(o.y + o.hh) * T - 1, s, o.x * T - cx + ((o.w * T - s.width) >> 1), (o.y + o.hh) * T - s.height - cy]); }
    for (const i of this.items) D.push([i.y * T + 14, null, i.x * T - cx, i.y * T - cy, 'item']);
    for (const n of this.npcs) { if (n.beast) { const sp = this.G.species(n.beast); D.push([n.py + 14, critter(sp.main, sp.accent, Math.floor(t * 2) % 2), n.px - 2 - cx, n.py - 3 - cy]); } else D.push([n.py + 14, actor(n.look, n.dir, n.moving ? 'walk' : 'idle', n.moving ? n.ph : Math.floor(t * 1.2 + n.x) % 2), n.px - 4 - cx, n.py - 17 - cy - (n.big ? 0 : 0)]); }
    D.push([p.py + 14.2, null, 0, 0, 'player']);
    if (this.helper) { const h = this.helper; D.push([h.y + 20, critter(h.sp.main, h.sp.accent, h.ph, h.face), Math.round(h.x) - 2 - cx, Math.round(h.y) - 4 - cy]); }
    D.sort((a, b) => a[0] - b[0]);
    for (const q of this.parts) if (q.z === 2) this.part(c, q, cx, cy);
    for (const d of D) {
      if (d[4] === 'player') this.drawPlayer(c, cx, cy);
      else if (d[4] === 'item') { const b = Math.sin(t * 4 + d[2]) * 1.5; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(d[2] + 8, d[3] + 14, 4, 1.6, 0, 0, 7); c.fill(); c.fillStyle = '#1a1626'; c.beginPath(); c.arc(d[2] + 8, d[3] + 8 + b, 4.6, 0, 7); c.fill(); c.fillStyle = '#58d8e8'; c.beginPath(); c.arc(d[2] + 8, d[3] + 8 + b, 3.6, 0, 7); c.fill(); c.fillStyle = '#e8fcff'; c.fillRect(d[2] + 6, d[3] + 6 + Math.round(b), 2, 2); }
      else c.drawImage(d[1], Math.round(d[2]), Math.round(d[3]));
    }
    for (const q of this.parts) if (q.z !== 2) this.part(c, q, cx, cy);
    if (this.arc) { const a = this.arc, r = 5 + a.k * 12; c.strokeStyle = '#ffffff'; c.lineWidth = 3 * (1 - a.k) + 1; c.beginPath(); c.arc(a.x - cx, a.y - cy, r, -2.4 + a.k * 2.2, -0.4 + a.k * 2.2); c.stroke(); c.strokeStyle = '#9fe8f4'; c.lineWidth = 1; c.beginPath(); c.arc(a.x - cx, a.y - cy, r + 2, -2.2 + a.k * 2.2, -0.8 + a.k * 2.2); c.stroke(); }
  }
  part(c, q, cx, cy) {
    const k = q.l / q.ml; c.globalAlpha = Math.min(1, k * 2); c.fillStyle = q.c; let x = q.x - cx, y = q.y - cy;
    if (q.fly !== undefined) { x += Math.sin(E.t * 2 + q.fly) * 5; y += Math.cos(E.t * 1.6 + q.fly) * 4; c.globalAlpha = 0.5 + Math.sin(E.t * 5 + q.fly) * 0.5; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
    else if (q.smoke) { const g = 2 + Math.round((1 - k) * 3); c.globalAlpha = k * 0.5; c.fillRect(Math.round(x) - (g >> 1), Math.round(y) - (g >> 1), g, g); }
    else if (q.bird !== undefined) { const f = Math.sin(E.t * 13 + q.bird) > 0 ? -1 : 1, X = Math.round(x), Y = Math.round(y); c.globalAlpha = 0.18; c.fillStyle = '#000'; c.fillRect(X - 2, Y + 26, 5, 1); c.globalAlpha = Math.min(1, k * 3); c.fillStyle = q.c; c.fillRect(X - 1, Y, 3, 1); c.fillRect(X - 3, Y + f, 2, 1); c.fillRect(X + 2, Y + f, 2, 1); c.fillRect(X - 4, Y + f * 2, 1, 1); c.fillRect(X + 4, Y + f * 2, 1, 1); }
    else if (q.bfly !== undefined) { x += Math.sin(E.t * 2.2 + q.bfly) * 6; y += Math.cos(E.t * 3.1 + q.bfly) * 4; const X = Math.round(x), Y = Math.round(y), f = Math.sin(E.t * 16 + q.bfly) > 0; c.fillRect(X - (f ? 2 : 1), Y, f ? 2 : 1, 2); c.fillRect(X + 1, Y, f ? 2 : 1, 2); c.fillStyle = '#3a3448'; c.fillRect(X, Y, 1, 2); }
    else if (q.leaf) { if (q.sw !== undefined) y += Math.sin(E.t * 3 + q.sw) * 4; c.fillRect(Math.round(x), Math.round(y), 2, 1); c.fillRect(Math.round(x) + (Math.floor(E.t * 6 + x) % 2), Math.round(y) + 1, 1, 1); }
    else c.fillRect(Math.round(x), Math.round(y), 2, 2);
    c.globalAlpha = 1;
  }
  drawPlayer(c, cx, cy) {
    if (this.p.hidden) return;
    const p = this.p, x = Math.round(p.px) - cx, y = Math.round(p.py) - cy - Math.round(p.jump), look = this.s.look || 'hero';
    if (p.swim) { const sp = this.G.species(this.G.lead()?.sp) || { main: '#4aa8e8' }, bob = Math.round(Math.sin(E.t * 4) * 1.2), by = Math.round(p.py) - cy + 9 + bob;
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x + 8, by + 3, 11 + Math.sin(E.t * 3) * 1.5, 4, 0, 0, 7); c.stroke();
      c.fillStyle = '#1a1626';
      c.beginPath();
      c.ellipse(x + 8, by, 9, 5, 0, 0, 7);
      c.fill();
      c.fillStyle = sp.main;
      c.beginPath();
      c.ellipse(x + 8, by - 0.5, 8, 4, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.ellipse(x + 6, by - 2, 4, 1.5, 0, 0, 7);
      c.fill();
      c.drawImage(actor(look, p.dir, 'ride', 0), 0, 0, 24, 21, x - 4, y - 22 + bob, 24, 21); return; }
    c.fillStyle = 'rgba(10,20,30,.28)'; c.beginPath(); c.ellipse(x + 8, Math.round(p.py) - cy + 15, p.ride ? 10 : 6, p.ride ? 3 : 2.2, 0, 0, 7); c.fill();
    if (p.ride) {
      const ph = p.moving ? Math.floor(p.k * 4 + p.steps * 2) % 4 : 0, m = mount(p.dir, ph), bob = p.moving && ph % 2 ? -1 : 0, r = actor(look, p.dir, 'ride', 0);
      if (p.dir === 'up') { c.drawImage(m, x - 10, y - 12); c.drawImage(r, x - 4, y - 28 + bob); } else if (p.dir === 'down') { c.drawImage(r, x - 4, y - 30 + bob); c.drawImage(m, x - 10, y - 12); c.drawImage(r, 0, 0, 24, 19, x - 4, y - 30 + bob, 24, 19); }
      else { c.drawImage(m, x - 10, y - 12); c.drawImage(r, x - 4 + (p.dir === 'left' ? 2 : -2), y - 30 + bob); }
    } else { if (p.slide && !this.M.indoor) { c.fillStyle = '#6a4a30'; const v = p.dir === 'up' || p.dir === 'down'; c.fillRect(x + (v ? 2 : -2), y - (v ? 6 : 1), v ? 12 : 20, v ? 9 : 3); c.fillStyle = '#c8a070'; c.fillRect(x + (v ? 3 : -1), y - (v ? 5 : 1), v ? 10 : 18, v ? 7 : 1); }
      c.drawImage(actor(look, p.dir, p.moving && !p.slide ? (p.run ? 'run' : 'walk') : 'idle', p.moving && !p.slide ? p.ph : Math.floor(E.t * 1.3) % 2), x - 4, y - 17); }
  }
  // ---------------------------------------------------------------- Licht (weich, volle Auflösung): Tageszeit, Wolkenschatten, Lampen
  lights() {
    const L = [], cx = this.cam.x, cy = this.cam.y;
    for (const b of this.houses) for (const [lx, ly] of b.art.lights) L.push([b.x * T + b.art.ox + lx + 2 - cx, b.y * T + b.art.oy + ly + 2 - cy, 34, '#ffd27a']);
    for (const o of this.things) { if (o.t === 'lamp') L.push([o.x * T + 8 - cx, o.y * T - 12 - cy, 62, '#ffe2a0']); if (o.t === 'stove') L.push([o.x * T + 8 - cx, o.y * T + 10 - cy, 44, '#ff9a50']); if (o.t === 'shrine') L.push([o.x * T + 16 - cx, o.y * T - 4 - cy, 40, '#58d8e8']); if (o.t === 'machine') L.push([o.x * T + 16 - cx, o.y * T + 6 - cy, 30, '#7af0c8']); }
    for (const n of this.npcs) if (n.glow?.(this.s)) L.push([n.px + 8 - cx, n.py + 4 - cy, 58, '#ffd27a']);
    return L;
  }
  dunkel() { const M = this.M; return !!M.dunkel && !M.dunkel(this.s); } // dunkle Halle: nur Lichter und die eigene Laterne zeigen den Weg
  ambientCol() {
    if (this.dunkel()) return [14, 14, 30];
    if (this.M.indoor) return this.M.tint || [236, 224, 205];
    const t = this.s.time, K = [[0, [86, 96, 168]], [5, [92, 100, 170]], [6.5, [255, 196, 170]], [8, [255, 255, 255]], [17, [255, 250, 240]], [19, [255, 176, 130]], [20.5, [110, 112, 180]], [24, [86, 96, 168]]];
    for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t <= K[i + 1][0]) { const k = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1].map((v, j) => Math.round((v + (K[i + 1][1][j] - v) * k) * (this.M.wald ? [0.74, 0.9, 0.78][j] : 1))); }
    return [255, 255, 255];
  }
  drawLight(c, w, h) {
    const f = w / E.LW, a = this.ambientCol(), dark = 1 - (a[0] + a[1] + a[2]) / 765; c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgb(${a})`; c.fillRect(0, 0, w, h);
    if (!this.M.indoor && dark < 0.15) { c.fillStyle = 'rgba(120,130,160,.16)'; for (let i = 0; i < 5; i++) { const x = ((E.t * 9 + i * 173 - this.cam.x * 0.6) % (E.LW + 240) + E.LW + 240) % (E.LW + 240) - 120, y = ((i * 131 - this.cam.y * 0.6) % (E.LH + 160) + E.LH + 160) % (E.LH + 160) - 80; c.beginPath(); c.ellipse(x * f, y * f, 70 * f, 34 * f, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse((x + 50) * f, (y + 18) * f, 50 * f, 26 * f, 0.3, 0, 7); c.fill(); } }
    if (dark > 0.12 || this.M.indoor) { c.globalCompositeOperation = 'lighter'; const dk = this.dunkel(), k = dk ? 1.15 : this.M.indoor ? 0.22 : Math.min(1, dark * 2.4);
      const all = [...this.lights(), ...(dk ? [[this.p.px + 8 - this.cam.x, this.p.py + 2 - this.cam.y, 30, '#ffe2a0']] : this.M.indoor ? [] : [[this.p.px + 8 - this.cam.x, this.p.py + 2 - this.cam.y, 46, '#b8c8ff']])];
      for (const [x, y, r, col] of all) { const g = c.createRadialGradient(x * f, y * f, 0, x * f, y * f, r * f); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k * 0.85; c.fillStyle = g; c.fillRect((x - r) * f, (y - r) * f, r * 2 * f, r * 2 * f); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    // Vignette
    const v = c.createRadialGradient(w / 2, h * 0.46, h * 0.3, w / 2, h * 0.46, h * 0.78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,10,30,.34)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  }
  drawGlow(c, w, h) {
    const f = w / E.LW, a = this.ambientCol(), dark = 1 - (a[0] + a[1] + a[2]) / 765; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    if (dark < 0.12 && !this.M.indoor) return; c.globalCompositeOperation = 'lighter'; c.globalAlpha = this.M.indoor ? 0.1 : Math.min(0.5, dark * 1.1);
    for (const [x, y, r, col] of this.lights()) { const g = c.createRadialGradient(x * f, y * f, 0, x * f, y * f, r * 0.5 * f); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect((x - r) * f, (y - r) * f, r * 2 * f, r * 2 * f); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  // ---------------------------------------------------------------- Oberfläche
  drawUI(c) {
    if (this.M.snow) drawWx(c, 'schnee', E.LW, E.LH, E.t);
    const vor = this.M.vorrat?.(this.s); // Solmere: Wasserschlauch / Sanduhr als kleiner Balken über der Figur
    if (vor != null) { const x = Math.round(this.p.px - this.cam.x - 4), y = Math.round(this.p.py - this.cam.y - 24); c.fillStyle = 'rgba(20,16,30,.8)'; c.beginPath(); c.roundRect(x, y, 24, 5, 2); c.fill(); c.fillStyle = vor.col || (vor.k < 0.25 ? '#ff6a4a' : '#5ac0f0'); c.fillRect(x + 1, y + 1, Math.max(0, Math.round(22 * vor.k)), 3); }
    if (!this.M.indoor && this.s.wx) drawWx(c, this.s.wx, E.LW, E.LH, E.t);
    for (const n of this.npcs) if (!n.alert && bereit(this.s, n, this.M)) { const x = n.px - this.cam.x + 8, y = n.py - this.cam.y - 15; c.fillStyle = '#ffd166'; c.strokeStyle = '#1a1626'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - 5, y - 7, 10, 11, 3); c.fill(); c.stroke(); label(c, '!', x, y - 6.5, 9, '#1a1626', 'center', 800); c.lineWidth = 1; }
    for (const n of this.npcs) if (n.alert) { const x = n.px - this.cam.x + 8, y = n.py - this.cam.y - 16 - Math.abs(Math.sin(E.t * 14)) * 3; c.fillStyle = '#ffffff'; c.strokeStyle = '#1a1626'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - 6, y - 8, 12, 14, 4); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 2, y + 6); c.lineTo(x, y + 10); c.lineTo(x + 2, y + 6); c.fill(); label(c, '!', x, y - 7, 11, '#d83a2a', 'center', 800); c.lineWidth = 1; }
    if (this.p.hidden) return;
    const t = this.s.time, night = this.night(), hh = String(Math.floor(t)).padStart(2, '0'), mm = String(Math.floor(t % 1 * 6) * 10).padStart(2, '0');
    c.save(); c.translate(34, E.top - 2); panel(c, E.LW - 86, 12, 46, 20, { r: 10, line: 'rgba(255,255,255,.2)', top: 'rgba(20,26,48,.6)', bot: 'rgba(12,16,32,.6)' });
    c.fillStyle = night ? '#cfd8ff' : '#f2c14e'; c.beginPath(); c.arc(E.LW - 75, 22, 4, 0, 7); c.fill(); if (night) { c.fillStyle = 'rgba(16,22,44,1)'; c.beginPath(); c.arc(E.LW - 73, 20.5, 3.4, 0, 7); c.fill(); }
    label(c, `${hh}:${mm}`, E.LW - 66, 17.5, 8.5, COL.ink, 'left', 700);
    c.restore(); hud.quest = this.G.goal?.() || null; if (this.M.raetsel) mini.rect = null; else drawMini(c, this, this.s, hud.quest); drawHud(c); // Rätselhallen: keine Minikarte, sie würde die Lösung verraten
  }
}
