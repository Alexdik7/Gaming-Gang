// Zwei abwechselnd beschriebene Spielstände mit Prüfsumme. Ist der neuere beschädigt, gilt der ältere.
const K = ['junglepop.a', 'junglepop.b'], SET = 'junglepop.set';
export const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const read = k => { try { const o = JSON.parse(localStorage.getItem(k)); return o && o.v === 1 && sum(o.d) === o.c ? o : null; } catch { return null; } };
export const save = {
  ok: true,
  put(d) { const L = K.map(read), n = Math.max(0, ...L.map(o => o ? o.n : 0)) + 1, i = !L[0] ? 0 : !L[1] ? 1 : L[0].n < L[1].n ? 0 : 1, s = JSON.stringify(d); try { localStorage.setItem(K[i], JSON.stringify({ v: 1, n, d: s, c: sum(s) })); this.ok = true; } catch { this.ok = false; } return this.ok; },
  get() { const L = K.map(read).filter(Boolean).sort((a, b) => b.n - a.n); if (!L[0]) return null; const d = JSON.parse(L[0].d); return d.phase === 'won' || d.phase === 'lost' ? null : d; },
  clear() { for (const k of K) try { localStorage.removeItem(k); } catch { /* egal */ } },
  set: (() => { const d = { snd: true, mus: true, fps: false, fein: true, haken: false, rast: false, tips: {} }; try { return Object.assign(d, JSON.parse(localStorage.getItem(SET))); } catch { return d; } })(),
  keep() { try { localStorage.setItem(SET, JSON.stringify(this.set)); } catch { this.ok = false; } },
};
