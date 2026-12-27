// v0.37.0: Informationsleiste am oberen Rand (welcher Affe ist das?) und die kurze Bewegung beim Freischalten einer Stufe mit EP
import { PATH_COL } from '../config.js';
import { TOWERS, ABIL, stats } from '../data/towers.js';
import { HEROES } from '../data/heroes.js';
import { wirke } from '../data/wissen.js';
import { KLASSEN, klasseOf } from '../data/regeln.js';
import { $, FB, SY, Z, LOCK, KOPF, DEF, RUHIG } from './hud.js';
const PRALLT = { 1: 'Dosengelee', 2: 'Lakritz', 4: 'Frostgelee', 16: 'Prisma' }, PLATZ = { see: 'Tippe auf einen Platz im Wasser', ufer: 'Tippe auf einen Platz an Land oder im Wasser' };
// Was man vor dem Bauen wissen will und nicht sieht: Augen und woran er scheitert. Aus den echten Werten samt Wissensbaum, die Reichweite zeigt schon der Kreis unter dem Finger
export const merkmale = st => [st.R >= 1000 && ['', 'Trifft die ganze Karte'], st.see && ['g', 'Sieht Getarnte'], !st.ruhig && PRALLT[st.dt] && ['r', `Prallt an ${PRALLT[st.dt]} ab`]].filter(Boolean);
export const infofeld = {
  // grund = warum es gerade nicht geht. Ohne Grund ist der Affe in der Hand und wartet auf seinen Platz
  wahl(ty, grund = '') {
    const a = this.app, w = a.w, T = DEF(ty), he = HEROES[ty], P = a.prof, el = $('#wahl'); clearTimeout(this.wt); this.wa = { ty, grund };
    const L = he ? Object.keys(ABIL).filter(k => ABIL[k].type === ty).map(k => `<div class="wf"><span class="ab ${k}">${FB(k)}</span><b>${ABIL[k].name}</b><small>Level ${ABIL[k].lvl}</small></div>`).join('') : TOWERS[ty].paths.map((Q, p) => { const n = P.stufe(ty, p); return `<div class="wq" style="--c:${PATH_COL[p]}"><b>${Q.name}</b><span aria-label="${n} von 5 Stufen freigeschaltet">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div>`; }).join('');
    el.className = (he ? 'held' : '') + (this.wahlUnten(ty) ? ' tief' : ''); el.innerHTML = `<i class="kf" style="${KOPF(ty)}"></i><div class="wk"><h2>${T.name}</h2><small>${T.role}</small><small>${he ? 'Held' : KLASSEN[klasseOf(ty)]}</small></div><p>${T.info.replace(/ %/g, '\u00a0%')}</p><div class="wr">${L}</div><div class="wm"><span class="ws"></span>${merkmale(wirke(w.wis, ty, stats(ty, [0, 0, 0]), !!he)).map(([k, s]) => `<span class="${k}">${s}</span>`).join('')}</div>`;
    $('#app').classList.add('wa'); for (const c of this.cards) c.classList.toggle('wz', c.dataset.t === ty); this.wahlStand(); if (grund) this.wt = setTimeout(() => this.wahlZu(), 9000);
  },
  // Wer ins Wasser muss, soll das Wasser sehen: Liegt es oben (Kristallhöhle), rückt die Leiste über die Fußleiste
  wahlUnten(ty) {
    const a = this.app, M = a.w.map, k = [M.id, a.W, a.H].join(); if (!M.nass || !DEF(ty).wo) return false; if (this.wuk === k) return this.wu; let o = 0, u = 0; const t = a.safe.st + 95, b = a.H - a.safe.sb - 60 - 95;
    for (let y = 12; y < 540; y += 15) for (let x = 15; x < 960; x += 20) if (M.see(x, y) < 0 && a.w.canPlace(x, y, 'kapitaen')) { const Y = a.view.st.toPx(x, y)[1]; if (Y > a.safe.st && Y < t) o++; else if (Y > b && Y < b + 95) u++; } this.wuk = k; return this.wu = o > u;
  },
  // Am unteren Rand der Leiste steht der nächste Schritt. Reicht das Geld inzwischen, sagt die Leiste es
  wahlStand() { const q = this.wa; if (!q) return; const a = this.app, d = a.cost(q.ty) - a.w.coins, s = $('#wahl .ws'), arm = q.grund === 'geld'; s.classList.toggle('no', !!q.grund && !(arm && d <= 0)); s.innerHTML = arm ? d > 0 ? `Es fehlen noch ${Z(d)} Münzen` : 'Das Geld reicht: nochmal antippen' : q.grund || (a.w.map.nass && PLATZ[DEF(q.ty).wo]) || 'Tippe auf einen freien Platz'; },
  wahlZu() { if (!this.wa) return; this.wa = null; clearTimeout(this.wt); $('#wahl').className = 'off'; $('#app').classList.remove('wa'); for (const c of this.cards) c.classList.remove('wz'); },
  wahlTrifft(x, y) { if (!this.wa) return false; const r = $('#wahl').getBoundingClientRect(); const u = this.wu && $('#wahl').classList.contains('tief'); return x >= r.left && x <= r.right && y >= r.top - (u ? 20 : 0) && y <= r.bottom + (u ? 0 : 20); },

  // ───── Freischalten ─────
  // Vor dem Kauf merken, wo Bild und Zeile stehen: Danach wird das Fenster neu gezeichnet, die Bewegung liegt als eigene Schicht darüber
  freiMerk(zeile) { const b = zeile?.querySelector('img, .im > i, [data-pic]'); if (!b) return null; const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, z = R(zeile), q = R(b), S = zeile.parentElement.getBoundingClientRect(), x = Math.max(q[0], z[0]), y = Math.max(q[1], z[1]); /* in der Übersicht ist das Bild höher als seine Kachel */ return { r: [x, y, Math.min(q[0] + q[2], z[0] + z[2]) - x, Math.min(q[1] + q[3], z[1] + z[3]) - y], z: [z[0], Math.max(z[1], S.top), z[2], Math.min(z[1] + z[3], S.bottom) - Math.max(z[1], S.top)], b: b.cloneNode(true) }; },
  // m = Gemerktes, n = Stufe 0 bis 4, p = Pfad, ziel = nächste Kachel, zu der ein Lichtpunkt wandert
  freiFest(m, n, p, name, ziel) {
    if (!m) return this.toast(`${SY.stern}<b>Freigeschaltet:</b> ${name}`, 2200); const ruhig = RUHIG.matches, K = n >= 4 ? 22 : n >= 2 ? 15 : 10, W = n >= 4 ? 1.5 : n >= 2 ? 1.2 : 1, e = document.createElement('div'), px = (r, q = '') => `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;${q}`;
    e.className = `frei${ruhig ? ' ru' : ''}${n >= 4 ? ' max' : ''}`; e.style.setProperty('--c', PATH_COL[p]); e.setAttribute('aria-hidden', 'true');
    const F = Array.from({ length: K }, (_, i) => { const a = (i + (i % 2) * .4) / K * 6.283, d = (34 + (i * 37 % 23)) * W; return `<s class="${i % 3 ? '' : 'st'}" style="--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px;--d:${(i * 53 % 7) * 14}ms"></s>`; }).join('');
    e.innerHTML = `<div class="frz" style="${px(m.z)}"><i></i></div><div class="frb" style="${px(m.r, `--w:${W}`)}"><i class="frs"></i><div class="frf"></div><div class="frg"></div><i class="frr"></i>${LOCK.replace('slo', 'frl')}${F}</div><b class="frt" style="left:${m.z[0] + m.z[2] / 2}px;top:${m.z[1]}px">Freigeschaltet!</b>`;
    const f = m.b.cloneNode(true); e.querySelector('.frf').append(f); e.querySelector('.frg').append(m.b);
    if (ziel && !ruhig) { const r = ziel.getBoundingClientRect(), x = m.r[0] + m.r[2] / 2, y = m.r[1] + m.r[3] / 2, l = document.createElement('i'); l.className = 'frw'; l.style.cssText = `left:${x}px;top:${y}px;--x:${r.left + r.width / 2 - x}px;--y:${r.top + r.height / 2 - y}px`; e.append(l); }
    document.querySelector('.frei')?.remove(); $('#app').append(e); setTimeout(() => e.remove(), ruhig ? 1100 : n >= 4 ? 1750 : 1500);
  },
};
