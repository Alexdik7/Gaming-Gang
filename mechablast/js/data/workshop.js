// Werkstatt: dauerhafte Verbesserungen für alle Einsätze, bezahlt mit Kernsplittern (◆).
// Neue Verbesserung = ein Eintrag hier; die Wirkung liest World über `perkFx`.
export const PERKS = {
  coins:  { name: 'Startkapital', icon: '✸', d: n => `+${n * 60} Schrott zum Start`, fx: (f, n) => { f.coins += n * 60; } },
  lives:  { name: 'Kernhülle', icon: '♥', d: n => `+${n * 10} % Kernenergie`, fx: (f, n) => { f.lives += n * 0.1; } },
  loot:   { name: 'Schrottpresse', icon: '⛭', d: n => `+${n * 4} % Beute je Gegner`, fx: (f, n) => { f.loot += n * 0.04; } },
  sell:   { name: 'Rückbau', icon: '↺', d: n => `Verkauf gibt ${75 + n * 5} % zurück`, fx: (f, n) => { f.sell += n * 0.05; } },
  dmg:    { name: 'Kaliber', icon: '✹', d: n => `+${n * 4} % Schaden aller Roboter`, fx: (f, n) => { f.dmg += n * 0.04; } },
  range:  { name: 'Optik', icon: '◎', d: n => `+${n * 3} % Reichweite`, fx: (f, n) => { f.range += n * 0.03; } },
  cool:   { name: 'Kühlung', icon: '❄', d: n => `Fähigkeiten laden ${n * 7} % schneller`, fx: (f, n) => { f.cool += n * 0.07; } },
  boss:   { name: 'Bossjäger', icon: '♛', d: n => `+${n * 7} % Schaden gegen Bosse`, fx: (f, n) => { f.boss += n * 0.07; } },
  rescue: { name: 'Notstrom', icon: '⚡', max: 1, cost: [250], d: () => 'Einmal je Einsatz: Fällt der Kern, springt er mit 25 Energie wieder an (nicht beim LEVIATHAN)', fx: f => { f.rescue = 1; } },
};
export const PERK_IDS = Object.keys(PERKS);
export const PERK_COST = [40, 90, 160];
export const perkMax = id => PERKS[id].max || 3;
export const perkCost = (id, n) => (PERKS[id].cost || PERK_COST)[n]; // Preis der nächsten Stufe bei n gekauften

export function perkFx(owned = {}) {
  const f = { coins: 0, lives: 0, loot: 0, sell: 0, dmg: 0, range: 0, cool: 0, boss: 0, rescue: 0 };
  for (const id of PERK_IDS) { const n = Math.min(perkMax(id), owned[id] || 0); if (n > 0) PERKS[id].fx(f, n); }
  return f;
}

// Kernsplitter: je geschaffter Welle, je Boss, je erster Auszeichnung
export const SHARD = { wave: { easy: 1, normal: 2, hard: 3 }, boss: 10, medal: { easy: 30, normal: 60, hard: 100 } };
export function waveShards(diff, boss) { return SHARD.wave[diff] + (boss ? SHARD.boss : 0); }
// Einmalige Gutschrift für alles, was vor der Werkstatt erreicht wurde
export function backPay(maps) {
  let n = 0;
  for (const k in maps) for (const d in SHARD.wave) { const b = maps[k].best[d] || 0; n += b * SHARD.wave[d] + (b >= 20 ? SHARD.boss : 0) + (maps[k].medal[d] ? SHARD.medal[d] : 0); }
  return n;
}
