// Fenster: Beutel, Werken, Ofen, Kiste
import { S, ID, GRUPPEN } from '../data/blocks.js';
import { I, D, REZEPTE, RGRUPPEN, GR, GRN, SCHMELZ, BRENN, GARZEIT } from '../data/dinge.js';
import { habe, wieOft, werke, nimmWeg } from '../sim/regeln.js';
import { bildVon } from './hud.js'; import { ton } from '../audio.js';
const $ = s => document.querySelector(s), img = (id, t = '') => `<img src="${bildVon(id)}" alt="${t}">`, erste = k => ID[k[0] === '#' ? GR[k][0] : k];
export class Fenster {
  constructor(spiel) { this.s = spiel; this.gr = 'alle'; this.rg = 'alle'; this.r = null; }
  reiter(l, an, d) { return `<div class="reiter">${l.map(([k, n]) => `<button data-${d}="${k}" class="${k === an ? 'an' : ''}">${n}</button>`).join('')}</div>`; }
  kopf(an) { return this.s.frei ? '<h2>Beutel</h2>' : `<div class="seg kopfz"><button data-seite="beutel" class="${an === 'beutel' ? 'an' : ''}">Beutel</button><button data-seite="werken" class="${an === 'werken' ? 'an' : ''}">Werken</button></div>`; }
  seite(e) { const b = e.target.closest('[data-seite]'); if (!b) return false; ton('tipp'); b.dataset.seite === 'beutel' ? this.beutel() : this.werken(''); return true; }
  kachel(id, n, mehr = '', art = 'm') { return `<button data-${art}="${id}" class="${mehr}">${img(id)}<small>${I(id).name}</small>${n === null || n === Infinity ? '' : `<b>${n}</b>`}${this.s.hud.haelt(id)}</button>`; }
  beutel() {
    const s = this.s, p = s.p, H = s.hud; H.formen(false); const frei = s.frei, alle = [...(frei ? [] : D), ...S.slice(1)].filter(q => q.gr && (frei || p.beutel[q.id] > 0)), gr = Object.entries(GRUPPEN).filter(([k]) => alle.some(q => q.gr === k)); if (this.gr !== 'alle' && !gr.some(g => g[0] === this.gr)) this.gr = 'alle';
    s.menue.fenster('beutel', `${this.kopf('beutel')}<p class="klein">${alle.length ? 'Antippen nimmt es in die Hand und legt es in den Gürtel.' : 'Noch leer. Bau etwas ab, dann landet es hier.'}</p>${this.reiter([['alle', 'Alle'], ...gr], this.gr, 'g')}<div class="gitter">${alle.length ? `<button data-leer><span class="lh"></span><small>Leere Hand</small></button>` : ''}${alle.filter(q => this.gr === 'alle' || q.gr === this.gr).map(q => this.kachel(q.id, frei ? null : p.beutel[q.id], p.guertel.includes(q.id) ? 'im' : '')).join('')}</div>`, e => {
      if (e.type === 'input' || this.seite(e)) return; const g = e.target.closest('[data-g]'), m = e.target.closest('[data-m]'); if (g) { this.gr = g.dataset.g; ton('tipp'); this.beutel(); } if (e.target.closest('[data-leer]')) { H.waehl(-1, 1); s.menue.zu(); }
      if (m) { const id = +m.dataset.m; H.greif(id); s.menue.zu(); } });
  }
  // ---- Werken: links Auswahl, rechts Zutaten ----
  werken(ort = this.ort) {
    this.ort = ort; const s = this.s, b = s.p.beutel, l = REZEPTE.filter(r => !r.ort || r.ort === ort), gr = Object.entries(RGRUPPEN).filter(([k]) => l.some(r => r.gr === k)); if (this.rg !== 'alle' && !gr.some(g => g[0] === this.rg)) this.rg = 'alle';
    const z = l.filter(r => this.rg === 'alle' || r.gr === this.rg).map(r => [r, wieOft(b, r)]).sort((x, y) => (y[1] > 0) - (x[1] > 0) || x[0].i - y[0].i); if (!this.r || !z.some(q => q[0] === this.r)) this.r = z[0]?.[0]; const r = this.r, n = r ? wieOft(b, r) : 0, d = r && I(r.gibt);
    s.menue.fenster('werk', `${ort ? '<h2>Werktisch</h2>' : this.kopf('werken')}${this.reiter([['alle', 'Alle'], ...gr], this.rg, 'g')}<div class="zwei"><div class="gitter">${z.map(([q, k]) => `<button data-r="${q.i}" class="${q === r ? 'an' : ''}${k ? '' : ' fehlt'}">${img(q.gibt)}<small>${I(q.gibt).name}</small>${q.n > 1 ? `<b>${q.n}</b>` : ''}</button>`).join('')}</div>${r ? `<div class="detail"><div class="dk">${img(r.gibt)}<span><b>${d.name}${r.n > 1 ? ' × ' + r.n : ''}</b><small>${d.text || (d.nutz ? { tisch: 'Hier entsteht fast alles', ofen: 'Schmilzt Erz, brät Essen', kiste: 'Bewahrt deine Sachen auf', matte: 'Schlafen und aufwachen', tuer: 'Wesen können sie nicht öffnen', sitz: 'Zum Hinsetzen', klappe: 'Lässt sich öffnen und schließen' }[d.nutz] : d.k === 'fackel' ? 'Hält Nachtwesen fern' : d.leiter ? 'Hinauf, indem du dagegen läufst' : d.modell ? (d.licht ? 'Macht Licht' : 'Möbelstück') : 'Baustoff' + (d.form ? ' in 15 Formen' : ''))}${d.wz ? `. Stärke ${d.wucht}, hält ${d.haelt} Mal` : ''}</small></span></div><ul>${r.aus.map(([k, m]) => { const h = habe(b, k); return `<li class="${h >= m ? '' : 'rot'}">${img(erste(k))}<span>${GRN[k] || I(ID[k]).name}</span><b>${h}/${m}</b></li>`; }).join('')}</ul><div class="mach"><button class="gr" data-x="1" ${n ? '' : 'disabled'}>Werken</button>${n > 1 ? `<button data-x="${Math.min(n, 16)}">${Math.min(n, 16)}×</button>` : ''}</div>${ort ? '' : '<small class="hin">Mehr gibt es am Werktisch.</small>'}</div>` : ''}</div>`, e => {
      if (e.type === 'input' || this.seite(e)) return; const g = e.target.closest('[data-g]'), q = e.target.closest('[data-r]'), x = e.target.closest('[data-x]'); if (g) { this.rg = g.dataset.g; this.r = null; ton('tipp'); this.werken(); } if (q) { this.r = REZEPTE[+q.dataset.r]; ton('tipp'); this.werken(); }
      if (x) { const k = werke(b, r, +x.dataset.x); if (k) { nimmWeg(b, r.gibt, k); s.hud.nimm(r.gibt, k); ton('fertig'); s.hk = ''; s.handNeu(); s.zieleTick(); this.werken(); } } });
  }
  // ---- Ofen ----
  // k = Ort des Ofens. Inhalt ändern nur über spiel.lager(), damit zu mehreren nichts doppelt herauskommt
  ofen(k = this.k) {
    this.k = k; const o = this.s.w.oefen?.[k]; if (!o) return this.s.menue.zu(); const s = this.s, b = s.p.beutel, hab = id => s.frei || b[id] > 0, f = (q, k, t) => `<button class="fach" data-aus="${k}" aria-label="${t}">${q ? `${img(q[0], I(q[0]).name)}<b>${q[1]}</b>` : `<small>${t}</small>`}</button>`, sch = Object.keys(SCHMELZ).map(Number).filter(hab), br = Object.keys(BRENN).map(Number).filter(hab);
    s.menue.fenster('ofen', `<h2>Ofen</h2><div class="of">${f(o.e, 'e', 'Was hinein soll')}${f(o.b, 'b', 'Brennstoff')}<div class="glut"><i id="oG"></i></div><div class="fort"><i id="oF"></i></div>${f(o.a, 'a', 'Fertig')}</div><div class="zwei gleich"><div><b>Schmelzen und braten</b><div class="gitter klg">${sch.map(id => this.kachel(id, s.frei ? null : b[id], '', 'e')).join('') || '<p class="klein">Nichts dabei. Geeignet sind Erz, Sand, Lehm, Stein, Stämme, Fleisch und Äpfel.</p>'}</div></div><div><b>Heizen</b><div class="gitter klg">${br.map(id => this.kachel(id, s.frei ? null : b[id], '', 'b')).join('') || '<p class="klein">Holz oder Kohle brennt.</p>'}</div></div></div>`, e => {
      if (e.type === 'input') return; for (const k of ['e', 'b']) { const q = e.target.closest(`[data-${k}]`); if (q) { const id = +q.dataset[k]; const n = s.frei ? 16 : nimmWeg(b, id, 64); ton('setz', 'holz'); this.neu(); s.lager({ a: 'ein', k: this.k, f: k, id, n }); return this.ofen(); } }
      const a = e.target.closest('[data-aus]')?.dataset.aus; if (a && o[a]) { ton('nimm'); s.lager({ a: 'aus', k: this.k, f: a }); this.ofen(); } }); this.ok = this.stand(o); this.ofenTick();
  }
  neu() { this.s.hud.zeig(); this.s.hk = ''; this.s.handNeu(); }
  stand(o) { return JSON.stringify([o.e, o.b, o.a]); }
  ofenTick() { const o = this.s.w.oefen?.[this.k]; if (!o) return this.s.menue.zu(); const k = this.stand(o); if (k !== this.ok) { this.ok = k; return this.ofen(); } const f = $('#oF'), g = $('#oG'); if (f) { f.style.width = o.f / GARZEIT * 100 + '%'; g.style.height = Math.max(0, o.g / o.gv * 100) + '%'; } }
  // ---- Kiste: antippen wandert ganz hinüber ----
  kiste(k = this.k) {
    this.k = k; const s = this.s, c = s.w.kisten?.[k]; if (!c) return s.menue.zu(); const n = S[s.welt.hol(...k.split(',').map(Number)) & 511]?.name || 'Kiste', b = s.p.beutel, l = (o, a) => Object.keys(o).map(Number).sort((x, y) => x - y).map(id => this.kachel(id, o[id], '', a)).join('');
    s.menue.fenster('kiste', `<h2>${n}</h2><div class="zwei gleich"><div><b>Darin liegt</b><div class="gitter klg">${l(c, 'raus') || '<p class="klein">Leer</p>'}</div></div><div><b>Dein Beutel</b><div class="gitter klg">${s.frei ? '<p class="klein">Beim freien Bauen hast du alles ohne Grenze.</p>' : l(b, 'rein') || '<p class="klein">Leer</p>'}</div></div></div>`, e => {
      if (e.type === 'input') return; const r = e.target.closest('[data-raus]'), q = e.target.closest('[data-rein]'); if (r) { s.lager({ a: 'raus', k, id: +r.dataset.raus }); } else if (q) { const id = +q.dataset.rein; s.lager({ a: 'rein', k, id, n: nimmWeg(b, id, Infinity) }); } else return; ton('nimm'); this.neu(); this.kiste(); });
  }
}
