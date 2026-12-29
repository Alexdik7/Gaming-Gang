// Bildschirm „Erfolge“: fünf Reiter mit Zielen, dazu die Abzeichen aller Affen und Helden. Rechts auf dem Pergament steht der Rang.
import { ZIELE, ZIEL_IDS, GRUPPEN, KNIFFE, KNIFF_IDS, ABZ, FIGUREN, RAENGE, AB_STUFE, AB_LEVEL, figName, N } from '../data/erfolge.js';
import { HEROES } from '../data/heroes.js';
import { $, I, SY, DG, JO, KS, ZN, RUHIG, kick } from './hud.js';
import { KF } from './fenster.js';
const SYL = Object.values(SY), BILD = s => { const n = +s.slice(2), a = s.slice(0, 2); return a === 'sy' ? SYL[n] : a === 'dg' ? DG(n) : a === 'ko' ? KS(n) : a === 'jo' ? JO(n) : ZN(n); }, REITER = { ...GRUPPEN, abz: 'Abzeichen' }, PK = KS(11);
const balken = (v, z) => `<i class="efb"><u style="width:${Math.min(100, v / z * 100)}%"></u><span>${N(Math.min(v, z))} / ${N(z)}</span></i>`;
// Kleine Plakette für andere Bildschirme: zeigt das abgeholte Abzeichen einer Figur
export const plakette = (P, k) => { const n = P.abz[k] || 0; return n ? `<i class="abm b${n}" aria-label="Abzeichen in ${ABZ[n - 1].n}"></i>` : ''; };
export const hudErfolge = {
  erfolgeBox(tab) { this.app.vorhang.wechsel(() => this.erfolge(tab)); },
  // Kurze Meldung nach der Runde. Mehrere auf einmal werden zusammengefasst
  erfMeldung(L) {
    const [a, k, i] = L[0], n = a === 'z' ? ZIELE[k][2] : a === 'k' ? KNIFFE[k].n : `${ABZ[i].n} für ${figName(k)}`, d = a === 'z' ? ZIELE[k][3](ZIELE[k][4][i]) : a === 'k' ? KNIFFE[k].d : 'Neues Abzeichen';
    this.toast(`<span class="eft">${PK}<span><b>${L.length > 1 ? `${L.length} neue Erfolge` : 'Erfolg: ' + n}</b><br>${L.length > 1 ? n + ' und mehr' : d}</span></span>`, 3000);
  },
  erfolge(tab) {
    const a = this.app, P = a.prof, E = a.erf, R = E.reif(), g = (art, k) => art === 'a' ? 'abz' : art === 'k' ? 'kniff' : ZIELE[k][0]; let t = tab || (R[0] ? g(...R[0]) : this.et || 'kampf'), fig = null;
    const zahl = () => { const Q = {}; for (const [art, k] of E.reif()) { const x = g(art, k); Q[x] = (Q[x] || 0) + 1; } return Q; };
    const reiter = () => { const Q = zahl(); $('.efr').innerHTML = Object.keys(REITER).map(k => `<button data-a="t_${k}" class="${k === t ? 'on' : ''}">${REITER[k]}${Q[k] ? `<em>${Q[k]}</em>` : ''}</button>`).join(''); $('.ef .gp b').textContent = N(P.nuss); };
    const zeile = (id, bild, n, d, sterne, unten, nuss, da, fertig, geheim) => `<div class="efz${da ? ' da' : ''}${fertig ? ' fertig' : ''}${geheim ? ' geheim' : ''}">${bild}<div><b>${n}</b>${sterne}<p>${d}</p>${unten}</div>${da ? `<button data-a="${id}"><span>Abholen</span><small>${SY.nuss}+${nuss}</small></button>` : fertig ? `<strong>${SY.haken}</strong>` : `<strong>${SY.nuss}<b>${nuss}</b></strong>`}</div>`;
    const ziel = (id, V) => { const [, i, n, d, L] = ZIELE[id], q = E.weg(id, V), fertig = q.da >= q.von, da = q.n > q.da, nr = Math.min(q.da, q.von - 1); return zeile('h_' + id, BILD(i), n, d(q.ziel), `<span class="efs" aria-label="Stufe ${q.da} von ${q.von}">${L.map((_, j) => `<i class="${j < q.da ? 'an' : ''}"></i>`).join('')}</span>`, fertig ? '' : balken(q.v, q.ziel), E.lohn('z', id, nr).nuss, da, fertig); };
    const kniff = k => { const K = KNIFFE[k], hat = E.hatKniff(k), weg = !!P.erf[k], zu = K.geheim && !hat; return zeile('h_' + k, zu ? '<i class="eff">?</i>' : BILD(K.i), zu ? 'Geheim' : K.n, zu ? 'Den musst du selbst herausfinden' : K.d, '', '', K.c, hat && !weg, weg, zu); };
    const liste = () => {
      const e = $('.efl'), y = e.scrollTop; e.classList.toggle('kacheln', t === 'abz'); if (t === 'abz') e.innerHTML = FIGUREN.map(k => { const q = E.figur(k), n = q.da, von = n ? ABZ[n - 1].p : 0; return `<button data-a="f_${k}" class="efa b${n}${q.n > q.da ? ' da' : ''}${k === fig ? ' on' : ''}" style="--p:${n >= ABZ.length ? 100 : Math.min(100, (q.p - von) / (q.ziel - von) * 100)}" aria-label="${figName(k)}, ${n ? ABZ[n - 1].n : 'noch kein Abzeichen'}">${KF(k)}</button>`; }).join('');
      else if (t === 'kniff') e.innerHTML = '<p class="efh">Kniffe zählen nur, wenn du allein und ohne Joker spielst</p>' + KNIFF_IDS.map(kniff).join(''); else { const V = E.werte(); e.innerHTML = ZIEL_IDS.filter(id => ZIELE[id][0] === t).map(id => ziel(id, V)).join(''); } e.scrollTop = y;
    };
    const blatt = () => {
      const e = $('.efn'), n = E.reif().length, r = E.rang, w = RAENGE[r + 1]; if (t === 'abz' && fig) { const q = E.figur(fig), da = q.n > q.da, voll = q.da >= ABZ.length, H = HEROES[fig];
        e.innerHTML = `<span class="efa gross b${q.da}">${KF(fig)}</span><h3>${figName(fig)}</h3>${voll ? '<p>Höher geht es nicht: Kristall!</p>' : `${balken(q.p, q.ziel)}<p>${da ? `Abzeichen in ${ABZ[q.da].n} geschafft!` : `Sieg mit ${H ? `Level ${AB_LEVEL}` : `Stufe ${AB_STUFE}`}: 1 Punkt auf Leicht, 2 auf Mittel, 3 auf Schwer`}</p>`}${da ? `<button class="kbl buy" data-a="h_${fig}"><span>${ABZ[q.da].n} holen</span><small>${ABZ[q.da].c} Goldnüsse</small></button>` : voll ? `<strong>${SY.haken}</strong>` : `<strong>${ABZ[q.da].n}<small>bringt ${ABZ[q.da].c} Goldnüsse</small></strong>`}`; return; }
      e.innerHTML = `<i class="efk">${PK}<b>${r + 1}</b></i><h3>${RAENGE[r][0]}</h3>${w ? `${balken(E.pokale, w[1])}<p>${w[1] - E.pokale === 1 ? 'Noch ein Pokal' : `Noch ${w[1] - E.pokale} Pokale`} bis <b>${w[0]}</b> und einem Sofort-Affen</p>` : `<p>Höchster Rang! ${E.pokale} Pokale gesammelt</p>`}${n ? `<button class="kbl buy" data-a="alle"><span>Alle holen</span><small>${n} ${n > 1 ? 'Belohnungen' : 'Belohnung'}</small></button>` : `<strong>Rang ${r + 1}<small>von ${RAENGE.length}</small></strong>`}`;
    };
    const mal = () => { reiter(); liste(); blatt(); };
    // Lohn fliegt vom Knopf nach oben, ein neuer Rang wird gefeiert
    const fest = (r, von) => {
      a.keepProf(); a.snd(r.rang ? 'sieg' : r.zahl > 1 || r.sof.length ? 'erfolg' : 'muenze'); if (von && !RUHIG.matches) { const m = $('.ef').getBoundingClientRect(), d = document.createElement('div'); d.className = 'efp'; d.innerHTML = `${SY.nuss}+${N(r.nuss)}`; d.style.left = von.left + von.width / 2 - m.left + 'px'; d.style.top = von.top - m.top + 'px'; $('.ef').append(d); setTimeout(() => d.remove(), 950); } mal(); kick($('.ef .gp'), 'hops'); if (r.rang) kick($('.efn'), 'neu');
      const s = r.sof.length ? r.sof.length > 1 ? `${r.sof.length} Sofort-Affen` : `Sofort-Affe ${this.kName(r.sof[0])}` : ''; if (r.rang) this.toast(`<b>Neuer Rang: ${RAENGE[r.rang][0]}</b><br>Dazu ${s}`, 3400); else if (r.zahl > 1) this.toast(`<b>${N(r.nuss)} Goldnüsse und ${r.pok} Pokale</b>${s ? '<br>Dazu ' + s : ''}`, 3000); else if (s) this.toast(`<b>Dazu gibt es einen Sofort-Affen</b><br>${this.kName(r.sof[0])}`, 2800);
    };
    const hol = (art, k) => () => { const b = document.querySelector(`.ef [data-a="h_${k}"]`)?.getBoundingClientRect(), r = E.hol(art, k); if (r) fest(r, b); };
    const acts = { x: () => a.vorhang.wechsel(() => { this.dialog(''); a.titleLook(); }), alle: () => { const b = $('.ef [data-a=alle]').getBoundingClientRect(), r = E.alles(); if (r.zahl) fest(r, b); } };
    for (const k of Object.keys(REITER)) acts['t_' + k] = () => { t = this.et = k; fig = null; $('.efl').scrollTop = 0; mal(); }; for (const k of ZIEL_IDS) acts['h_' + k] = hol('z', k); for (const k of KNIFF_IDS) acts['h_' + k] = hol('k', k); for (const k of FIGUREN) { acts['h_' + k] = hol('a', k); acts['f_' + k] = () => { fig = fig === k ? null : k; liste(); blatt(); }; }
    this.dialog(`<div class="sz zi ef"><div class="szk"><button class="rk" data-a="x" aria-label="Zurück">${I.zur}</button><h2>Erfolge</h2><div class="efr"></div><div class="wp"><span class="gp" aria-label="Goldnüsse">${SY.nuss}<b></b></span></div></div><div class="efw"><div class="efl"></div></div><div class="szp efn"></div></div>`, acts); mal();
  },
};
