// Bildschirme der Expedition: Reisebüro (alle Reisen), Mannschaft, Fundsachen, Lagerfeuer, Ankunft. Der Ablauf selbst steckt in js/expedition.js.
import { DIFF } from '../config.js';
import { TOWERS, TOWER_IDS } from '../data/towers.js';
import { HEROES, kurz } from '../data/heroes.js';
import { MAPS } from '../data/map.js'; import { ladeBoden } from '../render/landschaft3.js';
import { REGELN } from '../data/regeln.js';
import { REISEN, REISE_IDS, FESTE, FUNDE, GRUPPE, MANN, EWIG_AB, WIEDER, ewigNuss } from '../data/expedition.js';
import { Reise, fundText, reiseOffen, vorschlag } from '../expedition.js';
import { save } from '../save.js';
import { $, I, SY, Z, LOCK, KOPF, DG, ZN, KS, JO } from './hud.js';
import { JOKER_IDS } from '../data/joker.js';
import { KF, VB } from './fenster.js';
const BILD = ([k, x]) => k === 'freund' ? KF(x) : k === 'joker' ? `<span class="fdz">${x.split(',').map(j => JO(JOKER_IDS.indexOf(j))).join('')}</span>` : { pflege: ZN(0), tee: DG(9), chance: KS(9), kasse: SY.truhe, werk: DG(13), schuh: DG(14), rohr: DG(10), helm: SY.helm, karte: SY.karten, nuesse: SY.nuss }[k];
const von = E => `Runde ${E.ab}–${E.ab + E.n - 1}`, SEL = { silber: 'Silber', gold: 'Gold', kristall: 'Kristall' };
// Trennstelle an der Wortfuge, damit lange Namen sauber umbrechen
const silben = n => n.replace(/(.{4,})(werfer|schütze|sammler|magier|affe|schamane|flüsterer|decker|verkäufer|flieger|steller|bauer|ältester|pfleger)$/, '$1&shy;$2');
const kopf = (t, m, r) => `<div class="szk"><button class="rk" data-a="x" aria-label="Zurück">${I.zur}</button><h2>${t}</h2><div class="efr">${m}</div><div class="wp">${r}</div></div>`;
export const hudReise = {
  // ───── Alle Reisen ─────
  reiseBox(sel) {
    const a = this.app, P = a.prof, akt = a.rLade(), z = akt?.z, offen = id => reiseOffen(id, P.rei); let s = sel || z?.id || this.rs || REISE_IDS.find(k => offen(k) && !P.rei[k]) || 'ewig';
    const reihe = id => { const R = REISEN[id], zu = !offen(id), n = P.rei[id] || 0, E = R.E || (z?.id === id ? [0, 1, 2, 3].map(i => { const q = akt.etappe(i + Math.max(0, z.e - 1)); return [q.map]; }) : null), i0 = R.E ? 0 : Math.max(0, (z?.e || 0) - 1);
      return `<button data-a="r_${id}" class="rz${zu ? ' zu' : ''}${id === s ? ' on' : ''}${n ? ' da' : ''}"><i class="rst">${zu ? LOCK : id === 'ewig' ? KS(9) : n > 1 ? KS(11) : n ? KS(10) : SY.landkarte}</i><span><b>${R.name}</b><small>${id === 'ewig' ? P.rei.ewig ? `Rekord: Etappe ${P.rei.ewig}` : zu ? `Öffnet nach ${EWIG_AB} Reisen` : 'Wie weit kommst du?' : `<em class="${R.diff}">${DIFF[R.diff].name}</em>${z?.id === id ? `Etappe ${z.e + 1} läuft` : `${R.leben} Leben`}`}</small></span><span class="rwg">${E ? E.map((q, i) => `<i class="${z?.id === id && i + i0 < z.e ? 'weg' : z?.id === id && i + i0 === z.e ? 'jetzt' : ''}">${VB(q[0])}${z?.id === id && i + i0 < z.e ? SY.haken : ''}</i>`).join('') : '<i class="frg">?</i><i class="frg">?</i><i class="frg">?</i><i class="frg">…</i>'}</span></button>`; };
    const blatt = () => {
      const R = REISEN[s], zu = !offen(s), n = P.rei[s] || 0, dran = z?.id === s, vor = FESTE[FESTE.indexOf(s) - 1], nu = Math.round(R.nuss * (n ? WIEDER : 1) / 5) * 5;
      $('.rn').innerHTML = `<h3>${R.name}</h3>${R.E ? `<ol class="${R.E.length > 4 ? 'eng' : ''}">${R.E.map((q, i) => `<li class="${dran && i < z.e ? 'weg' : dran && i === z.e ? 'jetzt' : ''}"><b>${MAPS[q[0]].name}</b><span>${q[1]}–${q[1] + q[2] - 1}</span>${q[3] ? `<em>${REGELN[q[3]].name}</em>` : ''}</li>`).join('')}</ol>` : `<p>${dran ? `Du bist in Etappe ${z.e + 1}. ` : ''}Karte um Karte, immer schwerer. Jede Etappe bringt Goldnüsse, jede fünfte einen Sofort-Affen.</p>`}<div class="rlo">${R.E ? `<span>${SY.nuss}<b>+${nu}</b></span><span class="${R.sel}">${SY.karten}<b>${n ? 'selten' : SEL[R.sel]}</b></span>` : `<span>${SY.nuss}<b>+${ewigNuss(dran ? z.e : 0)}</b></span>`}</div>${zu ? `<strong class="zu">Noch zu<small>${s === 'ewig' ? `Erst ${EWIG_AB} Reisen schaffen` : `Erst: ${REISEN[vor].name}`}</small></strong>` : dran ? `<button class="kbl buy" data-a="go"><span>Weiter</span><small>${z.stand === 'lager' ? 'Zum Lagerfeuer' : `Etappe ${z.e + 1} · ${z.leben} Leben`}</small></button>` : `<button class="kbl buy" data-a="neu"><span>Losziehen</span><small>${n && R.E ? 'Noch einmal' : 'Mannschaft wählen'}</small></button>`}${dran ? '<button class="rab" data-a="ab">Abbrechen</button>' : ''}`;
    };
    const mal = () => { const e = $('.rl'), y = e.scrollTop; e.innerHTML = REISE_IDS.map(reihe).join(''); e.scrollTop = y; blatt(); };
    const acts = { x: () => a.vorhang.wechsel(() => this.kartenBox()), go: () => a.vorhang.wechsel(() => a.rWeiter()), neu: () => { const los = () => a.vorhang.wechsel(() => this.mannBox(s)); if (z) this.ask('Laufende Reise abbrechen?', `„${REISEN[z.id].name}“ ist in Etappe ${z.e + 1}. Was du unterwegs bekommen hast, behältst du.`, 'Abbrechen und neu', los, () => this.reiseBox(s)); else los(); }, ab: () => this.ask('Reise abbrechen?', 'Was du unterwegs bekommen hast, behältst du.', 'Reise abbrechen', () => { a.rEnde(); this.reiseBox(s); }, () => this.reiseBox(s)) };
    for (const id of REISE_IDS) acts['r_' + id] = () => { s = this.rs = id; mal(); }; const fertig = FESTE.filter(k => P.rei[k]).length;
    this.dialog(`<div class="sz zi ef rx">${kopf('Expedition', `<span class="rx1">${KS(10)}<b>${fertig}/${FESTE.length}</b></span><span class="rx1">${KS(11)}<b>${FESTE.filter(k => P.rei[k] > 1).length}</b></span>`, `<span class="gp" aria-label="Goldnüsse">${SY.nuss}<b>${Z(P.nuss)}</b></span>`)}<div class="efw"><div class="efl rl"></div></div><div class="szp efn rn"></div></div>`, acts); mal(); $('.rl .on')?.scrollIntoView({ block: 'nearest' });
  },
  // ───── Mannschaft: ein Held und sechs Affenarten ─────
  mannBox(id, L) {
    const a = this.app, P = a.prof, R = REISEN[id], he = a.held(); L ||= vorschlag(P, save.set.mann || []); const E = R.E || [], nass = E.filter(q => MAPS[q[0]].nass).length;
    const mal = () => {
      $('.ml').innerHTML = TOWER_IDS.map(k => { const see = TOWERS[k].wo === 'see', i = L.indexOf(k); return `<button data-a="m_${k}" class="mk${i >= 0 ? ' on' : ''}" aria-pressed="${i >= 0}">${KF(k)}<b>${silben(TOWERS[k].name)}</b>${i >= 0 ? `<em>${SY.haken}</em>` : ''}${see && nass !== E.length ? `<u>${R.E ? nass ? `nur ${nass} von ${E.length} Karten` : 'hier kein Wasser' : 'nur am Wasser'}</u>` : ''}</button>`; }).join('');
      $('.rn').innerHTML = `<h3>${R.name}</h3><div class="mh"><button data-a="h" aria-label="Held: ${HEROES[he].name}, tippen zum Wechseln">${KF(he)}<small>${kurz(he)}</small></button>${Array.from({ length: MANN }, (_, i) => L[i] ? `<button data-a="m_${L[i]}" aria-label="${TOWERS[L[i]].name} abwählen">${KF(L[i])}</button>` : '<span></span>').join('')}</div><p>${L.length < MANN ? L.length === MANN - 1 ? 'Einer darf noch mit' : `${MANN - L.length} dürfen noch mit` : R.E ? `${E.length} Karten, ${R.leben} Leben` : `${R.leben} Leben, so weit sie reichen`}</p><button class="kbl buy${L.length ? '' : ' arm'}" data-a="los"><span>Los geht’s</span><small>${L.length} von ${MANN} Affenarten</small></button>`;
    };
    const acts = { x: () => a.vorhang.wechsel(() => this.reiseBox(id)), h: () => { const q = [...L]; this.heldBox(() => this.mannBox(id, q)); }, los: () => { if (!L.length) { a.snd('no'); return; } save.set.mann = [...L]; save.keep(); a.vorhang.wechsel(() => a.rNeu(id, L)); } };
    for (const k of TOWER_IDS) acts['m_' + k] = () => { const i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else if (L.length < MANN) L.push(k); else { a.snd('no'); return this.toast(`Nur ${MANN} dürfen mit. Tippe erst einen anderen weg`, 2200); } const y = $('.ml').scrollTop; mal(); $('.ml').scrollTop = y; };
    this.dialog(`<div class="sz zi ef rx">${kopf('Mannschaft', '<span class="rx2">Nur sie darfst du unterwegs bauen</span>', '')}<div class="efw"><div class="efl ml"></div></div><div class="szp efn rn"></div></div>`, acts); mal();
  },
  // ───── Fundsachen: eine aus dreien ─────
  fundBox(neu) {
    const a = this.app, r = a.reise, z = r.z, acts = {}; z.wahl.forEach((q, i) => { acts['f' + i] = () => { if (this.gew) return; this.gew = 1; const e = [...document.querySelectorAll('.fd button')]; e.forEach((b, j) => b.classList.add(j === i ? 'ja' : 'nein')); a.snd('gewinn'); setTimeout(() => { this.gew = 0; if (a.reise === r && z.wahl.length) { a.rNimm(i); a.vorhang.wechsel(() => this.lagerBox()); } }, 620); }; });
    this.gew = 0; this.lager(`<div class="sz zu2 fdw"><div class="tafel"><span>${r.R.E ? `Etappe ${z.e} von ${r.zahl} geschafft` : `Etappe ${z.e} geschafft`}</span><b>${ZN(0)}${z.leben}</b></div><p class="fdp">Am Wegrand liegt etwas. Was nehmt ihr mit?</p><div class="fd">${z.wahl.map((q, i) => `<button data-a="f${i}" class="g${FUNDE[q[0]].g}${neu ? ' neu' : ''}" style="--i:${i}"><small>${GRUPPE[FUNDE[q[0]].g]}</small><i class="fdb">${BILD(q)}</i><b>${FUNDE[q[0]].n}</b><p>${fundText(q)}</p></button>`).join('')}</div></div>`, acts, this.runde4()); this.schilder = null;
  },
  runde4() { const z = this.app.reise.z; return [z.held, ...z.team.slice(0, 3)]; },
  // ───── Lagerfeuer: Rast vor der nächsten Etappe ─────
  lagerBox() {
    const a = this.app, r = a.reise, z = r.z, E = r.etappe(), M = MAPS[E.map]; if (z.stand === 'lager' && z.wahl.length) return this.fundBox(); ladeBoden(M);
    const F = Object.entries(z.f).filter(q => q[1]), W = this.runde4(); this.schilder = () => { const S = a.view.menue.sitze(), e = $('.lgs'); if (S && e) e.innerHTML = S.map((q, i) => W[i] ? `<b style="left:${q.x}px;top:${q.y}px;font-size:${Math.max(11, Math.min(17, q.h * .52))}px">${HEROES[W[i]] ? kurz(W[i]) : TOWERS[W[i]].name}</b>` : '').join(''); };
    this.lager(`<div class="sz zu2"><div class="tafel"><span>${r.R.name}</span><b>${ZN(0)}${z.leben}</b></div><div class="zka nx"><i class="nxt">Etappe ${z.e + 1}${r.R.E ? ` von ${r.zahl}` : ''}</i>${VB(E.map)}<b>${M.name}</b><span><i class="${r.R.diff}">${von(E)}</i></span>${E.regel ? `<small>${REGELN[E.regel].name}</small>` : ''}</div><div class="lgs"></div>${F.length || z.chance ? `<div class="lgf" aria-label="Fundsachen">${z.chance ? `<i>${KS(9)}${z.chance > 1 ? `<u>${z.chance}×</u>` : ''}</i>` : ''}${F.map(([k, n]) => `<i>${BILD([k, ''])}${n > 1 ? `<u>${n}×</u>` : ''}</i>`).join('')}</div>` : ''}<button class="zback" data-a="x"><span>${I.zur}Später</span></button><button class="kbl ber" data-a="los">Weiter geht’s</button></div>`, { x: () => a.vorhang.wechsel(() => { a.reise = null; a.toTitle(); }), los: () => a.vorhang.wechsel(() => a.rEtappe()) }, this.runde4()); $('.dl').style.animation = 'none';
  },
  // ───── Etappe verloren, aber eine zweite Chance ist noch da ─────
  nochBox() {
    const a = this.app, r = a.reise, z = r.z, E = r.etappe(); this.dialog(`<div class="erg ni"><i class="gk"></i><i class="ra"></i><i class="gh"></i></div><h2>Die Gelees sind durch!</h2><p class="noc">${KS(9)}<span>Du hast noch eine zweite Chance. ${MAPS[E.map].name} beginnt dann von vorn, mit ${z.leben} Leben wie zuvor.</span></p><div class="pair"><button data-a="n">Reise beenden</button><button class="y" data-a="y">Noch einmal</button></div>`, { y: () => a.vorhang.wechsel(() => { r.nochmal(); a.rSichern(); a.rEtappe(); }), n: () => this.ask('Reise wirklich beenden?', 'Was du unterwegs bekommen hast, behältst du.', 'Reise beenden', () => a.rAus(false), () => this.nochBox()) });
  },
  // ───── Am Ziel oder gescheitert ─────
  zielBox(D) {
    const a = this.app, { z, sieg, L, rek, stempel } = D, R = REISEN[z.id], ew = !R.E, gut = sieg || ew && z.e > 0, nx = sieg && FESTE[FESTE.indexOf(z.id) + 1], frei = !D.vorher && nx;
    this.dialog(`<div class="erg ${gut ? 'si' : 'ni'}">${gut ? `<i class="kz"></i>${[0, 1, 2].map(i => `<i class="s${i} ${(ew ? rek : i < (z.ohne ? 3 : 2)) ? 'da' : ''}"></i>`).join('')}` : '<i class="gk"></i>'}<i class="ra"></i>${gut ? '' : '<i class="gh"></i>'}</div><h2>${ew ? rek ? `Neuer Rekord: ${z.e} ${z.e === 1 ? 'Etappe' : 'Etappen'}!` : `${z.e} ${z.e === 1 ? 'Etappe' : 'Etappen'} geschafft` : sieg ? `${R.name}: geschafft!` : 'Die Reise ist zu Ende'}</h2><div class="res"><div><b>${ew ? z.e : `${sieg ? R.E.length : z.e}/${R.E.length}`}</b><small>Etappen</small></div>${ew ? `<div><b>${a.prof.rei.ewig || 0}</b><small>Rekord</small></div>` : `<div><b>${sieg ? z.leben : 0}</b><small>Leben übrig</small></div>`}<div><b>${Z(D.nuss)}</b><small>Goldnüsse unterwegs</small></div></div>${stempel ? `<p class="ln">${stempel > 1 ? `${KS(11)} Ohne zweite Chance geschafft: Der Pokal gehört dir` : `${KS(10)} Fahne geholt! Ohne zweite Chance gibt es den Pokal`}</p>` : ''}<div class="pair"><button data-a="n">Zum Titel</button><button class="y" data-a="y">${frei ? `Weiter: ${REISEN[frei].name}` : 'Zu den Reisen'}</button></div>`, { n: () => a.vorhang.wechsel(() => a.toTitle()), y: () => a.vorhang.wechsel(() => { a.toTitle(); this.reiseBox(frei || z.id); }) }); this.erg = true;
  },
};
// ───── Ablauf im Spiel. z liegt in save.reise, die Partie der Etappe darin unter z.w ─────
export const appReise = {
  rLade() { return this.reise || Reise.lade(save.reise.get()); },
  rSichern() { if (this.reise) { save.reise.put(this.reise.z); if (save.set.letzte !== 'x') { save.set.letzte = 'x'; save.keep(); } } },
  rNeu(id, L) { this.reise = Reise.neu(id, L, this.held()); this.reise.z.nuss = 0; this.rSichern(); this.rEtappe(); },
  // Weiter, wo auch immer die Reise steht
  rWeiter() { const r = this.reise = this.rLade(); if (!r) return this.hud.reiseBox(); if (r.z.stand === 'lager') return this.hud.lagerBox(); if (r.z.stand === 'noch') return this.hud.nochBox(); if (r.z.w?.x) return this.begin(r.z.w); this.rEtappe(); },
  rEtappe() { const r = this.reise, E = r.etappe(); r.start(); this.begin(null, r.R.diff, E.map, E.regel, null, r.welt(this.prof)); this.hud.toast(`<b>Etappe ${r.z.e + 1}${r.R.E ? ` von ${r.zahl}` : ''}: ${MAPS[E.map].name}</b><br>${von(E)}${E.regel ? ` · ${REGELN[E.regel].name}` : ''}`, 3600); },
  rEnde() { this.reise = null; save.reise.clear(); if (save.set.letzte === 'x') { save.set.letzte = ''; save.keep(); } delete this.prof.ein.x; delete this.prof.jein.x; this.keepProf(); },
  rNimm(i) { const r = this.reise, L = r.nimm(i), P = this.prof; if (!L) return; P.nuss += L.nuss; r.z.nuss = (r.z.nuss || 0) + L.nuss; for (const k of L.jok) P.jDazu(k); if (L.sel) this.hud.toast(`<b>Sofort-Affe für deine Sammlung</b><br>${this.hud.kName(P.gib(L.sel))}`, 3200); this.keepProf(); this.rSichern(); },
  // Etappe vorbei: Lohn sofort gutschreiben und sichern, erst danach zeigen
  rFertig(sieg) {
    const r = this.reise, z = r.z, w = this.w, P = this.prof, id = z.id, vor = P.rei[id] || 0; delete P.ein.x; delete P.jein.x; if (!sieg) { r.verloren(); this.rSichern(); return this.keepProf(); }
    const L = r.geschafft(w, !vor); P.nuss += L.nuss; z.nuss = (z.nuss || 0) + L.nuss; this.lohn = L.nuss; if (L.sel) this.sofG.push(P.gib(L.sel)); if (!r.R.E) { this.rRek = z.e > (P.rei.ewig || 0); if (this.rRek) P.rei.ewig = z.e; }
    if (L.ziel) { P.rei[id] = Math.max(vor, z.ohne ? 2 : 1); this.erf.reise(w); this.rZiel = { L, vorher: vor, stempel: P.rei[id] > vor ? P.rei[id] : 0 }; } this.keepProf(); this.rSichern();
  },
  // Nach kurzer Pause: Lager, zweite Chance oder Abrechnung
  rZeig(sieg) { const r = this.reise, z = r.z; if (!sieg && z.stand === 'noch') return this.hud.nochBox(); if (z.stand === 'aus') return this.rAus(sieg); this.vorhang.wechsel(() => { this.toTitle(true); this.hud.fundBox(true); }); },
  rAus(sieg) { const z = this.reise.z, D = { z, sieg, nuss: z.nuss || 0, rek: z.id === 'ewig' && this.rRek, ...(sieg ? this.rZiel : {}) }; this.rEnde(); this.hud.zielBox(D); this.rRek = false; this.rZiel = null; },
};
