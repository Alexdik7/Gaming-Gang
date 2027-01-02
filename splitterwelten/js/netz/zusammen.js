// Zu viert in einer Welt. Der Gastgeber hat die Welt: Er prüft jede Änderung, rechnet die Wesen und verteilt alles.
// Jeder Spieler rechnet seinen eigenen Körper, Beutel und Hunger selbst; der Gastgeber bewahrt beides für das nächste Mal auf (w.gaeste).
// this.ko = null heißt allein. Nachrichten sind kurze JSON-Texte { t: Art, … }, die Arten stehen in vonGast() und vomWirt().
import * as THREE from 'three';
import { VERSION } from '../config.js';
import { S, ID, stoff } from '../data/blocks.js'; import { I, AB } from '../data/dinge.js'; import { WESEN } from '../data/wesen.js';
import { gib, neuerOfen } from '../sim/regeln.js'; import { imWeg } from '../sim/koerper.js';
import { einzel } from '../world/mesh.js'; import { netzGeo } from '../world/welt.js';
import { Figur, ichHand } from '../render/figur.js'; import { blockMaterial } from '../render/licht.js'; import { dingGeo } from '../render/dinge.js';
import { makeTransport, makeCode, explain } from './netz.js'; import { ton } from '../audio.js'; import { opt } from '../save.js'; import { gleiterGeo } from '../himmel.js';
const $ = s => document.querySelector(s), key = (x, y, z) => x + ',' + y + ',' + z, r2 = n => Math.round(n * 100) / 100, winkel = (a, b, f) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * f; };
export const FARBE = ['#3f979c', '#b85468', '#6a7ad0', '#93a84f'];
const ARTEN = Object.keys(WESEN), ZU = ['ruht', 'grast', 'geht', 'schaut', 'schlaeft', 'lauscht', 'flieht', 'panzer', 'droht', 'scharrt', 'rennt', 'taumelt', 'scheut', 'kreist', 'duckt', 'springt', 'jagt', 'holt', 'weicht', 'folgt', 'getragen', 'versteckt', 'werkt', 'redet', 'haut', 'erwacht', 'offen', 'hammer', 'wurf', 'ruft', 'zielt', 'sturz', 'segelt', 'blitze', 'boe', 'haengt', 'graebt', 'regen'], SCHUSS = ['', 'vulkor', 'splitterkrebs', 'fadenweber'];
const F = { boden: 1, nass: 2, ab: 4, schlag: 8, tot: 16, schutz: 32, schlaf: 64, laut: 128, aua: 256, sitz: 512, reit: 1024, gleit: 2048, gleit2: 4096 };
// Spur: zeigt Empfangenes einen Hauch später, dafür gleichmäßig zwischen zwei Meldungen
export class Spur {
  constructor() { this.l = []; this.off = null; }
  push(u, a, jetzt) { const o = jetzt - u; this.off = this.off === null || Math.abs(o - this.off) > .6 ? o : this.off + (o - this.off) * .08; if (this.l.length && u <= this.l[this.l.length - 1][0]) this.l = []; this.l.push([u, a]); if (this.l.length > 12) this.l.shift(); }
  at(jetzt, v = .14) { const t = jetzt - this.off - v, l = this.l; if (!l.length) return null; let i = l.length - 1; while (i > 0 && l[i][0] > t) i--; const a = l[i], b = l[i + 1] || a; return [a[1], b[1], b === a ? 1 : Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))]; }
}
// Ein Mitspieler im Bild. Felder wie bei den Wesen (x, y, z, b, hh, tot), damit man ihn genauso anvisieren kann
class Mit {
  constructor(sp, nr, name) { this.sp = sp; this.nr = nr; this.name = name; this.mensch = 1; this.b = .32; this.hh = 1.75; this.x = this.y = this.z = 0; this.tot = 1; this.a = null; this.spur = new Spur(); this.fig = new Figur(nr); this.fig.o.rotation.order = 'YXZ'; this.fig.o.visible = false; this.bm = blockMaterial(sp.tex); this.hell = [1, 0]; this.schlag = 0; this.hieb = this.baut = 0; sp.sz.add(this.fig.o); const e = this.e = document.createElement('div'); e.className = 'nm'; e.style.setProperty('--c', FARBE[nr]); const b = document.createElement('b'); b.textContent = name; this.m = document.createElement('small'); b.append(this.m); e.append(b); $('#mit').append(e); }
  weg() { this.sp.sz.remove(this.fig.o); this.fig.m.dispose(); this.bm.dispose(); this.geo?.dispose(); this.fig.o.traverse(o => o !== this.ding && o.isMesh && !o.userData.teil && o.geometry?.dispose()); this.e.remove(); }
  empfang(u, a) { const alt = this.a; this.a = a; this.spur.push(u, a, this.sp.zeit); this.tot = a[6] & F.tot ? 1 : 0; if (alt) { if (a[9] !== alt[9]) { this.hieb = .001; if (this.nah(20)) ton('schwung'); } if (a[10] !== alt[10]) this.baut = 1; } if (!alt || a[7] !== alt[7] || a[8] !== alt[8]) this.halte(a[7], a[8]); }
  nah(d) { return Math.hypot(this.x - this.sp.p.x, this.z - this.sp.p.z) < d; }
  halte(m, form) { this.geo?.dispose(); this.geo = null; let g = null; if (m >= AB) { const d = I(m); g = new THREE.Mesh(dingGeo(m), this.fig.m); g.userData.teil = 1; if (d.wz) g.rotation.set(-1.5, Math.PI / 2, 0); else { g.scale.setScalar(.6); g.position.set(0, -.08, -.1); } } else if (m) { this.geo = netzGeo(einzel(m | (S[m].form ? form : 0) << 9)); const q = new THREE.Mesh(this.geo, this.bm); q.frustumCulled = false; q.scale.setScalar(.26 / 128); q.position.set(-.13, -.12, -.3); g = new THREE.Group(); g.add(q); } this.ding = g; this.fig.halte(g); }
  bild(dt) {
    const q = this.spur.at(this.sp.zeit), sp = this.sp; if (!q) return; const [A, B, f] = q, l = i => A[i] + (B[i] - A[i]) * f, fl = this.a[6], o = this.fig.o; this.x = l(0); this.y = l(1); this.z = l(2); const yaw = this.yaw = winkel(A[3], B[3], f), rt = fl & F.reit && sp.herde.l.find(w => w.reiter === this.nr), ry = rt ? WESEN[rt.art].sattel[0] - .74 : 0, k = 1 - Math.exp(-dt * 10);
    if (fl & F.schlag) { const war = this.schlag; this.schlag = (this.schlag + dt * 2.9) % 1; const z = this.a[11]; if (war < .55 && this.schlag >= .55 && z && this.nah(20)) { const m = stoff(sp.welt.hol(...z)); if (m) { ton('schlag', S[m].ton); sp.staub({ x: z[0], y: z[1], z: z[2] }, m, 4, 1.05); } } } else this.schlag = 0;
    if (this.hieb > 0 && (this.hieb += dt / .46) >= 1) this.hieb = 0; this.baut = Math.max(0, this.baut - dt * 4.2);
    this.fig.update(dt, { yaw, kopf: l(4), tempo: l(5), boden: fl & F.boden, nass: fl & F.nass, ab: fl & F.ab, schlag: fl & F.schlag ? this.schlag || .01 : 0, baut: this.baut, hieb: this.hieb, sitzt: fl & F.sitz, reit: fl & F.reit, gleitet: fl & F.gleit }); this.fig.gleit(fl & F.gleit ? gleiterGeo(fl & F.gleit2 ? 2 : 1) : null);
    const liegt = fl & F.schlaf; o.position.set(this.x, this.y + ry + (liegt ? .26 : 0), this.z); o.rotation.x = liegt ? Math.PI / 2 : 0; const weit = Math.hypot(this.x - sp.cam.position.x, this.z - sp.cam.position.z); o.visible = !(fl & F.tot) && weit < 90;
    const h = sp.welt.licht(this.x, this.y + 1, this.z); this.hell = this.hell.map((a, i) => a + (h[i] - a) * k); this.fig.m.uniforms.uOrt.value.set(...this.hell); this.bm.uniforms.uEigen.value.set(...this.hell); this.fig.m.uniforms.uRot.value = fl & F.aua ? 1 : 0;
    // Namensschild, weit weg am Bildrand mit Entfernung, damit man sich wiederfindet
    const v = new THREE.Vector3(this.x, this.y + ry + (liegt ? .9 : 2.05), this.z).project(sp.cam), hi = v.z > 1, [w, hh] = sp.gr; let x = hi ? -v.x : v.x, y = hi ? -.3 : v.y; if (hi) x = Math.sign(x || 1); x = Math.max(-.52, Math.min(.52, x)); y = Math.max(-.3, Math.min(.66, y)); this.e.classList.toggle('an', !(fl & F.tot)); this.e.style.transform = `translate(${(x + 1) / 2 * w}px,${(1 - y) / 2 * hh}px)`; const t = weit > 16 ? Math.round(weit) + ' m' : ''; if (t !== this.mt) this.m.textContent = this.mt = t;
  }
}
const M = {
  // ---- Aufmachen, beitreten, schließen ----
  ko: null,
  koNeu(gast, code) { const t = makeTransport(); this.ko = { gast, code, t, nr: gast ? -1 : 0, mit: new Map(), leute: new Map(), kampf: false, offen: new Map(), frage: new Map(), n: 0, hz: 0, bz: 0, jt: 0, wt: 0, st: 0, nt: 0, gehoert: performance.now(), namen: [] }; if (!this.hoert) { this.hoert = 1; document.addEventListener('visibilitychange', () => { this.koWach(); if (this.ko?.gast && document.hidden) this.koStand(); else if (this.ko) this.ko.gehoert = performance.now(); }); } this.koWach(); return this.ko; },
  async koWach() { try { if (this.ko && !document.hidden && navigator.wakeLock) this.wache = await navigator.wakeLock.request('screen'); } catch { } },
  async koAuf() {
    let f; for (let i = 0; i < 4; i++) { const code = i < 2 && this.w.code || makeCode(), k = this.koNeu(false, code); k.t.onMsg = (von, m) => this.ko === k && this.vonGast(von, JSON.parse(m)); k.t.onLeave = von => this.ko === k && this.koGeht(von); k.t.onJoin = () => { };
      try { await k.t.host(code); this.w.code = code; k.da = 1; this.koLeute(); return ''; } catch (e) { f = e; this.koEnde(); if (!/unavailable-id/.test(e?.type || '')) break; await new Promise(r => setTimeout(r, 1200)); } } return explain(f);
  },
  async koRein(code) {
    this.koEnde(); const k = this.koNeu(true, code); k.t.onMsg = (von, m) => this.ko === k && this.vomWirt(JSON.parse(m)); k.t.onLeave = () => this.ko === k && !k.zu && this.koVerloren();
    try { await k.t.join(code); } catch (e) { if (this.ko === k) this.koEnde(); return explain(e); } if (this.ko !== k) return ''; this.koHallo(); return new Promise(r => { k.fertig = r; setTimeout(() => { if (this.ko === k && !k.drin && !k.kommt) { this.koEnde(); r('Der Gastgeber antwortet nicht. Hat er das Spiel offen?'); } }, 12000); });
  },
  koHallo() { const k = this.ko; k.t.send(null, JSON.stringify({ t: 'hallo', v: VERSION, gid: opt.gid, name: opt.name || 'Gast', p: k.drin ? this.koMein() : null })); },
  koEnde() { const k = this.ko; if (!k) return; this.ko = null; k.zu = 1; clearTimeout(k.neuT); k.fertig?.(''); try { k.t.close(); } catch { } for (const m of k.mit.values()) m.weg(); this.welt.neben = []; this.wache?.release?.().catch?.(() => { }); this.wache = null; },
  // Gastgeber hört auf: Gäste geben noch ihren letzten Stand ab
  async koSchluss() { const k = this.ko; if (!k) return; if (k.gast) { this.koStand(); await new Promise(r => setTimeout(r, 120)); return; } if (!k.leute.size) return; this.alle({ t: 'ende' }); await new Promise(r => setTimeout(r, 450)); },
  koVerloren() {
    const k = this.ko; if (!k || k.verloren) return; if (!k.drin) { const f = k.fertig; k.fertig = null; this.koEnde(); this.kulisse(); this.menue.mitspielen('Die Verbindung ist abgerissen. Versuch es noch einmal.'); f?.(''); return; } k.verloren = 1; k.warte = true;
    this.menue.fenster('fort', '<h2>Verbindung unterbrochen</h2><p>Ich verbinde dich wieder, sobald der Gastgeber erreichbar ist. Deine Sachen bleiben dir.</p><button data-zu>Welt verlassen</button>', () => { }, () => { this.menue.zu(); this.kulisse(); });
    const noch = async () => { if (this.ko !== k || !k.verloren) return; try { await k.t.redial(); if (this.ko === k) this.koHallo(); k.neuT = setTimeout(noch, 9000); } catch { k.neuT = setTimeout(noch, 2500); } }; k.neuT = setTimeout(noch, 600);
  },
  tracht(nr) { if ((this.tr ?? 0) === nr) return; this.tr = nr; this.sz.remove(this.fig.o); this.fig = new Figur(nr); this.sz.add(this.fig.o); this.hand.children[0].geometry = ichHand(nr); this.hk = ''; },
  koListe() { const k = this.ko; return k.gast ? k.namen : [{ nr: 0, name: opt.name || 'Gastgeber' }, ...[...k.leute.values()].filter(l => l.drin).map(l => ({ nr: l.nr, name: l.name, weg: l.weg }))]; },
  koLeute() { const k = this.ko; this.alle({ t: 'leute', l: this.koListe(), kampf: k.kampf }); if (this.menue.art === 'freunde') this.menue.freunde(); },
  koKampf(b) { this.ko.kampf = b; this.koLeute(); this.alle({ t: 'sag', s: b ? 'Achtung: Ihr könnt euch jetzt gegenseitig treffen.' : 'Ihr könnt euch nicht mehr verletzen.' }); },
  // ---- Senden ----
  alle(m, ausser) { const k = this.ko; if (!k || k.gast) return; const s = JSON.stringify(m); for (const [id, l] of k.leute) if (l.drin && l.nr !== ausser) k.t.send(id, s); },
  sendAn(nr, m) { for (const [id, l] of this.ko?.leute || []) if (l.nr === nr && l.drin) this.ko.t.send(id, JSON.stringify(m)); },
  anWirt(m) { this.ko.t.send(null, JSON.stringify(m)); },
  koMein() { const q = this.p, p = {}; for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'flug', 'beutel', 'guertel', 'leben', 'satt', 'luft', 'abnutz', 'tat', 'wirk', 'gold', 'buch', 'magie']) p[k] = q[k]; return { p, bett: this.w.bett || null, buendel: this.w.buendel || [], tipp: this.w.tipp }; },
  koStand() { const k = this.ko; if (!k?.drin || !this.an) return; this.anWirt({ t: 'stand', s: this.koMein() }); },
  // ---- Blöcke: jeder sieht seine Änderung sofort, gültig macht sie der Gastgeber. ja/nein melden das Ergebnis ----
  aendere(l, ja, nein) {
    const k = this.ko, W = this.welt; if (!k?.gast) { this.setzKern(0, l); ja?.(); return; }
    const alt = l.map(([x, y, z]) => W.hol(x, y, z)), n = ++k.n; for (const [x, y, z] of l) { const q = key(x, y, z); k.offen.set(q, (k.offen.get(q) || 0) + 1); } k.frage.set(n, { l, ja, nein }); W.setz(l); this.anWirt({ t: 'b', n, l, alt });
  },
  setzKern(wer, l, alt) { this.technikVor(wer, l); for (const [i, [x, y, z, v]] of l.entries()) { const a = this.welt.wert(x, y, z) ?? alt?.[i] ?? 0, u = S[stoff(a)]?.nutz; if (stoff(a) === ID.truhe_alt && stoff(v) !== ID.truhe_alt) this.altTruhe(key(x, y, z), 1); if ((u === 'ofen' || u === 'kiste') && S[stoff(v)]?.nutz !== u) { const k = key(x, y, z), was = u === 'ofen' ? 'oefen' : 'kisten'; this.ausraeumen({ x, y, z }, wer); this.lagerMeld(was, k); this.lagerBild(was, k); } } this.welt.setz(l); this.feldMerk(l); this.dorfMerk(l); this.technikMerk(l); this.magieMerk(l); this.alle({ t: 'b', l }, wer); },
  passtNoch(l, alt) { return l.every(([x, y, z], i) => { const a = this.welt.wert(x, y, z); if (a === null || a === alt[i]) return true; const s = S[stoff(alt[i])]; if (s?.nutz === 'ofen' && S[stoff(a)]?.nutz === 'ofen') return true; return i > 0 && (!s || stoff(alt[i]) === 0 || s.art === 'wasser'); }); },
  // Was andere bauen und abbauen, hört und sieht man in der Nähe
  fremd(l, war) { const p = this.p, [x, y, z, v] = l[0], a = war[0]; if (a === v || Math.hypot(x - p.x, y - p.y, z - p.z) > 22) return; const n = S[stoff(v)], o = S[stoff(a)]; if (n?.feld && n === o) { if (v < a) { ton('ernte'); this.staub({ x, y, z }, stoff(v), 7, .8); } return; } if (n?.gibt === 'erde' && o?.gibt === 'erde' && n.k.startsWith('acker') && o.k.startsWith('acker')) return; if (n?.nutz && n.nutz === o?.nutz) { if (n.nutz === 'tuer' || n.nutz === 'klappe') ton('tuer'); else if (n.nutz === 'hebel') ton('klick'); return; } if (stoff(v) && n.art !== 'wasser') { ton('setz', n.ton); this.staub({ x, y, z }, stoff(v), 5, 1); } else if (stoff(a) && o.art !== 'wasser') { ton('bruch', o.ton); this.staub({ x, y, z }, stoff(a), 14, .9); } },
  mitIm(b) { if (this.ko) for (const m of this.ko.mit.values()) if (!m.tot && imWeg(m, b)) return true; return false; },
  // ---- Kisten und Öfen: der Gastgeber teilt aus, damit nichts doppelt herauskommt ----
  lager(m) { if (this.ko?.gast) this.anWirt({ t: 'lager', m }); else this.lagerTun(0, m); },
  lagerTun(wer, m) {
    const ofen = m.a === 'ein' || m.a === 'aus', was = ofen ? 'oefen' : 'kisten', L = this.w[was] ||= {}; if (!ofen) this.altTruhe(m.k); let c = L[m.k]; if (!c) { const [x, y, z] = m.k.split(',').map(Number), v = this.welt.wert(x, y, z); if (v === null || S[stoff(v)]?.nutz === (ofen ? 'ofen' : 'kiste')) c = L[m.k] = ofen ? neuerOfen() : {}; }
    if (!c) { if (m.a === 'rein' || m.a === 'ein') this.gibAn(wer, [[m.id, m.n]]); return; }
    if (m.a === 'rein') { if (m.n > 0) gib(c, m.id, m.n); } else if (m.a === 'raus') { const n = c[m.id]; delete c[m.id]; if (n) this.gibAn(wer, [[m.id, n]]); }
    else if (m.a === 'ein') { const o = c[m.f]; if (o && o[0] !== m.id) { this.gibAn(wer, [o]); c[m.f] = null; } if (m.n > 0) c[m.f] ? c[m.f][1] += m.n : c[m.f] = [m.id, m.n]; } else if (c[m.f]) { const o = c[m.f]; c[m.f] = null; this.gibAn(wer, [o]); }
    this.lagerMeld(was, m.k); if (wer) this.lagerBild(was, m.k);
  },
  lagerMeld(was, k) { if (this.ko) this.alle({ t: 'inhalt', was, k, c: this.w[was]?.[k] || null }); },
  lagerBild(was, k) { const a = was === 'oefen' ? 'ofen' : 'kiste'; if (this.menue.art === a && this.fenster.k === k) this.fenster[a](); },
  // Sachen an einen Spieler: mit Ort fliegen sie von dort zu ihm, sonst landen sie gleich im Beutel
  gibAn(wer, l, o) { if (wer) { this.sendAn(wer, { t: 'gib', l, o }); return; } for (const [m, n] of l) if (o) this.wirf(m, n, ...o); else this.hud.nimm(m, n); if (!o) { this.hud.zeig(); this.hk = ''; this.handNeu(); this.zieleTick(); } },
  // ---- Kampf ----
  triff(w, n) { const k = this.ko; if (w.mensch) { const m = { t: 'pk', wen: w.nr, n: Math.max(1, Math.round(n * .6)) }; k?.gast ? this.anWirt(m) : this.pkTun(0, m); } else if (k?.gast) this.anWirt({ t: 'treff', id: w.id, n }); else { w.letzter = 0; this.herde.treffer(w, n, { x: this.p.x, y: this.p.y, z: this.p.z }); } },
  pkTun(von, m) { const k = this.ko; if (!k?.kampf) return; const q = von ? k.mit.get(von) : { x: this.p.x, z: this.p.z, name: opt.name || 'Gastgeber' }; if (!q) return; const e = { t: 'hieb', n: Math.min(20, m.n), wucht: 6, von: [q.x, q.z], name: q.name }; m.wen ? this.sendAn(m.wen, e) : this.ereignis(e); },
  mitLage() { if (!this.ko) return []; const l = [], jetzt = performance.now(); for (const q of this.ko.leute.values()) { const m = this.ko.mit.get(q.nr); if (!q.drin || !m?.a) continue; const a = m.a; l.push({ nr: q.nr, x: a[0], y: a[1], z: a[2], vx: -Math.sin(a[3]) * a[5] * .7, vz: -Math.cos(a[3]) * a[5] * .7, hand: a[7] >= AB ? I(a[7])?.k : '', leise: !!(a[6] & F.ab), laut: !!(a[6] & F.laut), tot: !!(a[6] & (F.tot | F.schutz | F.schlaf)) || this.frei || jetzt - q.zuletzt > 2500 }); } return l; },
  koEreignis(q, wen) { if (wen > 0) { this.sendAn(wen, q); return; } if (wen === 0) return; const w = q.w; this.alle(w ? { ...q, w: { id: w.id, art: w.art, x: r2(w.x), y: r2(w.y), z: r2(w.z), hh: w.hh, leben: w.leben, nm: w.nm, bwid: w.bw?.id } } : q); },
  // ---- Nachrichten beim Gastgeber ----
  vonGast(id, m) {
    const k = this.ko, l = k.leute.get(id); if (m.t === 'hallo') return this.koKommt(id, m); if (!l) { k.t.send(id, '{"t":"wer"}'); return; } l.zuletzt = performance.now(); if (l.weg) { l.weg = 0; this.koLeute(); }
    if (m.t === 'i') { k.mit.get(l.nr)?.empfang(m.u, m.a); this.alle({ t: 'j', nr: l.nr, u: m.u, a: m.a }, l.nr); }
    else if (m.t === 'b') { if (this.passtNoch(m.l, m.alt)) { const war = m.l.map(([x, y, z], i) => this.welt.wert(x, y, z) ?? m.alt[i]); this.setzKern(l.nr, m.l, m.alt); this.fremd(m.l, war); k.t.send(id, JSON.stringify({ t: 'ja', n: m.n })); } else k.t.send(id, JSON.stringify({ t: 'nein', n: m.n, l: m.l.map(([x, y, z], i) => [x, y, z, this.welt.wert(x, y, z) ?? m.alt[i]]) })); }
    else if (m.t === 'lager') this.lagerTun(l.nr, m.m);
    else if (m.t === 'treff') { const w = this.herde.l.find(q => q.id === m.id), a = k.mit.get(l.nr)?.a; if (w && a) { w.letzter = l.nr; this.herde.treffer(w, Math.min(40, m.n), { x: a[0], y: a[1], z: a[2] }); } }
    else if (m.t === 'pk') this.pkTun(l.nr, m); else if (m.t === 'tier') this.tierTun(l.nr, m.m); else if (m.t === 'dorf') this.dorfTun(l.nr, m.m); else if (m.t === 'technik') this.technikTun(l.nr, m.m); else if (m.t === 'magie') this.magieTun(l.nr, m.m);
    else if (m.t === 'stand') this.w.gaeste[l.gid] = { ...m.s, name: l.name, nr: l.nr };
  },
  koKommt(id, m) {
    const k = this.ko, nein = s => { k.t.send(id, JSON.stringify({ t: 'weg', s })); setTimeout(() => k.t.drop(id), 600); }; if (m.v !== VERSION) return nein(`Ihr habt verschiedene Versionen (${m.v} und ${VERSION}). Schließt das Spiel beide ganz und öffnet es neu.`);
    for (const [a, l] of k.leute) if (l.gid === m.gid) { k.leute.delete(a); k.mit.get(l.nr)?.weg(); k.mit.delete(l.nr); if (a !== id) k.t.drop(a); } if (k.leute.size >= 3) return nein('Der Raum ist voll. Mehr als vier geht nicht.');
    const G = this.w.gaeste ||= {}, belegt = [...k.leute.values()].map(l => l.nr), alt = G[m.gid], nr = alt && !belegt.includes(alt.nr) ? alt.nr : [1, 2, 3].find(i => !belegt.includes(i) && !Object.values(G).some(g => g.nr === i)) || [1, 2, 3].find(i => !belegt.includes(i)), name = String(m.name).slice(0, 12), stand = m.p || alt || null; if (m.p) G[m.gid] = { ...m.p, name, nr };
    const l = { nr, gid: m.gid, name, zuletzt: performance.now(), drin: 1 }; k.leute.set(id, l); k.mit.set(nr, new Mit(this, nr, name)); const w = this.w, p = this.p, s = o => k.t.send(id, JSON.stringify(o));
    s({ t: 'welt', nr, w: { name: w.name, saat: w.saat, art: w.art, zeit: w.zeit, start: w.start, kisten: w.kisten || {}, oefen: w.oefen || {}, dorf: w.dorf, ...this.technikWelt(), ...this.magieWelt(), ohneR: w.ohneR, herz: w.herz }, stand, hier: [r2(p.x), r2(p.y), r2(p.z)] }); let teil = [], n = 0; for (const [q, e] of this.welt.edits) { const a = [...e].flat(); teil.push([q, a]); n += a.length; if (n > 3000) { s({ t: 'teile', e: teil }); teil = []; n = 0; } } s({ t: 'teile', e: teil }); s({ t: 'los' });
    this.koLeute(); ton('fertig'); this.hud.sag(name + ' ist da.'); this.alle({ t: 'sag', s: name + ' ist da.' }, nr);
  },
  koGeht(id) { const k = this.ko, l = k.leute.get(id); if (!l) return; k.leute.delete(id); k.mit.get(l.nr)?.weg(); k.mit.delete(l.nr); this.alle({ t: 'fort', nr: l.nr }); this.koLeute(); this.hud.sag(l.name + ' hat die Welt verlassen.'); this.alle({ t: 'sag', s: l.name + ' hat die Welt verlassen.' }); this.sichern(); },
  // ---- Nachrichten bei den Gästen ----
  vomWirt(m) {
    const k = this.ko; k.gehoert = performance.now(); if (k.warte && !k.verloren) { k.warte = false; this.hud.sag('Weiter geht’s.', 1500); }
    if (m.t === 'wer') this.koHallo(); else if (m.t === 'weg') { const f = k.fertig; k.fertig = null; this.koEnde(); if (k.drin) { this.kulisse(); this.menue.mitspielen(m.s); } f?.(m.s); }
    else if (m.t === 'welt') { k.kommt = m; k.ed = []; clearTimeout(k.neuT); } else if (m.t === 'teile') k.ed?.push(...m.e);
    else if (m.t === 'los') this.koLos();
    else if (m.t === 'ende') { this.koStand(); k.zu = 1; setTimeout(() => { if (this.ko !== k) return; this.menue.zu(); this.kulisse(); this.menue.fenster('fort', '<h2>Bis zum nächsten Mal</h2><p>Der Gastgeber hat die Welt geschlossen. Deine Sachen sind dort gespeichert und warten auf dich.</p><button class="gr" data-zu>Gut</button>', () => { }); }, 200); }
    else if (m.t === 'leute') { k.namen = m.l; k.kampf = m.kampf; for (const q of m.l) if (q.nr !== k.nr && !k.mit.has(q.nr)) k.mit.set(q.nr, new Mit(this, q.nr, q.name)); for (const [nr, q] of k.mit) if (!m.l.some(a => a.nr === nr)) { q.weg(); k.mit.delete(nr); } if (this.menue.art === 'freunde') this.menue.freunde(); }
    else if (!k.drin) return; else if (m.t === 'j') k.mit.get(m.nr)?.empfang(m.u, m.a); else if (m.t === 'fort') { k.mit.get(m.nr)?.weg(); k.mit.delete(m.nr); }
    else if (m.t === 'w') { const d = m.zeit - this.w.zeit; this.w.zeit += Math.abs(d) > .004 ? d : d * .1; (k.wSpur ||= new Spur()).push(m.u, new Map(m.l.map(a => [a[0], a])), this.zeit); this.herde.schuss = m.s.map(([x, y, z, vx, vy, vz, t, g, b]) => ({ x, y, z, vx, vy, vz, t, g, art: SCHUSS[b] || '' })); }
    else if (m.t === 'b') { const l = m.l.filter(([x, y, z]) => !k.offen.get(key(x, y, z))), war = l.map(([x, y, z]) => this.welt.hol(x, y, z)), neu = l.filter((q, i) => war[i] !== q[3] || !this.welt.t.has((q[0] >> 4) + ',' + (q[2] >> 4))); if (neu.length) this.welt.setz(neu); if (l.length) this.fremd(l, war); }
    else if (m.t === 'ja' || m.t === 'nein') { const f = k.frage.get(m.n); if (!f) return; k.frage.delete(m.n); const zur = []; for (const [i, [x, y, z]] of f.l.entries()) { const q = key(x, y, z), n = k.offen.get(q) - 1; n ? k.offen.set(q, n) : k.offen.delete(q); if (!n && m.l) zur.push(m.l[i]); } if (m.t === 'ja') f.ja?.(); else { if (zur.length) this.welt.setz(zur); f.nein?.(); } }
    else if (m.t === 'inhalt') { const L = this.w[m.was] ||= {}; if (m.c) L[m.k] = m.c; else delete L[m.k]; this.lagerBild(m.was, m.k); } else if (m.t === 'dorf') { this.w.dorf = m.d; this.dorfBild(); } else if (m.t === 'plan') this.planDa(m.k); else if (m.t === 'tk') this.technikDa(m); else if (m.t === 'zb') this.magieDa(m); else if (m.t === 'einst') this.einsteigen(m.L); else if (m.t === 'gib') this.gibAn(0, m.l, m.o);
    else if (m.t === 'sag') this.hud.sag(m.s); else if (m.t === 'morgen') this.morgen(); else if (m.t === 'auf') this.aufsitzen(m); else this.ereignis(m);
  },
  koLos() {
    const k = this.ko, m = k.kommt; if (!m) return; k.kommt = null; k.nr = m.nr; k.drin = 1; k.verloren = 0; k.warte = false; clearTimeout(k.neuT); k.offen.clear(); k.frage.clear(); k.wSpur = null; const s = m.stand, e = k.ed.map(([q, a]) => { const l = []; for (let i = 0; i < a.length; i += 2) l.push([a[i], a[i + 1]]); return [q, l]; }); k.ed = null;
    const p = s?.p || { x: m.hier[0], y: m.hier[1], z: m.hier[2], ...(m.w.art === 'frei' ? { guertel: ['ziegel', 'fachwerk', 'schindel', 'linde_br', 'glas', 'laterne', 'marmor'].map(q => ID[q]) } : {}) }; this.menue.zu(); this.an = false; this.tracht(m.nr); if (!s) this.wacht = 1;
    this.laden({ ...m.w, id: 'gast', gast: 1, p, bett: s?.bett || null, buendel: s?.buendel || [], tipp: s?.tipp ?? 0, wesen: [] }, e); k.fertig?.(''); k.fertig = null;
  },
  // ---- Jeden Schritt ----
  koTick(dt) {
    const k = this.ko, p = this.p; if (k.hiebWar !== this.hiebT > 0) { k.hiebWar = this.hiebT > 0; if (k.hiebWar) k.hz++; } if (this.baut > (k.bautWar || 0) + .3) k.bz++; k.bautWar = this.baut;
    if (this.an && (!k.gast || k.drin) && (k.jt -= dt) < 0) { k.jt = .075; const a = [r2(p.x), r2(p.y), r2(p.z), r2(p.yaw % (Math.PI * 2)), r2(p.pitch), r2(Math.hypot(p.vx, p.vz)), (p.boden && F.boden) | (p.nass && F.nass) | (this.sl && F.ab) | (this.abbau && F.schlag) | (p.tot && F.tot) | (this.unv > 1 && F.schutz) | (this.schlafT && F.schlaf) | (this.laut && F.laut) | (this.unv > .35 && this.unv <= .6 && F.aua) | ((p.sitz || p.fahr) && F.sitz) | (p.reit && F.reit) | (this.gl && F.gleit) | (this.gl === 2 && F.gleit2), this.zh || 0, this.hud.form, k.hz, k.bz, this.abbau ? [this.abbau.t.x, this.abbau.t.y, this.abbau.t.z] : 0], u = r2(this.zeit); k.gast ? this.anWirt({ t: 'i', u, a }) : this.alle({ t: 'j', nr: 0, u, a }); }
    if (k.gast) { if (k.drin && this.an) { if ((k.st -= dt) < 0) { k.st = 3; this.koStand(); } const still = performance.now() - k.gehoert; if (still > 3500 && !k.warte) { k.warte = true; this.hud.sag('Der Gastgeber ist kurz weg. Gleich geht es weiter.', 60000); } if (still > 15000 && !k.verloren) this.koVerloren(); } return; }
    if ((k.wt -= dt) < 0 && this.an) { k.wt = .1; const u = r2(this.zeit), zeit = this.w.zeit, s = this.herde.schuss.map(q => [q.x, q.y, q.z, q.vx, q.vy, q.vz, q.t, q.g ?? 9, Math.max(0, SCHUSS.indexOf(q.art))].map(r2)); for (const [id, l] of k.leute) { const a = k.mit.get(l.nr)?.a; if (!a) continue; k.t.send(id, JSON.stringify({ t: 'w', u, zeit, s, l: this.herde.l.filter(w => Math.hypot(w.x - a[0], w.z - a[2]) < 74).map(w => [w.id, ARTEN.indexOf(w.art), r2(w.x), r2(w.y), r2(w.z), r2(w.yaw), ZU.indexOf(w.zu), r2(w.tempo || 0), r2(w.vy || 0), (w.boden ? 1 : 0) | (w.stiess ? 2 : 0) | (w.farbe || 0) << 2, r2(w.tot || 0), r2(w.wund || 0), w.leben, w.nm != null ? [w.nm, (w.gut >= 1 ? 1 : 0) | (w.liebe > 0 ? 2 : 0) | (w.kind ? 4 : 0) | (w.sattel ? 8 : 0) | (w.satt <= 0 ? 16 : 0), w.reiter ?? -1] : 0, ...(w.bw ? [w.bw.id] : [])]) })); } }
    if ((k.nt -= dt) < 0) { k.nt = .5; this.lorenPflege(); const jetzt = performance.now(), n = []; let neu = false; for (const l of k.leute.values()) { const a = k.mit.get(l.nr)?.a; if (a) n.push([Math.floor(a[0]) >> 4, Math.floor(a[2]) >> 4]); const weg = jetzt - l.zuletzt > 5000 ? 1 : 0; if (weg !== (l.weg || 0)) { l.weg = weg; neu = true; } } if (neu) this.koLeute(); this.welt.mitte(p.x, p.z, undefined, n); }
    // Nacht überspringen, wenn alle liegen
    const da = [...k.leute.values()].filter(l => !l.weg).map(l => k.mit.get(l.nr)?.a).filter(a => a && !(a[6] & F.tot)), liegt = da.filter(a => a[6] & F.schlaf).length + (this.schlafT ? 1 : 0), alle = da.length + (p.tot ? 0 : 1); if (liegt !== k.liegt) { k.liegt = liegt; k.seit = 0; if (liegt && liegt < alle) { const s = `${liegt} von ${alle} schlafen. Liegen alle, wird es Morgen. Aufstehen mit Springen.`; this.hud.sag(s, 5000); this.alle({ t: 'sag', s }); } } if (liegt && liegt >= alle && (k.seit = (k.seit || 0) + dt) > 1.4) { k.liegt = 0; k.seit = 0; for (const m of k.mit.values()) if (m.a) { m.a = [...m.a]; m.a[6] &= ~F.schlaf; } this.morgen(); this.alle({ t: 'morgen' }); }
  },
  // Gäste rechnen keine Wesen, sie zeigen, was der Gastgeber meldet
  spiegeln(dt) {
    const k = this.ko, H = this.herde, q = k.wSpur?.at(this.zeit); for (const s of H.schuss) { s.t += dt; s.vy -= (s.g ?? 9) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; } if (!q) return; const [A, B, f] = q, da = new Map(H.l.map(w => [w.id, w])), l = [];
    for (const b of B.values()) { const a = A.get(b[0]) || b, m = i => a[i] + (b[i] - a[i]) * f, art = ARTEN[b[1]], g = WESEN[art], w = da.get(b[0]) || { id: b[0], art, b: g.b, hh: g.hh }; Object.assign(w, { x: m(2), y: m(3), z: m(4), yaw: winkel(a[5], b[5], f), zu: ZU[b[6]], tempo: m(7), vy: b[8], boden: !!(b[9] & 1), stiess: b[9] & 2, farbe: b[9] >> 2, tot: b[10] ? m(10) : 0, wund: b[11], leben: b[12], nm: null, reiter: null }); if (b[13]) { const [nm, q, r] = b[13]; Object.assign(w, { nm, gut: q & 1, liebe: q & 2, kind: q & 4, sattel: q & 8, satt: q & 16 ? 0 : 1, reiter: r < 0 ? null : r }); this.herde.masse(w); } w.bw = b[14] ? this.w.dorf?.b.find(r => r.id === b[14]) : undefined; l.push(w); } H.l = l;
  },
  mitBild(dt) { if (this.ko) for (const m of this.ko.mit.values()) m.bild(dt); },
};
export function zusammen(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
