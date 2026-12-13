// Der Raum: Der GASTGEBER hält den ganzen Zustand (Spielerliste, gewähltes Spiel, Spielstand) und prüft jeden Befehl.
// Mitspieler schicken nur Wünsche und bekommen nach jeder Änderung ihre Ansicht zurück (geheime Teile sind dort entfernt).
// Beide Klassen bieten dasselbe: .view, .act(nachricht), .on(view), .onStatus(text|null), .close()
import { GAMES } from './games/index.js';
export const MAXP = 6;
const SAVE = 'tischrunde.room';
const name = s => String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'Gast';

export class Host {
  constructor(tr, code, me, saved) {
    this.tr = tr; this.isHost = true; this.me = me; this.conns = new Map(); this.pingT = 0;
    this.room = saved || { code, players: [], sel: 'slf', opts: {}, gid: null, st: null };
    if (!saved) this.add(me.dev, me.name, me.dev);
    for (const p of this.room.players) p.on = p.dev === me.dev;
    tr.onMsg = (from, m) => this.msg(from, m);
    tr.onLeave = from => { this.conns.delete(from); this.presence(); };
    tr.onStatus = s => this.onStatus && this.onStatus(s === 'lost' ? 'Vermittlung weg – neue Handys können gerade nicht beitreten' : null);
    this.timer = setInterval(() => this.tick(), 250);
  }
  add(id, n, dev) {
    const used = this.room.players.map(p => p.col); let col = 0; while (used.includes(col)) col++;
    this.room.players.push({ id, name: name(n), dev, col, on: true });
  }
  devOn(dev) { if (dev === this.me.dev) return true; for (const c of this.conns.values()) if (c.dev === dev) return true; return false; }
  presence() { let ch = false; for (const p of this.room.players) { const on = this.devOn(p.dev); if (p.on !== on) { p.on = on; ch = true; } } if (ch) this.push(); }
  msg(from, m) {
    if (!m || typeof m !== 'object') return;
    const now = Date.now(), R = this.room;
    if (m.t === 'hello') {
      const dev = String(m.dev || '').slice(0, 24); if (!dev || dev === this.me.dev) return;
      if (!R.players.some(p => p.dev === dev)) {
        if (R.players.length >= MAXP) { this.tr.send(from, { t: 'no', why: 'Der Raum ist voll (6 Spieler).' }); return; }
        this.add(dev, m.name, dev);
      } else if (!R.gid) { const p = R.players.find(p => p.id === dev); if (p) p.name = name(m.name); }
      for (const [k, c] of this.conns) if (c.dev === dev && k !== from) { this.conns.delete(k); this.tr.drop && this.tr.drop(k); }   // alte Verbindung desselben Handys
      this.conns.set(from, { dev, seen: now });
      for (const p of R.players) p.on = this.devOn(p.dev);
      this.push(); return;
    }
    const c = this.conns.get(from); if (!c) return;
    c.seen = now;
    if (m.t !== 'p') this.handle(c.dev, m);
  }
  act(m) { this.handle(this.me.dev, m); }
  handle(dev, m) {
    const R = this.room, boss = dev === this.me.dev, G = GAMES[R.gid], now = Date.now();
    switch (m.t) {
      case 'cmd': {
        if (!R.st) return;
        const pi = m.pi | 0, p = R.st.ps[pi]; if (!p || p.dev !== dev) return;   // wer darf: entscheidet die Verbindung, nicht die Nachricht
        const r = G.cmd(R.st, pi, m.c || {}, now);
        if (r && r.x) { this.tr.send(null, { t: 'x', d: r.x }); this.onX && this.onX(r.x); }   // kleines Ereignis (z. B. Zeichenstriche) statt vollem Stand
        else if (!r) this.push();
        return;
      }
      case 'name': { if (R.gid) return; const p = R.players.find(p => p.id === dev); if (p) { p.name = name(m.name); this.push(); } return; }
      case 'leave': { if (boss) return; if (!R.gid) R.players = R.players.filter(p => p.dev !== dev); this.push(); return; }
    }
    if (!boss) return;
    switch (m.t) {
      case 'sel': if (!R.gid && GAMES[m.g]) { R.sel = m.g; this.push(); } return;
      case 'opt': if (!R.gid && GAMES[m.g]) { R.opts[m.g] = GAMES[m.g].options ? GAMES[m.g].options(m.o) : {}; this.push(); } return;
      case 'local': if (!R.gid && R.players.length < MAXP) { this.add(dev + '#' + Math.random().toString(36).slice(2, 6), m.name, dev); this.push(); } return;
      case 'kick': { if (R.gid || m.id === dev) return; const p = R.players.find(p => p.id === m.id); if (!p) return; R.players = R.players.filter(q => p.id === p.dev ? q.dev !== p.dev : q.id !== p.id); this.push(); return; }
      case 'start': {
        if (R.gid) return; const g = GAMES[R.sel];
        const ps = R.players.filter(p => p.on && (g.hot || p.id === p.dev)).map(p => ({ id: p.id, name: p.name, dev: p.dev, col: p.col }));
        if (ps.length < g.min || ps.length > g.max) return;
        R.st = g.init(ps, R.opts[R.sel], now); R.gid = R.sel; this.push(); return;
      }
      case 'quit': R.gid = null; R.st = null; this.push(); return;
    }
  }
  viewFor(dev) {
    const R = this.room, now = Date.now(); let st = null, mine = [];
    if (R.st) { R.st.ps.forEach((p, i) => { if (p.dev === dev) mine.push(i); }); st = GAMES[R.gid].view(R.st, mine, now); }
    return { code: R.code, players: R.players, sel: R.sel, opts: R.opts, gid: R.gid, st, mine, host: dev === this.me.dev, dev };
  }
  push() {
    for (const [k, c] of this.conns) this.tr.send(k, { t: 'room', v: this.viewFor(c.dev) });
    this.view = this.viewFor(this.me.dev);
    try { localStorage.setItem(SAVE, JSON.stringify({ ts: Date.now(), dev: this.me.dev, room: this.room })); } catch { }
    this.on && this.on(this.view);
  }
  tick() {
    const now = Date.now(), R = this.room; let gone = false;
    for (const [k, c] of this.conns) if (now - c.seen > 12000) { this.conns.delete(k); gone = true; }
    if (gone) this.presence();
    if (R.st && GAMES[R.gid].tick && GAMES[R.gid].tick(R.st, now)) this.push();
    if (now - this.pingT > 3000) { this.pingT = now; this.tr.send(null, { t: 'p' }); }
  }
  close() { clearInterval(this.timer); this.tr.send(null, { t: 'bye' }); try { localStorage.removeItem(SAVE); } catch { } setTimeout(() => this.tr.close(), 200); }
}
// Gespeicherter Raum des Gastgebers (z. B. nach versehentlichem Schließen), höchstens 3 Stunden alt
export function savedRoom(dev) {
  try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.dev === dev && Date.now() - s.ts < 3 * 3600e3 && s.room && s.room.code) return s.room; } catch { }
  return null;
}

export class Client {
  constructor(tr, code, me) {
    this.tr = tr; this.isHost = false; this.me = me; this.code = code; this.last = Date.now(); this.view = null;
    tr.onMsg = (from, m) => {
      if (!m) return; this.last = Date.now();
      if (m.t === 'room') { this.view = m.v; this.on && this.on(m.v); }
      else if (m.t === 'x') { this.onX && this.onX(m.d); }
      else if (m.t === 'no') { this.onEnd && this.onEnd(m.why); }
      else if (m.t === 'bye') { this.onEnd && this.onEnd('Der Gastgeber hat den Raum geschlossen.'); }
    };
    tr.onLeave = () => this.retry();
    this.timer = setInterval(() => { if (this.re) return; this.tr.send(null, { t: 'p' }); if (Date.now() - this.last > 10000) this.retry(); }, 3000);
    this.vis = () => { if (!document.hidden && Date.now() - this.last > 5000) this.retry(); };
    document.addEventListener('visibilitychange', this.vis);
    this.hello();
  }
  hello() { this.tr.send(null, { t: 'hello', dev: this.me.dev, name: this.me.name }); }
  act(m) { this.tr.send(null, m); }
  retry() {   // Verbindung weg: so lange anklopfen, bis der Gastgeber wieder da ist
    if (this.re || this.closed) return;
    this.re = true; this.onStatus && this.onStatus('Verbindung weg – ich versuche es weiter …');
    const loop = () => {
      if (this.closed) return;
      this.tr.redial().then(() => { this.re = false; this.last = Date.now(); this.hello(); this.onStatus && this.onStatus(null); }, () => setTimeout(loop, 2500));
    };
    loop();
  }
  close() { this.closed = true; clearInterval(this.timer); document.removeEventListener('visibilitychange', this.vis); this.tr.send(null, { t: 'leave' }); setTimeout(() => this.tr.close(), 150); }
}
