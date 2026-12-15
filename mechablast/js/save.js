// Spielstand im Browser (localStorage). Enthält Einstellungen, Fortschritt je Karte, Codex und einen laufenden Einsatz.
import { MAP_IDS } from './data/maps.js';

const KEY = 'mechablast.save';
const fresh = () => ({ v: 1, set: { sfx: 0.8, music: 0.5, quality: 'auto', fx: 1, auto: false }, maps: {}, seen: {}, run: null, games: 0 });

export class Save {
  constructor() {
    this.d = fresh();
    try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) { Object.assign(this.d, j); this.d.set = Object.assign(fresh().set, j.set); } } catch (e) { /* kaputter Stand → neu */ }
    for (const m of MAP_IDS) this.d.maps[m] ||= { best: {}, medal: {} };
  }
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { /* privater Modus */ } }
  get set() { return this.d.set; }
  // Ergebnis eines Einsatzes eintragen
  record(map, diff, wave, won) {
    const m = this.d.maps[map]; m.best[diff] = Math.max(m.best[diff] || 0, wave); if (won) m.medal[diff] = 1; this.write();
  }
  see(seen) { let n = 0; for (const k in seen) if (!this.d.seen[k]) { this.d.seen[k] = 1; n++; } if (n) this.write(); }
  medals() { let n = 0; for (const m of MAP_IDS) for (const k in this.d.maps[m].medal) n += this.d.maps[m].medal[k] ? 1 : 0; return n; }
  setRun(j) { this.d.run = j; this.write(); }
  reset() { const set = this.d.set; this.d = fresh(); this.d.set = set; for (const m of MAP_IDS) this.d.maps[m] = { best: {}, medal: {} }; this.write(); }
}
