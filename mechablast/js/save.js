// Spielstand im Browser (localStorage). Enthält Einstellungen, Fortschritt je Karte, Codex und einen laufenden Einsatz.
import { MAP_IDS } from './data/maps.js';
import { PERKS, perkCost, perkMax, SHARD, backPay } from './data/workshop.js';

const KEY = 'mechablast.save';
const fresh = () => ({ v: 1, set: { sfx: 0.8, music: 0.5, quality: 'auto', fx: 1, auto: false }, maps: {}, seen: {}, run: null, games: 0, shards: 0, perks: {}, ws: 0 });

export class Save {
  constructor() {
    this.d = fresh();
    try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) { Object.assign(this.d, j); this.d.set = Object.assign(fresh().set, j.set); } } catch (e) { /* kaputter Stand → neu */ }
    for (const m of MAP_IDS) this.d.maps[m] ||= { best: {}, medal: {} };
    if (!this.d.ws) { this.d.ws = 1; this.back = backPay(this.d.maps); this.d.shards += this.back; if (this.back) this.write(); } // alte Erfolge einmalig belohnen
  }
  // Kernsplitter gutschreiben (g = Zähler des laufenden Einsatzes für die Abschluss-Anzeige)
  earn(n, g) { this.d.shards += n; if (g) g.shards = (g.shards || 0) + n; this.write(); }
  buyPerk(id) {
    const n = this.d.perks[id] || 0; if (!PERKS[id] || n >= perkMax(id)) return false;
    const c = perkCost(id, n); if (this.d.shards < c) return false;
    this.d.shards -= c; this.d.perks[id] = n + 1; this.write(); return true;
  }
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { /* privater Modus */ } }
  get set() { return this.d.set; }
  // Ergebnis eines Einsatzes eintragen
  record(map, diff, wave, won, g) {
    const m = this.d.maps[map]; m.best[diff] = Math.max(m.best[diff] || 0, wave); if (won && !m.medal[diff]) { m.medal[diff] = 1; this.earn(SHARD.medal[diff], g); } this.write();
  }
  see(seen) { let n = 0; for (const k in seen) if (!this.d.seen[k]) { this.d.seen[k] = 1; n++; } if (n) this.write(); }
  medals() { let n = 0; for (const m of MAP_IDS) for (const k in this.d.maps[m].medal) n += this.d.maps[m].medal[k] ? 1 : 0; return n; }
  setRun(j) { this.d.run = j; this.write(); }
  reset() { const set = this.d.set; this.d = fresh(); this.d.ws = 1; this.d.set = set; for (const m of MAP_IDS) this.d.maps[m] = { best: {}, medal: {} }; this.write(); }
}
