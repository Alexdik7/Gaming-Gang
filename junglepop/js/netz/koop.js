// Zusammen spielen: Raum, Züge und Abgleich. Kennt weder Bildschirm noch Leitung, darum prüfbar ohne Browser.
// Prinzip: Alle Geräte rechnen dieselbe Partie. Der Gastgeber sammelt alle Befehle, schnürt sie zehnmal je Sekunde zu einem Zug (Befehle + Rechenschritte) und schickt ihn an alle.
// Nach jeder Runde geht sein Stand mit herum. Weicht ein Gerät ab (andere Rechenart im Browser), übernimmt es ihn. Wer neu dazukommt, bekommt den letzten Stand und alle Züge seitdem.
import { World } from '../sim/world.js';
import { HZ, DIFF } from '../config.js';
import { HEROES } from '../data/heroes.js';
import { MAPS } from '../data/map.js';
import { REGELN } from '../data/regeln.js';
export const TAKT = .1, PLAETZE = 4, FARBEN = ['Grün', 'Blau', 'Orange', 'Lila'], RUFE = ['Daumen hoch', 'Hilfe!', 'Achtung!', 'Danke', 'Haha', 'Moment', 'Los geht’s', 'Gut gemacht'];
const PULS = 1, STUMM = 6, ALLEIN = 45, STAU = 25, TURBO = 15;   // Sekunden: Lebenszeichen, gilt als weg, geht ohne ihn weiter. Züge: Rückstand, auf den gewartet wird; ab hier wird nachgerechnet statt gezeigt
const DARF = new Set(['build', 'sofort', 'up', 'sell', 'level', 'mode', 'aim', 'finger', 'pop', 'fuse', 'grad', 'opfer', 'halt', 'ernte', 'abheben', 'ware', 'trumpf', 'wechsel', 'raeumen', 'abil', 'start', 'weiter', 'gabe']);
const zahl = v => typeof v === 'number' && Number.isFinite(v), kurz = v => typeof v === 'string' && /^[\w.:-]{0,40}$/.test(v);
// Fremde Befehle nur mit bekannten Feldern annehmen
const kopie = o => JSON.parse(JSON.stringify(o));
export function sauber(c) { if (!c || !DARF.has(c.a)) return null; const o = {}; for (const k in c) { const v = c[k]; if (zahl(v) || kurz(v) || (k === 'with' && Array.isArray(v) && v.length < 200 && v.every(zahl))) o[k] = v; else if (v != null) return null; } delete o.p; return o; }

export class Koop {
  // o = { netz, kid: Kennung dieses Geräts (zufällig), held, wis: [Wissen], v: Version, auf: { raum, beginn, neu, ruf, stand, ende, schritt } }
  constructor(o) { Object.assign(this, { host: false, code: '', ich: 0, sitze: [], map: 'lichtung', diff: 'leicht', regel: '', laeuft: false, w: null, stell: { tempo: 1, auto: false }, bereit: false, zu: false }, o); this.auf ||= {}; this.leer(); }
  leer() { this.raus = []; this.q = 0; this.wart = new Map(); this.schlange = []; this.zug = null; this.u = this.k = 0; this.i = 0; this.zuege = []; this.snap = null; this.t = 0; this.pulsT = 0; this.hostT = 0; this.weg = false; this.nachT = 0; this.abw = 0; this.phase = ''; this.ruheT = 0; this.holt = false; this.rufZ = -9; }
  sende(an, m) { if (this.netz) this.netz.send(an, JSON.stringify(m)); }
  hoere() { const N = this.netz; N.onMsg = (von, s) => { let m; try { m = JSON.parse(s); } catch { return; } if (m && typeof m === 'object') this.host ? this.vonGast(von, m) : this.vomHost(m); }; N.onLeave = id => this.fort(id); N.onJoin = () => {}; }

  // ───────── Raum ─────────
  // d = gemerkte Partie, die weitergehen soll
  async oeffne(code, d) { this.host = true; this.code = code; this.hoere(); await this.netz.host(code); if (d) this.weiter(d); if (!this.sitze.length) this.sitze = [{ kid: this.kid, held: this.held, wis: this.wis, bereit: false, da: 1 }]; this.teile(); }
  async komm(code) { this.host = false; this.code = code; this.hoere(); await this.netz.join(code); this.hallo(); }
  hallo() { this.hostT = 0; this.sende(null, { t: 'hallo', v: this.v, kid: this.kid, held: this.held, wis: this.wis }); }
  // Der Gastgeber teilt allen mit, wer wo sitzt. Kennungen und Wissen der anderen gehen niemanden etwas an
  raum() { return { code: this.code, map: this.map, diff: this.diff, regel: this.regel, laeuft: this.laeuft && !this.w?.over(), offen: !!this.w, sitze: this.sitze.map(s => ({ held: s.held, bereit: !!s.bereit, da: s.da, still: !!s.still, halt: !!s.halt })), stell: this.stell }; }
  teile() { if (!this.host) return; const r = this.raum(); this.sitze.forEach((s, p) => { if (s.id) this.sende(s.id, { t: 'raum', r, p }); }); this.auf.raum?.(); }
  // Eigene Wahl am Lagerfeuer
  setz(o) { if (this.laeuft) return; const s = this.sitze[this.ich]; if (o.held) this.held = o.held; if (o.wis) this.wis = o.wis; if (s) Object.assign(s, o); if (this.host) this.teile(); else { this.sende(null, { t: 'setz', ...o }); this.auf.raum?.(); } }
  waehle(map, diff, regel = '') { if (!this.host || this.laeuft) return; this.map = map; this.diff = diff; this.regel = regel; for (const s of this.sitze) if (s.id) s.bereit = false; this.teile(); }
  alleBereit() { return this.sitze.length > 1 && this.sitze.every((s, i) => i === 0 || s.bereit); }
  wirf(p) { const s = this.sitze[p]; if (!this.host || !s?.id || this.laeuft) return; this.sende(s.id, { t: 'nein', warum: 'raus' }); this.sitze.splice(p, 1); this.teile(); }

  vonGast(id, m) {
    if (m.t === 'hallo') {
      const nein = warum => this.sende(id, { t: 'nein', warum }); if (m.v !== this.v) return nein('version'); if (!kurz(m.kid)) return; let p = this.sitze.findIndex(s => s.kid === m.kid); if (p === 0) return nein('selbst');
      if (p < 0) { if (this.laeuft) return nein('laeuft'); if (this.sitze.length >= PLAETZE) return nein('voll'); p = this.sitze.push({ kid: m.kid, bereit: false, da: 1 }) - 1; }
      const s = this.sitze[p]; if (s.id && s.id !== id) this.netz.drop?.(s.id); s.id = id; s.t = this.t; s.still = s.fort = false; if (!this.laeuft) this.nimm(s, m); s.ack = this.i; this.teile(); if (this.laeuft && !this.w?.over()) { if (!s.da) this.lege({ a: 'da', i: p, da: 1 }); s.da = 1; this.sende(id, { t: 'nach', s: this.snap, z: this.zuege, i: this.i - this.zuege.length, p }); this.teile(); } return;
    }
    const p = this.sitze.findIndex(s => s.id === id), s = this.sitze[p]; if (!s) { if (m.t === 'puls') this.sende(id, { t: 'wer' }); return; }   // Gastgeber neu gestartet: wer schon zuhört, stellt sich noch einmal vor
    s.t = this.t; if (s.still) { s.still = false; this.melde(); } if (this.laeuft && !s.da && !s.fort && m.t !== 'tschuess') { s.da = 1; this.lege({ a: 'da', i: p, da: 1 }); this.melde(); }
    if (m.t === 'puls') s.ack = zahl(m.i) ? m.i : 0;
    else if (m.t === 'setz') { if (this.laeuft && !this.w?.over()) return; this.nimm(s, m); if ('bereit' in m) s.bereit = !!m.bereit; this.teile(); }
    else if (m.t === 'c' && Array.isArray(m.L)) { if (this.laeuft && s.da) for (const c of m.L.slice(0, 40)) { const o = sauber(c); if (o) this.raus.push({ ...o, p }); } }
    else if (m.t === 'ruf') this.rufe(p, m.n);
    else if (m.t === 'stell') this.stelle(p, m);
    else if (m.t === 'tschuess') { s.fort = true; this.fort(id); }
  }
  nimm(s, m) { if (HEROES[m.held]) s.held = m.held; s.held ||= 'kiko'; if (Array.isArray(m.wis)) s.wis = m.wis.filter(kurz).slice(0, 400); }
  vomHost(m) {
    if (this.zu) return; this.hostT = 0; if (this.weg) { this.weg = false; this.auf.stand?.(); }
    if (m.t === 'raum') { const r = m.r; if (!r || !Array.isArray(r.sitze)) return; this.ich = m.p; this.map = MAPS[r.map] ? r.map : 'lichtung'; this.diff = DIFF[r.diff] ? r.diff : 'leicht'; this.regel = REGELN[r.regel] ? r.regel : ''; this.laeuft = !!r.laeuft; this.offen = !!r.offen; this.sitze = r.sitze.slice(0, PLAETZE).map(s => ({ held: HEROES[s.held] ? s.held : 'kiko', bereit: !!s.bereit, da: s.da ? 1 : 0, still: !!s.still, halt: !!s.halt })); this.nimmStell(r.stell); this.auf.raum?.(); }
    else if (m.t === 'wer') this.hallo();
    else if (m.t === 'los') { this.ich = m.p; this.beginne(m.d); }
    else if (m.t === 'zug') { if (this.w) this.schlange.push(m.z); else if (this.t - this.rufZ > 2) { this.rufZ = this.t; this.hallo(); } }   // schon am Lagerfeuer, aber die anderen spielen weiter: mit hinein
    else if (m.t === 'rund') { if (this.w) this.schlange.push({ s: m.s }); }
    else if (m.t === 'nach') { this.ich = m.p; this.laeuft = true; this.schlange = [...m.z]; this.zug = null; this.i = m.i; this.raus = []; this.wart.clear(); this.lade(m.s, !this.w); }
    else if (m.t === 'stand') { this.nimmStell(m.stell); (m.sitze || []).forEach((s, i) => Object.assign(this.sitze[i] || {}, { da: s.da, still: !!s.still, halt: !!s.halt })); this.auf.stand?.(); }
    else if (m.t === 'ruf') this.auf.ruf?.(m.p, m.n | 0);
    else if (m.t === 'nein') { this.zu = true; this.auf.ende?.(m.warum); }
    else if (m.t === 'ende') { this.weg = this.zu = true; this.netz.close(); this.auf.ende?.('ende'); }
  }
  nimmStell(s) { if (s) this.stell = { tempo: [1, 2, 3].includes(s.tempo) ? s.tempo : 1, auto: !!s.auto }; }
  // Eine Leitung ist weg. Im Raum wird der Platz frei, in der Partie warten wir auf ihn, außer er ist selbst gegangen
  fort(id) {
    if (!this.host) { if (id === 'host' && !this.zu && !this.weg) { this.weg = true; this.nachT = 0; this.auf.stand?.(); } return; }
    const p = this.sitze.findIndex(s => s.id === id), s = this.sitze[p]; if (!s) return; s.id = null; if (!this.laeuft) { this.sitze.splice(p, 1); this.teile(); return; } if (s.fort) this.ohne(p); else { s.still = true; this.melde(); }
  }
  // Ohne ihn weiter: seine Affen gehören so lange allen
  ohne(p) { const s = this.sitze[p]; if (!this.host || !s || p === 0 || !s.da) return; s.da = 0; s.still = s.halt = false; this.lege({ a: 'da', i: p, da: 0 }); this.melde(); }
  melde() { if (this.host) this.sende(null, { t: 'stand', stell: this.stell, sitze: this.sitze.map(s => ({ da: s.da, still: s.still, halt: s.halt })) }); this.auf.stand?.(); }
  // Tempo, Autostart und Pause gelten für alle
  stelle(p, m) { if ('tempo' in m || 'auto' in m) this.nimmStell({ ...this.stell, ...m }); const s = this.sitze[p]; if ('halt' in m && s) s.halt = !!m.halt; this.melde(); }
  // Jemand bleibt lange im Menü: Der Gastgeber lässt das Spiel trotzdem weiterlaufen
  weck() { if (!this.host) return; for (const s of this.sitze) s.halt = false; this.melde(); }
  will(m) { if (this.host) this.stelle(this.ich, m); else { const s = this.sitze[this.ich]; if ('halt' in m && s) s.halt = !!m.halt; this.sende(null, { t: 'stell', ...m }); } }
  rufe(p, n) { n |= 0; const s = this.sitze[p]; if (n < 0 || n >= RUFE.length || !s || this.t - (s.rufT ?? -9) < .8) return; s.rufT = this.t; this.sende(null, { t: 'ruf', p, n }); this.auf.ruf?.(p, n); }
  ruf(n) { if (this.host) this.rufe(this.ich, n); else this.sende(null, { t: 'ruf', n }); }
  // Verlassen. Geht der Gastgeber, ist der Raum zu
  geh() { if (this.zu) return; this.zu = true; this.sende(null, { t: this.host ? 'ende' : 'tschuess' }); const N = this.netz; this.netz = null; if (N) setTimeout(() => N.close(), 250); }
  // Der Gastgeber ist weg: dieses Gerät spielt allein weiter und bekommt die Affen der anderen dazu
  allein() { const N = this.netz; this.netz = null; try { N?.close(); } catch { /* schon zu */ } this.host = true; this.weg = this.zu = false; this.schlange = this.schlange.filter(z => !z.s); this.raus = []; this.sitze.forEach((s, i) => { s.still = s.halt = false; s.id = null; if (i !== this.ich) { if (s.da) this.lege({ a: 'da', i, da: 0 }); s.da = 0; } }); this.auf.stand?.(); }

  // ───────── Partie ─────────
  los() { if (!this.host || !this.alleBereit()) return false; const d = { map: this.map, diff: this.diff, regel: this.regel, wis: [...new Set(this.sitze.flatMap(s => s.wis || []))], ko: { n: this.sitze.length, held: this.sitze.map(s => s.held) } }; this.laeuft = true; this.sitze.forEach((s, p) => { s.bereit = s.halt = false; s.ack = 0; s.t = this.t; if (s.id) this.sende(s.id, { t: 'los', d, p }); }); this.beginne(d); this.teile(); return true; }
  beginne(d) { this.leer(); this.laeuft = true; d.ko.held = d.ko.held.map(h => HEROES[h] ? h : 'kiko'); this.w = new World(d); this.w.ich = this.ich; this.snap = kopie(this.w.bild()); this.phase = this.w.phase; this.auf.beginn?.(this.w); }
  // Gespeicherter Stand des Gastgebers: alle anderen fehlen noch, bis sie wiederkommen
  weiter(d) { this.leer(); this.sitze = d.sitze.map((s, i) => ({ ...s, da: i ? s.da : 1, still: !!i && !!s.da, seit: Infinity, halt: false, id: null, t: 0 })); this.sitze[0].kid = this.kid; this.map = d.snap.map; this.diff = d.snap.diff; this.regel = d.snap.regel || ''; this.nimmStell(d.stell); this.laeuft = true; this.lade(d.snap, true); }
  // Was der Gastgeber sich merkt, falls das iPhone die App beendet
  merk() { return { code: this.code, snap: this.snap, stell: this.stell, sitze: this.sitze.map(({ kid, held, wis, da }) => ({ kid, held, wis, da })) }; }
  lade(s, erst) { this.snap = s; this.zuege = []; const w = World.load(s); w.ich = this.ich; this.w = w; this.phase = w.phase; if (erst) this.auf.beginn?.(w, true); else this.auf.neu?.(w); }
  // Nach dem Sieg kann jeder das freie Spiel starten, solange die Partie beim Gastgeber noch steht
  freiGeht() { return !!this.w && this.w.phase === 'won' && (this.host || (!!this.netz && !this.zu && !this.weg && this.offen !== false)); }
  // Zurück ans Lagerfeuer
  heim() { this.w = null; this.leer(); if (!this.host) { this.laeuft = false; this.auf.raum?.(); return; } this.laeuft = false; this.sitze = this.sitze.filter((s, i) => !i || s.id); for (const s of this.sitze) { s.da = 1; s.still = s.halt = false; } this.teile(); }

  // Eigener Befehl. dann(r) kommt, sobald er ausgeführt ist. Ziehen mit dem Finger ersetzt den noch nicht verschickten Vorgänger
  befehl(c, dann) { const o = { ...c, p: this.ich, q: ++this.q }; if (dann) this.wart.set(o.q, dann); if (c.a === 'finger' || c.a === 'aim') { const i = this.raus.findIndex(x => x.a === c.a && x.id === c.id && x.p === this.ich); if (i >= 0) { this.wart.delete(this.raus[i].q); this.raus.splice(i, 1); } } this.raus.push(o); }
  lege(c) { this.raus.push({ ...c, p: 0 }); }
  fuehre(L) { const w = this.w; for (const c of L) { let r = false; try { r = w.do(c); } catch (e) { console.error(e); } this.auf.schritt?.(w, c, r); if (c.p === this.ich && c.q) { const f = this.wart.get(c.q); if (f) { this.wart.delete(c.q); f(r); } } } }
  // Warum steht das Spiel? '' = es läuft
  steht() { const S = this.sitze; if (this.weg) return 'host'; if (S.some(s => s.da && s.still)) return 'still'; if (S.some(s => s.da && s.halt)) return 'halt'; return ''; }
  haengt() { return this.sitze.some((s, i) => i && s.da && s.id && this.i - (s.ack || 0) > STAU); }
  naechster() { const w = this.w, c = this.raus, n = w.phase === 'fight' && !this.steht() && !this.haengt() ? Math.round(HZ * TAKT) * this.stell.tempo : 0; if (!c.length && !n) return null; this.raus = []; const z = n ? { n } : {}; if (c.length) z.c = c; this.zuege.push(z); this.sende(null, { t: 'zug', z }); return z; }
  // Nach der Runde: Stand vergleichen bzw. verschicken
  abgleich() { const w = this.w; if (this.host && ((this.phase === 'fight' && w.phase !== 'fight') || (this.phase === 'won' && w.phase === 'build'))) { this.snap = kopie(w.bild()); this.zuege = []; this.sende(null, { t: 'rund', s: this.snap }); this.auf.rund?.(); } this.phase = w.phase; }
  pruefe(s) { if (this.w.over() && this.w.phase === s.phase) { this.snap = s; this.zuege = []; return true; } const a = JSON.stringify(this.w.bild()), b = JSON.stringify(s); if (a === b) { this.snap = s; this.zuege = []; return true; } this.abw++; this.lade(s); return false; }

  // dt Sekunden weiter. halt = eine Szene läuft, dann rechnet niemand. Antwort: { s: gerechnete Zeit, a: Anteil des nächsten Schritts }
  lauf(dt, halt) {
    this.uhr(dt); const w0 = this.w; if (!w0 || halt) return { s: 0, a: 0 }; if (!this.host && this.raus.length && !this.weg) { this.sende(null, { t: 'c', L: this.raus.map(({ p, ...c }) => c) }); this.raus = []; }
    if (!this.host && (this.holt || this.schlange.length > TURBO)) return this.hole(); let rest = dt, n = 0;
    while (this.w) {
      if (!this.zug) { let z; if (this.host) z = this.naechster(); else { z = this.schlange.shift(); if (z?.s) { this.pruefe(z.s); continue; } } if (!z) break; this.zug = z; this.u = this.k = 0; if (z.c) this.fuehre(z.c); if (!z.n) { this.fertig(); continue; } }
      if (rest <= 0) break; const Z = this.zug, e = this.host ? 1 : 1 + Math.max(0, this.schlange.length - 1) * .25, d = Math.min(rest * e, TAKT - this.u); this.u += d; rest -= d / e; const voll = this.u >= TAKT - 1e-9, soll = voll ? Z.n : Math.floor(Z.n * this.u / TAKT); while (this.k < soll) { this.k++; if (this.w.phase === 'fight') { this.w.step(); n++; this.auf.schritt?.(this.w); } } if (voll) this.fertig();
    }
    return { s: n / HZ, a: this.zug?.n ? this.zug.n * this.u / TAKT - this.k : 0 };
  }
  fertig() { this.zug = null; this.i++; this.abgleich(); }
  // Rückstand aufholen: 25 ms je Bild rechnen, gezeigt wird erst das Ergebnis
  hole() {
    const t0 = performance.now(); this.holt = true; while (this.w && this.schlange.length > 1 && performance.now() - t0 < 25) { let z = this.zug; if (!z) { z = this.schlange.shift(); this.k = 0; if (z.s) { this.pruefe(z.s); continue; } if (z.c) this.fuehre(z.c); } for (; this.k < (z.n || 0); this.k++) if (this.w.phase === 'fight') { this.w.step(); this.auf.schritt?.(this.w); } this.fertig(); }
    if (this.schlange.length <= 1) { this.holt = false; this.auf.neu?.(this.w, true); } return { s: 0, a: 0 };
  }
  // Lebenszeichen, Aussetzer, Wiederwählen
  uhr(dt) {
    const T = this.t += dt; if ((this.pulsT += dt) >= PULS) { this.pulsT = 0; this.sende(null, { t: 'puls', i: this.i }); }
    if (this.host) { this.sitze.forEach((s, p) => { if (!p || !s.da || !this.laeuft) return; if (s.id && !s.still && T - (s.t || 0) > STUMM) { s.still = true; s.seit = T; this.melde(); } if (s.still) { s.seit ??= T; if (T - s.seit > ALLEIN) this.ohne(p); } else s.seit = undefined; }); const w = this.w; if (w?.phase === 'build' && (this.ruheT += dt) >= .2) { const n = Math.round(this.ruheT * HZ); this.ruheT = 0; if (w.hat('vK') && w.towers.some(t => t.bed > w.tick)) this.lege({ a: 'ruhe', n }); } return; }
    if (this.zu || !this.netz) return; if (!this.weg && (this.hostT += dt) > STUMM) { this.weg = true; this.nachT = 0; this.auf.stand?.(); } if (this.weg && (this.nachT -= dt) <= 0) { this.nachT = 4; this.netz.redial().then(() => this.hallo(), () => {}); }
  }
}
