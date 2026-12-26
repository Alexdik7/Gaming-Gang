// Steuerung: verbindet Simulation (js/sim), Ansicht (js/render), Bedienung (js/ui), Ton und Spielstand.
import * as THREE from 'three';
import { VERSION, HZ, BAL, DIFF } from './config.js';
import { World } from './sim/world.js';
import { TOWERS, TOWER_IDS, ABIL, slotOf, stats } from './data/towers.js';
import { HEROES, HERO_IDS } from './data/heroes.js';
import { MAPS, MAP_IDS, mapOf } from './data/map.js';
import { REGELN, KLASSEN, medaille } from './data/regeln.js';
import { WARE } from './data/laden.js';
import { lohn, wirke, LEVEL_NUSS } from './data/wissen.js';
import { View, SCENE } from './render/view.js';
import { FORMS } from './data/endformen.js';
import { Profil } from './data/erfahrung.js';
import { Hud } from './ui/hud.js';
import { Tips } from './ui/tips.js';
import { Audio } from './audio.js';
import { save } from './save.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), H = 1 / HZ, root = document.documentElement;

// Töne der sechs Affen aus Schritt 7: Ereignis → Ton
const WALD_TON = { kies: 'kies', hops: 'hops', bricht: 'bricht', klecks: 'klecks', kleckst: 'schmatz', pfuetze: 0, harz: 'harz', biene: 'summ', kette: 'zisch', kugelt: 'rollblitz', einschlag: 'donner', flasche: 'plopp', spritz: 'klirr', quak: 'quak', froesche: 0, goldig: 'muenze', trank: 'prost', blub: 'gurgel', vergoldet: 'gewinn', faecher: 'dornen', hecke: 0, waechst: 'wachs', sticht: 'stich', welkt: 0, packt: 'schling', drueckt: 'happs', kraft: 'wucht', faust: 'rfaust', zurueck: 'mondwacht', heim: 'heimweg', rettung: 'schild' };
class App {
  constructor() { this.set = save.set; this.prof = new Profil(save.prof.get()); if (this.prof.alt) this.nachtrag(); this.audio = new Audio(this.set); this.scr = 'title'; this.speed = 1; this.auto = false; this.autoT = 0; this.acc = 0; this.paused = false; this.modal = false; this.w = null; this.place = null; this.drag = null; this.ql = 0; this.F = []; this.late = []; }
  async boot() {
    const safe = Q.get('safe'); if (safe) safe.split(',').forEach((v, i) => root.style.setProperty(['--sl', '--sr', '--sb', '--st'][i], v + 'px'));
    $('#ver').textContent = 'v' + VERSION; let view; try { const tex = await new THREE.TextureLoader().loadAsync('assets/gels.webp'); view = this.view = new View($('#gl'), tex, save.get()?.map || this.set.letzte); } catch (e) { console.error(e); this.hud = { dialog: Hud.prototype.dialog, app: this }; this.hud.dialog('<h2>Grafik nicht verfügbar</h2><p>Dein Browser stellt gerade keine 3D-Grafik bereit. Lade die Seite neu oder starte das iPhone neu.</p><div class="pair"><button class="y" data-a="y">Neu laden</button></div>', { y: () => location.reload() }); return; }
    this.basePr = view.st.pr; this.hud = new Hud(this); this.tips = new Tips(this); this.layout(); this.bind(); this.titleLook(); $('#fps').classList.toggle('off', !this.set.fps); let last = performance.now(); const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!this.manual) this.frame(dt); }; requestAnimationFrame(loop);
    if ('serviceWorker' in navigator && !Q.has('nosw')) { navigator.serviceWorker.register('sw.js').then(r => { r.update().catch(() => {}); }).catch(() => {}); navigator.serviceWorker.ready.then(() => caches.match('js/main.js')).then(r => { if (r) { this.offline = true; $('#ver').textContent = `v${VERSION} · Offline bereit`; } }).catch(() => {}); const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && this.scr === 'title' && !this.re) { this.re = 1; location.reload(); } }); }
    this.ready = true;
  }
  size() { let w = innerWidth, h = innerHeight; if ((navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) && screen.width) { const l = typeof window.orientation === 'number' ? Math.abs(window.orientation) === 90 : w > h, a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height); [w, h] = l ? [a, b] : [b, a]; } return [w, h]; }
  layout() {
    const [W, Hh] = this.size(); this.W = W; this.H = Hh; root.style.setProperty('--appW', W + 'px'); root.style.setProperty('--appH', Hh + 'px'); const port = Hh > W; $('#app').classList.toggle('port', port); if (port) { this.cancelPlace(); if (this.scr === 'game' && !this.modal) this.pause(); if (this.view.st.W) return; }
    const p = document.createElement('div'); p.style.cssText = 'position:absolute;visibility:hidden;padding:var(--st) var(--sr) var(--sb) var(--sl)'; $('#app').append(p); const c = getComputedStyle(p), [st, sr, sb, sl] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(c['padding' + k]) || 0); p.remove();
    const cmp = Hh - sb - st < 398 || W - sl - sr < 720; $('#app').classList.toggle('cmp', cmp); this.barW = cmp ? 72 : 86; this.safe = { sl, sr, sb, st }; this.view.fit(W, Hh, { l: sl, r: sr + this.barW, t: st + 4, b: sb + 56 }); this.hud.fitAb(); $('#app').classList.toggle('nar', W - sl - sr - this.barW < 640); $('#app').classList.toggle('low', Hh - st - sb < 345); const L = $('#cards'); L.classList.toggle('scr', L.scrollHeight > L.clientHeight + 2);
  }

  // ───── Bildschirme ─────
  titleLook() { const d = save.get(), b = $('#bPlay'); b.innerHTML = d ? `Fortsetzen<small>${mapOf(d.map).name} · ${d.regel ? REGELN[d.regel].name : DIFF[d.diff || 'leicht'].name} · Runde ${d.round}</small>` : 'Spielen'; $('#bNew').classList.toggle('off', !d); const n = TOWER_IDS.filter(ty => this.prof.neu(ty)).length, a = $('#bAff em'); a.textContent = n || ''; a.classList.toggle('off', !n);
    const P = this.prof, w = $('#bWis em'), l = P.level; w.textContent = P.punkte; w.classList.toggle('off', !P.wNeu()); $('#gNuss').textContent = P.nuss.toLocaleString('de-DE'); $('#bLv b').textContent = l; $('#bLv em').textContent = `Level ${l}`; $('#bLv u').style.width = P.weg()[0] * 100 + '%'; $('#bHeld i').style.backgroundPosition = ([...TOWER_IDS, ...HERO_IDS].indexOf(this.held()) / (TOWER_IDS.length + HERO_IDS.length - 1)) * 100 + '% 0'; }
  begin(d, diff = 'leicht', map = 'lichtung', regel = '') { this.tips.stop(); this.w = d ? World.load(d) : new World({ diff, map, regel, held: this.held(), wis: [...this.prof.wis] }); this.w.prof = this.prof; if (d) this.w.lerne(this.prof.wis); this.rs = null; this.lohn = this.stieg = 0; if (d && this.prof.erbe(this.w)) this.keepProf(); this.auto = !!(this.set.auto ?? d?.auto); this.speed = d?.speed || 1; this.acc = this.autoT = 0; this.late.length = 0; this.first = this.w.round === 1; this.hud.close(); this.hud.v = {}; this.cancelPlace(); this.view.reset(this.w); this.hud.dialog(''); this.hud.auto(); this.hud.karte(this.w); this.paused = false; this.audio.pause(false); this.scr = 'game'; $('#title').classList.add('off'); this.hud.show(true); this.layout(); this.view.arrows = this.w.phase === 'build' && !this.w.towers.length; if (!d) { this.store(); const Q = REGELN[regel]; if (Q) this.hud.toast(`<b>${Q.name}</b><br>${Q.info}`, 4500); } }
  // Stände von vor v0.10.0: Goldnüsse für schon geschaffte Karten nachreichen
  nachtrag() { for (const id of MAP_IDS) for (const k in DIFF) if (save.won(id)[k]) this.prof.nuss += lohn(MAPS[id], k, true); this.prof.alt = false; this.keepProf(); }
  held() { return HEROES[this.set.held] ? this.set.held : HERO_IDS[0]; }
  fresh() { this.set.tips.zieh &&= 0; this.begin(null, this.w.diff, this.w.map.id, this.w.regel); }
  toTitle() { this.tips.stop(); this.hud.close(); this.cancelPlace(); this.hud.dialog(''); this.hud.show(false); this.scr = 'title'; this.w = null; this.paused = false; this.audio.pause(false); $('#title').classList.remove('off'); this.titleLook(); }
  pause() { if (this.scr !== 'game' || this.w.over() || (this.paused && this.modal)) return; this.cancelPlace(); this.paused = true; this.hud.pauseBox(); this.audio.pause(true); }
  resume() { this.hud.dialog(''); this.paused = false; this.audio.pause(false); this.audio.unlock(); }
  toggle(k) { this.set[k] = !this.set[k]; this.keepSet(); this.audio.vol(); $('#fps').classList.toggle('off', !this.set.fps); }
  keepSet() { save.keep(); }
  keepProf() { save.prof.put(this.prof.daten()); }
  // Eine Stufe mit Erfahrung freischalten, im Ausbau-Fenster oder in der Affen-Übersicht. Gilt für immer.
  lern(ty, p) { const P = this.prof, d = P.kosten(ty, p) - P.hat(ty); if (d > 0) { this.snd('no'); this.hud.toast(`Noch ${d.toLocaleString('de-DE')} EP. ${TOWERS[ty].name} sammelt sie in jeder geschafften Runde`, 2800); return false; } if (!P.lern(ty, p)) return false; this.keepProf(); this.snd('level'); return true; }
  store() { const w = this.w; if (w.phase === 'fight') return; if (!save.put({ ...w.save(), auto: this.auto, speed: this.speed }) && !this.warned) { this.warned = 1; this.hud.toast('Speichern gerade nicht möglich', 3000); } }
  snd(n) { this.audio.play(n); }

  // ───── Befehle ─────
  cmd(c) { const r = this.w.do(c); this.flush(); if (r) this.store(); return r; }
  go() { const w = this.w; if (this.paused || w.over() || this.view.scene) return; if (w.phase === 'build') { this.store(); if (w.do({ a: 'start' })) { this.acc = this.autoT = 0; this.view.arrows = false; this.flush(); } } else { this.speed = this.speed % 3 + 1; this.snd('tap'); } }
  setAuto(v) { this.auto = this.set.auto = v; this.autoT = 0; save.keep(); this.hud.auto(); this.store(); }
  buy(id, p) { const w = this.w, t = w.tower(id); if (!t || w.upBlock(t, p)) return; const d = w.upCost(t, p) - w.coins; if (d > 0) { this.snd('no'); this.hud.toast(`Es fehlen noch ${d} Münzen`); return; } this.cmd({ a: 'up', id, path: p, tier: t.tiers[p] }); }
  level(id) { const w = this.w, t = w.tower(id); if (!t?.hero || t.lvl >= 20) return; const d = w.lvCost(t) - w.coins; if (d > 0) { this.snd('no'); this.hud.toast(`Es fehlen noch ${d} Münzen`); return; } this.cmd({ a: 'level', id }); }
  grade(id, n) { const w = this.w, t = w.tower(id), c = t?.end && w.gradCost(t, n); if (!c) return; if (c > w.coins) { this.snd('no'); this.hud.toast(`Es fehlen noch ${c - w.coins} Münzen`); return; } this.cmd({ a: 'grad', id, n }); }
  // Verschmelzen: erst das Fenster mit dem Ergebnis, dann die Szene. So lange steht die Runde still.
  fuseAsk(id) { const w = this.w, f = w.fusion(w.tower(id)); if (!f) return; if (f.why) { this.snd('no'); this.hud.toast(f.why === 'fehlt' ? `Drei ${TOWERS[f.F.from].name} mit Stufe 5 auf drei verschiedenen Pfaden werden zum ${f.F.name}` : `Es gibt immer nur einen ${f.F.name}`, 3400); return; } this.snd('tap'); this.hud.fuseBox(id); }
  fuse(id, ids) { this.select(0); const n = this.cmd({ a: 'fuse', id, with: ids }); if (!n) return this.snd('no'); const w = this.w; this.late.push([SCENE + .1, () => { const t = w.tower(n); if (this.w === w && t) this.hud.toast(`${FORMS[t.type].name}, Grad ${t.grad}`, 2200); }]); }
  abil(id) {
    const w = this.w; if (this.paused || w.over()) return; if (w.phase !== 'fight') { this.snd('no'); return this.hud.toast('Fähigkeiten wirken erst in der Runde'); } const n = w.next(id); if (!n) return; const cd = n[slotOf(id)]; if (cd > 0) { this.snd('no'); return this.hud.toast(`${ABIL[id].name}: noch ${Math.ceil(cd / HZ)} Sekunden`); }
    if (this.view.scene) return; if (!w.do({ a: 'abil', id })) { this.snd('no'); this.hud.toast(id === 'angebot' && w.ang > 0 ? 'Das Angebot gilt noch. Kaufe zuerst einen Ausbau' : ABIL[id].min && !(n.dust >= ABIL[id].min) ? 'Zu wenig Sternenstaub, er erntet noch' : 'Kein Ziel'); } else this.tips.done('abil'); this.flush();
  }
  // Knopf gedrückt halten: zeigt, welche Affen dahinterstehen (der nächste mit doppeltem Ring)
  show(id) { const w = this.w; if (!id) { this.view.own = null; return; } const L = w.owners(id), n = w.next(id); if (!n) return; this.view.own = { ids: L.map(t => t.id), next: n.id }; const r = L.filter(t => t[slotOf(id)] <= 0).length; this.hud.toast(L.length > 1 ? `${ABIL[id].name}: ${r} von ${L.length} bereit` : `${ABIL[id].name}: ${ABIL[id].info}`, 2600); }
  select(id) { this.gibAus(); if (id) { this.hud.open(id); this.view.sel = id; this.snd('tap'); } else this.hud.close(); }

  // ───── Platzieren ─────
  cost(type) { return this.w.cost(type); }
  arm(type) { const he = HEROES[type] && this.w.hero(); if (he) { this.cancelPlace(); this.select(he.id); return false; } if (!this.w.darf(type)) { this.snd('no'); this.hud.shake(type); this.hud.toast(`In dieser Partie nur Affen der Klasse ${KLASSEN[this.w.kl]}`); return false; } const c = this.cost(type) - this.w.coins; if (c > 0) { this.snd('no'); this.hud.shake(type); this.hud.toast(`Es fehlen noch ${c} Münzen`); return false; } this.select(0); this.zielAus(); this.place = { type, x: 0, y: 0, ok: false, hold: false, last: null }; this.view.scharf = type; this.hud.placing(this.place); this.snd('grab'); return true; }
  cancelPlace() { $('#bar').classList.remove('del'); this.zielAus(); this.gibAus(); if (!this.place && !this.drag) return; this.place = null; this.drag = null; this.view.place = null; this.view.scharf = null; this.hud.placing(null); this.hud.hush(); }
  // Vorschau unter (bzw. mit lift über) dem Finger
  ghost(px, py, lift) { const s = this.view.st, top = this.safe.st + 4, off = lift * Math.min(56, Math.max(0, (py - top) * .75)); this.put(...s.toMap(px, py - off)); }
  put(x, y) {
    const w = this.w, P = this.place, p = w.snap(x, y, P.type), was = P.ok; P.x = x; P.y = y; P.ok = !!p; if (p) { [P.x, P.y] = p; P.last = p; } else if (this.set.rast && P.last) { [P.x, P.y] = P.last; P.ok = true; } P.why = P.ok ? '' : w.why(P.x, P.y, P.type);
    if (P.ok && w.coins < this.cost(P.type)) { P.ok = false; P.why = 'Zu wenig Münzen'; } this.look(); if (P.ok !== was) this.hud.placing(P);
  }
  look() { const P = this.place; this.view.place = { type: P.type, x: P.x, y: P.y, ok: P.ok, R: this.R(P.type), hold: P.hold }; }
  // Finger losgelassen: Grün baut (oder wartet auf den Haken), Rot bleibt liegen und lässt sich fein schieben
  rest(drag) {
    const P = this.place; if (!P || !this.view.place) return this.cancelPlace(); if (P.ok && !this.set.haken) { if (!this.drop()) this.cancelPlace(); return; }
    const neu = !P.hold; if (!P.ok) this.snd('no'); if (!P.ok && !this.set.fein && !this.set.haken) { if (drag) this.cancelPlace(); this.hud.toast(P.why); return; }
    P.hold = true; P.drag ||= drag; this.look(); this.hud.placing(P); if (P.ok) { if (neu) this.hud.toast('Passt der Platz? Dann tippe auf den Haken'); } else this.hud.toast(this.set.fein ? `${P.why} · Wische, um mich fein zu schieben` : P.why, neu ? 2800 : 1500);
  }
  R(ty) { return (this.rs ||= {})[ty] ||= wirke(this.w?.wis, ty, stats(ty, [0, 0, 0]), !!HEROES[ty]).R; }
  drop() { const P = this.place, kl = this.w.kl; const id = P?.ok && this.view.place && this.cmd({ a: 'build', type: P.type, x: P.x, y: P.y }); if (!id) return false; this.cancelPlace(); this.view.arrows = false; this.gebaut(id); if (this.w.kl !== kl) this.hud.toast(`Ab jetzt nur noch Affen der Klasse ${KLASSEN[this.w.kl]}`, 3200); return true; }
  // ───── Zielpunkt setzen ───── Mörser, feste Wasserwerfer und Flugbahn: antippen oder ziehen, Loslassen setzt
  zielen(id) { const t = this.w.tower(id); if (!t?.st.aim) return; this.select(0); this.cancelPlace(); this.view.zielen = id; this.hud.zielt(true); this.snd('grab'); this.hud.toast({ punkt: 'Tippe dorthin, wo die Nüsse einschlagen sollen', bahn: 'Tippe auf die neue Mitte der Flugbahn', strahl: 'Tippe dorthin, wohin der Strahl zielen soll' }[t.st.aim], 8000); }
  // Gegenstand aus dem Laden übergeben: erst kaufen, wenn ein passender Affe angetippt ist
  geben(k) { const w = this.w, ids = w.towers.filter(o => !w.passt(k, o)).map(o => o.id); if (!ids.length) return; this.select(0); this.cancelPlace(); this.gibt = k; this.view.own = { ids, next: 0 }; this.hud.zielt(true, 'Abbrechen'); this.hud.toast(`Wer bekommt: ${WARE[k].name}? Tippe auf einen Affen im Ring`, 9000); }
  gibAus() { if (!this.gibt) return; this.gibt = ''; this.view.own = null; this.hud.zielt(false); this.hud.hush(); }
  gib(id) { const k = this.gibt, o = this.w.tower(id); if (!o) return; const b = this.w.passt(k, o); if (b) { this.snd('no'); return this.hud.toast(b, 2200); } this.gibAus(); this.kauf(k, id); }
  kauf(k, auf) { const w = this.w, b = w.wBlock(k, w.tower(auf)), d = w.wPreis(k) - w.coins; if (b || d > 0) { this.snd('no'); this.hud.toast(b || `Es fehlen noch ${d} Münzen`); return false; } if (!this.cmd({ a: 'ware', k, auf })) return false; this.tips.done('laden'); const o = w.tower(auf), W = WARE[k]; this.hud.toast(k === 'amulett' ? `Das Amulett schützt dich vor ${w.amu} verlorenen Leben` : k === 'kompass' ? 'Alle Fähigkeiten sind bereit' : `${(TOWERS[o.type] || HEROES[o.type] || FORMS[o.type]).name} hat jetzt: ${W.name}`, 2200); return true; }
  zielAus() { if (!this.view.zielen) return; this.view.zielen = 0; if (this.drag?.zi) this.drag = null; this.hud.zielt(false); this.hud.hush(); }
  zielAuf(px, py) { const [x, y] = this.view.st.toMap(px, py); this.w.do({ a: 'aim', id: this.view.zielen, x, y }); }
  // Wasserwerfer folgen dem Finger, egal ob gerade eine Runde läuft
  finger(px, py) { const [x, y] = this.view.st.toMap(px, py); if (!this.w.do({ a: 'finger', x, y })) return false; this.view.finger = { x, y, t: .5 }; return true; }
  gebaut(id) { const t = this.w.tower(id); if (t?.st.kind === 'mortar') this.zielen(id); else if (t?.st.kind === 'jet' && !this.fgs) { this.fgs = 1; this.hud.toast('Tippe oder wische auf der Karte: Der Strahl folgt deinem Finger', 5000); } }
  confirm() { const P = this.place; if (!P) return; if (!P.ok || !this.view.place) { this.snd('no'); this.hud.toast(P.why || 'Wähle zuerst einen Platz'); return; } if (!this.drop()) this.cancelPlace(); }


  bind() {
    const gl = $('#gl'), A = this; addEventListener('resize', () => { this.layout(); clearTimeout(this.rz); this.rz = setTimeout(() => this.layout(), 350); }); addEventListener('orientationchange', () => { this.cancelPlace(); setTimeout(() => this.layout(), 120); setTimeout(() => this.layout(), 600); }); visualViewport?.addEventListener('resize', () => this.layout());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.scr === 'game') this.pause(); this.audio.pause(true); } else if (this.scr === 'title') this.audio.pause(false); }); addEventListener('pagehide', () => { if (this.scr === 'game' && !this.w.over()) this.store(); });
    for (const ev of ['pointerdown', 'pointerup', 'touchend']) addEventListener(ev, () => { if (!this.paused) this.audio.unlock(); }, true); for (const ev of ['gesturestart', 'contextmenu', 'dblclick']) addEventListener(ev, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (e.cancelable && (this.drag?.on || !e.target.closest('.scr, .rows, .dl'))) e.preventDefault(); }, { passive: false }); /* gezogene Karte: die Leiste darf nicht mehr mitscrollen */
    const neu = () => { this.snd('tap'); this.hud.kartenBox(); }; $('#bPlay').onclick = () => { this.audio.unlock(); const d = save.get(); if (d) { this.snd('tap'); this.begin(d); } else neu(); }; $('#bNew').onclick = () => { this.audio.unlock(); neu(); }; $('#bAff').onclick = () => { this.audio.unlock(); this.snd('tap'); this.hud.affenBox(); }; for (const [id, f] of [['#bWis', () => this.hud.wissenBox()], ['#bLv', () => this.hud.levelBox()], ['#bSet', () => this.hud.setBox()]]) $(id).onclick = () => { this.audio.unlock(); this.snd('tap'); f(); }; $('#bHeld').onclick = () => { this.audio.unlock(); this.snd('tap'); this.hud.heldBox(() => { this.hud.dialog(''); this.titleLook(); }); };
    // Karten: tippen = scharf stellen, ziehen = platzieren, senkrecht wischen = blättern (nur wenn nötig)
    $('#cards').addEventListener('pointerdown', e => { const c = e.target.closest('.card'); if (!c || this.paused) return; if (this.drag) return this.cancelPlace(); this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, type: c.dataset.t, card: 1 }; if (e.pointerType !== 'touch') e.preventDefault(); try { c.releasePointerCapture(e.pointerId); } catch { /* nicht gefangen */ } });
    const inBar = x => x > this.W - this.safe.sr - this.barW, FEIN = 1 / 3;
    addEventListener('pointermove', e => {
      const d = this.drag; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, l = Math.hypot(dx, dy);
      if (d.zi) return this.zielAuf(e.clientX, e.clientY); if (d.frei && this.ernte(e.clientX, e.clientY)) d.korb = d.mv = 1; if (d.korb) return; if (d.frei && (l > 12 || d.fi)) d.fi = this.finger(e.clientX, e.clientY);
      if (d.nud) { if (l > 5) d.mv = 1; if (d.mv) { const s = this.view.st; this.put(d.nud[0] + dx / s.z * FEIN, d.nud[1] + dy / s.z / .848 * FEIN); } return; }
      if (d.card && !d.on) { if (l < 8) return; if ($('#cards').classList.contains('scr') && Math.abs(dx) < 12 && Math.abs(dy) > Math.abs(dx)) { if (l > 10) this.drag = null; return; } if (!this.arm(d.type)) { this.drag = null; return; } d.on = 1; this.drag = d; }
      if (d.card || d.pl) { if (!d.on && l > 10) d.on = 1; if (d.pl) d.lift = d.on ? Math.min(1, (d.lift || 0) + .12) : 0; const B = inBar(e.clientX); if (!B) d.out = 1; $('#bar').classList.toggle('del', !!d.out && B); this.ghost(e.clientX, e.clientY, d.card ? 1 : d.lift); } else if (l > 12) d.mv = 1;
    });
    addEventListener('pointerup', e => {
      const d = this.drag; if (!d || d.id !== e.pointerId) return; this.drag = null; $('#bar').classList.remove('del'); if (d.zi) { this.zielAuf(e.clientX, e.clientY); this.zielAus(); this.snd('build'); this.store(); return; } if (d.fi || d.korb) this.store();
      if (d.card) { if (!d.on) { if (HEROES[d.type] && this.w.hero()?.id === this.hud.tid && this.hud.tid) this.select(0); else if (this.place?.type === d.type) this.cancelPlace(); else if (this.arm(d.type)) this.hud.toast({ see: 'Tippe auf einen Platz im Wasser', ufer: 'Tippe auf einen Platz an Land oder im Wasser' }[this.w.map.nass && (TOWERS[d.type] || HEROES[d.type])?.wo] || 'Tippe auf einen freien Platz'); return; } if (inBar(e.clientX)) this.cancelPlace(); else this.rest(true); return; }
      if (d.nud) { const P = this.place; if (!P) return; if (d.mv) return this.rest(); if (!P.drag) { this.ghost(e.clientX, e.clientY, 0); return this.rest(); } const [gx, gy] = this.view.st.toPx(P.x, P.y); if (P.ok && !this.set.haken && Math.hypot(e.clientX - gx, e.clientY - gy + 14) < 44) return this.rest(); this.hud.toast(this.set.haken && P.ok ? 'Tippe auf den Haken zum Bauen' : 'Wische, um mich fein zu schieben'); return; }
      if (d.pl) { if (d.out && inBar(e.clientX)) this.cancelPlace(); else this.rest(); return; } if (!d.mv) this.tap(e.clientX, e.clientY);
    });
    addEventListener('pointercancel', e => { const d = this.drag; if (d?.id !== e.pointerId) return; $('#bar').classList.remove('del'); if (d.nud || d.zi) { this.drag = null; return; } if (d.on || d.pl) this.cancelPlace(); this.drag = null; });
    gl.addEventListener('pointerdown', e => { if (this.scr !== 'game' || this.paused || this.w.over() || this.view.scene) return; if (this.drag) return this.cancelPlace(); const P = this.place, d = this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (this.view.zielen) { d.zi = 1; return this.zielAuf(e.clientX, e.clientY); } if (!P) { d.frei = 1; if (this.ernte(e.clientX, e.clientY)) { d.korb = d.mv = 1; return; } if (!this.wer(e.clientX, e.clientY)) d.fi = this.finger(e.clientX, e.clientY); return; } if (P.hold && this.set.fein) d.nud = [P.x, P.y]; else { d.pl = 1; this.ghost(e.clientX, e.clientY, 0); } });
    gl.addEventListener('pointermove', e => { if (this.place && !this.place.hold && !this.drag && e.pointerType === 'mouse') this.ghost(e.clientX, e.clientY, 0); });
    gl.addEventListener('webglcontextlost', e => { e.preventDefault(); this.paused = true; this.hud.dialog('<h2>Grafik unterbrochen</h2><p>Das iPhone hat die Grafik angehalten. Du machst am Anfang dieser Runde weiter.</p><div class="pair"><button class="y" data-a="y">Weiterspielen</button></div>', { y: () => location.reload() }); });
    addEventListener('keydown', e => { if (this.scr !== 'game' || e.repeat) return; const k = e.key; if (k === 'Escape') { if (this.modal) { if (this.paused) this.resume(); } else if (this.place || this.view.zielen) this.cancelPlace(); else if (this.hud.tid) this.select(0); else this.pause(); } else if (!this.modal && k === ' ') { e.preventDefault(); this.go(); } else if (!this.modal && (k === '0' || TOWER_IDS[k - 1])) this.arm(k === '0' ? this.w.held : TOWER_IDS[k - 1]); });
  }
  tap(px, py) { const b = this.wer(px, py); if (this.gibt) { if (b) this.gib(b); else { this.snd('no'); this.hud.toast('Tippe auf einen Affen im goldenen Ring', 3000); } return; } if (b && b !== this.hud.tid) return this.select(b); const offen = this.hud.tid; this.select(0); if (b || offen || !this.w.map.hind) return; const [x, y] = this.view.st.toMap(px, py), h = this.w.hindernis(x, y) || this.w.hindernis(x, y + 20); if (h) { this.snd('tap'); this.hud.raeumBox(h); } }
  // Affe unter dem Finger. Ein Doppeldecker lässt sich am Platz und in der Luft antippen.
  wer(px, py) { const s = this.view.st; let b = 0, bv = 1e9; for (const t of this.w.towers) for (const luft of t.st.kind === 'plane' ? [0, 1] : [0]) { const m = luft && this.view.M.get(t.id); if (luft && !(m?.ph > 20)) continue; const [fx, fy] = m ? s.toPx(m.px, m.py, m.ph) : s.toPx(t.x, t.y), h = 46 * s.z; if (Math.abs(px - fx) <= Math.max(23, 27 * s.z) && py <= fy + 14 && py >= fy - Math.max(44, h * 1.15)) { const d = Math.hypot(px - fx, py - fy); if (d < bv) { bv = d; b = t.id; } } } return b; }

  // ───── Ablauf ─────
  flush() { const w = this.w, E = w.ev; if (!E.length) return; for (let i = 0; i < E.length; i++) { const e = E[i]; this.view.on(e, w); this.sound(e); if (e.k === 'ep') { this.keepProf(); if (e.stieg) { this.stieg += e.stieg; this.late.push([.9, () => { if (this.w === w) { this.snd('big'); this.hud.toast(`Level ${this.prof.level} erreicht! ${e.stieg > 1 ? e.stieg + ' Wissenspunkte' : 'Ein Wissenspunkt'} und ${e.stieg * LEVEL_NUSS} Goldnüsse`, 3200); } }]); } } else if (e.k === 'end') { this.hud.bonus(e.bonus); } else if (e.k === 'won' || e.k === 'lost') { this.over = e.k; } else if (e.k === 'leak') this.leaks = (this.leaks || 0) + e.n; } const end = E.some(e => e.k === 'end'), fin = this.over; E.length = 0; this.over = null; if (end || fin) { this.store(); this.autoT = 0; } if (fin === 'won') { const W = save.won(w.map.id), k = w.regel ? medaille(w.regel) : w.diff; this.lohn = lohn(w.map, w.diff, !W[k]); this.prof.nuss += this.lohn; this.keepProf(); W[k] = 1; save.keep(); } if (fin) { this.select(0); this.cancelPlace(); this.tips.stop(); this.snd(fin === 'won' ? 'sieg' : 'verloren'); const W = this.w; this.late.push([fin === 'won' ? 1.6 : .9, () => { if (this.w === W && this.scr === 'game') this.hud.result(fin === 'won'); }]); } }
  // Körbe des Obstbauers: antippen oder mit dem Finger darüberwischen
  ernte(cx, cy) { const w = this.w; if (!w.korb.length) return 0; const [x, y] = this.view.st.toMap(cx, cy), n = w.do({ a: 'ernte', x, y, r: 44 }); if (n) { this.flush(); this.tips.done('korb'); } return n; }
  sound(e) {
    const a = this.audio, k = e.k, ty = e.t?.type; if (k in WALD_TON) { const n = WALD_TON[k]; if (n) a.play(k === 'kraft' && e.art > 2 && e.art < 5 ? 'sonnenstrahl' : n); return; } if (k === 'rain' && ty === 'zwille') return a.play('kies'); if (k === 'boom' && e.art === 'faust') return a.play('bfaust'); if (k === 'wave' && e.echo) return a.play('echo', { n: e.t.tiers[0] }); if (k === 'ware') { a.play('kasse'); a.play(e.ware === 'amulett' ? 'schild' : 'ware'); return; } if (k === 'geschenk') return a.play('basar'); if (k === 'amulett') return a.play('schild'); if (k === 'tanz') return a.play('tanz', { n: e.i });
    if (k === 'hit') a.pop(e.c1 <= 0); else if (k === 'throw') { if (ty === 'nuss') a.play('wurf'); a.play(ty); } else if (k === 'beam') a.play('strahl'); else if (k === 'swoop') a.play('rochen'); else if (k === 'fuse') a.play('fusion'); else if (k === 'grad') a.play(e.look ? 'big' : 'level'); else if (k === 'opfer') a.play('opfer'); else if (k === 'ping') a.play('pling'); else if (k === 'korb') a.play('reif'); else if (k === 'ernte') a.play('muenze'); else if (k === 'zahlt') { if (e.m) a.play('kasse'); } else if (k === 'kasse') a.play(e.voll ? 'post' : 'muenze'); else if (k === 'leg') a.play('leg'); else if (k === 'schnapp' || k === 'maul') a.play(e.gold || k === 'maul' ? 'happs' : 'schnapp'); else if (k === 'schluck') { if (!e.maul) a.play('blubb'); } else if (k === 'gbau') a.play('hammer'); else if (k === 'glas') a.play('build'); else if (k === 'voll') a.play('gewinn'); else if (k === 'boom' && e.art === 'mine') a.play(e.size >= 5 ? 'gross' : e.size >= 4 ? 'nussknall' : 'boeller'); else if (k === 'burst') a.play(e.c >= 12 ? 'brocken' : 'knack'); else if (k === 'rain') a.play('nuss'); else if (k === 'wave') a.play(e.hot && !e.t ? 'glut' : 'trommel'); else if (k === 'fire' || k === 'fires' || k === 'burn') a.play('glut');
    else if (k === 'lob' && (e.mrs || e.fall || e.flasche)) a.play(e.mrs ? 'moerser' : e.fall ? 'abwurf' : 'flasche'); else if (k === 'ring') a.play('bordnuss'); else if (k === 'jet') a.play('wasser'); else if (k === 'beben') a.play('beben'); else if (k === 'boom' && (e.by === 'moerser' || e.by === 'wasser')) a.play(e.by === 'wasser' ? 'platsch' : 'nussknall');
    else if (k === 'salve') a.play('salven', { n: e.Z.length }); else if (k === 'angel') a.play('angel'); else if (k === 'zieht') a.play('spule'); else if (k === 'speer') a.play('speer'); else if (k === 'netz') a.play('netzwurf'); else if (k === 'fangt') { a.play('netz'); if (e.zap) a.play('zap'); } else if (k === 'enter') a.play('kette'); else if (k === 'platsch') a.play('plumps'); else if (k === 'handel') a.play('kasse');
    else if (k === 'roll' || (k === 'lob' && e.chili)) return; else if (k === 'blitzwelle') a.play('gewitter'); else if (k === 'boom' && e.art === 'chili') a.play('chilip'); else if (k === 'boom' && e.by === 'zwirbel') a.play('zap');
    else if (k === 'wunder') { a.play('wunder'); this.late.push([.75, () => { if (e.art !== 'blitz') a.play('gewinn'); this.hud.toast(e.art === 'geld' ? `Wundermaschine: ${e.m} Münzen!` : e.art === 'leben' ? `Wundermaschine: ${e.m} Leben!` : 'Wundermaschine: Blitzwelle!'); }]); }
    else if (k === 'lob' && e.bord) a.play('kanone'); else if (k === 'lob') a.play(e.rocket ? 'rakete' : e.komet ? 'komet' : 'wurf'); else if (k === 'stick') a.play('kleb'); else if (k === 'smoke') a.play('puff'); else if (k === 'boom') a.play(e.art ? 'b' + e.art : e.F > 80 ? 'gross' : e.small ? 'klein' : 'boeller'); else if (k === 'ice' || k === 'rays') a.play('eis'); else if (k === 'frost') a.play('frost'); else if (k === 'shard') a.play('splitter');
    else if (k === 'up') a.play(e.t.tiers[e.path] >= 5 ? 'big' : 'up'); else if (k === 'level') a.play(e.look ? 'big' : 'level'); else if (k === 'raeumt') { a.play('puff'); a.play('knack'); } else if (k === 'build' || k === 'sell' || k === 'start') a.play(k); else if (k === 'end') a.play('ende'); else if (k === 'leak') a.play('leck'); else if (k === 'abil') a.play(e.id, { n: e.L >= 5 ? 4 : 2 });
  }
  frame(dt) {
    if (this.scr !== 'game') { this.audio.tick(this.scr === 'title', false); return; } const w = this.w, run = !this.paused; let sdt = 0; const t0 = performance.now();
    if (run) {
      if (this.view.scene) this.autoT = 0; else if (w.phase === 'fight') { this.acc += dt * this.speed; sdt = dt * this.speed; let n = 0; while (this.acc >= H - 1e-9 && w.phase === 'fight' && n++ < 24) { w.step(); this.acc -= H; if (w.ev.length) this.flush(); } if (w.phase !== 'fight') this.acc = 0; }
      else if (w.phase === 'build' && this.auto && w.round > 1 && !this.hud.tid && !this.place && !this.modal && !this.tips.stay()) { this.autoT += dt; if (this.autoT >= 1.5) this.go(); }
      for (let i = this.late.length - 1; i >= 0; i--) if ((this.late[i][0] -= dt) <= 0) this.late.splice(i, 1)[0][1](); this.tips.tick(dt);
    }
    const t1 = performance.now(); if (this.modal && this.paused && this.still) return; this.still = this.modal && this.paused; this.view.frame(w, run ? dt : 0, sdt, w.phase === 'fight' ? Math.min(1, this.acc / H) : 0); this.hud.sync(); this.audio.tick(run, w.phase === 'fight'); if (run) this.quality(dt, t1 - t0);
  }
  // Bildrate messen, bei Bedarf Aufwand senken und später wieder anheben
  quality(dt, sim) {
    const F = this.F, V = this.view; F.push(dt); if (F.length > 240) F.shift(); this.qt = (this.qt || 0) + dt; this.st = Math.max(this.st || 0, sim); this.qn = (this.qn || 0) + 1; if (this.qt < 2) return; const f = this.qn / this.qt; this.qt = this.qn = 0; const L = this.ql; if (f < 35) { this.up = 0; if (L < 4) { this.ql = L < 0 ? 0 : L + 1; this.noHi = this.noHi || L < 0; } } else if (f > 50) { if ((this.up = (this.up || 0) + 1) >= 4 && L > (this.noHi ? 0 : -1) && f > (L ? 50 : 57)) { this.ql = L - 1; this.up = 0; } } else this.up = 0; if (this.ql !== L) this.applyQ();
    if (this.set.fps) { const s = [...F].sort((a, b) => a - b), i = V.st.r.info.render; $('#fps').textContent = `${f.toFixed(0)} Bilder/s · 95 %: ${(s[s.length * .95 | 0] * 1000).toFixed(0)} ms\n${this.w.gels.length} Gelees · ${i.calls} Aufrufe · ${(i.triangles / 1000).toFixed(0)}k\nRechnen ${this.st.toFixed(1)} ms · Stufe ${this.ql} · ${V.st.pr.toFixed(2)}×`; } this.st = 0;
  }
  applyQ() { const V = this.view, q = this.ql; V.st.deco = q < 1; V.maxDrops = q < 2 ? 80 : 32; const pr = q < 0 ? Math.min(2, devicePixelRatio || 1) : q < 3 ? this.basePr : q < 4 ? Math.min(1.25, this.basePr) : 1; if (pr !== V.st.pr) { V.st.pr = pr; this.layout(); } }
}
const app = new App(); window.JPD = { app, save, BAL, World, step(s, dt = 1 / 60) { const S = app.view.st; for (let t = 0; t < s; t += dt) { S.skip = t + dt < s; app.frame(dt); } S.skip = false; } /* Test: Zwischenbilder rechnen, nur das letzte zeichnen */ }; app.boot();
