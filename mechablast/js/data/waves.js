// Wellen als kurze Texte: "typ*anzahl@abstand+verzögerung; …"
// Beispiel: "runner*10@0.8; swirl*8@0.35+4" = 10 Läufer alle 0,8 s, ab Sekunde 4 dazu 8 Schwirrer.
const T = [
  'runner*8@1.0',
  'runner*12@0.8',
  'runner*8@0.8; swirl*8@0.4+5',
  'swirl*20@0.3',
  'runner*14@0.6; armor*2@2+6',
  'armor*6@1.4',
  'runner*16@0.5; swirl*14@0.3+4',
  'glider*8@0.9',
  'armor*8@1.1; runner*12@0.5+3',
  'colossus*1@1; runner*18@0.45+2',
  'phantom*6@1.2; runner*12@0.6',
  'glider*10@0.7; armor*6@1.2+2',
  'mender*3@3; armor*10@0.9',
  'swirl*40@0.18; colossus*2@5+3',
  'jammer*2@6; runner*24@0.4; armor*6@1+6',
  'phantom*10@0.8; glider*10@0.8+4',
  'colossus*4@3; mender*3@4+2',
  'armor*18@0.6; jammer*3@5',
  'brood*2@8; runner*30@0.3+3; glider*8@0.8+8',
  'breaker*1@1; runner*10@1.2+6',
  'centurion*1@1; armor*14@0.7+3',
  'phantom*16@0.5; mender*4@3',
  'colossus*6@2.2; glider*16@0.5+4',
  'swirl*70@0.12; jammer*4@4',
  'centurion*3@6; mender*4@4+3',
  'brood*4@5; armor*20@0.5+2',
  'glider*30@0.35; phantom*14@0.6+4',
  'colossus*10@1.6; jammer*5@3.5',
  'centurion*5@4; brood*3@6+3',
  'colossus*12@1.2; centurion*4@4+4; mender*6@3',
  'armor*40@0.3; phantom*20@0.5+3',
  'brood*8@3; glider*30@0.3+4',
  'centurion*8@3; jammer*8@3+2',
  'colossus*20@0.9; mender*8@2',
  'phantom*40@0.3; centurion*6@3.5+3',
  'brood*10@2.4; colossus*14@1.2+3',
  'glider*60@0.2; jammer*10@2',
  'centurion*14@2; mender*10@2+2',
  'colossus*30@0.7; brood*8@3; centurion*8@3+6',
  'leviathan*1@1; glider*20@1.2+8; centurion*4@8+15',
];

function parse(s) {
  return s.split(';').map(g => {
    const m = g.trim().match(/^(\w+)\*(\d+)@([\d.]+)(?:\+([\d.]+))?$/);
    if (!m) throw new Error('Welle unlesbar: ' + g);
    return { type: m[1], n: +m[2], gap: +m[3], delay: +(m[4] || 0) };
  });
}
export const WAVES = T.map(parse);

// Endlos ab Welle 41: Budget wächst, Mischung wechselt, alle 10 Wellen ein Boss.
const POOL = [['colossus', 6], ['centurion', 14], ['brood', 10], ['glider', 1.4], ['phantom', 1.6], ['armor', 1.6], ['jammer', 4], ['mender', 3]];
export function waveDef(w) {
  if (w <= WAVES.length) return WAVES[w - 1];
  const k = w - WAVES.length, budget = 260 + k * 45, out = [];
  let seed = w * 7919;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (k % 10 === 0) out.push({ type: k % 20 === 0 ? 'leviathan' : 'breaker', n: 1 + Math.floor(k / 20), gap: 10, delay: 0 });
  for (let i = 0; i < 3; i++) {
    const [type, cost] = POOL[Math.floor(rnd() * POOL.length)];
    const n = Math.max(2, Math.round(budget / 3 / cost));
    out.push({ type, n, gap: Math.max(0.12, 22 / n), delay: i * 3 });
  }
  return out;
}

export function waveInfo(w) { // Zusammenfassung für die Vorschau im HUD
  const m = {};
  for (const g of waveDef(w)) m[g.type] = (m[g.type] || 0) + g.n;
  return m;
}
