// MYTHARA – Start, Spielzustand, Menü
import { duo } from './battle/duo.js';
import { doFly } from './ui/menu.js';
import { E, start, push, pop, pressed, input, save, sfx, fadeTo, tween, easeOut, top } from './engine.js';
import { World } from './world/world.js';
import { say, choose, ask, toast, label, panel, font, COL, drawControls } from './ui/ui.js';
import { SPECIES, ITEMS, WILD } from './data/data.js';
import { mkMon, maxHp, restore, grown, xpFor } from './data/mon.js';
import * as story from './story/story.js';
import { battle } from './battle/battle.js';
import { music } from './audio/music.js';
import { teamScreen } from './ui/team.js';
import { MAPS } from './world/maps.js';
import { mainMenu, gadget } from './ui/menu.js';
import { intro } from './intro.js';
// Anspruch (Standard; Optionen → Anspruch, flags.leicht = entspannt): Gegner wachsen mit dem Team mit – Trainer bis 2 Level unter dem Schnitt der drei Stärksten,
// Hallenmeister/Liga 1 darüber, Bosse 2 darüber; Hallenmeister tragen Items, überlegen jeden Zug (battle.aiMove) und erlauben nur 3 Items (Hallenregel).
const teamStufe = s => { const L = s.team.map(m => m.lvl).sort((a, b) => b - a).slice(0, 3); return Math.round(L.reduce((a, b) => a + b, 0) / (L.length || 1)); };

const fresh = () => ({ v: 1, name: 'Kai', look: 'hero', map: 'home', x: 4, y: 5, dir: 'down', time: 9.5, flags: {}, rep: { gilde: 0, helix: 0, freie: 0 }, bag: { epteiler: 1 }, team: [], box: [], money: 300, play: 0, seen: {}, caught: {}, visited: {} });
const G = {
  state: null, world: null,
  species: id => SPECIES[id], item: id => ITEMS[id], lead() { return this.state.team.find(m => m.hp > 0) || this.state.team[0]; },
  goal() { return story.goal(this.state); }, onMap(id) { story.onMap(this, id); if (!this.world.quiet) (this.state.visited ||= {})[id] = 1; music.play(this.world.quiet ? 'town' : MAPS[id].music || 'indoor'); }, secret(W, x, y, t) { return story.GH.act(this, W, x, y, t); }, spur(m) { return story.GH.spur(this, m); }, onStep(W) { story.GH.step(this, W); return story.step(this, W); },
  async fight(o) { if (o.boss && !this.state.flags.leicht) { const L = Math.min(100, teamStufe(this.state) + 2); o = { ...o, foes: o.foes.map(m => (m.lvl < L ? mkMon(m.sp, L) : m)) }; o.foes.forEach(m => (m.item ||= 'heilbeere')); } const r = await battle(this, o); this.autosave(); return r; }, talk(n, W) { return story.talk(this, n, W); },
  async give(k, n = 1, quiet) { const s = this.state; s.bag[k] = (s.bag[k] || 0) + n; sfx.get(); if (quiet) toast(`${n > 1 ? n + '× ' : ''}${ITEMS[k].n} erhalten`); else await say(`${s.name} findet ${n > 1 ? n + '× ' : ''}${ITEMS[k].n}!`); },
  autosave() { const s = this.state, p = this.world.p; s.x = p.x; s.y = p.y; s.dir = p.dir; save.store(s); },
  async wild(table) {
    const night = this.world.night(), L = WILD[table].filter(e => !e[4] || (e[4].startsWith('flag:') ? !!this.state.flags[e[4].slice(5)] : e[4].startsWith('wx:') ? !this.world.M.indoor && this.state.wx === e[4].slice(3) : (e[4] === 'night') === night)), tot = L.reduce((a, e) => a + e[1], 0);
    let r = Math.random() * tot, e = L[0];
    for (const x of L) { r -= x[1]; if (r <= 0) { e = x; break; } }
    if (!this.state.team.some(m => m.hp > 0)) return;
    const s = this.state, foe = mkMon(e[0], e[2] + Math.floor(Math.random() * (e[3] - e[2] + 1))), ch = s.chain?.sp === e[0] ? s.chain.n : 0;
    // Sternform: 1 zu 128, jede Stufe der Fangkette (dieselbe Art in Folge gebunden oder besiegt) erhöht die Chance, höchstens 1 zu 12
    if (Math.random() < Math.min(1 / 12, (1 + ch * 0.6) / 128) || this.forceStar) { foe.star = true; this.forceStar = false; }
    const res = await battle(this, { foes: [foe], wild: true });
    if (res === 'win' || res === 'catch') { s.chain = { sp: e[0], n: ch + 1 }; if (s.chain.n >= 2) toast(`Fangkette: ${SPECIES[e[0]].name} ×${s.chain.n}`); } else s.chain = null;
    this.autosave();
  },
  async duel(t) { const hart = !this.state.flags.leicht, chef = !!(t.chef || t.epic || t.team.length >= 5), d = hart ? Math.max(0, Math.min(100, teamStufe(this.state) + (chef ? 1 : -2)) - Math.max(...t.team.map(x => x[1]))) : 0; t = { ...t, chef };
    const foes = t.team.map(([sp, l], i) => { const L = Math.min(100, l + d), m = mkMon(grown(sp, L), L); if (hart && chef) m.item = i === t.team.length - 1 ? SPECIES[m.sp].types[0] + 'stein' : 'heilbeere'; return m; }), r = t.double && foes.length > 1 && (t.partner || this.state.team.filter(m => m.hp > 0).length > 1) ? await duo(this, { foes, trainer: t, wx: t.wx, partner: t.partner && { name: t.partner.name, mons: t.partner.team.map(([sp, l]) => mkMon(grown(sp, l), l)) } }) : await battle(this, { foes, trainer: t, epic: t.epic, wx: t.wx }); this.autosave(); return r === 'win'; },
  async duelMons(foes, t) { const r = t.double ? await duo(this, { foes, trainer: t }) : await battle(this, { foes, trainer: t }); this.autosave(); return r === 'win'; },
  async onLose() { const s = this.state; s.team.forEach(restore); await fadeTo(1, 0.4); const r = s.respawn || { map: 'home', x: 4, y: 5 }; this.world.load(r.map, r.x, r.y, 'down'); await fadeTo(0, 0.4); await say(s.respawn ? 'Du wachst im Gasthof auf. Wirt Bodo hat dein Team gesund gepflegt.' : 'Du wachst zu Hause auf. Mama hat dein Team gesund gepflegt.'); },
  async menu() { const W = this.world; W.busy = true; sfx.blip(); await mainMenu(this); await doFly(this); if (this.fishNow) { this.fishNow = false; await W.fish(); } W.busy = false; },
  async gadget() { const W = this.world; W.busy = true; sfx.blip(); await gadget(this); W.busy = false; },
};
window.MY = G;

// ---------------------------------------------------------------- Titelbild: die Welt selbst als Hintergrund
class Title {
  constructor() { this.k = 0; tween(1.2, k => (this.k = k), easeOut); this.has = !!save.load(); this.sel = 0; this.modal = true; }
  update(dt) {
    const W = G.world;
    if (W) { W.p.px += dt * 9; W.p.x = Math.floor(W.p.px / 16); if (W.p.px > 22 * 16) W.p.px = 8 * 16; W.centerCam(false, dt); W.ambient(dt); for (const q of W.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt; } W.parts = W.parts.filter(q => q.l > 0); G.state.time = (G.state.time + dt * 0.25) % 24; }
    const n = this.has ? 2 : 1; if (pressed('down') || pressed('up')) { this.sel = (this.sel + 1) % n; sfx.blip(); }
    if (input.tap) { const y0 = E.LH * 0.62; if (input.tap.y > y0 - 4 && input.tap.y < y0 + n * 24) { this.sel = Math.floor((input.tap.y - y0) / 24); this.go(); } }
    if (pressed('a')) this.go();
  }
  async go() { if (this.gone) return; this.gone = true; sfx.ok(); await fadeTo(1, 0.4); pop(this); pop(G.world); if (this.has && this.sel === 0) begin(save.load()); else newGame(); }
  drawUI(c) {
    const k = this.k, cx = E.LW / 2, y = E.LH * 0.2;
    const g = c.createLinearGradient(0, 0, 0, E.LH);
    g.addColorStop(0, 'rgba(8,10,24,.75)');
    g.addColorStop(0.45, 'rgba(8,10,24,.1)');
    g.addColorStop(1, 'rgba(8,10,24,.8)');
    c.fillStyle = g;
    c.fillRect(0, 0, E.LW, E.LH);
    c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = font(34, 800);
    c.fillStyle = 'rgba(0,0,0,.5)';
    c.fillText('MYTHARA', cx + 1, y + 2 + (1 - k) * 10);
    const tg = c.createLinearGradient(0, y - 16, 0, y + 16);
    tg.addColorStop(0, '#fff6d8');
    tg.addColorStop(0.5, '#f2c14e');
    tg.addColorStop(1, '#d8823a');
    c.fillStyle = tg;
    c.fillText('MYTHARA', cx, y + (1 - k) * 10);
    c.fillStyle = COL.teal; c.fillRect(cx - 60 * k, y + 21, 120 * k, 1); label(c, 'DAS ERBE DER STURMWÄCHTER', cx, y + 26, 7.5, COL.ink, 'center', 700);
    const items = this.has ? ['Weiter', 'Neues Spiel'] : ['Neues Spiel'], y0 = E.LH * 0.62;
    items.forEach((t, i) => { const on = i === this.sel; panel(c, cx - 62, y0 + i * 24, 124, 20, { r: 10, line: on ? 'rgba(242,193,78,.95)' : 'rgba(255,255,255,.2)', top: on ? 'rgba(60,50,30,.9)' : 'rgba(20,26,48,.7)', bot: 'rgba(12,16,32,.8)' }); label(c, t, cx, y0 + i * 24 + 5.5, 9.5, on ? COL.gold : COL.ink, 'center', 700); });
    label(c, 'v1.82 – Geschichte + Nachspiel', cx, E.LH - 16, 6.5, COL.dim, 'center', 500); c.globalAlpha = 1;
  }
}
async function newGame() {
  G.state = fresh(); music.play('indoor'); await intro(G.state);
  G.world = new World(G); push(G.world); G.world.load('home', 4, 5, 'down'); G.world.busy = true; await fadeTo(0, 0.6);
  await say(['Lindenhain, ein Dorf am Rand der Lindenmark.', 'Heute Nacht hat es wieder gewittert, obwohl kein Wölkchen am Himmel stand …']);
  G.world.busy = false; G.autosave();
}
function begin(s) { G.state = { ...fresh(), ...s }; G.state.bag.epteiler ||= 1;
  // Einmaliger Ausgleich (Wunsch des Spielers): alle Team-Mythen unter Level 12 steigen auf Level 12, höhere bleiben unverändert
  // Nachholweg (v1.41): Wer schon in der Zentrale steht, trifft dort jetzt auf stärkere Gegner – einmaliger Ausgleich auf Level 30
  if (!G.state.flags.lv30) { const f = G.state.flags; if (f.zAnkunft && !f.kap3) { let n = 0; for (const m of G.state.team) if (m.lvl < 30) { n++; m.lvl = 30; m.xp = xpFor(30); for (const [l, id] of SPECIES[m.sp].learn) if (l <= 30 && !m.moves.includes(id)) { m.moves.push(id); if (m.moves.length > 4) m.moves.shift(); } m.hp = maxHp(m); } if (n) setTimeout(() => toast('Dein Team ist jetzt auf Level 30.'), 1500); } f.lv30 = 1; }
  if (!G.state.flags.lv31) { let n = 0; if (G.state.team.some(m => m.lvl >= 18)) for (const m of G.state.team) if (m.lvl < 31) { n++; m.lvl = 31; m.xp = xpFor(31); for (const [l, id] of SPECIES[m.sp].learn) if (l <= 31 && !m.moves.includes(id)) { m.moves.push(id); if (m.moves.length > 4) m.moves.shift(); } m.hp = maxHp(m); } if (n) setTimeout(() => toast('Dein Team ist jetzt auf Level 31.'), 1500); G.state.flags.lv31 = G.state.flags.lv27 = 1; } // Wunsch des Nutzers, einmalig
  if (!G.state.flags.lv27) { let n = 0; if (G.state.team.some(m => m.lvl >= 18)) for (const m of G.state.team) if (m.lvl < 27) { n++; m.lvl = 27; m.xp = xpFor(27); for (const [l, id] of SPECIES[m.sp].learn) if (l <= 27 && !m.moves.includes(id)) { m.moves.push(id); if (m.moves.length > 4) m.moves.shift(); } m.hp = maxHp(m); } if (n) setTimeout(() => toast('Dein Team ist jetzt auf Level 27.'), 1500); G.state.flags.lv27 = 1; } // Wunsch des Nutzers, einmalig
  if (!G.state.flags.lv12) { G.state.flags.lv12 = 1; for (const m of G.state.team) if (m.lvl < 12) { m.lvl = 12; m.xp = xpFor(12); for (const [l, id] of SPECIES[m.sp].learn) if (l <= 12 && !m.moves.includes(id)) { m.moves.push(id); if (m.moves.length > 4) m.moves.shift(); } m.hp = maxHp(m); } } // EP-Teiler gibt es von Anfang an
  G.world = new World(G); push(G.world); G.world.load(s.map, s.x, s.y, s.dir); fadeTo(0, 0.5); }
// Titel: Dorf in der Abenddämmerung
G.state = { ...fresh(), time: 19.3, map: 'lindenhain' }; G.world = new World(G); G.world.quiet = true; push(G.world); G.world.load('lindenhain', 8, 12, 'right'); G.world.busy = true; G.world.p.hidden = true;
const q = new URLSearchParams(location.search);
if (q.has('dev')) { pop(G.world); const s = fresh(); Object.assign(s, { map: q.get('map') || 'lindenhain', x: +(q.get('x') || 13), y: +(q.get('y') || 12), time: +(q.get('t') || 10) }); s.flags = { intro: 1, starter: 'glimmko', tovin1: 1, schneiden: 1, reiten: 1, moved: 1 }; s.team = [mkMon('glimmko', 7)]; s.bag = { siegelstein: 5, heiltrank: 3 }; begin(s); }
else push(new Title());
start();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
