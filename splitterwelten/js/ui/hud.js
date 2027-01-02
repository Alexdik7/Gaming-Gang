// Anzeige im Spiel: Gürtel, Beutel, Bauform-Wahl, Meldungen
import { S, FORMEN, GRUPPEN, koerper, pack, TEX } from '../data/blocks.js';
import { I, AB } from '../data/dinge.js';
import { bild, G } from '../render/texturen.js';
import { dingBild } from '../render/dinge.js';
import { ton } from '../audio.js'; import { WIRK } from '../data/hof.js'; import { nameVon } from '../hof.js'; import { blockBild } from '../render/planbild.js';
const $ = s => document.querySelector(s), cache = {};
// Bildchen: schräg gezeichneter Block in der gewählten Form
let R; export const bildVon = (id, f = 0) => id >= AB ? dingBild(R, id) : symbol(id, f);
export function symbol(m, f = 0) {
  f = S[m].nurForm || f; if (S[m].modell || f > 6) return blockBild(m, S[m].modell ? 0 : f); const k = m + ':' + f; if (cache[k]) return cache[k]; const s = S[m], c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const flach = (t, h) => { const q = document.createElement('canvas'); q.width = q.height = G; const y = q.getContext('2d'), d = y.createImageData(G, G), b = bild(TEX[t]); for (let i = 0; i < b.length; i += 4) { const g = b[i + 3] > 100 && b[i + 3] < 230, W = g ? [.5, .7, .36] : [1, 1, 1]; for (let j = 0; j < 3; j++) d.data[i + j] = b[i + j] * W[j] * h; d.data[i + 3] = b[i + 3] > 90 ? 255 : 0; } y.putImageData(d, 0, 0); return q; };
  if (s.art === 'kraut') { x.drawImage(flach(s.t[1], 1), 12, 10, 72, 76); return cache[k] = c.toDataURL(); }
  const P = (a, b, d) => [48 + (a - d) * 2.55, 46 + (a + d) * 1.32 - (b - 8) * 2.85 - 20], T = [flach(s.t[0], 1.08), flach(s.t[1], .9), flach(s.t[1], .7)];
  const seite = (q, o, u, v, B, U) => { const a = P(...o), b = P(...u), d = P(...v); x.save(); x.setTransform((b[0] - a[0]) / U[2], (b[1] - a[1]) / U[2], (d[0] - a[0]) / U[3], (d[1] - a[1]) / U[3], a[0], a[1]); x.drawImage(q, U[0] * 2, U[1] * 2, U[2] * 2, U[3] * 2, 0, 0, U[2] + .15, U[3] + .15); x.restore(); };
  const L = f === 2 || f === 3 ? 2 : f === 5 ? 3 : 0;
  if (f === 2) { seite(T[1], [0, 16, 16], [16, 16, 16], [0, 0, 16], 0, [0, 0, 16, 16]); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(...P(0, 17, 16)); x.lineTo(...P(17, 17, 16)); x.lineTo(...P(17, -.4, 16)); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over'; seite(T[0], [0, 16, 0], [16, 0, 0], [0, 16, 16], 0, [0, 0, 16, 16]); return cache[k] = c.toDataURL(); }
  for (const b of [...koerper(pack(m, f, L))].sort((a, q) => a[0] + a[2] + a[1] - q[0] - q[2] - q[1])) { const [x0, y0, z0, x1, y1, z1] = b; seite(T[1], [x0, y1, z1], [x1, y1, z1], [x0, y0, z1], 0, [x0, 16 - y1, x1 - x0, y1 - y0]); seite(T[2], [x1, y1, z1], [x1, y1, z0], [x1, y0, z1], 0, [16 - z1, 16 - y1, z1 - z0, y1 - y0]); seite(T[0], [x0, y1, z0], [x1, y1, z0], [x0, y1, z1], 0, [x0, z0, x1 - x0, z1 - z0]); }
  return cache[k] = c.toDataURL();
}
export class Hud {
  constructor(spiel) {
    R = spiel.r; this.s = spiel; this.platz = -1; this.form = 0; this.gr = 'alle';
    $('#guertel').addEventListener('pointerdown', e => { const b = e.target.closest('[data-i]'); if (b) this.waehl(+b.dataset.i); }); $('#kBeutel').onclick = () => spiel.fenster.beutel(); $('#ziel').onclick = () => spiel.zielTipp(); $('#kForm').onclick = () => this.formen(); $('#kBlick').onclick = () => spiel.blick(); $('#kPause').onclick = () => spiel.menue.pause();
    $('#formen').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { this.form = +b.dataset.f; ton('tipp'); this.formen(false); this.zeig(); spiel.formNeu(); } });
  }
  get wahl() { const id = this.s.p.guertel[this.platz] || 0; return id && this.menge(id) ? id : 0; } // was wirklich in der Hand liegt, 0 = leere Hand
  get stoff() { const id = this.s.p.guertel[this.platz] || 0; return id < AB ? id : 0; }
  get ding() { const id = this.wahl; return id >= AB ? I(id) : null; }
  menge(m) { return this.s.frei ? Infinity : this.s.p.beutel[m] || 0; }
  // Neues wandert in einen freien Platz; die leere Hand bleibt leer, solange anderswo Platz ist
  nimm(m, n = 1) { const p = this.s.p; if (this.s.frei) return; p.beutel[m] = (p.beutel[m] || 0) + n; this.s.tat(m); if (!p.guertel.includes(m) && I(m).gr !== 'roh' && !(I(m).gr === 'hof' && !I(m).saat && I(m).k !== 'sattel')) { let i = p.guertel.findIndex((q, j) => j !== this.platz && !q); if (i < 0) i = p.guertel.findIndex((q, j) => j !== this.platz && !p.beutel[q]); if (i >= 0) p.guertel[i] = m; } this.zeig(m); this.s.handNeu(); }
  waehl(i, fest) { this.platz = i === this.platz && !fest ? -1 : i; ton('tipp'); this.zeig(); this.s.handNeu(); const m = this.wahl; this.name(m ? I(m).name : this.platz < 0 ? 'Leere Hand' : ''); }
  // etwas in die Hand nehmen; ist es nicht im Gürtel, kommt es an den gewählten oder einen freien Platz
  greif(id) { const p = this.s.p; let j = p.guertel.indexOf(id); if (j < 0) { j = this.platz >= 0 ? this.platz : p.guertel.findIndex(q => !q || !this.menge(q)); if (j < 0) j = 0; p.guertel[j] = id; } this.waehl(j, 1); }
  weiter(d) { this.waehl((this.platz + d + 7) % 7, 1); }
  name(t) { const n = $('#name'); n.textContent = t; n.classList.remove('an'); void n.offsetWidth; n.classList.add('an'); }
  sag(t, lang = 3200) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(this.mt); this.mt = setTimeout(() => m.classList.remove('an'), lang); }
  ort(n) { const o = $('#ort'); o.textContent = n; o.classList.remove('an'); void o.offsetWidth; o.classList.add('an'); }
  zeig(puls) {
    const p = this.s.p; $('#guertel').innerHTML = p.guertel.map((m, i) => { const n = m ? this.menge(m) : 0; return `<button class="pl${i === this.platz ? ' an' : ''}${m && m === puls ? ' puls' : ''}${m && !n ? ' leer' : ''}" data-i="${i}" aria-label="${m ? I(m).name : 'leer'}">${m ? `<img src="${bildVon(m, I(m).form && i === this.platz ? this.form : 0)}" alt="">${n === Infinity || I(m).wz ? '' : `<b>${n}</b>`}${this.haelt(m)}` : ''}</button>`; }).join('');
    const m = this.stoff && S[this.stoff].form ? this.stoff : 2; $('#kForm').innerHTML = `<img src="${symbol(m, this.form)}" alt=""><small>${FORMEN[this.form][1]}</small>`; $('#kForm').classList.toggle('matt', !(this.stoff && S[this.stoff].form));
  }
  formen(an = !$('#formen').classList.contains('an')) { const e = $('#formen'); e.classList.toggle('an', an); if (an) { const m = this.stoff && S[this.stoff].form ? this.stoff : 2; e.innerHTML = FORMEN.map(([, n], f) => `<button data-f="${f}" class="${f === this.form ? 'an' : ''}"><img src="${symbol(m, f)}" alt=""><small>${n}</small></button>`).join(''); } }
  haelt(m) { const d = I(m), a = this.s.p.abnutz?.[m]; return d.wz && a != null ? `<i class="ab" style="--v:${Math.round(a / d.haelt * 100)}%"></i>` : ''; }
  // Herzen, Hunger, Luft
  wirkt() { const k = this.s.p.wirk || {}, l = this.s.frei ? [] : Object.keys(k).filter(q => WIRK[q]), t = l.map(q => q + (k[q] > 60 ? Math.ceil(k[q] / 60) + 'm' : Math.ceil(k[q]))).join(); if (t === this.wt) return; this.wt = t; $('#wirkt').innerHTML = l.map(q => `<span style="--c:${WIRK[q][2]}" aria-label="${WIRK[q][0]}"><svg viewBox="0 0 24 24"><path d="${WIRK[q][3]}"/></svg>${k[q] > 60 ? Math.ceil(k[q] / 60) + ' min' : Math.ceil(k[q]) + ' s'}</span>`).join(''); }
  // Name und Befinden eines zahmen Tiers, solange man es ansieht
  tier(w) { const t = w ? w.id + this.s.tierZeile(w) : ''; if (t === this.tz) return; this.tz = t; const g = $('#gegner'); if (!w) { if (g.classList.contains('hof')) g.classList.remove('an', 'hof'); return; } clearTimeout(this.gt); g.classList.add('an', 'hof'); g.innerHTML = `<b>${nameVon(w)}</b><small>${this.s.tierZeile(w)}</small>`; }
  leib() { this.wirkt(); const p = this.s.p, k = [Math.ceil(p.leben), Math.ceil(p.satt), Math.ceil(p.luft * 10), Math.ceil(p.gold || 0), this.s.frei].join(); if (k === this.lk) return; this.lk = k; $('#leib').style.display = this.s.frei ? 'none' : ''; for (const [n, v] of [['herz', p.leben], ['satt', p.satt], ['luft', p.luft * 20]]) { const e = $('#' + n); e.style.setProperty('--v', Math.ceil(v) * 5 + '%'); e.setAttribute('aria-label', `${{ herz: 'Leben', satt: 'Hunger', luft: 'Luft' }[n]} ${Math.ceil(v)} von 20`); } $('#gold').style.width = Math.ceil(p.gold || 0) * 5 + '%'; $('#luft').classList.toggle('an', p.luft < .97); $('#herz').classList.toggle('knapp', p.leben <= 6); $('#satt').classList.toggle('knapp', p.satt <= 4); }
  gegner(w, name, voll) { const g = $('#gegner'); this.tz = ''; g.classList.remove('hof'); g.classList.add('an'); g.innerHTML = `<b>${name}</b><i style="--v:${Math.max(0, w.leben / voll * 100)}%"></i>`; clearTimeout(this.gt); this.gt = setTimeout(() => g.classList.remove('an'), 2600); }
  knopf(bau, ab) { const k = bau + '|' + ab; if (k === this.kk) return; this.kk = k; $('#kBau small').textContent = bau; $('#kAb small').textContent = ab; $('#kBau').classList.toggle('matt', !bau || (bau === 'Bauen' && !(this.stoff && this.menge(this.stoff)))); $('#kBau').setAttribute('aria-label', bau); $('#kAb').setAttribute('aria-label', ab); $('#kAb').classList.toggle('kampf', ab === 'Angreifen'); }
}
