// Joker: Karte in der Leiste, Fenster in der Partie und der dritte Reiter im Laden. Gekauft wird an beiden Stellen, eingesetzt nur in der Partie.
import { JOKER, JOKER_IDS } from '../data/joker.js';
import { $, I, SY, JO, Z, on, kick } from './hud.js';
// Trennstellen für die schmalen Kacheln
const SILBE = { kletten: 'Kletten&shy;haufen', kasten: 'Verbands&shy;kasten', wach: 'Munter&shy;macher', siesta: 'Siesta-<br>Glocke', mine: 'Kokos&shy;mine', regen: 'Kokos&shy;regen', guss: 'Zucker&shy;guss', sack: 'Münzsack' };
const NR = k => JO(JOKER_IDS.indexOf(k));
export const hudJoker = {
  jokKarte() { const w = this.app.w, k = this.jokK, m = w?.jokMax() || 0, x = w?.jok.length || 0, n = this.app.prof.joker; on(k, m); k.classList.toggle('poor', x >= m); k.lastChild.textContent = `${x}/${m}`; k.children[1].textContent = n; on(k.children[1], n); },
  // Oben acht Joker, unten der angetippte. So lange steht die Runde still (nicht im Zusammenspiel)
  jokerBox(sel = this.jsel) {
    const a = this.app, w = a.w, P = a.prof; if (!w?.jokMax()) return; const run = this.jz ??= !a.paused, zu = () => { this.jz = null; if (run) a.resume(); else this.dialog(''); }; a.paused = true; sel = this.jsel = JOKER[sel] ? sel : JOKER_IDS.find(k => P.jok[k]) || JOKER_IDS[0];
    const J = JOKER[sel], n = P.jok[sel] || 0, b = w.jokWarum(sel), voll = w.jok.length >= w.jokMax(), fehlt = J.c - P.nuss, alt = $('.jkf'), F = { n: zu, go: () => { if (n) { zu(); return a.joker(sel); } if (!P.jKauf(sel)) { a.snd('no'); return; } a.keepProf(); a.snd('muenze'); this.jokKarte(); this.jokerBox(sel); kick($('.jkf .on'), 'plop'); } }; for (const k of JOKER_IDS) F['j_' + k] = () => this.jokerBox(k);
    this.dialog(`<h2>Joker</h2><small class="wo li">${w.jok.length} / ${w.jokMax()}<q>benutzt</q></small><small class="wo">${SY.nuss}${Z(P.nuss)}</small><div class="lds jkf">${JOKER_IDS.map(k => { const v = P.jok[k] || 0; return `<button data-a="j_${k}" class="${k === sel ? 'on' : ''}" aria-pressed="${k === sel}" aria-label="${JOKER[k].n}, ${v ? v + ' im Vorrat' : JOKER[k].c + ' Goldnüsse'}"><i>${NR(k)}</i><b>${SILBE[k] || JOKER[k].n}</b><u>${SY.nuss}${JOKER[k].c}</u>${v ? `<em>${v}</em>` : ''}</button>`; }).join('')}</div>`
      + `<div class="ldt"><div><p>${sel === 'sack' && w.gf ? J.d.replace('500', Math.round(J.m * w.gf)) : J.d}</p></div></div><div class="pair"><button data-a="n">Zurück</button><button class="y rb" data-a="go" ${b || (!n && fehlt > 0) ? 'disabled' : ''}>${b ? voll ? 'Alle benutzt' : J.kampf ? 'Erst im Kampf' : 'Geht hier nicht' : n ? 'Einsetzen' : fehlt > 0 ? `Noch ${Z(fehlt)}` : 'Kaufen'}<small>${b && !voll ? J.kampf ? 'Wenn Gelees da sind' : b : voll ? `Höchstens ${w.jokMax()} je Partie` : n ? J.weg ? 'Dann auf den Weg' : 'Wirkt sofort' : `${J.c} Goldnüsse`}</small></button></div>`, F); if (alt) $('.dl').style.animation = 'none';
  },
  // ───── Laden, Reiter „Joker“ ─────
  jokRaum(kopf, tabs, back, id = this.jsel || 'kletten') {
    const a = this.app, P = a.prof, M = a.view.menue;
    const regal = () => { $('.lsc').innerHTML = JOKER_IDS.map(k => { const v = P.jok[k] || 0; return `<button class="lk lj${k === id ? ' on' : ''}${!v && P.nuss < JOKER[k].c ? ' zu' : ''}" data-a="j_${k}" aria-label="${JOKER[k].n}, ${JOKER[k].c} Goldnüsse, ${v} im Vorrat"><i>${NR(k)}</i><b${JOKER[k].n.length > 11 ? ' class="lg"' : ''}>${JOKER[k].n}</b><u>${SY.nuss}${JOKER[k].c}</u>${v ? `<em>${v}</em>` : ''}</button>`; }).join(''); document.querySelectorAll('.lta button').forEach((b, i) => b.classList.toggle('on', i === 2)); };
    const mal = () => { const J = JOKER[id], v = P.jok[id] || 0, fehlt = J.c - P.nuss, b = $('.lok'); $('.la .gp b').textContent = Z(P.nuss); $('.lna').innerHTML = `<b>${J.n}</b><small>${v ? `${v} im Vorrat` : 'noch keiner im Vorrat'}</small>`; $('.jkt').innerHTML = `<p>${J.d}</p>`; b.innerHTML = fehlt > 0 ? `<span>${SY.schloss}Noch ${Z(fehlt)}</span><small>kostet ${J.c} Goldnüsse</small>` : `<span>Kaufen</span><small>für ${J.c} Goldnüsse</small>`; b.className = 'kbl lok hok' + (fehlt > 0 ? ' arm' : ''); };
    const acts = { ...tabs, t2: () => {}, ok: () => { if (!P.jKauf(id)) { a.snd('no'); return kick($('.lok'), 'shake'); } a.keepProf(); a.snd('muenze'); M.jubel(); regal(); mal(); kick($('.lj.on em'), 'plop'); } };
    for (const k of JOKER_IDS) acts['j_' + k] = () => { if (k === id) return M.jubel(); id = this.jsel = k; M.ware(id); regal(); mal(); };
    this.dialog(`<div class="reg"><div class="lsc jk"></div><div class="jkt"></div></div>${kopf}<div class="ldr"></div><div class="lli"><div class="lna"></div><button class="kbl lok" data-a="ok"></button></div>`, acts); M.zeig('laden'); M.ware(id); regal(); mal(); this.ladenLage(M);
  },
};
