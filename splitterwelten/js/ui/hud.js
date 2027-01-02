// Anzeige im Spiel: Gürtel, Beutel, Bauform-Wahl, Meldungen
import { S, FORMEN, GRUPPEN, koerper, pack, TEX } from '../data/blocks.js';
import { bild, G } from '../render/texturen.js';
import { ton } from '../audio.js';
const $ = s => document.querySelector(s), cache = {};
// Bildchen: schräg gezeichneter Block in der gewählten Form
export function symbol(m, f = 0) {
  const k = m + ':' + f; if (cache[k]) return cache[k]; const s = S[m], c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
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
    this.s = spiel; this.platz = 0; this.form = 0; this.gr = 'alle';
    $('#guertel').addEventListener('pointerdown', e => { const b = e.target.closest('[data-i]'); if (b) this.waehl(+b.dataset.i); }); $('#kBeutel').onclick = () => this.beutel(); $('#kForm').onclick = () => this.formen(); $('#kBlick').onclick = () => spiel.blick(); $('#kPause').onclick = () => spiel.menue.pause();
    $('#formen').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { this.form = +b.dataset.f; ton('tipp'); this.formen(false); this.zeig(); spiel.formNeu(); } });
  }
  get stoff() { return this.s.p.guertel[this.platz] || 0; }
  menge(m) { return this.s.frei ? Infinity : this.s.p.beutel[m] || 0; }
  nimm(m) { const p = this.s.p; if (this.s.frei) return; p.beutel[m] = (p.beutel[m] || 0) + 1; if (!p.guertel.includes(m)) { const i = p.guertel.findIndex(q => !q || !p.beutel[q]); if (i >= 0) p.guertel[i] = m; } this.zeig(m); this.s.handNeu(); }
  waehl(i) { this.platz = i; ton('tipp'); this.zeig(); this.s.handNeu(); const m = this.stoff; if (m) this.name(S[m].name); }
  weiter(d) { this.waehl((this.platz + d + 7) % 7); }
  name(t) { const n = $('#name'); n.textContent = t; n.classList.remove('an'); void n.offsetWidth; n.classList.add('an'); }
  sag(t, lang = 3200) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(this.mt); this.mt = setTimeout(() => m.classList.remove('an'), lang); }
  ort(n) { const o = $('#ort'); o.textContent = n; o.classList.remove('an'); void o.offsetWidth; o.classList.add('an'); }
  zeig(puls) {
    const p = this.s.p; $('#guertel').innerHTML = p.guertel.map((m, i) => { const n = m ? this.menge(m) : 0; return `<button class="pl${i === this.platz ? ' an' : ''}${m && m === puls ? ' puls' : ''}${m && !n ? ' leer' : ''}" data-i="${i}" aria-label="${m ? S[m].name : 'leer'}">${m ? `<img src="${symbol(m, S[m].form && i === this.platz ? this.form : 0)}" alt="">${n === Infinity ? '' : `<b>${n}</b>`}` : ''}</button>`; }).join('');
    const m = this.stoff && S[this.stoff].form ? this.stoff : 2; $('#kForm').innerHTML = `<img src="${symbol(m, this.form)}" alt=""><small>${FORMEN[this.form][1]}</small>`; $('#kBau').classList.toggle('matt', !this.stoff || !this.menge(this.stoff));
  }
  formen(an = !$('#formen').classList.contains('an')) { const e = $('#formen'); e.classList.toggle('an', an); if (an) { const m = this.stoff && S[this.stoff].form ? this.stoff : 2; e.innerHTML = FORMEN.map(([, n], f) => `<button data-f="${f}" class="${f === this.form ? 'an' : ''}"><img src="${symbol(m, f)}" alt=""><small>${n}</small></button>`).join(''); } }
  beutel() {
    this.formen(false); const p = this.s.p, M = this.s.menue, frei = this.s.frei, alle = S.slice(1).filter(s => s.gr && (frei || p.beutel[s.id] > 0)), gr = Object.entries(GRUPPEN).filter(([k]) => alle.some(s => s.gr === k)); if (this.gr !== 'alle' && !gr.some(g => g[0] === this.gr)) this.gr = 'alle';
    M.fenster('beutel', `<h2>Beutel</h2><p class="klein">${alle.length ? 'Antippen legt den Baustoff auf den markierten Platz im Gürtel.' : 'Noch leer. Bau etwas ab, dann landet es hier.'}</p><div class="reiter">${[['alle', 'Alle'], ...gr].map(([k, n]) => `<button data-g="${k}" class="${k === this.gr ? 'an' : ''}">${n}</button>`).join('')}</div><div class="gitter">${alle.filter(s => this.gr === 'alle' || s.gr === this.gr).map(s => `<button data-m="${s.id}" class="${p.guertel.includes(s.id) ? 'im' : ''}"><img src="${symbol(s.id)}" alt=""><small>${s.name}</small>${frei ? '' : `<b>${p.beutel[s.id]}</b>`}</button>`).join('')}</div>`, e => {
      const g = e.target.closest('[data-g]'), m = e.target.closest('[data-m]'); if (g) { this.gr = g.dataset.g; ton('tipp'); this.beutel(); } if (m) { const id = +m.dataset.m, j = p.guertel.indexOf(id); if (j >= 0) p.guertel[j] = p.guertel[this.platz]; p.guertel[this.platz] = id; this.waehl(this.platz); M.zu(); }
    });
  }
}
