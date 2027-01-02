// Der Hof im Spiel: pflügen, säen, ernten, zahme Tiere, Reiten und die Wirkung guter Gerichte.
// Tiere ändert nur der Gastgeber (tierTun), Felder wachsen nur bei ihm (w.felder: "x,y,z" → [Fortschritt, letzte Weltzeit]).
import { SP } from './config.js';
import { S, ID, stoff, lage, pack, ersetzbar } from './data/blocks.js'; import { I, beute } from './data/dinge.js'; import { WESEN } from './data/wesen.js'; import { FELD, WIRK, NAMEN } from './data/hof.js';
import { nimmWeg, abnutzen } from './sim/regeln.js'; import { nassBei, scheucheBei, waechst, stufe } from './sim/hof.js'; import { passt } from './sim/koerper.js'; import { ton } from './audio.js'; import { LEUTE } from './data/dorf.js';
const key = (x, y, z) => x + ',' + y + ',' + z, istAcker = m => m === ID.acker || m === ID.acker_n, r01 = Math.random;
const weich = v => { const s = S[stoff(v)]; return !!s && (s.k === 'gras' || s.k === 'erde' || s.k === 'moor' || s.k === 'herde' || s.gibt === 'erde') && !istAcker(stoff(v)) && v < 512; };
export const nameVon = w => w.bw ? LEUTE[w.bw.n % LEUTE.length] : w.nm != null ? NAMEN[w.nm] : '';
const M = {
  // ---- Was der Bau-Knopf hier am Hof täte: { n: Aufschrift, f: tun } oder null ----
  hofTat(t, zt) {
    const p = this.p, d = this.hud.ding, b = p.beutel; if (zt?.bw) return { n: 'Reden', f: () => this.reden(zt) }; if (zt && !zt.mensch && !WESEN[zt.art].boese) return this.tierTat(zt, d, b); if (zt) return null; if (!t) return p.reit ? { n: 'Absteigen', f: () => this.flugTier() && !p.boden ? this.hud.sag('Lande erst, mit dem Pfeil nach unten.', 2200) : this.absitzen() } : null;
    const s = S[stoff(t.v)]; if (s.feld && (lage(t.v) & 3) === 3) return { n: 'Ernten', f: () => this.ernten(t) };
    if (d?.wz === 'harke') { const k = this.feldBoden(t, weich); if (k) return { n: 'Pflügen', f: () => this.pfluegen(k, d) }; }
    if (d?.saat) { const k = this.feldBoden(t, v => istAcker(stoff(v))); if (k && !s.feld) return { n: 'Säen', f: () => this.saeen(k, d) }; if (!d.satt) return { n: 'Säen', f: () => { ton('nein'); this.hud.sag(s.feld ? 'Hier wächst schon etwas.' : 'Saat braucht Ackerboden. Den machst du mit einer Feldhacke aus Erde oder Wiese.', 3200); } }; } return null;
  },
  feldBoden(t, gut) { for (const y of [t.y, t.y - 1]) { const v = this.welt.hol(t.x, y, t.z); if (gut(v)) { const o = this.welt.hol(t.x, y + 1, t.z); return !o || (ersetzbar(o) || S[stoff(o)].art === 'kraut') && S[stoff(o)].art !== 'wasser' ? [t.x, y, t.z] : null; } if (S[stoff(v)]?.art !== 'kraut') return null; } return null; },
  // mit der Kupferfeldhacke im Beutel geht alles auf drei mal drei Feldern
  feldFlaeche(x, y, z) { const l = [[x, y, z]]; if (this.p.beutel[ID.harke3] && !this.sl) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) l.push([x + a, y, z + b]); return l; },
  pfluegen([x, y, z], d) {
    const W = this.welt, l = [], raus = []; for (const [a, h, c] of d.stufe > 1 ? this.feldFlaeche(x, y, z) : [[x, y, z]]) { const o = W.hol(a, h + 1, c), k = o && S[stoff(o)]; if (!W.da(a, c) || !weich(W.hol(a, h, c)) || (k && (k.art !== 'kraut' || k.feld))) continue; l.push([a, h, c, nassBei(W.hol, a, h, c) ? ID.acker_n : ID.acker]); if (k) { l.push([a, h + 1, c, 0]); for (const [m, n] of beute(o)) raus.push([m, n, a + .5, h + 1.4, c + .5]); } }
    if (!l.length) return; this.aendere(l, () => { for (const q of raus) this.wirf(...q); }); this.baut = 1; ton('pflug'); for (const q of l) if (q[3]) this.staub({ x: q[0], y: q[1] + .6, z: q[2] }, ID.erde, 5, .8); this.tat('acker'); if (!this.frei && abnutzen(this.p, d)) { ton('bruch', 'holz'); this.hud.sag(d.name + ' ist zerbrochen.'); this.hk = ''; this.handNeu(); } this.hud.zeig(); if (!this.p.tat.saat && !this.frei) this.hud.sag(l[0][3] === ID.acker_n ? 'Der Boden ist feucht. Hier wächst alles schnell. Jetzt die Saat in die Hand nehmen und säen.' : 'Trockener Acker geht auch, nur langsamer. Wasser im Umkreis von vier Feldern hilft.', 5200);
  },
  saeen([x, y, z], d) {
    const W = this.welt, l = [], hat = this.hud.menge(d.id), s = pack(ID['f_' + d.saat], 0, 0); for (const [a, h, c] of this.feldFlaeche(x, y, z)) { const o = W.hol(a, h + 1, c); if (l.length < hat && istAcker(stoff(W.hol(a, h, c))) && (!o || (S[stoff(o)].art === 'kraut' && !S[stoff(o)].feld))) l.push([a, h + 1, c, s]); }
    if (!l.length) return; if (!this.frei) nimmWeg(this.p.beutel, d.id, l.length); this.aendere(l, null, () => this.gibAn(0, [[d.id, l.length]])); this.baut = 1; ton('saat'); for (const q of l) this.spritz(q[0] + .5, q[1] + .2, q[2] + .5, [0xe9d08a, 0xc9a65a], 4, .4); this.tat('saat'); this.hud.zeig(); this.hk = ''; this.handNeu();
  },
  // reife Pflanzen geben Frucht und stehen sofort wieder als Keim da; wild gewachsene werden ganz gepflückt
  ernten(t) {
    const W = this.welt, l = [], raus = []; for (const [a, h, c] of this.feldFlaeche(t.x, t.y, t.z)) { const v = W.hol(a, h, c), s = S[stoff(v)]; if (!s?.feld || (lage(v) & 3) !== 3) continue; const F = FELD[s.feld], zahm = istAcker(stoff(W.hol(a, h - 1, c))); l.push([a, h, c, zahm ? pack(stoff(v), 0, F.wieder || 0) : 0]); let n = F.n[0] + (r01() * (F.n[1] - F.n[0] + 1) | 0); if (this.p.wirk?.glueck && r01() < .5) n++; const o = [a + .5, h + .4, c + .5]; raus.push([ID[F.frucht], n, ...o]); if (F.saat !== F.frucht && r01() < (zahm ? .4 : 1)) raus.push([ID[F.saat], 1, ...o]); this.staub({ x: a, y: h, z: c }, stoff(v), 9, .8); }
    if (!l.length) return; this.aendere(l, () => { if (!this.frei) for (const q of raus) this.wirf(...q); }); this.baut = 1; ton('ernte'); this.tat('ernte');
  },
  // ---- Wachsen: nur beim Gastgeber, immer ein paar Felder auf einmal ----
  feldMerk(l) { const F = this.w.felder ||= {}; for (const [x, y, z, v] of l) { const k = key(x, y, z), s = S[stoff(v)]; if (!s?.feld || !istAcker(stoff(this.welt.wert(x, y - 1, z) || 0))) { if (F[k]) delete F[k]; continue; } const n = lage(v) & 3; if (!F[k] || F[k][2] !== s.feld || stufe(F[k][0]) !== n) F[k] = [n >= 3 ? 1 : n / 3 + 1e-5, this.w.zeit, s.feld]; } },
  feldTick(dt) {
    if (this.ko?.gast || !this.w.felder || (this.ft = (this.ft || 0) - dt) > 0) return; this.ft = .5; const F = this.w.felder, W = this.welt, l = []; if (!this.fk?.length) this.fk = Object.keys(F);
    for (const k of this.fk.splice(0, 60)) { const e = F[k]; if (!e) continue; const [x, y, z] = k.split(',').map(Number); if (!W.da(x, z)) continue; const v = W.hol(x, y, z), s = S[stoff(v)], u = stoff(W.hol(x, y - 1, z)); if (!s?.feld || !istAcker(u)) { delete F[k]; continue; } const nass = this.regnet() || nassBei(W.hol, x, y - 1, z), n = waechst(e, s.feld, this.w.zeit, nass, scheucheBei(W.hol, x, y, z), .88 + ((x * 31 + z * 17) & 7) * .035); if (n !== (lage(v) & 3)) l.push([x, y, z, pack(stoff(v), 0, n)]); if (nass !== (u === ID.acker_n)) l.push([x, y - 1, z, nass ? ID.acker_n : ID.acker]); } if (l.length) this.setzKern(0, l);
  },
  // ---- Tiere ----
  tierTat(w, d, b) {
    const a = WESEN[w.art], tu = (n, a2, mehr) => ({ n, f: () => { this.baut = 1; this.tier({ id: w.id, a: a2, ...mehr }); } }); if (!a.zahm) return null; if (this.frei && w.nm == null) return tu('Zähmen', 'zahm');
    if (d && a.mag.includes(d.k)) return { n: 'Füttern', f: () => { if (this.futT > this.zeit) return; this.futT = this.zeit + .45; nimmWeg(b, d.id, 1); this.baut = 1; this.hud.zeig(); this.hk = ''; this.handNeu(); this.tier({ id: w.id, a: 'futter', m: d.id }); } }; if (w.nm == null) return null;
    if (d?.k === 'sattel' && a.sattel && !w.sattel && !w.kind) return { n: 'Satteln', f: () => { nimmWeg(b, d.id, 1); this.baut = 1; this.hud.zeig(); this.hk = ''; this.handNeu(); this.tier({ id: w.id, a: 'sattel' }); } };
    if (a.gibt && w.gut >= 1 && !w.kind) { const h = a.gibt[4]; return { n: { schere: 'Scheren', krug: 'Melken' }[h] || 'Nehmen', f: () => { if (h && !b[ID[h]] && !this.frei) { ton('nein'); this.hud.sag(h === 'schere' ? 'Dafür brauchst du eine Schere, zwei Kupferbarren am Werktisch.' : 'Dafür brauchst du einen Milchkrug, drei Ziegel aus gebranntem Lehm am Werktisch.'); return; } if (this.futT > this.zeit) return; this.futT = this.zeit + .6; this.baut = 1; if (h === 'schere' && !this.frei && abnutzen(this.p, I(ID.schere))) { ton('bruch', 'holz'); this.hud.sag('Die Schere ist stumpf geworden und zerbrochen.'); } this.tat('hof' + w.art); this.tier({ id: w.id, a: 'hol' }); this.hud.zeig(); } }; }
    if (w.sattel && !w.kind && w.reiter == null && !this.p.reit) return tu('Aufsteigen', 'auf'); return { n: 'Streicheln', f: () => { if (this.futT > this.zeit) return; this.futT = this.zeit + .8; this.baut = 1; this.tier({ id: w.id, a: 'lieb' }); } };
  },
  tier(m) { if (this.ko?.gast) this.anWirt({ t: 'tier', m }); else this.tierTun(0, m); },
  sagAn(wer, s) { if (wer) this.sendAn(wer, { t: 'sag', s }); else this.hud.sag(s, 3600); },
  tierTun(wer, m) {
    const H = this.herde, w = H.l.find(q => q.id === m.id), a = w && WESEN[w.art], zur = id => { if (!this.frei) this.gibAn(wer, [[id, 1]]); }; if (!w || w.tot || !a.zahm) { if (m.a === 'futter') zur(m.m); if (m.a === 'sattel') zur(ID.sattel); return; } const wie = (was, mehr) => H.ev.push({ t: 'hof', was, w, wer, ...mehr }), n = nameVon(w);
    if (m.a === 'futter') { const r = H.fuettern(w, I(m.m)?.k); if (!r || r === 'voll') { zur(m.m); this.sagAn(wer, r ? 'Ihr habt schon sehr viele zahme Tiere. Mehr werden es nicht.' : `${n || a.name} ist satt.`); return; } wie(r); this.sagAn(wer, r === 'mehr' ? `${a.name} fasst Vertrauen. Noch ${a.zahm - w.zz} Mal füttern.` : r === 'zahm' ? `${a.name} ist jetzt zahm und heißt ${nameVon(w)}.` : r === 'liebe' ? (H.l.some(q => q !== w && q.art === w.art && q.liebe) ? `${n} hat jemanden gefunden.` : `${n} ist satt und verliebt. Füttere ein zweites ${a.name}, dann gibt es Nachwuchs.`) : r === 'kind' ? `${n} wächst jetzt schneller.` : `${n} ist satt.`); }
    else if (m.a === 'zahm') { if (this.frei && w.nm == null) { H.zaehme(w); w.sattel = a.sattel ? 1 : 0; w.gut = a.gibt ? 1 : 0; wie('zahm'); this.sagAn(wer, `${a.name} ist jetzt zahm und heißt ${nameVon(w)}.`); } }
    else if (m.a === 'sattel') { if (w.nm == null || w.sattel || !a.sattel) return zur(ID.sattel); w.sattel = 1; wie('sattel'); this.sagAn(wer, `${n} trägt jetzt einen Sattel. Tippe noch einmal zum Aufsteigen.`); }
    else if (m.a === 'hol') { const r = H.hole(w); if (r) { wie('hol'); this.gibAn(wer, [r], [w.x, w.y + w.hh, w.z]); } }
    else if (m.a === 'lieb') { wie('lieb'); this.sagAn(wer, this.tierStand(w)); }
    else if (m.a === 'auf') { if (w.reiter != null || !w.sattel || w.nm == null) return; w.reiter = wer; w.rt = 0; if (wer) this.sendAn(wer, { t: 'auf', id: w.id, x: w.x, y: w.y, z: w.z }); else this.aufsitzen(w); }
    else if (m.a === 'ab' && w.reiter === wer) { w.reiter = null; w.vx = w.vz = 0; if (m.o) [w.x, w.y, w.z] = m.o; w.heim = [w.x, w.z]; w.zu = 'ruht'; w.t = 3; }
  },
  tierStand(w) { const a = WESEN[w.art], n = nameVon(w), g = a.gibt; return w.kind ? `${n} ist noch klein.` : w.satt <= 0 ? `${n} hat Hunger. Mag ${a.mag.map(k => I(ID[k]).name).join(', ')}.` : g && w.gut >= 1 ? { schere: `${n} hat ein dickes Fell, bereit zum Scheren.`, krug: `${n} gibt Milch.` }[g[4]] || `${n} hat etwas für dich.` : `${n} geht es gut.`; },
  tierZeile(w) { if (w.bw) return this.leuteZeile(w.bw); const a = WESEN[w.art]; return a.name + (w.kind ? ' · noch klein' : w.satt <= 0 ? ' · hungrig' : w.liebe > 0 ? ' · verliebt' : a.gibt && w.gut >= 1 ? { schere: ' · dickes Fell', krug: ' · gibt Milch' }[a.gibt[4]] || ' · hat etwas für dich' : ''); },
  // Hungrige zahme Tiere fressen aus dem Futtertrog
  trogTick(dt) {
    if (this.ko?.gast || (this.tt = (this.tt || 0) - dt) > 0) return; this.tt = 4; const K = this.w.kisten || {}, T = Object.keys(K).map(k => [k, k.split(',').map(Number)]).filter(([k, [x, y, z]]) => stoff(this.welt.hol(x, y, z)) === ID.trog); if (!T.length) return;
    for (const w of this.herde.l) { if (w.nm == null || w.tot || w.satt > .2) continue; for (const [k, [x, y, z]] of T) { if (Math.hypot(x + .5 - w.x, z + .5 - w.z) > 9 || Math.abs(y - w.y) > 4) continue; const m = WESEN[w.art].mag.map(q => ID[q]).find(q => K[k][q] > 0); if (!m) continue; nimmWeg(K[k], m, 1); w.satt = 1.2; w.ziel = [x + .5, z + .5]; w.zu = 'geht'; w.t = 4; this.herde.ev.push({ t: 'hof', was: 'satt', w, wer: -1 }); this.lagerMeld('kisten', k); this.lagerBild('kisten', k); break; } }
  },
  hofEreignis(e, nah) {
    const w = e.w, q = [w.x, w.y + w.hh * .9, w.z], ich = e.wer === (this.ko?.nr || 0), H = [0xff7a9c, 0xffb0c4]; if (e.was === 'zahm' && ich) this.tat('zahm'); if (e.was === 'geburt') { this.tat('zucht'); if (nah < 30) this.hud.sag(`${WESEN[w.art].name} hat Nachwuchs: ${nameVon(w)}.`, 4200); } if (nah > 22) return;
    if (['mehr', 'satt', 'kind'].includes(e.was)) { ton('essen'); this.spritz(...q, [0xe9d08a, 0xc9a65a], 6, .6); } else if (e.was === 'hol') { ton(WESEN[w.art].gibt[4] || 'nimm'); this.spritz(...q, [0xfff6e0, 0xe8dcc0], 10, .7); } else if (e.was === 'sattel') ton('setz', 'holz'); else { this.spritz(...q, H, e.was === 'lieb' ? 7 : 16, .8); ton(e.was === 'zahm' || e.was === 'geburt' ? 'fertig' : 'lieb'); if (e.was === 'lieb') ton('ruf', w.art); }
  },
  // ---- Reiten: Der Reiter bewegt sich selbst mit den Kräften des Tiers, das Tier folgt ihm ----
  reitTier() { return this.p.reit ? this.herde.l.find(w => w.id === this.p.reit) : null; },
  aufsitzen(w) {
    const p = this.p, ab = s => { this.hud.sag(s); this.tier({ id: w.id, a: 'ab' }); }, g = { b: .4, hh: 2.3 }; if (p.tot || p.reit || p.sitz) return this.tier({ id: w.id, a: 'ab' }); let y = w.y; if (!passt(this.welt.hol, w.x, y + .02, w.z, g) && !passt(this.welt.hol, w.x, y += .55, w.z, g)) return ab('Hier ist zu wenig Platz über dem Tier.'); const q = this.herde.l.find(a => a.id === w.id); if (!q) return ab('Das ging nicht.');
    this.reitY = WESEN[q.art].sattel[0] - .74; Object.assign(p, { ...g, x: w.x, y: y + .02, z: w.z, vx: 0, vy: 0, vz: 0, reit: w.id, flug: false }); this.blickY = -this.reitY; this.reitT = 0; if (this.ein.schleich) this.ein.schleich = false; document.querySelector('#kRunter').classList.remove('fest'); ton('landung'); this.tat('reiten'); this.hud.sag(WESEN[q.art].flieger ? 'Springen steigt, der Pfeil nach unten sinkt. Am Boden steigst du damit ab.' : 'Absteigen mit dem Pfeil nach unten.', WESEN[q.art].flieger ? 6000 : 3000);
  },
  absitzen(still) {
    const p = this.p, w = this.reitTier(), id = p.reit; if (!id) return; const o = [p.x, p.y, p.z]; p.reit = 0; delete p.b; delete p.hh; this.reitY = 0; this.ein.schleich = false; document.querySelector('#kRunter').classList.remove('fest'); if (still) { if (w) w.reiter = null; return; }
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw); for (const [a, b, h] of [[-c, s, 0], [c, -s, 0], [s, c, 0], [-s, -c, 0], [-c, s, 1], [c, -s, 1]]) if (passt(this.welt.hol, p.x + a * 1.05, p.y + h + .02, p.z + b * 1.05)) { p.x += a * 1.05; p.z += b * 1.05; p.y += h + .02; break; } p.vx = p.vz = 0; if (w && this.ko?.gast) w.reiter = null; this.tier({ id, a: 'ab', o }); ton('setz', 'erde');
  },
  // Tempo und Sprungkraft aus Reittier und Gerichten; w sind die Wünsche für bewege()
  kraefte(w, e) {
    const p = this.p, k = p.wirk || {}; if (p.reit) { const r = this.reitTier(); if (e.ab && r && !r.tot && this.aufLava && stoff(this.welt.hol(Math.floor(p.x), Math.floor(p.y - .1), Math.floor(p.z))) === ID.lava) { e.ab = 0; if (!(this.labT > this.zeit)) { this.labT = this.zeit + 3; this.hud.sag('Hier unten ist Lava. Reite erst ans Ufer.'); } } if (r && WESEN[r.art].flieger && !r.tot) { /* in der Luft sinkt man mit dem Pfeil nach unten, erst am Boden steigt ein neuer Druck ab */ if (!e.ab) this.fliegSperre = 0; else if (!p.boden) this.fliegSperre = 1; if (!(e.ab && p.boden && !this.fliegSperre)) { const g = WESEN[r.art].sattel; this.sl = false; w.v = e.lauf ? g[1] : g[1] * .62; return; } } if (e.ab || !r || r.tot) { this.absitzen(!r || r.tot); return; } const g = WESEN[r.art].sattel; w.ab = false; this.sl = false; w.v = e.lauf ? g[1] : g[1] * .6; w.satz = g[2]; w.lauf = e.lauf; return; }
    if (k.flink && !p.flug && !p.nass && !e.ab) w.v = (w.lauf ? SP.lauf : SP.geh) * 1.35; if (k.sprung) w.satz = 10.4;
  },
  reitBild() {
    const p = this.p, ich = this.ko?.nr || 0, D = this.ko?.mit; for (const w of this.herde.l) { if (w.reiter == null) continue; if (w.id === p.reit) { Object.assign(w, { x: p.x, y: p.y + this.blickY, z: p.z, yaw: p.yaw, tempo: Math.hypot(p.vx, p.vz), vy: p.vy, boden: p.boden, zu: 'getragen' }); continue; } const m = D?.get(w.reiter); if (m?.a) { Object.assign(w, { x: m.x, y: m.y, z: m.z, yaw: m.yaw ?? w.yaw, tempo: m.a[5], boden: !!(m.a[6] & 1), vy: 0, zu: 'getragen' }); if (!this.ko.gast && !(m.a[6] & 1024)) { if ((w.rt = (w.rt || 0) + 1) > 200) { w.reiter = null; w.heim = [w.x, w.z]; } } else w.rt = 0; } else if (!this.ko?.gast && w.reiter !== ich) w.reiter = null; }
  },
  reitTick(dt) { const p = this.p; if (!p.reit) return; const w = this.reitTier(); this.reitT = w && w.reiter === (this.ko?.nr || 0) ? 0 : (this.reitT || 0) + dt; if (this.reitT > 3) { this.absitzen(true); } },
  // ---- Gerichte wirken eine Weile ----
  wirkAn(d) { if (!d.wirk) return; const k = this.p.wirk ||= {}, n = Object.keys(d.wirk); for (const q of n) k[q] = Math.max(k[q] || 0, d.wirk[q]); if (d.wirk.herz) this.p.gold = 8; if (n.length) { ton('wirkt'); this.hud.sag(n.map(q => WIRK[q][1]).join('. ') + '.', 4200); } },
  wirkTick(dt) { const p = this.p, k = p.wirk; if (!k) return; for (const q in k) if ((k[q] -= dt) <= 0) { delete k[q]; if (q === 'herz') p.gold = 0; } if (k.atem) p.luft = 1; },
};
export function hof(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
