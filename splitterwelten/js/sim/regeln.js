// Spielregeln ohne Bild: Werken, Ofen, Werkzeugwahl, Leben und Hunger
import { ID } from '../data/blocks.js';
import { ZAUBER } from '../data/magie.js'; import { I, GR, SCHMELZ, GARZEIT, BRENN, dauer, werkArt } from '../data/dinge.js';
export const habe = (b, k) => k[0] === '#' ? GR[k].reduce((n, q) => n + (b[ID[q]] || 0), 0) : b[ID[k]] || 0;
export const wieOft = (b, r) => Math.min(...r.aus.map(([k, n]) => Math.floor(habe(b, k) / n)));
export function nimmWeg(b, id, n) { const k = Math.min(n, b[id] || 0); if (k) { b[id] -= k; if (b[id] <= 0) delete b[id]; } return k; }
export const gib = (b, id, n) => { b[id] = (b[id] || 0) + n; };
export function werke(b, r, n = 1) { n = Math.min(n, wieOft(b, r)); if (n < 1) return 0; for (const [k, m] of r.aus) { let q = m * n; for (const s of k[0] === '#' ? [...GR[k]].sort((x, y) => (b[ID[y]] || 0) - (b[ID[x]] || 0)) : [k]) q -= nimmWeg(b, ID[s], q); } gib(b, r.gibt, r.n * n); return r.n * n; }
// bestes Werkzeug für einen Block: was man in der Hand hält, zählt zuerst
export function besteWahl(b, s, hand) { if (I(hand)?.wz && I(hand).wz === werkArt(s)) return I(hand); if (s.hart < .2) return null; let w = null, t = dauer(s, null); for (const id in b) { const d = I(+id); if (d?.wz && b[id] > 0) { const q = dauer(s, d); if (q < t - 1e-6) { t = q; w = d; } } } return w; }
export function besteWaffe(b, hand) { const h = I(hand); if (h?.wz) return h; let w = null; for (const id in b) { const d = I(+id); if (b[id] > 0 && (d?.wz === 'klinge' || d?.wz === 'axt') && d.wucht > (w?.wucht || 0)) w = d; } return w; }
// Abnutzung gilt für das oberste Stück; liefert true, wenn es zerbricht
export function abnutzen(p, d, n = 1) { const a = p.abnutz ||= {}, z = p.magie?.wz, h = z?.[d.id]?.hart; a[d.id] = (a[d.id] ?? d.haelt) - n / (h ? ZAUBER.hart.st[h - 1] : 1); if (a[d.id] > 0) return false; delete a[d.id]; if (z) delete z[d.id]; nimmWeg(p.beutel, d.id, 1); return true; }
// Ofen: e Eingang, b Brennstoff, a Ausgang je [Nummer, Anzahl]; f Fortschritt, g Glut in Sekunden
export const neuerOfen = () => ({ e: null, b: null, a: null, f: 0, g: 0, gv: 1 });
export function ofenTick(o, dt) {
  const kann = () => o.e && SCHMELZ[o.e[0]] && (!o.a || (o.a[0] === SCHMELZ[o.e[0]] && o.a[1] < 999)); let fertig = 0;
  while (dt > 0) {
    if (o.g <= 0) { if (!kann() || !o.b) { o.f = Math.max(0, o.f - dt); break; } o.g = o.gv = BRENN[o.b[0]]; if (--o.b[1] <= 0) o.b = null; }
    const k = kann(), s = Math.min(dt, o.g, k ? GARZEIT - o.f : dt); o.g -= s; dt -= s; if (k) o.f += s; else o.f = 0;
    if (k && o.f >= GARZEIT - 1e-6) { o.f = 0; const id = SCHMELZ[o.e[0]]; o.a ? o.a[1]++ : o.a = [id, 1]; if (--o.e[1] <= 0) o.e = null; fertig++; } else if (s <= 0) break;
  } return fertig;
}
// Leben 20, Hunger 20, Luft 1. Liefert Schaden dieses Schritts
export function leibTick(p, dt, { lauf = 0, kopfNass = false } = {}) {
  let au = 0; p.satt = Math.max(0, p.satt - dt * .012 - lauf * .006);
  if (kopfNass) { p.luft -= dt / 14; if (p.luft < 0) { p.luft = .07; au += 2; } } else p.luft = Math.min(1, p.luft + dt * .7);
  p.ht = (p.ht || 0) + dt; if (p.satt > 11 && p.leben < 20) { if (p.ht > 3) { p.ht = 0; p.leben = Math.min(20, p.leben + 1); p.satt -= .3; } } else if (p.satt <= 0) { if (p.ht > 5) { p.ht = 0; if (p.leben > 2) au += 1; } } else p.ht = Math.min(p.ht, 1);
  return au;
}
export const fallSchaden = v => Math.max(0, Math.floor(v * v / 50 - 3.2));
