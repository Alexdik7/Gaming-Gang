// Zusammen spielen auf dem Bildschirm: Lagerfeuer mit Raumcode, Team-Fenster, Zurufe, Warten und Wiederkommen.
// hudKoop kommt zu Hud, appKoop zu App (main.js). Gerechnet und verschickt wird in js/netz/koop.js.
import { VERSION, DIFF } from '../config.js';
import { HEROES } from '../data/heroes.js';
import { MAPS } from '../data/map.js';
import { REGELN } from '../data/regeln.js';
import { save } from '../save.js';
import { Koop, FARBEN, RUFE } from '../netz/koop.js';
import { makeTransport, makeCode, cleanCode, explain } from '../netz/netz.js';
import { $, on, I, SY, Z, ZN, KS } from './hud.js';
import { VB, STERNE, KF } from './fenster.js';
import { kurz } from '../data/heroes.js';
const NEIN = { version: 'Ihr habt verschiedene Versionen des Spiels. Schließt es auf allen Geräten ganz und öffnet es neu.', voll: 'Am Lagerfeuer sitzen schon vier.', laeuft: 'In diesem Raum läuft schon eine Partie.', raus: 'Der Gastgeber hat deinen Platz frei gemacht.', selbst: 'Das ist dein eigener Raum. Öffne ihn auf nur einem Gerät.', ende: 'Der Gastgeber hat den Raum geschlossen.' };
const ALT = 6 * 3600e3, KOPFZ = t => `<div class="szk"><button class="rk" data-a="x" aria-label="Zurück">${I.zur}</button><h2>${t}</h2></div>`;
const ls = { get(k) { try { return JSON.parse(localStorage.getItem('junglepop.' + k)); } catch { return null; } }, put(k, d) { try { d ? localStorage.setItem('junglepop.' + k, JSON.stringify(d)) : localStorage.removeItem('junglepop.' + k); } catch { /* voll: dann eben ohne */ } } };

const lage = k => JSON.stringify([k.raum(), k.ich]);   // nur neu zeichnen, wenn sich am Feuer etwas geändert hat: Ein Tipp auf einen gerade ersetzten Knopf ginge verloren

export const hudKoop = {
  // Lagerfeuer als Raum hinter den Knöpfen
  lager(html, acts, L) { const a = this.app, M = a.view.menue; this.dialog(html, acts); M.fi = a.k ? a.k.ich : 0; M.zeig('feuer'); if (M.fg) M.runde(L); else M.bereit('feuer').then(() => { if (M.art === 'feuer') { M.runde(L); this.passe?.(); } }); this.passe = () => { M.lage(a.W, a.H, { l: a.safe.sl + 6, r: a.safe.sr, t: 0, b: a.safe.sb }); this.schilder?.(); }; this.passe(); },
  // Einstieg: Raum öffnen oder Code eingeben
  zusBox() {
    const a = this.app, g = ls.get('raum'), h = ls.get('koop'), jetzt = Date.now(), M = h && jetzt - h.t < ALT * 4 && MAPS[h.snap?.map] ? h : null, G = !M && g && jetzt - g.t < ALT ? g : null; a.kOrt = ''; this.schilder = null;
    this.lager(`<div class="sz zu1">${KOPFZ('Zusammen spielen')}<div class="zuw"><button data-a="auf">${KS(15)}<b>Raum öffnen</b><small>für dich und bis<br>zu drei Freunde</small></button><button data-a="zu">${KS(13)}<b>Beitreten</b><small>mit dem Code<br>vom Gastgeber</small></button></div>${M ? `<button class="zum" data-a="w">Weiterspielen<small>${MAPS[M.snap.map].name} · Runde ${M.snap.round} · Raum ${M.code}</small></button>` : G ? `<button class="zum" data-a="r">Zurück in Raum ${G.code}<small>Dein Platz ist noch frei</small></button>` : '<p>Bis zu vier Spieler, jeder an seinem Gerät. Alle brauchen Internet.</p>'}</div>`,
      { x: () => a.vorhang.wechsel(() => { this.dialog(''); a.titleLook(); }), auf: () => a.raumAuf(), zu: () => this.codeBox(), w: () => a.raumAuf(M), r: () => a.raumZu(G.code) }, [a.held()]);
  },
  // Eigene Zifferntasten: Die Tastatur des iPhones würde quer alles verdecken
  codeBox(c = '') {
    const a = this.app, F = { x: () => this.zusBox(), l: () => { c = c.slice(0, -1); mal(); } }, mal = () => { [...document.querySelectorAll('.cod span')].forEach((e, i) => { e.textContent = c[i] || ''; e.classList.toggle('da', i === c.length); }); }; for (let i = 0; i < 10; i++) F['n' + i] = () => { if (c.length > 3) return; c += i; mal(); if (c.length === 4) a.raumZu(c); };
    this.lager(`<div class="sz zu1">${KOPFZ('Raumcode eingeben')}<div class="cod" aria-live="polite"><span></span><span></span><span></span><span></span></div><div class="zif">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-a="n${n}">${n}</button>`).join('')}<button data-a="l" class="weg" aria-label="Letzte Ziffer löschen">${I.zur}</button></div></div>`, F, [a.held()]); mal();
  },
  moment(t, ab) { this.lager(`<div class="sz zu1">${KOPFZ('Zusammen spielen')}<div class="mom">${KS(9)}<b>${t}</b></div></div>`, { x: ab }, [this.app.held()]); },
  // Nachricht mit einem oder zwei Knöpfen
  sagt(t, p, L) { this.dialog(`<h2>${t}</h2><p style="max-width:430px;margin-inline:auto">${p}</p><div class="pair">${L.map(([n], i) => `<button class="${i ? '' : 'y'}" data-a="k${i}">${n}</button>`).join('')}</div>`, Object.fromEntries(L.map(([, f], i) => ['k' + i, f]))); },

  // ───── Lagerfeuer (Zeichnung 116) ─────
  raumBox() {
    const a = this.app, k = a.k; if (!k) return; a.kOrt = 'raum'; a.kSig = lage(k); const ich = k.sitze[k.ich], R = REGELN[k.regel], wart = k.sitze.length < 2, alle = k.alleBereit(), W = koopWon(k.map), H = k.host;
    const F = { x: () => a.raumWeg(), ein: () => a.einladen(), ka: () => { if (!H) return a.snd('no'); a.kOrt = 'wahl'; a.vorhang.wechsel(() => this.kartenBox(MAPS[k.map].stufe)); }, los: () => { if (H) { if (!alle) { a.snd('no'); return this.toast(wart ? 'Noch sitzt niemand sonst hier. Lade jemanden ein' : 'Es sind noch nicht alle bereit', 2400); } a.vorhang.wechsel(() => { if (!k.laeuft && !k.los()) this.toast('Es sind noch nicht alle bereit', 2400); }); } else k.setz({ bereit: !ich.bereit }); } };
    for (let i = 0; i < 4; i++) F['s' + i] = () => { const s = k.sitze[i]; if (i === k.ich) { a.kOrt = 'wahl'; if (!H && ich.bereit) k.setz({ bereit: false }); return this.heldBox(() => { a.kHeld(); this.raumBox(); }); } if (!s) return a.einladen(); if (H) this.ask(`${FARBEN[i]} vom Lagerfeuer schicken?`, `${HEROES[s.held].name} verlässt dann den Raum.`, 'Platz frei machen', () => { k.wirf(i); this.raumBox(); }, () => this.raumBox()); else a.snd('tap'); };
    this.schilder = () => { const S = a.view.menue.sitze(), e = $('.zsi'); if (S && e) e.innerHTML = S.map((q, i) => { const s = k.sitze[i], b = Math.max(64, q.b * 1.15), o = Math.min(q.fy - q.fh, q.y - 44), u = Math.max(q.y + q.h / 2 + 3, o + 44); return `<button data-a="s${i}" class="f${i}" style="left:${q.x - b / 2}px;top:${o}px;width:${b}px;height:${u - o}px" aria-label="${s ? `${FARBEN[i]}: ${HEROES[s.held].name}${i === k.ich ? ', das bist du. Tippen wechselt den Helden' : ''}${i && s.bereit ? ', bereit' : ''}` : `Platz ${i + 1} ist frei`}"><b style="font-size:${Math.max(12, Math.min(20, q.h * .62))}px;height:${q.h}px;line-height:${q.h}px;bottom:3px">${s ? kurz(s.held) : 'Frei'}</b>${s && (i ? s.bereit : 0) ? `<em>${SY.haken}</em>` : ''}${i === k.ich ? '<u>Du</u>' : i === 0 ? '<u>Gastgeber</u>' : ''}</button>`; }).join(''); };
    this.lager(`<div class="sz zu2"><div class="zsi"></div><div class="tafel"><span>Raumcode</span><b>${k.code}</b><button data-a="ein">Einladen</button></div><button class="zka" data-a="ka" aria-label="${H ? 'Karte wählen: ' : 'Karte: '}${MAPS[k.map].name}, ${R ? R.name : DIFF[k.diff].name}">${VB(k.map)}<b>${MAPS[k.map].name}</b><span>${STERNE(W)}<i class="${k.diff}">${R ? R.name : DIFF[k.diff].name}</i></span>${H ? '<small>Karte wählen</small>' : ''}</button><button class="zback" data-a="x"><span>${I.zur}Zurück</span></button><button class="kbl ber ${H ? alle ? '' : 'zu' : ich?.bereit ? 'an' : ''}" data-a="los">${H ? alle ? 'Los geht’s' : wart ? 'Wartet auf Freunde' : 'Wartet auf alle' : ich?.bereit ? `<span>${SY.haken} Bereit</span><small>Der Gastgeber startet</small>` : 'Bereit'}</button></div>`, F, k.sitze.map(s => s.held)); $('.dl').style.animation = 'none';
  },

  // ───── In der Partie: Team-Knopf, Fenster mit Spielern, Schenken und Zurufen ─────
  teamAuf(v = !this.tm) { this.tm = v; this.team(true); },
  team(neu) {
    const a = this.app, k = a.k, w = a.w, E = $('#team'), b = $('#bTeam'); on(b, !!k?.w); if (!k?.w) { this.tm = false; on(E, false); return; } if (a.modal || a.place) this.tm = false; b.classList.toggle('auf', !!this.tm); on(E, this.tm); if (!this.tm) { this.tsig = ''; if (b.dataset.f !== String(k.ich)) { b.dataset.f = k.ich; b.innerHTML = KS(k.ich); } return; }
    const g = w.gabeWert(), H = i => w.towers.find(t => t.hero && t.wer === i), s = JSON.stringify([k.sitze.map((s, i) => [w.ko.da[i], s.still, w.ko.kassen[i], H(i)?.lvl]), g]); if (s === this.tsig && !neu) return; this.tsig = s;
    const html = `<div class="tml">${k.sitze.map((s, i) => { const da = w.ko.da[i], ich = i === k.ich, h = H(i); return `<div class="${da ? '' : 'weg'}">${KS(i)}${KF(w.ko.held[i])}<span><b>${ich ? 'Du' : FARBEN[i]}</b><small>${!da ? 'ist weg' : s.still ? 'keine Verbindung' : h ? `${kurz(h.type)} · Level ${h.lvl}` : kurz(w.ko.held[i])}</small></span><u>${ZN(1)}${Z(w.ko.kassen[i])}</u>${ich ? '<i class="lu"></i>' : `<button data-g="${i}" ${da && g ? '' : 'disabled'} aria-label="${FARBEN[i]} ${g} Münzen schenken">${KS(12)}<b>${Z(g)}</b></button>`}</div>`; }).join('')}</div><div class="rfe">${RUFE.map((n, i) => `<button data-r="${i}" aria-label="${n}">${KS(4 + i)}</button>`).join('')}</div>`; E.innerHTML = html;
    if (neu) { const r = b.getBoundingClientRect(); E.style.bottom = a.H - r.top + 10 + 'px'; E.style.left = Math.max(a.safe.sl + 6, Math.min(r.left + r.width / 2 - E.offsetWidth / 2, a.W - a.safe.sr - a.barW - E.offsetWidth - 6)) + 'px'; }
  },
  teamTap(e) { const b = e.target.closest('button'), a = this.app, k = a.k; if (!b || !k) return; if (b.dataset.g) { const an = +b.dataset.g; b.disabled = true; a.cmd({ a: 'gabe', an }); } else if (b.dataset.r) { k.ruf(+b.dataset.r); this.teamAuf(false); } },
  // Zuruf: Blatt, Bild und Wort über dem Team-Knopf, 2,6 s
  ruf(p, n) { const a = this.app, E = $('#rufe'); if (a.scr !== 'game' || !RUFE[n]) return; a.snd(n === 1 || n === 2 ? 'ruf' : 'pling'); const e = document.createElement('div'); e.className = 'f' + p; e.innerHTML = `${KS(p)}${KS(4 + n)}<b>${RUFE[n]}</b>`; const r = $('#bTeam').getBoundingClientRect(); E.style.left = Math.max(a.safe.sl + 6, r.left - 6) + 'px'; E.style.bottom = a.H - r.top + 8 + 'px'; while (E.children.length > 2) E.firstChild.remove(); E.append(e); setTimeout(() => e.remove(), 2600); },
  // Warum steht das Spiel? Mitte oben, mit dem Weg hinaus
  warte() {
    const a = this.app, k = a.k, E = $('#warte'), g = k?.w && a.scr === 'game' && !a.w.over() ? k.steht() : '', L = g === 'still' || g === 'halt' ? k.sitze.flatMap((s, i) => s.da && s[g] && !(g === 'halt' && i === k.ich) ? [i] : []) : [], s = g && (g === 'host' || L.length) ? g + L + k.host : ''; if (s === this.wsig) return; this.wsig = s; on(E, !!s); if (!s) return;
    const n = L.map(i => FARBEN[i]).join(' und ');
    E.innerHTML = g === 'halt' ? `${KS(9)}<span><b>Pause</b>${n} ${L.length > 1 ? 'sind' : 'ist'} im Menü</span>${k.host && !k.sitze[k.ich].halt ? '<button data-w="weck">Trotzdem weiter</button>' : ''}` : g === 'still' ? `${KS(14)}<span><b>Verbindung weg</b>Wir warten auf ${n}</span>${k.host ? '<button data-w="ohne">Ohne weiter</button>' : ''}` : `${KS(14)}<span><b>Verbindung weg</b>Wir suchen den Gastgeber</span><button data-w="allein">Allein weiter</button>`;
  },
  warteTap(e) { const b = e.target.closest('button'), k = this.app.k; if (!b || !k) return; this.app.snd('tap'); if (b.dataset.w === 'weck') k.weck(); else if (b.dataset.w === 'ohne') k.sitze.forEach((s, i) => { if (s.still) k.ohne(i); }); else this.app.kAllein(); },
  // Pause für alle
  pauseKoop(SW) { const a = this.app, s = a.set, k = a.k, T = q => () => { a.toggle(q); this.pauseBox(); }; this.dialog(`<div class="kpz">${KF(a.w.held)}<h2>Pause<small class="wo">Alle warten auf dich · Raum ${k.code}</small></h2></div><div class="col"><button class="y" data-a="go">Weiter</button>${SW('auto', 'Autodurchlauf', a.auto)}${SW('snd', 'Ton', s.snd)}<button data-a="bed">Bedienung</button>${SW('mus', 'Musik', s.mus)}${SW('fps', 'Bildrate', s.fps)}<button data-a="tit" class="z">Verlassen</button></div>`, { go: () => a.resume(), auto: () => { a.setAuto(!a.auto); this.pauseBox(); }, bed: () => this.handBox(() => this.pauseBox()), snd: T('snd'), mus: T('mus'), fps: T('fps'), tit: () => this.ask('Partie verlassen?', k.host ? 'Du bist der Gastgeber. Ohne dich endet der Raum, du kannst ihn aber später am Anfang dieser Runde wieder öffnen.' : 'Um deine Affen kümmern sich dann die anderen.', 'Verlassen', () => a.raumWeg(true), () => this.pauseBox()) }); },
  // Wer hat wie viel geschafft? Für das Ergebnis
  anteile() { const a = this.app, w = a.w; if (!w.ko || w.ko.n < 2) return ''; const S = w.ko.held.map((_, i) => w.towers.filter(t => t.wer === i).reduce((s, t) => s + t.pops, 0)), m = Math.max(...S); return `<div class="ant">${S.map((n, i) => `<div class="${n === m && n ? 'top' : ''}">${KS(i)}${KF(w.ko.held[i])}<b>${Z(n)}</b><small>${i === w.ich ? 'Du' : FARBEN[i]}</small></div>`).join('')}</div>`; },
};
// Geschaffte Karten zu mehreren zählen für sich, die Sterne aus dem Alleinspiel bleiben unberührt
export const koopWon = id => { const W = save.won(id); return Object.fromEntries(Object.keys(DIFF).map(k => [k, W['zu_' + k]])); };

export const appKoop = {
  neuK() {
    const S = this.set, m = MAPS[S.zuKarte] ? S.zuKarte : 'lichtung'; if (!S.kid) { S.kid = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join(''); save.keep(); }
    return new Koop({ netz: makeTransport(), kid: S.kid, held: this.held(), wis: [...this.prof.wis], v: VERSION, map: m, diff: DIFF[S.zuDiff] ? S.zuDiff : 'leicht', auf: { raum: () => this.kRaum(), beginn: () => this.kBeginn(), neu: (w, gleich) => this.kNeu(w, gleich), ruf: (p, n) => this.hud.ruf(p, n), stand: () => this.kStand(), ende: w => this.kEnde(w), rund: () => this.kMerk(), schritt: () => { if (this.w?.ev.length) this.flush(this.k?.holt); } } });
  },
  // M = gemerkte Partie des Gastgebers
  async raumAuf(M) {
    const k = this.k = this.neuK(), V = this.hud, ab = () => { if (this.k === k) { this.k = null; k.zu = true; k.netz?.close(); } V.zusBox(); }; V.moment('Der Raum wird geöffnet …', ab); this.kOrt = 'raum';
    for (let i = 0; ; i++) try { await k.oeffne(M?.code || makeCode(), M); break; } catch (e) { const belegt = /unavailable-id/.test(e?.type || ''); if (this.k !== k) return; if (i < (M ? 5 : 3) && belegt) { await new Promise(r => setTimeout(r, M ? 4000 : 200)); if (this.k !== k) return; continue; } this.k = null; return V.sagt('Das hat nicht geklappt', explain(e), [['Zurück', () => V.zusBox()]]); }
    if (this.k !== k) return k.netz?.close(); this.wach();
  },
  async raumZu(code) {
    if (!(code = cleanCode(code))) return; const k = this.k = this.neuK(), V = this.hud; V.moment(`Raum ${code} wird gesucht …`, () => { if (this.k === k) { this.k = null; k.zu = true; k.netz?.close(); } V.zusBox(); }); this.kOrt = 'raum';
    try { await k.komm(code); } catch (e) { if (this.k !== k) return; this.k = null; return V.sagt('Das hat nicht geklappt', explain(e), [['Noch einmal', () => V.codeBox()], ['Zurück', () => V.zusBox()]]); }
    if (this.k !== k) return k.netz?.close(); ls.put('raum', { code, t: Date.now() }); this.wach();
  },
  // Raum oder Partie verlassen
  raumWeg(spiel) { const k = this.k; if (!k) return; const los = () => { if (!k.host) ls.put('raum', null); k.geh(); this.k = null; this.kOrt = ''; this.wach(); this.vorhang.wechsel(() => { if (spiel) this.toTitle(); this.hud.zusBox(); }); }; if (spiel || k.sitze.length < 2) return los(); this.kOrt = ''; this.hud.ask('Lagerfeuer verlassen?', k.host ? 'Du bist der Gastgeber. Ohne dich wird der Raum geschlossen.' : 'Dein Platz wird wieder frei.', 'Verlassen', los, () => this.hud.raumBox()); },
  // Nach der Partie: alle zurück ans Feuer
  kHeim() { const k = this.k; if (!k) return this.vorhang.wechsel(() => this.toTitle()); if (!k.netz || k.zu) { this.k = null; return this.vorhang.wechsel(() => this.toTitle()); } this.vorhang.wechsel(() => { this.toTitle(); this.kOrt = 'raum'; k.heim(); this.hud.raumBox(); }); },
  einladen() { const c = this.k.code, url = location.origin + location.pathname + '?raum=' + c, text = `Spiel mit mir Jungle Pop! Raumcode ${c}. Öffne das Spiel, tippe auf „Zusammen“ und gib den Code ein.`; this.snd('tap'); if (navigator.share) navigator.share({ title: 'Jungle Pop Defense', text, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(`${text} ${url}`).then(() => this.hud.toast('Einladung kopiert', 2200), () => this.hud.toast(`Sag deinen Freunden den Code ${c}`, 3000)); else this.hud.toast(`Sag deinen Freunden den Code ${c}`, 3000); },
  kHeld() { this.k?.setz({ held: this.held(), wis: [...this.prof.wis] }); },
  kWaehle(map, diff, regel) { Object.assign(this.set, { zuKarte: map, zuDiff: diff }); save.keep(); this.k.waehle(map, REGELN[regel]?.diff || diff, regel); this.hud.raumBox(); },
  // Rückrufe aus js/netz/koop.js
  kRaum() { this.hud.freiKnopf(); if (this.scr === 'title' && this.kOrt === 'raum' && this.k && !this.k.laeuft && (this.kSig !== lage(this.k) || !document.querySelector('.zu2'))) this.hud.raumBox(); },
  kBeginn() { const los = () => { const w = this.k?.w; if (!w || (this.scr === 'game' && this.w === w)) return; this.hielt = 0; this.kOrt = ''; this.begin(null, w.diff, w.map.id, w.regel, w); this.auto = this.k.stell.auto; this.kStand(); if (w.fs) this.late.push([.6, () => this.hud.toast('<b>Freies Spiel</b><br>Die anderen spielen weiter, du bist wieder dabei', 3200)]); else if (!this.set.tips.team) { this.set.tips.team = 1; this.keepSet(); this.late.push([1.2, () => this.hud.toast('<b>Münzen schicken</b><br>Tippe unten auf dein Blatt und dann auf den grünen Knopf', 4600)]); } }; if (this.scr === 'title') this.vorhang.wechsel(los); else los(); if (!this.k.host) ls.put('raum', { code: this.k.code, t: Date.now() }); },
  // Stand des Gastgebers übernommen (oder Rückstand aufgeholt): Karte neu aufbauen, die eigene Erfahrung bleibt
  kNeu(w, gleich) { const a = this.w; if (this.scr !== 'game' || !a) return; const aus = a.over(); if (!gleich) { Object.assign(w, { prof: this.prof, ep: a.ep, spe: a.spe, nus: a.nus, ich: this.k.ich }); this.w = w; } w.ev.length = 0; const t = this.hud.tid; this.cancelPlace(); this.view.reset(w); this.hud.v = {}; this.hud.karte(w); this.hud.auto(); if (t && w.tower(t)) this.view.sel = t; else this.select(0); if (!aus && w.over()) { w.emit(w.phase, {}); this.flush(); } else if (aus && !w.over()) this.freiLos({ wer: -1 }); }, // Abweichung in der letzten Runde: Das Ergebnis kommt trotzdem
  kStand() { const k = this.k; if (!k) return; this.hud.freiKnopf(); this.speed = k.stell.tempo; if (this.auto !== k.stell.auto) { this.auto = k.stell.auto; this.autoT = 0; if (this.scr === 'game' && this.w === k.w && !this.w.over()) this.autoSagt(this.auto); } this.hud.auto?.(); if (this.scr === 'game') { this.hud.warte(); this.hud.team(); } else if (k.weg && this.kOrt === 'raum') this.hud.toast('Keine Verbindung. Wir suchen den Gastgeber', 3000); },
  kEnde(warum) { const V = this.hud, k = this.k; if (!k) return; const t = NEIN[warum] || NEIN.ende; if (this.scr === 'game' && warum === 'ende' && k.w && !k.w.over()) { this.paused = true; return V.sagt('Der Gastgeber ist gegangen', 'Du kannst die Partie allein zu Ende spielen. Die Affen der anderen gehören dann dir.', [['Allein weiter', () => { V.dialog(''); this.paused = false; this.kAllein(); }], ['Zum Titel', () => { this.k = null; this.vorhang.wechsel(() => this.toTitle()); }]]); } if (this.scr === 'game' && k.w?.over()) return this.hud.freiKnopf(); ls.put('raum', null); this.k = null; this.kOrt = ''; const z = () => V.sagt('Zusammen spielen', t, [['In Ordnung', () => V.zusBox()]]); if (this.scr === 'game') this.toTitle(); z(); },
  kAllein() { ls.put('raum', null); this.k.allein(); this.kStand(); this.hud.toast('Ab jetzt gehören alle Affen dir', 2600); },
  kMerk() { const k = this.k, w = k?.w; if (!k?.host || !k.netz) return; if (w.over()) ls.put('koop', null); else ls.put('koop', { ...k.merk(), t: Date.now() }); },
  // Bildschirm an lassen, solange ein Raum offen ist
  async wach() { try { if (this.k && !this.wl) { this.wl = await navigator.wakeLock?.request('screen'); this.wl?.addEventListener('release', () => { this.wl = null; }); if (!this.k) this.wl?.release(); } else if (!this.k) await this.wl?.release(); } catch { this.wl = null; } },
};
