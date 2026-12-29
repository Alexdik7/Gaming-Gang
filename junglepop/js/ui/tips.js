// Einstiegshinweise: jeder nur einmal, höchstens einer gleichzeitig, verschwinden durch die passende Handlung.
import { TOWERS, slotOf } from '../data/towers.js';
import { GELS, EXTRA } from '../data/gels.js';
import { FIRST } from '../data/rounds.js';
import { HEROES } from '../data/heroes.js';
import { MAPS, MAP_IDS } from '../data/map.js';
const KARTE = id => id === 'held' ? '.card.hero' : `.card[data-t="${id}"]`;
const $ = s => document.querySelector(s);
// Stelle auf der Karte, auf die ihr Hinweis zeigt
const WO = ({ w: { map: M, P } }) => { const l = P.tun?.[0] || P.eis?.[0], [x, y] = M.kreuz || M.hebel || M.strudel || M.ueber || M.rohr?.[1] || (q => [q.x, q.y])(P.at(l ? (l[0] + l[1]) / 2 : P.len / 2, {})); return [x, y, 20]; };
const HI = a => (a.w.map.hind || []).find(h => h.e && !h.nebel && a.w.steht(h) && a.w.coins >= a.w.raeumPreis(h)), NB = a => (a.w.map.nebel || []).find(n => a.w.map.hind.some(h => h.nebel === n.id && a.w.steht(h))); // bezahlbares Hindernis, Nebel mit Blume
const s3 = a => { const t = a.w.tower(a.hud.tid); return t ? t.tiers.findIndex((n, p) => n === 2 && !a.w.upBlock(t, p) && a.w.coins >= a.w.upCost(t, p)) : -1; }; // bezahlbare dritte Stufe
// Bild eines Gelees aus dem Atlas (gleiche Aufteilung wie in render/fx.js), o = zweite Lage darüber
const at = c => { const g = c < 12 ? 6 : 3, x = c < 12 ? c % 6 : (c - 12) % 3, y = c < 12 ? c / 6 | 0 : 1 + ((c - 11.5) / 3 | 0); return `url(assets/gels.webp) ${x / (g - 1) * 100}% ${y / (g - 1) * 100}% / ${g * 100}%`; };
export const gelPic = k => `<i style="background:${k === 'f' ? at(11) + ',' + at(9) : at(k === 'c' || k === 'r' ? 5 : k < 12 ? k - 1 : k)}${k === 'c' ? ';opacity:.42' : ''}">${k === 'r' ? `<i style="background:${at(17)}"></i>` : ''}</i>`;
// Neue Gelees werden in der Baupause vorgestellt. Wer Augen oder besondere Affen braucht, erfährt es ein paar Runden früher.
const LEAD = { c: 3, 15: 4, 16: 3 };
const NEU = Object.entries(FIRST).flatMap(([r, L]) => L.map(k => { const n = LEAD[k] || 0, [name, tip] = EXTRA[k] || [GELS[k].name, GELS[k].tip]; return ['neu' + k, a => a.w.phase === 'build' && a.w.round >= r - n && a.w.round <= +r && (a.w.fs || +r <= a.w.max) && !a.hud.tid, a => `${gelPic(k)}<span><b>${a.w.round < r ? `Ab Runde ${r}` : 'Neu'}: ${name}</b>${tip}</span>`, { map: () => [70, 190, 40] }, a => a.w.phase !== 'build' || a.hud.tid, 10, 1]; }));
const T = [...NEU, // [Kennung, Bedingung, Text, Anker, fertig, Dauer]
  ['zieh', a => a.w.round === 1 && !a.w.towers.length, 'Zieh mich auf die Wiese.', { card: 'nuss', spot: 'nuss' }, a => a.w.towers.length, 1e9],
  ['wege', a => a.w.map.pts2 && !a.w.map.tipp && !a.w.towers.length, 'Hier gibt es zwei Wege. An den Kreuzungen trifft ein Affe beide.', { map: a => WO(a) }, a => a.w.towers.length || a.w.phase !== 'build', 9],
  ...MAP_IDS.filter(id => MAPS[id].tipp).map(id => ['k_' + id, a => a.w.map.id === id && a.w.round === 1 && !a.w.towers.length, MAPS[id].tipp, { map: a => WO(a) }, a => a.w.towers.length || a.w.phase !== 'build', 9]),   // Sonderregel der Karte, einmal je Karte
  ['nebel', a => a.w.phase === 'build' && !a.hud.tid && a.w.towers.length && NB(a), 'Im Nebel sind alle Gelees getarnt. Räum die Nebelblume weg oder hol Affen mit scharfen Augen.', { map: a => { const n = NB(a); return n ? [n.e[0], n.e[1], 60] : null; } }, a => a.hud.tid || a.w.phase !== 'build' || !NB(a), 10],
  ['hind', a => a.w.phase === 'build' && !a.hud.tid && HI(a) && a.w.towers.length, 'Das hier liegt im Weg. Tippe darauf, um es für Münzen wegzuräumen.', { map: a => { const h = HI(a); return h ? [h.e[0], h.e[1], 40] : null; } }, a => a.w.weg.size || a.hud.tid || a.w.phase !== 'build', 8],
  ['mauer', a => a.w.tower(a.hud.tid)?.sm?.includes(0), a => `${a.w.map.sagt?.sicht || 'Durch Mauern'} sehe ich nicht. Die dunklen Stellen im Kreis sind verdeckt.`, { panel: 1 }, a => !a.hud.tid, 8],
  ['start', a => a.w.towers.length && a.w.phase === 'build' && a.w.round === 1 && !a.hud.tid, 'Los geht’s! Hier startest du die Runde.', { go: 1 }, a => a.w.phase === 'fight' || a.hud.tid, 1e9],
  ['seiten', a => !a.hud.tid && a.w.coins >= TOWERS.trommel.cost && !a.w.towers.some(t => t.type === 'trommel') && a.w.canPlace(...a.w.map.spots.trommel), 'Hier trifft der Trommler beide Seiten.', { card: 'trommel', spot: 'trommel' }, a => a.hud.tid || a.w.towers.some(t => t.type === 'trommel') || !a.w.canPlace(...a.w.map.spots.trommel), 9],
  ['held', a => a.w.phase === 'build' && a.w.round >= 3 && !a.w.hero() && !a.hud.tid && a.w.coins >= a.cost(a.w.held), a => `Dein Held ist da: ${HEROES[a.w.held].name}. Mit jeder Runde steigt das Level.`, { card: 'held' }, a => a.w.hero() || a.w.phase !== 'build', 8],
  ['sofort', a => a.w.phase === 'build' && a.w.round >= 2 && !a.hud.tid && a.prof.karten > 0 && a.w.sofMax() > 0 && !a.w.sof.length && !a.place, 'Hier liegen deine Sofort-Affen. Sie kosten nichts und stehen fertig ausgebaut da.', { card: 'sof' }, a => a.w.sof.length || a.w.phase !== 'build', 8],
  ['joker', a => a.w.phase === 'build' && a.w.round >= 4 && !a.hud.tid && a.prof.joker > 0 && a.w.jokMax() > 0 && !a.w.jok.length && !a.place && !a.setzt, 'Das sind Joker für brenzlige Momente. Jeder wirkt nur einmal, die ersten bekommst du geschenkt.', { card: 'jok' }, a => a.w.jok.length || a.w.phase !== 'build', 8],
  ['level', a => a.w.tower(a.hud.tid)?.hero && a.w.tower(a.hud.tid).lvl < 20, 'Neue Level kommen von selbst. Mit Münzen geht es schneller.', { panel: 1 }, a => !a.hud.tid, 7],
  ['laden', a => a.w.tower(a.hud.tid)?.type === 'mambo' && a.w.offenW('stein'), 'Im Laden kaufst du Gegenstände für einzelne Affen.', { panel: 1 }, a => !a.hud.tid, 8],
  ['orange', a => a.w.gels.some(g => g.c === 2), 'Orange hat zwei Schichten.', { map: a => { const g = a.w.gels.find(g => g.c === 2); return g ? [g.x, g.y, 34] : null; } }, a => !a.w.gels.some(g => g.c === 2), 4],
  ['ausbau', a => a.w.round >= 2 && !a.hud.tid && a.w.towers.some(t => a.w.frei(t) || [0, 1, 2].some(p => !a.w.upBlock(t, p) && a.w.coins >= a.w.upCost(t, p))), a => a.w.towers.some(t => a.w.frei(t)) ? 'Ich habe Erfahrung gesammelt. Tippe mich an!' : 'Tippe mich zum Ausbauen an.', { map: a => { const t = a.w.towers.find(t => !t.hero); return t ? [t.x, t.y, 104] : null; } }, a => a.hud.tid, 9],
  ['ep', a => { const t = a.w.tower(a.hud.tid); return t && [0, 1, 2].some(p => a.w.upBlock(t, p) === 'gesperrt'); }, 'Jede geschaffte Runde gibt Erfahrung (EP). Damit schaltest du Stufen für immer frei.', { panel: 1 }, a => !a.hud.tid, 9],
  ['pfade', a => a.hud.tid && !a.w.tower(a.hud.tid)?.hero && a.w.tower(a.hud.tid)?.tiers.filter(Boolean).length === 1, 'Zwei Pfade gehen je Affe, der dritte bleibt dann zu.', { panel: 1 }, a => !a.hud.tid || a.w.tower(a.hud.tid)?.tiers.filter(Boolean).length !== 1, 7],
  ['stufe3', a => a.hud.tid && s3(a) >= 0, a => 'Stufe 3: ' + TOWERS[a.w.tower(a.hud.tid).type].paths[s3(a)].ups[2].d, { panel: 1 }, a => !a.hud.tid || s3(a) < 0, 8],
  ['fusion', a => { const t = a.w.tower(a.hud.tid); return t && !t.hero && !t.end && Math.max(...t.tiers) >= 5 && a.w.fusion(t); }, a => { const t = a.w.tower(a.hud.tid), F = a.w.fusion(t).F; return `Drei Affen dieser Art mit Stufe 5 auf drei Pfaden verschmelzen: ${F.name}!`; }, { panel: 1 }, a => !a.hud.tid, 8],
  ['himmel', a => !a.hud.tid && a.w.towers.some(t => t.end) && !a.view.scene, a => a.w.towers.find(t => t.end)?.type === 'himmel' ? 'Tippe mich an: Hier wählst du Ernten oder Entfesseln.' : 'Tippe mich an: Mit Münzen und Opfern steigt mein Grad.', { map: a => { const t = a.w.towers.find(t => t.end); return t ? [t.x, t.y, 150] : null; } }, a => a.hud.tid || !a.w.towers.some(t => t.end), 9],
  ['abil', a => a.w.abo.length && a.w.phase === 'fight' && !a.hud.tid && a.w.next(a.w.abo[0])[slotOf(a.w.abo[0])] <= 0, 'Neue Fähigkeit! Tippen löst sie aus, Halten zeigt den Affen.', { abil: 1 }, a => !a.w.abo.length || a.hud.tid, 9],
  ['korb', a => !a.hud.tid && a.w.korb.length, 'Obst ist reif! Tippe auf den Korb oder wische darüber.', { map: a => { const q = a.w.korb[0]; return q ? [q.x, q.y, 34] : null; } }, a => !a.w.korb.length || a.hud.tid, 9],
  ['bank', a => a.w.tower(a.hud.tid)?.st.bank && a.w.tower(a.hud.tid).kasse > 0, 'Hier hebst du ab. Je länger das Geld liegt, desto mehr Zinsen gibt es.', { panel: 1 }, a => !a.hud.tid, 8],
  ['dorf', a => a.w.tower(a.hud.tid)?.st.kind === 'dorf', 'Alle Affen in diesem Kreis werden schneller. Stell mich mitten hinein.', { panel: 1 }, a => !a.hud.tid, 7],
  ['falle', a => !a.hud.tid && a.w.phase === 'fight' && a.w.towers.some(t => t.type === 'falle') && a.w.dorn.length > 5, 'Dornen bleiben liegen, bis ein Gelee hineinläuft.', { map: a => { const p = a.w.dorn[0]; return p ? [p.x, p.y, 24] : null; } }, a => a.hud.tid || !a.w.dorn.length, 6],
  ['ziel', a => a.hud.tid && $('.md') && a.w.round >= 4 && a.w.phase === 'fight', '„Erster“ schützt den Ausgang.', { mode: 1 }, a => !a.hud.tid, 5],
  ['durch', a => a.w.phase === 'build' && a.w.round >= 4 && !a.auto && !a.hud.tid && !a.place, 'Autodurchlauf: Tippe hier, dann startet jede Runde von allein.', { el: '#bAuto' }, a => a.auto || a.hud.tid || a.w.phase !== 'build', 8],
  ['tempo', a => a.w.round >= 3 && a.w.phase === 'fight' && a.speed === 1, 'Zu gemütlich? Tippe für mehr Tempo.', { go: 1 }, a => a.speed > 1, 6],
];
export class Tips {
  constructor(app) { this.a = app; this.cur = null; this.wait = 0; }
  stop() { if (!this.cur) return; this.cur = null; $('#say').classList.add('off'); this.a.view.hint = null; for (const c of document.querySelectorAll('.card.tip')) c.classList.remove('tip'); }
  stay() { return !!this.cur?.d[6]; }   // eine Vorstellung läuft: Der Autodurchlauf wartet so lange
  done(id) { if (this.cur?.d[0] === id) { this.a.set.tips[id] = 1; this.a.keepSet(); this.stop(); this.wait = 1; } }
  tick(dt) {
    const a = this.a, F = a.set.tips; if (this.wait > 0) { this.wait -= dt; return; }
    // Ein neues Gelee stellt sich sofort vor, der andere Hinweis kommt danach noch einmal
    if (this.cur && !this.cur.d[6] && !a.place && !a.modal && NEU.some(d => !F[d[0]] && d[1](a))) this.stop();
    if (this.cur) { const c = this.cur; c.t += dt; if (c.d[4](a) || c.t > c.d[5]) { if (!(c.t < .3)) { F[c.d[0]] = 1; a.keepSet(); } this.stop(); this.wait = .5; return; } this.place(); return; }
    if (a.place || a.modal) return; for (const d of T) if (!F[d[0]] && d[1](a)) { this.cur = { d, t: 0 }; const s = $('#say'); s.innerHTML = typeof d[2] === 'function' ? d[2](a) : d[2]; s.classList.remove('off'); if (d[3].spot) a.view.hint = a.w.map.spots[d[3].spot]; if (d[3].card) document.querySelector(`${KARTE(d[3].card)}`)?.classList.add('tip'); if (d[3].go) for (const b of document.querySelectorAll('.go')) { b.classList.remove('puls'); void b.offsetWidth; b.classList.add('puls'); } this.place(); return; }
  }
  place() {
    const s = $('#say'), A = this.cur.d[3], a = this.a; let x, y, c = 'd', el; s.style.visibility = a.place || a.modal ? 'hidden' : '';
    if (A.map) { const p = A.map(a); if (!p) return; [x, y] = a.view.st.toPx(p[0], p[1], p[2]); }
    else { el = A.el ? $(A.el) : A.card ? document.querySelector(`${KARTE(A.card)}`) : A.go ? [...document.querySelectorAll('.go')].find(e => e.offsetParent) : A.mode ? $('.md') : A.abil ? $('.ab') : $('.rows'); if (!el || !el.offsetParent) { s.style.visibility = 'hidden'; return; } const r = el.getBoundingClientRect(); if (A.panel || A.mode) { const R = a.hud.right; x = R ? r.left - 12 : r.right + 12; y = r.top + r.height / 2; if (A.mode) { c = 'd'; x = r.left + r.width / 2; y = r.top; } else c = R ? 'r' : 'l'; } else if (A.abil) { x = r.left + r.width / 2; y = r.top; } else if (A.go || A.el) { x = r.left + r.width / 2; y = r.top; } else { x = r.left; y = r.top + r.height / 2; c = 'r'; } }
    s.className = c + (this.cur.d[6] ? ' neu' : ''); const w = s.offsetWidth, h = s.offsetHeight; let L = c === 'r' ? x - w - 14 : c === 'l' ? x + 8 : x - w / 2, O = c === 'd' ? y - h - 12 : c === 'u' ? y + 12 : y - h / 2; L = Math.max(a.safe.sl + 4, Math.min(a.W - a.safe.sr - w - 4, L)); s.style.setProperty('--ax', Math.max(12, Math.min(w - 28, x - L - 10)) + 'px'); O = Math.max(6, Math.min(a.H - h - 6, O)); s.style.left = L + 'px'; s.style.top = O + 'px';
  }
}
