// Zwei abwechselnd beschriebene Spielstände mit Prüfsumme. Ist der neuere beschädigt, gilt der ältere.
import { MAPS, MAP_IDS } from './data/map.js';
const SET = 'junglepop.set';
export const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const read = k => { try { const o = JSON.parse(localStorage.getItem(k)); return o && o.v === 1 && sum(o.d) === o.c ? o : null; } catch { return null; } };
// Ein Kasten = zwei Plätze. Partie und Erfahrung liegen getrennt, damit eine neue Partie die Freischaltungen nie berührt.
const kasten = K => ({
  put(d) { const L = K.map(read), n = Math.max(0, ...L.map(o => o ? o.n : 0)) + 1, i = !L[0] ? 0 : !L[1] ? 1 : L[0].n < L[1].n ? 0 : 1, s = JSON.stringify(d); try { localStorage.setItem(K[i], JSON.stringify({ v: 1, n, d: s, c: sum(s) })); save.ok = true; } catch { save.ok = false; } return save.ok; },
  get() { const L = K.map(read).filter(Boolean).sort((a, b) => b.n - a.n); return L[0] ? JSON.parse(L[0].d) : null; },
  clear() { for (const k of K) try { localStorage.removeItem(k); } catch { /* egal */ } },
});
// Jede Karte hat ihre eigene Partie. Die Lichtung behält die Plätze von früher.
const KA = {}, spiel = id => KA[id] ||= kasten(['a', 'b'].map(k => `junglepop.${k}${id === 'lichtung' ? '' : '.' + id}`));
export const save = {
  ok: true, prof: kasten(['junglepop.p1', 'junglepop.p2']), reise: kasten(['junglepop.x1', 'junglepop.x2']),
  put(d) { const id = d.map || 'lichtung'; if (this.set.letzte !== id) { this.set.letzte = id; this.keep(); } return spiel(id).put(d); }, clear(id) { for (const k of id ? [id] : MAP_IDS) spiel(k).clear(); },
  // Ohne Karte: die zuletzt gespielte, sonst irgendeine offene Partie
  get(id) { if (!id) { for (const k of [this.set.letzte, ...MAP_IDS]) { const d = MAPS[k] && this.get(k); if (d) return d; } return null; } const d = spiel(id).get(); return !d || d.phase === 'won' || d.phase === 'lost' ? null : d; },
  // Geschaffte Schwierigkeiten je Karte; bis v0.7 gab es nur die Lichtung
  won(id) { const W = this.set.won ||= {}; if (['leicht', 'mittel', 'schwer'].some(k => W[k])) { this.set.won = { lichtung: { ...W } }; this.keep(); } return this.set.won[id] ||= {}; },
  set: (() => { const d = { snd: true, mus: true, fps: false, fein: true, haken: false, rast: false, tips: {} }; try { return Object.assign(d, JSON.parse(localStorage.getItem(SET))); } catch { return d; } })(),
  keep() { try { localStorage.setItem(SET, JSON.stringify(this.set)); } catch { this.ok = false; } },
};
