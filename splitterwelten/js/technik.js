// Technik im Spiel: Maschinen takten und abgleichen, Schalter, Draht, Loren, Aufzug, Setzlinge.
// Nur der Gastgeber rechnet (technikTun, technikTick), Gäste bitten über technik(m) und bekommen Änderungen gesammelt als 'tk'.
import { S, ID, RI, stoff, lage, fest } from './data/blocks.js'; import { I } from './data/dinge.js'; import { WUCHS } from './data/technik.js'; import { CH } from './config.js';
import { Technik, kurz, key, schaltbar, traegtBaum, baumPlan } from './sim/technik.js'; import { fahre, lagePunkt, neueLore, istSchiene } from './sim/schienen.js'; import { passt } from './sim/koerper.js'; import { nimmWeg } from './sim/regeln.js'; import { ton } from './audio.js'; import { TechnikBild } from './render/technik.js';
const ort = k => k.split(',').map(Number), nah = (p, x, y, z) => Math.hypot(x - p.x, y - p.y, z - p.z), loreNr = () => Date.now().toString(36) + (Math.random() * 1e4 | 0);
const M = {
  // ---- Aufbau ----
  technikBau() {
    const W = this.welt; this.gew = new Set(); this.spaet = []; this.te = new Technik({ hol: W.hol, da: (x, z) => W.da(x, z), setz: l => this.setzKern(0, l), kiste: k => (this.w.kisten ||= {})[k] ||= {}, ofen: k => (this.w.oefen ||= {})[k] ||= { e: null, b: null, a: null, f: 0, g: 0, gv: 1 }, meld: (was, k) => { (this.lmeld ||= new Map()).set(k, was); }, natur: (x, y, z) => this.gewachsen(x, y, z), ev: e => this.technikEv(e), r: Math.random });
    this.tb = new TechnikBild(this);
  },
  technikStart() { const w = this.w, p = this.p; this.gew = new Set(w.gew ? w.gew.split(';') : []); w.tk ||= {}; w.setz ||= {}; w.loren ||= []; for (const L of w.loren) L.wer = null; this.te.laden(w.tk); this.tks = new Map(); this.tkT = this.seT = 0; this.spaet = []; this.drahtVon = null; this.lmeld = new Map(); p.fahr = p.lift = null; this.fl = null; },
  gewachsen(x, y, z) { const e = this.welt.edits.get((x >> 4) + ',' + (z >> 4)); return !e?.has((x & 15) + (z & 15) * CH + y * 256) || this.gew.has(key(x, y, z)); },
  // vor jeder Blockänderung: was in Maschinen steckt, fällt heraus
  technikVor(wer, l) { for (const [x, y, z, v] of l) { const k = key(x, y, z), r = this.w.tk?.[k]; if (r && S[stoff(v)]?.id !== stoff(this.te.I.get(k)?.v || this.welt.wert(x, y, z) || 0)) { if (!this.frei) for (const q of this.te.inhalt(k)) this.gibAn(wer, [q], [x + .5, y + .5, z + .5]); } if (this.w.loren?.length && !istSchiene(v)) for (const L of this.w.loren.filter(L => L.x === x && L.y === y && L.z === z && L.wer == null)) { this.w.loren = this.w.loren.filter(q => q !== L); if (!this.frei) this.gibAn(wer, [[ID.lore, 1]], [x + .5, y + .5, z + .5]); } } },
  technikMerk(l) { const w = this.w; if (!w?.tk) return; for (const [x, y, z, v] of l) { const k = key(x, y, z), s = S[stoff(v)]; this.gew.delete(k); if (s?.baum) w.setz[k] = [w.zeit, s.baum]; else if (w.setz[k]) delete w.setz[k]; if (s?.k === 'hebel' && !(lage(v) & 4) && !w.tk[k]) this.spaet.push(k); } this.te.merk(l); },
  // ---- Takt ----
  technikTick(dt) {
    const gast = !!this.ko?.gast, T = this.te; if (!this.w?.tk) return; const p = this.p;
    if (!gast) for (const k of this.spaet.splice(0)) T.angleichen(k);
    const leute = gast ? [] : [...(p.tot ? [] : [p]), ...this.mitLage(), ...this.herde.l]; for (let r = Math.min(dt, .5); r > 1e-5; r -= .1) T.schritt(Math.min(r, .1), leute, gast);
    for (const e of T.I.values()) if (e.r.w && e.r.s > 0) { if (!p.tat.kraft) this.tat('kraft'); const k = S[stoff(e.v)]?.k; if (k && !p.tat['mach_' + k]) this.tat('mach_' + k); }
    if ((this.rt7 = (this.rt7 || 0) - dt) < 0) { this.rt7 = .62; for (const e of T.I.values()) if (e.r.w && nah(p, e.x + .5, e.y, e.z + .5) < 9) { ton('werkt', S[stoff(e.v)].ton); break; } }
    if (this.menue.art === 'maschine') this.fenster.maschineTick();
    if (gast) return; if ((this.seT -= dt) <= 0) { this.seT = 1; this.setzlinge(); }
    if ((this.tkT -= dt) <= 0) { this.tkT = .5; for (const [k, was] of this.lmeld) { this.lagerMeld(was, k); this.lagerBild(was, k); } this.lmeld.clear(); if (this.ko?.leute.size) this.technikMeld(); }
  },
  technikMeld() { const d = {}, weg = []; let n = 0; for (const [k, e] of this.te.I) { const s = kurz(e.r); if (this.tks.get(k) !== s) { this.tks.set(k, s); d[k] = JSON.parse(s); n++; } } for (const k of this.tks.keys()) if (!this.te.I.has(k)) { weg.push(k); this.tks.delete(k); } const lo = JSON.stringify(this.w.loren); if (n || weg.length || lo !== this.loS) { this.alle({ t: 'tk', d, weg, ...(lo !== this.loS ? { lo: this.w.loren } : {}) }); this.loS = lo; } },
  technikDa(m) { const T = this.te; for (const k in m.d) { const e = T.I.get(k), r = m.d[k]; if (!e) { const [x, y, z] = ort(k); T.tk[k] = r; T.I.set(k, { k, x, y, z, v: 0, r }); T.schmutz = 1; continue; } for (const q in e.r) if (!(q in r) && !'fgtn'.includes(q)) delete e.r[q]; if (r.w && !e.r.w) e.r.f = 0; if (JSON.stringify(r.e) !== JSON.stringify(e.r.e) && e.r.f >= .99) e.r.f = 0; Object.assign(e.r, r); } for (const k of m.weg) { T.I.delete(k); delete T.tk[k]; } if (m.lo) { const ich = this.fl; this.w.loren = m.lo; if (ich) { const q = m.lo.find(L => L.id === ich.id); if (q?.wer === this.ko.nr) this.fl = Object.assign(q, ich); else this.aussteigen(1); } } },
  technikWelt() { return { tk: JSON.parse(JSON.stringify(this.w.tk || {})), loren: this.w.loren || [] }; },
  technikEv(e) { const q = e.e, p = this.p; if (nah(p, q.x + .5, e.y ?? q.y, q.z + .5) > 24) return; if (e.was === 'klick') ton('klick'); else if (e.was === 'bohrt') { if (nah(p, q.x, e.y, q.z) < 14) { ton('bruch', S[stoff(e.v)].ton); } this.staub({ x: q.x, y: q.y - 1, z: q.z }, stoff(e.v), 5, .5); } else if (e.was === 'faellt') { ton('rums'); ton('bruch', 'holz'); for (let i = 0; i < 26; i++) { const c = e.l[Math.random() * e.l.length | 0]; this.staub({ x: c[0], y: c[1], z: c[2] }, i % 4 ? e.la : e.m, 4, 1); } } else if (e.was === 'fertig' && nah(p, q.x, q.y, q.z) < 6) ton('setz', 'stein'); },
  // ---- Setzlinge: ein Baum wächst, sobald Zeit und Platz da sind ----
  setzlinge() {
    const S7 = this.w.setz, W = this.welt; for (const k in S7) { const q = S7[k]; if (this.w.zeit - q[0] < WUCHS) continue; const [x, y, z] = ort(k); let da = true; for (const a of [-5, 5]) for (const b of [-5, 5]) da &&= W.da(x + a, z + b); if (!da) continue; if (stoff(W.hol(x, y, z)) !== ID['setz_' + q[1]]) { delete S7[k]; continue; } const leute = [this.p, ...(this.ko?.mit.values() || [])];
      const l = traegtBaum(W.hol(x, y - 1, z)) && !leute.some(m => Math.hypot(m.x - x - .5, m.z - z - .5) < 1.3 && m.y > y - 2) ? baumPlan(this.gen.baum, q[1], W.hol, x, y, z, Math.random) : null; if (!l) { q[0] = this.w.zeit - WUCHS + .03; continue; } this.setzKern(0, l); for (const c of l) this.gew.add(key(c[0], c[1], c[2])); if (nah(this.p, x, y, z) < 20) ton('ernte'); return; }
  },
  // ---- Bitten an den Gastgeber ----
  technik(m) { if (this.ko?.gast) this.anWirt({ t: 'technik', m }); else this.technikTun(0, m); },
  technikTun(wer, m) {
    const T = this.te, e = T.I.get(m.k), r = e?.r, s = e && S[stoff(e.v || this.welt.hol(e.x, e.y, e.z))], zurueck = n => n > 0 && !this.frei && this.gibAn(wer, [[m.id, n]]), fort = (id, n) => n > 0 && this.gibAn(wer, [[id, n]]); if (e && !e.v) e.v = this.welt.hol(e.x, e.y, e.z);
    if (m.a === 'rein') { const n = e ? T.rein(e, m.id, m.n) : 0; zurueck(m.n - n); }
    else if (m.a === 'raus' && r) { if (m.f) { const q = r[m.f]; if (q) { r[m.f] = null; fort(...q); } } else for (const id in r.a || {}) if (!m.id || +id === m.id) { const n = r.a[id]; delete r.a[id]; fort(+id, n); } }
    else if (m.a === 'auf') { const l = lage(e?.v || 0) & 3; if (!e || !T.gibIn(e.x, e.y, e.z, m.id, l, 1)) { zurueck(1); this.sagAn(wer, 'Hier ist gerade kein Platz auf dem Band.'); } }
    else if (m.a === 'ab' && r) { const l = r.i || []; r.i = []; for (const q of l) fort(q[0], 1); }
    else if (m.a === 'druck') T.druck(m.k); else if (m.a === 'filter' && r) r.fi = m.id || 0; else if (m.a === 'an' && r) { r.aus = r.aus ? 0 : 1; T.schmutz = 1; }
    else if (m.a === 'draht') { const q = T.verbinde(m.k, m.z); this.sagAn(wer, { an: 'Verbunden. Tippe weitere Dinge an oder wähle einen anderen Schalter.', los: 'Verbindung gelöst.', weit: 'Das ist zu weit weg. Der Draht reicht 32 Blöcke.', voll: 'Mehr als acht Dinge schafft ein Schalter nicht.', nichts: 'Das lässt sich nicht schalten.' }[q]); if (q === 'an') T.angleichen(m.k); }
    else if (m.a === 'lneu') { const W = this.welt, L = this.w.loren; if (!istSchiene(W.hol(m.x, m.y, m.z)) || L.some(q => q.x === m.x && q.y === m.y && q.z === m.z)) { if (!this.frei) this.gibAn(wer, [[ID.lore, 1]]); } else L.push({ id: loreNr(), wer: null, ...neueLore(W.hol, m.x, m.y, m.z, m.r) }); }
    else if (m.a === 'lauf') { const L = this.w.loren.find(q => q.id === m.id); if (L && L.wer == null) { L.wer = wer; if (wer) this.sendAn(wer, { t: 'einst', L }); else this.einsteigen(L); } }
    else if (m.a === 'lab') { const L = this.w.loren.find(q => q.id === m.L.id); if (L && (L.wer ?? wer) === wer) Object.assign(L, m.L, { wer: null, v: 0 }); }
    else if (m.a === 'lweg') { const L = this.w.loren.find(q => q.id === m.id && q.wer == null); if (L) { this.w.loren = this.w.loren.filter(q => q !== L); if (!this.frei) this.gibAn(wer, [[ID.lore, 1]]); } }
    if (this.ko?.leute.size) this.technikMeld(); if (this.menue.art === 'maschine') this.fenster.maschineTick();
  },
  // ---- Was der Bau-Knopf an der Technik täte ----
  technikTat(t, w, z) {
    const p = this.p, d = this.hud.ding, W = this.welt; if (p.fahr) return { n: 'Aussteigen', f: () => this.aussteigen() }; if (w) return null; const L = this.zielLore(t, z); if (L) return this.sl ? { n: 'Einpacken', f: () => { ton('nimm'); this.technik({ a: 'lweg', id: L.id }); } } : { n: 'Einsteigen', f: () => this.technik({ a: 'lauf', id: L.id }) };
    if (d?.k === 'lore') { const g = t && istSchiene(t.v); return { n: 'Aufstellen', f: () => { if (!g) { ton('nein'); this.hud.sag('Eine Lore braucht Schienen. Tippe auf eine Schiene.'); return; } const a = ((Math.round((-p.yaw - Math.PI / 2) / (Math.PI / 2)) % 4) + 4) % 4; if (!this.frei) nimmWeg(p.beutel, d.id, 1); this.baut = 1; ton('setz', 'stein'); this.hud.zeig(); this.hk = ''; this.handNeu(); this.technik({ a: 'lneu', x: t.x, y: t.y, z: t.z, r: a }); } }; }
    if (d?.k === 'draht') { if (this.drahtVon && S[stoff(W.hol(...ort(this.drahtVon)))]?.tk !== 'schalt') this.drahtVon = null; if (t && S[stoff(t.v)].tk === 'schalt') return { n: 'Wählen', f: () => { this.drahtVon = key(t.x, t.y, t.z); ton('klick'); this.hud.sag('Gewählt. Jetzt tippe an, was er schalten soll: Türen, Lampen oder Maschinen.', 4200); } }; if (t && schaltbar(t.v)) return { n: 'Verbinden', f: () => { if (!this.drahtVon) { ton('nein'); this.hud.sag('Tippe zuerst den Hebel, Knopf oder die Trittplatte an.'); return; } ton('klick'); this.baut = 1; this.technik({ a: 'draht', k: this.drahtVon, z: key(t.x, t.y, t.z) }); this.tat('draht'); } }; return { n: 'Draht', f: () => { ton('nein'); this.hud.sag('Erst einen Schalter antippen, dann alles, was er schalten soll.'); } }; } this.drahtVon = null;
    if (!t || this.sl) return null; const s = S[stoff(t.v)]; if (s.nutz === 'band') { const m = this.hud.wahl, k = key(t.x, t.y, t.z), bau = m && S[m]?.tk; if (bau) return null; if (m && this.hud.menge(m) && !I(m).wz) return { n: 'Auflegen', f: () => { if (!this.frei) nimmWeg(p.beutel, m, 1); ton('setz', 'holz'); this.baut = 1; this.hud.zeig(); this.hk = ''; this.handNeu(); this.technik({ a: 'auf', k, id: m }); } }; } return null;
  },
  // Mit einem Technik-Teil in der Hand baut man an Band und Maschine weiter, statt sie zu öffnen
  nutzVon(v) { const s = S[stoff(v)], h = this.hud.stoff; return s.tk && s.nutz !== 'hebel' && h && S[h].tk && this.hud.menge(h) ? '' : s.nutz; },
  zielLore(t, z) { const l = this.w.loren; if (!l?.length) return null; const d = this.richtung(z), o = this.cam.position, max = t ? Math.hypot(t.x + t.p[0] - o.x, t.y + t.p[1] - o.y, t.z + t.p[2] - o.z) + .5 : 99; let b = null, bd = .62; for (const L of l) { if (L.wer != null) continue; const P = lagePunkt(this.welt.hol, L), v = [P.x - o.x, P.y + .35 - o.y, P.z - o.z], w = v[0] * d.x + v[1] * d.y + v[2] * d.z; if (w < 0 || w > max || nah(this.p, P.x, P.y, P.z) > 4.2) continue; const q = Math.hypot(v[0] - d.x * w, v[1] - d.y * w, v[2] - d.z * w); if (q < bd) { bd = q; b = L; } } return b; },
  // ---- Fahren ----
  einsteigen(L) { const p = this.p; if (p.tot || p.reit) { this.technik({ a: 'lab', L }); return; } const q = this.w.loren.find(a => a.id === L.id); if (q && q !== L) Object.assign(q, L); this.fl = q || L; this.fl.wer = this.ko?.nr || 0; p.sitz = null; p.flug = false; p.fahr = L.id; this.leise0(); ton('landung'); this.tat('gefahren'); this.hud.sag('Steuerkreuz nach vorn: losfahren. Zurück: bremsen. An Kreuzungen zählt, wohin du schaust.', 5200); },
  leise0() { this.ein.schleich = false; this.sl = false; document.querySelector('#kRunter').classList.remove('fest'); },
  aussteigen(still) { const p = this.p, L = this.fl; p.fahr = null; this.fl = null; this.leise0(); p.vx = p.vy = p.vz = 0; if (!L) return; const c = Math.cos(p.yaw), s = Math.sin(p.yaw), P = lagePunkt(this.welt.hol, L); p.y = P.y + .2; if (!still) for (const [a, b, h] of [[-c, s, 0], [c, -s, 0], [s, c, 0], [-s, -c, 0], [-c, s, 1], [c, -s, 1], [0, 0, 1]]) if (passt(this.welt.hol, P.x + a, P.y + h, P.z + b)) { p.x = P.x + a; p.y = P.y + h; p.z = P.z + b; break; } L.v = 0; this.technik({ a: 'lab', L: { ...L, wer: null } }); ton('setz', 'holz'); },
  // vor der Bewegung: Bänder tragen, der Aufzug fährt an
  technikGeh(w, e) {
    const p = this.p; if (!this.w.tk || p.reit || p.sitz || p.flug || p.fahr || p.lift) return; const W = this.welt, x = Math.floor(p.x), y = Math.floor(p.y + .05), z = Math.floor(p.z), v = W.hol(x, y, z), s = S[stoff(v)]; if (!s?.tk || !p.boden) return;
    if (s.tk === 'band' && !this.w.tk[key(x, y, z)]?.aus) { const d = RI[lage(v) & 3], q = w.v || (e.ab ? 1.6 : w.lauf ? 6 : 4.3), g = 1.5 / q; w.x += d[0] * g; w.z += d[1] * g; }
    else if (s.tk === 'lift' && (e.sprung || (e.ab && !this.liftAb))) { const d = e.sprung ? 1 : -1; for (let i = 1; i < 60; i++) { const q = W.hol(x, y + d * i, z), k = S[stoff(q)]; if (k?.tk === 'lift') { const r = this.w.tk[key(x, y, z)]; p.lift = { x: x + .5, z: z + .5, y: y + d * i + .13, v: r?.s > 0 ? 11 : 4.5, h: y }; w.sprung = e.sprung = 0; this.leise0(); this.tat('lift'); ton('lift'); return; } if (fest(q) && !(d < 0 && i === 0)) { if (e.sprung || i > 1) { this.hud.sag('Der Schacht ist verbaut. Zwischen zwei Aufzügen muss alles frei sein.', 2600); } break; } } } this.liftAb = e.ab;
  },
  fahrTick(dt, e) {
    const p = this.p; p.boden = true; p.nass = false; p.landung = 0;
    if (p.lift) { const L = p.lift, d = L.y - p.y, w = Math.min(Math.abs(d), L.v * dt), k = 1 - Math.exp(-dt * 12); p.y += Math.sign(d) * w; p.x += (L.x - p.x) * k; p.z += (L.z - p.z) * k; p.vx = p.vy = p.vz = 0; if (Math.abs(L.y - p.y) < .01) { p.y = L.y; p.lift = null; ton('klick'); } return; }
    const L = this.fl; if (!L || e.sprung || e.ab) { this.aussteigen(); return; } const W = this.welt; let r = ''; for (let q = dt; q > 1e-5 && !r; q -= 1 / 30) r = fahre(W.hol, L, Math.min(q, 1 / 30), Math.abs(e.z) > .15 ? -e.z : 0, [-Math.sin(p.yaw), -Math.cos(p.yaw)]); if (r === 'weg' && W.da(L.x, L.z)) { this.aussteigen(); return; } const P = lagePunkt(W.hol, L); p.vx = P.dx * L.v; p.vz = P.dz * L.v; p.vy = 0; p.x = P.x; p.y = P.y - .3; p.z = P.z; if ((this.klT = (this.klT || 0) + L.v * dt) > 1) { this.klT = 0; ton('schiene'); }
  },
  // wer sitzt in welcher Lore? Der Gastgeber löst Loren von Gästen, die weg oder ausgestiegen sind
  lorenPflege() { const k = this.ko; for (const L of this.w.loren || []) if (L.wer && ![...(k?.leute.values() || [])].some(l => l.nr === L.wer && !l.weg)) { L.wer = null; L.v = 0; } },
};
export function technik(K) { for (const k of Object.keys(M)) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
