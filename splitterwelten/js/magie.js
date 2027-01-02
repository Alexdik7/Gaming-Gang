// Magie im Spiel: zaubern mit dem Stab, verzaubertes Werkzeug, Torsteine, Regen.
// Wer zaubert, lässt es bei sich sofort geschehen. Was Wesen, Felder, Regen und Torsteine ändert, tut nur der Gastgeber (magieTun).
import { S, ID, stoff, lage, fest } from './data/blocks.js'; import { I, werkArt, braucht } from './data/dinge.js'; import { RUNEN, SCHADEN, WEIT, HUELLE, REGEN } from './data/magie.js'; import { TAG, SP } from './config.js';
import { stabVon, ladeMagie, runenIm, wertVon, beutePlus, breite, stamm, wand, blinkZiel, flieg, eis, kette } from './sim/magie.js'; import { passt, strahl, folgen } from './sim/koerper.js'; import { nimmWeg, gib } from './sim/regeln.js'; import { ton } from './audio.js'; import { MagieBild } from './render/magie.js';
const $ = s => document.querySelector(s), key = (x, y, z) => x + ',' + y + ',' + z, rot = a => Math.round(a * 100) / 100, BLUMEN = ['mohn', 'glocke', 'stern', 'halm', 'farn', 'halm'];
const M = {
  magieBau() { this.mb = new MagieBild(this); this.zk = []; this.zwT = 0; },
  magieStart() { const w = this.w, m = this.p.magie ||= {}; m.m ??= 40; m.st ||= {}; m.wz ||= {}; w.tore ||= {}; this.zk = []; this.zwT = this.zeit; this.satzT = this.sanft = 0; this.ank = null; this.mb?.leer(); $('#sog').classList.remove('an'); },
  magieWelt() { return { ...this.glutWelt(), tore: this.w.tore || {}, regen: this.w.regen || 0 }; },
  regnet() { return (this.w?.regen || 0) > (this.w?.zeit || 0); },
  // ---- Der Stab in der Hand ----
  rune() { const d = this.hud.ding; if (!d?.stab) return ''; const l = runenIm(this.p, d.id, this.frei); return l.includes(this.p.magie.i) ? this.p.magie.i : l[0] || ''; },
  runeWahl(k) { this.p.magie.i = k; ton('rune'); this.hud.formen(false); this.hud.zeig(); this.hud.name(RUNEN[k].n); },
  zauberTat(t, w, z) { if (!this.hud.ding?.stab || (w && (w.bw || (w.nm != null && !this.sl))) || (t && !w && !this.sl && this.nutzVon(t.v))) return null; const k = this.rune(); return { n: k ? RUNEN[k].n : 'Leer', f: () => k ? this.zaubere(k, z) : this.magieNein('Dieser Stab ist noch leer. Setz am Runentisch eine Rune ein.') }; },
  magieNein(s) { if (this.zwN > this.zeit) return; this.zwN = this.zeit + 1.2; ton('leer'); if (s) this.hud.sag(s, 2600); },
  zaubere(k, z) {
    const R = RUNEN[k], m = this.p.magie; if (this.zwT > this.zeit || this.ank) return; if (!this.frei && m.m < R.k) return this.magieNein('Zu wenig Magiekraft. Sie kommt von selbst zurück.');
    const r = this['z_' + k](z); if (r === false) return; if (typeof r === 'string') return this.magieNein(r); this.zahle(k);
  },
  zahle(k) { const R = RUNEN[k], m = this.p.magie; if (!this.frei) m.m = Math.max(0, m.m - R.k); this.zwT = this.zeit + R.w; this.baut = 1; this.tat('zauber'); this.tat('z_' + k); },
  // Blickpunkt: dorthin, wohin der Zauber soll
  blickPunkt(z, weit) { const d = this.richtung(z), o = this.cam.position, t = strahl(this.welt.hol, o.toArray(), d.toArray(), weit + 5), w = this.zielTier(z, weit); return { d, t, w, p: w ? [w.x, w.y + w.hh * .55, w.z] : t ? [t.x + t.p[0], t.y + t.p[1], t.z + t.p[2]] : [o.x + d.x * weit, o.y + d.y * weit, o.z + d.z * weit] }; },
  stabSpitze() { const p = this.p, y = p.yaw, c = Math.cos(y), s = Math.sin(y); return [p.x + c * .34 - s * .55, p.y + (p.reit ? this.reitY : 0) + SP.auge - .1 + Math.sin(p.pitch) * .5, p.z - s * .34 - c * .55]; },
  macht() { return this.frei ? 3 : stabVon(this.hud.ding?.id)?.macht || 1; },
  schiess(art, z) { const o = this.stabSpitze(), b = this.blickPunkt(z, 32), v = b.p.map((a, i) => a - o[i]), l = Math.hypot(...v) || 1, d = l < 1 ? b.d.toArray() : v.map(a => a / l); this.geschoss(art, o, d, { macht: this.macht() }); this.zeigAn({ art, o: o.map(rot), d: d.map(rot) }); ton(art); this.ruck = .35; },
  geschoss(art, o, d, ich) { this.zk.push({ art, x: o[0], y: o[1], z: o[2], vx: d[0] * 25, vy: d[1] * 25, vz: d[2] * 25, t: 0, ich }); },
  // ---- Die vierzehn Zauber. Liefern nichts = gelungen, false = noch nicht bezahlen, Text = ging nicht ----
  z_feuer(z) { this.schiess('feuer', z); },
  z_frost(z) { this.schiess('frost', z); },
  z_blitz(z) { const o = this.stabSpitze(), b = this.blickPunkt(z, 24), l = b.w && !b.w.mensch ? kette(this.herde.l, b.w) : b.w ? [b.w] : []; if (b.w && b.w.nm != null && !this.sl) l.length = 0; const P = [o, ...(l.length ? l.map(w => [w.x, w.y + w.hh * .6, w.z]) : [b.p])].map(a => a.map(rot)); for (const w of l) this.zauberTreff(w, 'blitz', this.macht()); this.zeige({ art: 'blitz', P }); this.zeigAn({ art: 'blitz', P }); this.ruck = .8; },
  z_huelle() { if (this.p.wirk.huelle > HUELLE - 3) return 'Deine Hülle ist noch ganz.'; this.p.wirk.huelle = HUELLE; this.rundum('huelle'); },
  z_satz(z) { const p = this.p; if (p.reit || p.fahr || p.lift || p.sitz) return 'Dafür musst du auf eigenen Füßen stehen.'; if (p.nass) return 'Im Wasser geht das nicht.'; const d = this.richtung(z), l = Math.hypot(d.x, d.z) || 1; this.satzR = [d.x / l, d.z / l, 8 + 9 * Math.min(1, l * 1.15)]; this.satzT = this.zeit; this.sanft = 1; p.vy = 8.5 + Math.max(0, d.y) * 9; p.boden = false; this.rundum('satz'); },
  z_feder() { this.p.wirk.feder = 30; this.rundum('feder'); },
  z_blink(z) {
    const p = this.p; if (p.reit || p.fahr || p.lift) return 'Dafür musst du auf eigenen Füßen stehen.'; const d = this.richtung(z).toArray(), o = [p.x, p.y + SP.auge, p.z], W = this.welt, n = blinkZiel((x, y, q) => W.da(x, q) && passt(W.hol, x, y, q), o, d, 18, strahl(W.hol, o, d, 20)); if (!n) return 'Dort ist kein Platz.';
    const von = [p.x, p.y, p.z]; Object.assign(p, { x: n[0], y: n[1] + .01, z: n[2], vx: 0, vy: 0, vz: 0, sitz: null, landung: 0 }); this.sanft = 1; this.satzT = 0; const m = { art: 'blink', P: [von.map(rot), n.map(rot)] }; this.zeige(m); this.zeigAn(m);
  },
  z_heim() { if (!Object.keys(this.w.tore).length) return 'Es gibt noch keinen Torstein. Du baust ihn am Werktisch.'; if (this.zwF > this.zeit) return false; this.zwF = this.zeit + .5; this.fenster.tore(null); return false; },
  z_weit() { this.p.wirk.weit = 120; this.rundum('weit'); this.hud.sag('Du reichst jetzt 20 Blöcke weit, beim Bauen wie beim Abbauen.', 3200); },
  z_wandel(z) { const t = this.ziel(z, WEIT); if (!t) return 'Schau auf eine Wand.'; if (this.zwF > this.zeit) return false; this.zwF = this.zeit + .5; return this.fenster.tausch(t) || false; },
  z_irr(z) { const t = this.ziel(z, 14), d = this.richtung(z), p = this.p, c = t ? [t.x + t.n[0], t.y + t.n[1], t.z + t.n[2]] : [p.x + d.x * 5, p.y + SP.auge + d.y * 5, p.z + d.z * 5].map(Math.floor), v = this.welt.hol(...c); if (v || c[1] < 1 || c[1] > 94) return 'Dort ist kein Platz.'; this.merke([[...c, 0, ID.schwebelicht]]); this.aendere([[...c, ID.schwebelicht]]); ton('licht'); this.spritz(c[0] + .5, c[1] + .5, c[2] + .5, [0xfff0b0, 0xffd070], 10, .5); },
  z_wachs() {
    const p = this.p, W = this.welt, X = Math.floor(p.x), Y = Math.floor(p.y), Z = Math.floor(p.z), gras = []; let da = 0; for (let a = -5; a < 6; a++) for (let b = -5; b < 6; b++) for (let h = -3; h < 4; h++) { const v = W.hol(X + a, Y + h, Z + b), s = S[stoff(v)]; if (!s) continue; if (s.baum || (s.feld && (lage(v) & 3) < 3 && /^acker/.test(S[stoff(W.hol(X + a, Y + h - 1, Z + b))]?.k))) da++; else if (s.k === 'gras' && !W.hol(X + a, Y + h + 1, Z + b)) gras.push([X + a, Y + h + 1, Z + b]); }
    if (da) this.magieBitte({ a: 'wachs', x: X, y: Y, z: Z }); else { const l = []; for (let i = 0; i < 14 && gras.length; i++) { const c = gras.splice(Math.random() * gras.length | 0, 1)[0]; l.push([...c, ID[BLUMEN[Math.random() * BLUMEN.length | 0]]]); } if (!l.length) return 'Hier kann nichts wachsen.'; this.aendere(l); for (const c of l) this.spritz(c[0] + .5, c[1] + .3, c[2] + .5, [0x8fe07a, 0xd6ffb0], 3, .4); } this.rundum('wachs');
  },
  z_lock() { const p = this.p; this.magieBitte({ a: 'lock', x: rot(p.x), y: rot(p.y), z: rot(p.z) }); this.rundum('lock'); },
  z_regen() { if (this.w.regen - this.w.zeit > 20 / TAG) return 'Es regnet doch schon.'; this.magieBitte({ a: 'regen' }); this.rundum('regen'); },
  rundum(art) { const p = this.p, m = { art, o: [p.x, p.y, p.z].map(rot), nr: this.ko?.nr || 0 }; this.zeige(m); this.zeigAn(m); },
  // ---- Zeigen: bei mir und bei allen anderen ----
  zeigAn(m) { if (!this.ko) return; if (this.ko.gast) this.anWirt({ t: 'magie', m: { a: 'zeig', m } }); else this.alle({ t: 'zb', was: 'zeig', m }); },
  zeige(m, fremd) { if (this.tiefeZeig(m, fremd)) return; const p = this.p, o = m.o || m.P[0], nah = Math.min(...(m.P || [o]).map(q => Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z))); if (nah > 50) return; if (fremd && m.d) return this.geschoss(m.art, m.o, m.d); this.mb.zeig(m); if (nah < 26) ton({ feder: 'feder', weit: 'rune', irr: 'licht' }[m.art] || m.art); },
  funken(e) { const d = Math.hypot(e.x - this.p.x, e.z - this.p.z); if (d > 30) return; this.spritz(e.x, e.y, e.z, e.art === 'feuer' ? [0xff8a2c, 0xffd070, 0xff5a2c] : [0xbfeaff, 0xffffff, 0x8fdcff], 5, .5); if (e.art === 'feuer' && d < 14) ton('knister'); },
  // ---- Treffer ----
  zauberTreff(w, art, macht) { if (w.mensch) { const n = Math.round((SCHADEN[art] || 0) * macht * .6); if (n && this.ko?.kampf) this.triff(w, n / .6); return; } if (this.ko?.gast) this.anWirt({ t: 'magie', m: { a: 'treff', id: w.id, art, macht } }); else this.magieTreffer(0, w, art, macht); },
  magieTreffer(wer, w, art, macht) { const a = wer ? this.ko.mit.get(wer)?.a : [this.p.x, this.p.y, this.p.z]; if (!a) return; w.letzter = wer; this.herde.zauberTrifft(w, art, Math.min(3, macht || 1), { x: a[0], y: a[1], z: a[2] }); },
  einschlag(k, e) {
    const o = [k.x, k.y, k.z]; this.mb.zeig({ art: k.art + '_ein', o }); if (Math.hypot(k.x - this.p.x, k.z - this.p.z) < 26) ton(k.art + '_ein'); if (!k.ich) return;
    if (e.w) this.zauberTreff(e.w, k.art, k.ich.macht); if (k.art === 'feuer') { for (const w of this.herde.l) if (w !== e.w && !w.tot && !w.bw && w.nm == null && Math.hypot(w.x - k.x, w.y + .5 - k.y, w.z - k.z) < 1.9) this.zauberTreff(w, 'feuer', k.ich.macht * .5); }
    else if (e.c && S[stoff(e.v)].art === 'wasser') { const l = eis(this.welt.hol, e.c); if (l.length) this.aendere(l); }
  },
  // ---- Nur der Gastgeber ----
  magieBitte(m) { if (this.ko?.gast) this.anWirt({ t: 'magie', m }); else this.magieTun(0, m); },
  magieTun(wer, m) {
    const w = this.w; if (m.a === 'zeig') { this.zeige(m.m, 1); this.alle({ t: 'zb', was: 'zeig', m: m.m }, wer); }
    else if (m.a === 'treff') { const q = this.herde.l.find(a => a.id === m.id); if (q) this.magieTreffer(wer, q, m.art, m.macht); }
    else if (m.a === 'wachs') { for (const k in w.felder || {}) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - m.x) < 6 && Math.abs(z - m.z) < 6 && Math.abs(y - m.y) < 5) { w.felder[k][0] = Math.min(1, w.felder[k][0] + .335); this.spritz(x + .5, y + .4, z + .5, [0x8fe07a, 0xd6ffb0], 2, .4); } } for (const k in w.setz || {}) { const [x, y, z] = k.split(',').map(Number); if (Math.abs(x - m.x) < 7 && Math.abs(z - m.z) < 7 && Math.abs(y - m.y) < 5) w.setz[k][0] = -9; } this.fk = null; this.ft = this.seT = 0; }
    else if (m.a === 'lock') { const n = this.herde.ruft(m, 34, 24); this.sagAn(wer, n ? `${n} ${n === 1 ? 'Tier hört' : 'Tiere hören'} dich.` : 'Niemand in der Nähe hört dich.'); }
    else if (m.a === 'regen') { w.regen = w.zeit + REGEN / TAG; this.fk = null; this.alle({ t: 'zb', was: 'regen', bis: w.regen }); }
    else if (m.a === 'offen' || m.a === 'ruf' || m.a === 'ton') this.glutTun(wer, m);
    else if (m.a === 'tor' && w.tore[m.k]) { w.tore[m.k] = String(m.n).slice(0, 18) || 'Torstein'; this.toreMeld(); }
  },
  magieDa(m) { if (m.was === 'zeig') this.zeige(m.m, 1); else if (m.was === 'regen') this.w.regen = m.bis; else if (m.was === 'glut') { this.w.welten = m.welten; this.w.opfer = m.opfer; this.w.opferH = m.opferH; this.w.opferK = m.opferK; if (this.menue.art === 'anker') this.fenster.anker(); } else if (m.was === 'tore') { this.w.tore = m.d; this.toreBild(); } },
  toreMeld() { this.alle({ t: 'zb', was: 'tore', d: this.w.tore }); this.toreBild(); },
  toreBild() { if (this.menue.art === 'tore' && document.activeElement?.tagName !== 'INPUT') this.fenster.tore(); },
  magieMerk(l) { const T = this.w?.tore; if (!T) return; let neu = 0; for (const [x, y, z, v] of l) { const k = key(x, y, z), da = stoff(v) === ID.torstein; if (da && !T[k]) { let n = 1; while (Object.values(T).includes('Torstein ' + n)) n++; T[k] = 'Torstein ' + n; neu = 1; } else if (!da && T[k]) { delete T[k]; neu = 1; } } if (neu) this.toreMeld(); },
  // ---- Reisen ----
  reise(k, n) { const p = this.p, [x, y, z] = k.split(',').map(Number); if (p.reit) { this.hud.sag('Dein Reittier wartet hier auf dich.', 3000); this.absitzen(); } if (p.fahr) this.aussteigen(1); p.sitz = p.lift = null; p.flug = false; this.hilfe(null); this.rundum('tor'); Object.assign(p, { x: x + .5, y: y + 1.02, z: z + .5, vx: 0, vy: 0, vz: 0, landung: 0 }); this.ank = { x, y, z, t: 0, n }; this.unv = 3; this.satzT = 0; this.camP = null; $('#sog').classList.add('an'); this.welt.mitte(p.x, p.z); if (!n) this.tat('reise'); },
  ankommen(dt) {
    const A = this.ank, p = this.p, W = this.welt; A.t += dt; p.vx = p.vy = p.vz = 0; p.x = A.x + .5; p.y = A.y + 1.02; p.z = A.z + .5; this.unv = 2; if (A.t < .5 || !W.da(A.x, A.z) || !W.da(A.x + 3, A.z) || !W.da(A.x - 3, A.z) || !W.da(A.x, A.z + 3) || !W.da(A.x, A.z - 3)) return; let o = null;
    for (let r = 1; r < 4 && !o; r++) for (const h of [0, 1, -1]) for (let a = -r; a <= r && !o; a++) for (let b = -r; b <= r && !o; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const q = [A.x + a, A.y + h, A.z + b]; if (fest(W.hol(q[0], q[1] - 1, q[2])) && passt(W.hol, q[0] + .5, q[1] + .01, q[2] + .5) && S[stoff(W.hol(...q))]?.art !== 'wasser') o = q; }
    if (o) { p.x = o[0] + .5; p.y = o[1] + .01; p.z = o[2] + .5; } else if (!passt(W.hol, p.x, p.y, p.z)) this.wacht = 1; this.ank = null; $('#sog').classList.remove('an'); this.rundum('tor'); const n = A.n || this.w.tore[key(A.x, A.y, A.z)]; if (n) this.hud.ort(n); else this.hud.sag('Dieser Torstein steht nicht mehr.'); this.sichern();
  },
  // ---- Stofftausch: aus dem Fenster heraus ----
  tausche(t, neu) {
    const W = this.welt, b = this.p.beutel, l = wand(W.hol, t, neu, this.frei ? 120 : Math.min(120, b[neu] || 0)); if (!l.length) return this.magieNein('Das lässt sich hier nicht tauschen.'); const alt = l.map(c => W.hol(c[0], c[1], c[2])), m = S[stoff(t.v)], zur = m.gibt ? ID[m.gibt] : m.id; if (!this.frei) nimmWeg(b, neu, l.length);
    this.merke(l.map((c, i) => [c[0], c[1], c[2], alt[i], c[3]])); this.aendere(l, () => { if (!this.frei) gib(b, zur, l.length); this.hud.zeig(); this.hk = ''; this.handNeu(); }, () => { if (!this.frei) gib(b, neu, l.length); this.hud.zeig(); }); this.zahle('wandel'); for (const c of l.slice(0, 30)) this.staub({ x: c[0], y: c[1], z: c[2] }, neu, 4, 1.1); ton('wandel'); this.hud.sag(`${l.length} ${l.length === 1 ? 'Block' : 'Blöcke'} getauscht.`, 2000);
  },
  // ---- Verzaubertes Werkzeug ----
  zTempo(d, s) { return d && werkArt(s) === d.wz ? wertVon(this.p, d, 'schnell') || 1 : 1; },
  zMehr(F, t, d, s) {
    this.zN = 1; if (!d || this.frei || this.sl) return; const W = this.welt, da = new Set(F.map(c => c.slice(0, 3).join())); let l = []; const a = werkArt(s);
    if (a === d.wz && wertVon(this.p, d, 'breit') && s.art === 'voll' && !s.nutz) l = breite(W.hol, t, v => { const q = S[stoff(v)]; return q.art === 'voll' && !q.nutz && !q.tk && werkArt(q) === a && braucht(q) <= d.stufe && q.hart <= Math.max(1.4, s.hart * 1.5); });
    else if (d.wz === 'axt' && wertVon(this.p, d, 'faell') && /_st$/.test(s.k) && this.baumNatur(t.x, t.y, t.z)) l = stamm(W.hol, t.x, t.y, t.z, (x, y, z) => this.baumNatur(x, y, z));
    for (const c of l) for (const f of folgen(W.hol, ...c)) { const k = f.slice(0, 3).join(); if (!da.has(k)) { da.add(k); F.push(f); } } this.zN = 1 + Math.ceil(l.length / 4);
  },
  baumNatur(x, y, z) { return this.ko?.gast ? !this.welt.edits.get((x >> 4) + ',' + (z >> 4))?.has((x & 15) + (z & 15) * 16 + y * 256) : this.gewachsen(x, y, z); },
  zBeute(d, v, l) { return beutePlus(this.p, d, S[stoff(v)], l); },
  zHieb(w, d) { if (!d || w.mensch) return; if (wertVon(this.p, d, 'flamme')) this.zauberTreff(w, 'flamme', 1); const h = wertVon(this.p, d, 'saug'); if (h && this.p.leben < 20) { this.p.leben = Math.min(20, this.p.leben + h); this.hud.leib(); this.spritz(w.x, w.y + w.hh * .6, w.z, [0xd0486a, 0xff8aa0], 4, .5); } },
  // ---- jeden Schritt ----
  magieKraefte(w, e) { const p = this.p, k = p.wirk; if (k.feder && !e.ab) w.fall = -2.4; if (this.satzT && !p.reit) { const t = this.zeit - this.satzT; if (t > 2.4 || p.nass || (t > .15 && p.boden)) this.satzT = 0; else { const g = Math.hypot(w.x, w.z) > .2 ? .25 : 0; w.x = this.satzR[0] * (1 - g) + w.x * g; w.z = this.satzR[1] * (1 - g) + w.z * g; w.v = this.satzR[2]; } } if (this.sanft && !this.satzT && p.boden && !p.landung) this.sanft = 0; },
  magieTick(dt) {
    ladeMagie(this.p, dt, this.frei); this.hud.magie(); if (this.ank) this.ankommen(dt);
    if (this.zk.length) { const L = [...this.herde.l.filter(w => !w.bw && (w.nm == null || this.sl)), ...(this.ko?.kampf ? [...this.ko.mit.values()].map(m => m) : [])]; this.zk = this.zk.filter(k => { if (!this.welt.da(k.x, k.z)) return false; this.mb.spur(k, dt); const e = flieg(this.welt.hol, k, dt, L); if (e && !e.aus) this.einschlag(k, e); return !e; }); }
    const h = !!this.p.wirk.huelle; if (h !== this.huAn) { this.huAn = h; $('#sog').classList.toggle('huelle', h); }
    const rg = this.regnet() && !this.imGlut(); this.nass = (this.nass || 0) + ((rg ? 1 : 0) - (this.nass || 0)) * (1 - Math.exp(-dt * .8)); if (rg && (this.rgT = (this.rgT || 0) - dt) < 0) { this.rgT = .5; ton('regenlied'); }
  },
  magieBild(dt) { this.mb.tick(dt); },
};
export function magie(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
