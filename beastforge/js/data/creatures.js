// Kreaturen als DATEN. Effekte (fx) sind Operationen auf Werte:
//   add: { pfad: +x }  mul: { pfad: ×x }  set: { pfad: wert }   (Pfade mit Punkt, z. B. 'burn.dps')
// Formen wirken kumulativ (Stufe 3 enthält 1+2), Pfadstufen ebenso.

export const BASE_STATS = {
  atk: 'proj', proj: 'kunai', dmg: 5, rate: 1, range: 3, speed: 14, pierce: 1, shots: 1, spread: 0.2,
  aoe: 0, dmgType: 'phys', flying: true, camo: false, homing: true, pierceArmor: 0, knock: 0, bossMul: 1,
  burn: { dps: 0, dur: 0 }, slow: { pct: 0, dur: 0 }, crit: { ch: 0, mult: 2 }, stun: { ch: 0, dur: 0 },
  chain: { n: 0, range: 2.2, fall: 0.78 }, orbs: { n: 0, dmg: 0, r: 1.0, slow: 0 },
  every: { n: 0, mul: 0, aoe: 0, proj: '', dmgType: '', shots: 1 },
  every2: { n: 0, mul: 0, aoe: 0, proj: '', dmgType: '', shots: 1 },
  mortar: { dmg: 0, rate: 0, aoe: 0, range: 0, burn: 0, stun: 0 },
  support: { range: 0, rate: 0, dmg: 0, rng: 0, camo: false, protect: false },
  income: 0, dash: { every: 0, mul: 0 }, multi: 0, mark: 0, brk: 0, water: 0,
  cone: 0.7, cleave: 0, bounty: 0, lifeRegen: 0,
  interest: 0, icap: 0, lucky: 0, rebirth: 0, poison: false,   // poison: Brand wirkt als Gift (Schattenschaden)   // Phönix: einmal pro Run bei 0 Leben mit so vielen Leben wiederauferstehen
    // Glückskatze: Zinsen auf gesparte Münzen (max. icap je Welle), Münzen je besiegtem Gegner in Reichweite
};

export const CREATURES = {
  // ───────────────────────── KITSUNE (Qualitäts-Benchmark) ─────────────────────────
  kitsune: {
    id: 'kitsune', name: 'Kitsune', role: 'Schneller Fernkampf', elements: ['fire', 'spirit'],
    color: '#ff8a3d', cost: 500, place: ['ground', 'high'], model: 'fox',
    lore: 'Füchse, die hundert Jahre im Ahnenhain wachen, erhalten einen zweiten Schweif. Diese junge Kitsune hat gerade erst gelernt, Kunai aus Fuchsfeuer zu formen – doch in ihren Augen glimmt bereits das Licht der Neunschweifigen.',
    base: { dmg: 7, rate: 1.7, range: 3.0, proj: 'kunai', speed: 15, pierce: 1 },
    forms: [
      { id: 'young', stage: 0, lvl: 1, cost: 0, name: 'Junge Kitsune', desc: 'Kleine, flinke Fuchskreatur. Wirft Kunai.' },
      { id: 'flame', stage: 1, lvl: 5, cost: 400, name: 'Flammen-Kitsune', desc: 'Feuer-Kunai mit Nachbrennen. Zweiter Schweif.',
        fx: { mul: { dmg: 1.3, rate: 1.08 }, set: { dmgType: 'fire', proj: 'firekunai' }, add: { 'burn.dps': 2, 'burn.dur': 1.5 } } },
      { id: 'spirit', stage: 2, lvl: 15, cost: 1000, branch: 'spirit', name: 'Geist-Kitsune', desc: 'Leuchtende Augen, Geist-Orbs umkreisen sie. Sieht Getarnte.',
        fx: { mul: { dmg: 1.2 }, add: { range: 0.4, 'orbs.n': 1, 'orbs.dmg': 5, pierce: 1 }, set: { camo: true } } },
      { id: 'shadow', stage: 2, lvl: 15, cost: 1000, branch: 'shadow', name: 'Schatten-Kitsune', desc: 'Violette Schattenflammen. Kritische Treffer durchbrechen Panzer.',
        fx: { mul: { dmg: 1.25 }, add: { 'crit.ch': 0.15, pierceArmor: 0.4 }, set: { 'crit.mult': 2.5, dmgType: 'shadow', proj: 'shadowkunai' } } },
      { id: 'ninetail', stage: 3, lvl: 30, cost: 2400, name: 'Neunschweif-Wächterin', desc: 'Neun Schweife, Fuchsfeuer-Fächer aus drei Klingen. Schaltet das Ultimate frei.',
        fx: { mul: { dmg: 1.35 }, add: { shots: 2, 'orbs.n': 1, range: 0.2 }, set: { proj: 'foxfire' } } },
      { id: 'celestial', stage: 4, lvl: 40, cost: 4200, name: 'Himmels-Neunschweif', desc: 'Leuchtende Runen. Jeder 4. Angriff entfesselt drei Himmelsrunen.',
        fx: { mul: { dmg: 1.15, rate: 1.15 }, set: { 'every2.n': 4, 'every2.mul': 2.2, 'every2.proj': 'rune', 'every2.dmgType': 'light', 'every2.shots': 3, 'every2.aoe': 0.6 } } },
      { id: 'astral', stage: 5, lvl: 50, cost: 7500, name: 'Astrale Fuchsgottheit', desc: 'Endform. Astralschaden ignoriert Resistenzen, Sternenaura stärkt Verbündete.',
        fx: { mul: { dmg: 1.4 }, set: { dmgType: 'astral', proj: 'astral', 'every2.proj': 'star' }, add: { 'every2.shots': 2, 'every2.mul': 1, 'orbs.n': 2, 'support.dmg': 0.1, 'support.range': 2.2 } } },
    ],
    paths: [
      { id: 'flame', name: 'Flamme', icon: '🔥', tiers: [
        { name: 'Schärfere Kunai', cost: 200, desc: '+2 Schaden', fx: { add: { dmg: 2 } } },
        { name: 'Flammen-Kunai', cost: 450, desc: 'Kunai setzen Gegner in Brand', fx: { set: { dmgType: 'fire' }, add: { 'burn.dps': 3, 'burn.dur': 2 } } },
        { name: 'Fuchsfeuer', cost: 1100, desc: 'Jeder 3. Wurf: explodierender Feuerball (×3)', fx: { set: { 'every.n': 3, 'every.mul': 3, 'every.aoe': 1.2, 'every.proj': 'fireball', 'every.dmgType': 'fire' } } },
        { name: 'Feuerwirbel', cost: 2600, desc: 'Brand ×2,2, Kunai explodieren klein', fx: { mul: { 'burn.dps': 2.2 }, add: { aoe: 0.7, 'every.aoe': 0.4 } } },
        { name: 'Inferno-Fuchs', cost: 6500, desc: 'Schaden ×2, jeder 2. Wurf ein Feuerball, Höllenbrand', fx: { mul: { dmg: 2 }, set: { 'every.n': 2 }, add: { 'burn.dps': 20, 'every.mul': 1 } } },
      ] },
      { id: 'spirit', name: 'Geist', icon: '👁', tiers: [
        { name: 'Geistsicht', cost: 180, desc: '+0,6 Reichweite, erkennt Getarnte', fx: { add: { range: 0.6 }, set: { camo: true } } },
        { name: 'Irrlichter', cost: 420, desc: '2 Geist-Orbs kreisen und verbrennen Nahe', fx: { add: { 'orbs.n': 2, 'orbs.dmg': 5 } } },
        { name: 'Geisterklinge', cost: 1000, desc: 'Kunai durchbohren 3 weitere Gegner, ignorieren Panzer', fx: { add: { pierce: 3, pierceArmor: 0.6 } } },
        { name: 'Seelenband', cost: 2700, desc: '+2 Orbs, Orbs verlangsamen', fx: { add: { 'orbs.n': 2, 'orbs.dmg': 9 }, set: { 'orbs.slow': 0.25 } } },
        { name: 'Ahnenfuchs', cost: 7000, desc: 'Alle 5 s jagt ein Geisterfuchs den Pfad entlang', fx: { set: { 'dash.every': 5 }, add: { 'dash.mul': 40, 'orbs.dmg': 10 } } },
      ] },
      { id: 'shinobi', name: 'Shinobi', icon: '🗡', tiers: [
        { name: 'Flinke Hände', cost: 200, desc: '+20 % Angriffstempo', fx: { mul: { rate: 1.2 } } },
        { name: 'Doppelwurf', cost: 480, desc: 'Wirft 2 Kunai', fx: { add: { shots: 1 } } },
        { name: 'Schattenschritt', cost: 950, desc: '20 % Krit-Chance (×2,5)', fx: { add: { 'crit.ch': 0.2 }, set: { 'crit.mult': 2.5 } } },
        { name: 'Kunai-Fächer', cost: 2300, desc: '+2 Kunai, +15 % Tempo', fx: { add: { shots: 2 }, mul: { rate: 1.15 } } },
        { name: 'Tausend Klingen', cost: 6200, desc: 'Tempo ×1,8, +2 Kunai, Krits ×3', fx: { mul: { rate: 1.8 }, add: { shots: 2, 'crit.ch': 0.1 }, set: { 'crit.mult': 3 } } },
      ] },
    ],
    ability: { id: 'foxstorm', name: 'Fuchsfeuer-Sturm', lvl: 8, stage: 1, cd: 45, desc: 'Ein riesiger Fuchsgeist stürzt sich auf die dichteste Gegnergruppe: gewaltige Feuerexplosion + Brand.' },
    ultimate: { id: 'judgement', name: 'Urteil der Neun', stage: 3, cd: 90, desc: 'Neun Säulen aus Seelenfeuer treffen die neun stärksten Gegner und betäuben sie.' },
    passives: {
      20: { name: 'Fuchsglut', desc: 'Brand +50 % Schaden, +1 s', fx: { mul: { 'burn.dps': 1.5 }, add: { 'burn.dur': 1 } } },
      40: { name: 'Seelenecho', desc: '12 % Chance auf eine zweite Salve', fx: { add: { multi: 0.12 } } },
      50: { name: 'Sternenfuchs', desc: 'Meister: +10 % Schaden, Orbs ×2 Schaden', fx: { mul: { dmg: 1.1, 'orbs.dmg': 2 } } },
    },
    mastery: { title: 'Fuchsflüsterer', skins: [{ name: 'Mondweiß', pal: 'moon' }, { name: 'Sternenfell', pal: 'star' }] },
  },

  // ───────────────────────── DONNERTIGER ─────────────────────────
  tiger: {
    id: 'tiger', name: 'Donnertiger', role: 'Burst-Schaden', elements: ['lightning'],
    color: '#ffd23d', cost: 600, place: ['ground', 'high'], model: 'tiger',
    lore: 'Wo der Donnertiger brüllt, schlägt der Blitz zweimal ein. Er jagt nicht – er wählt.',
    base: { atk: 'chain', dmg: 17, rate: 0.85, range: 2.6, dmgType: 'lightning', 'chain.n': 1 },
    forms: [
      { id: 'cub', stage: 0, lvl: 1, cost: 0, name: 'Junger Donnertiger', desc: 'Blitze springen auf einen zweiten Gegner.' },
      { id: 'storm', stage: 1, lvl: 10, cost: 700, name: 'Sturmtiger', desc: 'Blitzhörner, Kette +1.', fx: { mul: { dmg: 1.3 }, add: { 'chain.n': 1 } } },
      { id: 'king', stage: 2, lvl: 25, cost: 2600, name: 'Donnerkönig', desc: 'Sturmmähne. Jeder 5. Angriff: Donnerschlag.', fx: { mul: { dmg: 1.45, rate: 1.15 }, set: { 'every2.n': 5, 'every2.mul': 3, 'every2.aoe': 1.4, 'every2.proj': 'thunder', 'every2.dmgType': 'lightning' } } },
    ],
    paths: [
      { id: 'storm', name: 'Sturm', icon: '⛈', tiers: [
        { name: 'Funkenschlag', cost: 250, desc: 'Kette +1', fx: { add: { 'chain.n': 1 } } },
        { name: 'Kettenblitz', cost: 600, desc: 'Kette +2, weiter springend', fx: { add: { 'chain.n': 2, 'chain.range': 0.6 } } },
        { name: 'Gewitterzelle', cost: 1400, desc: 'Jeder 4. Angriff: Donnerschlag (×3, Fläche)', fx: { set: { 'every.n': 4, 'every.mul': 3, 'every.aoe': 1.4, 'every.proj': 'thunder', 'every.dmgType': 'lightning' } } },
        { name: 'Sturmfront', cost: 3000, desc: 'Kette +3, 15 % Betäubung', fx: { add: { 'chain.n': 3, 'stun.ch': 0.15, 'stun.dur': 0.6 } } },
        { name: 'Himmelszorn', cost: 7500, desc: 'Schaden ×2, Kette +6, jeder 3. ein Donnerschlag', fx: { mul: { dmg: 2 }, add: { 'chain.n': 6 }, set: { 'every.n': 3 } } },
      ] },
      { id: 'predator', name: 'Raubtier', icon: '🐾', tiers: [
        { name: 'Scharfe Krallen', cost: 220, desc: '+6 Schaden', fx: { add: { dmg: 6 } } },
        { name: 'Jagdinstinkt', cost: 520, desc: '20 % Krit (×2,5)', fx: { add: { 'crit.ch': 0.2 }, set: { 'crit.mult': 2.5 } } },
        { name: 'Fangbiss', cost: 1300, desc: 'Ignoriert 60 % Panzer, +25 % Bossschaden', fx: { add: { pierceArmor: 0.6 }, mul: { bossMul: 1.25 } } },
        { name: 'Blutrausch', cost: 3200, desc: 'Tempo ×1,5, +20 Schaden', fx: { mul: { rate: 1.5 }, add: { dmg: 20 } } },
        { name: 'Spitzenjäger', cost: 8000, desc: 'Schaden ×2,5, Krits ×3, Bossschaden +50 %', fx: { mul: { dmg: 2.5, bossMul: 1.5 }, add: { 'crit.ch': 0.15 }, set: { 'crit.mult': 3 } } },
      ] },
      { id: 'god', name: 'Donnergott', icon: '⚡', tiers: [
        { name: 'Statik', cost: 200, desc: '+0,5 Reichweite', fx: { add: { range: 0.5 } } },
        { name: 'Donnerhall', cost: 550, desc: '10 % Betäubung (0,5 s)', fx: { add: { 'stun.ch': 0.1, 'stun.dur': 0.5 } } },
        { name: 'Blitzthron', cost: 1250, desc: 'Tempo ×1,35, Kette springt weiter', fx: { mul: { rate: 1.35 }, add: { 'chain.range': 1 } } },
        { name: 'Gewitteraura', cost: 2900, desc: 'Türme in der Nähe +10 % Tempo', fx: { add: { 'support.range': 2.2, 'support.rate': 0.1 } } },
        { name: 'Donnerherr', cost: 7800, desc: 'Tempo und Schaden ×1,6, Kette +4', fx: { mul: { rate: 1.6, dmg: 1.6 }, add: { 'chain.n': 4, 'stun.ch': 0.1 } } },
      ] },
    ],
    ability: { id: 'roar', name: 'Donnerbrüllen', lvl: 8, stage: 1, cd: 40, desc: 'Ein Blitzgewitter trifft bis zu 12 Gegner und betäubt sie 1,5 s.' },
    passives: {
      20: { name: 'Überladung', desc: 'Kette +1', fx: { add: { 'chain.n': 1 } } },
      40: { name: 'Gewitterkern', desc: '+5 % Betäubung', fx: { add: { 'stun.ch': 0.05, 'stun.dur': 0.3 } } },
      50: { name: 'Blitzfürst', desc: 'Meister: Kette verliert kaum Schaden', fx: { set: { 'chain.fall': 0.95 } } },
    },
    mastery: { title: 'Sturmbändiger', skins: [{ name: 'Schneetiger', pal: 'moon' }, { name: 'Sternenfell', pal: 'star' }] },
  },

  // ───────────────────────── EISENSCHILDKRÖTE ─────────────────────────
  turtle: {
    id: 'turtle', name: 'Eisenschildkröte', role: 'Kontrolle / Wasser', elements: ['earth'],
    color: '#6fb3c8', cost: 450, place: ['ground', 'high', 'water'], model: 'turtle',
    lore: 'Ihr Panzer stammt aus dem Erz eines gefallenen Sterns. Im Wasser erwacht ihre wahre Kraft.',
    base: { atk: 'pulse', dmg: 9, rate: 0.55, range: 1.6, dmgType: 'earth', flying: false, camo: true, 'slow.pct': 0.25, 'slow.dur': 1, knock: 0.25, water: 0.2 },
    forms: [
      { id: 'young', stage: 0, lvl: 1, cost: 0, name: 'Eisenschildkröte', desc: 'Schockwellen um sich herum, verlangsamt. Im Wasser +20 % Tempo.' },
      { id: 'bastion', stage: 1, lvl: 10, cost: 600, name: 'Bollwerk-Schildkröte', desc: 'Stachelpanzer, stärkere Wellen.', fx: { mul: { dmg: 1.3 }, add: { range: 0.2 } } },
      { id: 'mountain', stage: 2, lvl: 25, cost: 2200, name: 'Bergpanzer', desc: 'Ein wandelnder Berg. Wellen betäuben.', fx: { mul: { dmg: 1.5 }, add: { knock: 0.2, 'stun.ch': 0.1, 'stun.dur': 0.6 } } },
    ],
    paths: [
      { id: 'fortress', name: 'Festung', icon: '🛡', tiers: [
        { name: 'Dicker Panzer', cost: 200, desc: '+10 % Verlangsamung', fx: { add: { 'slow.pct': 0.1 } } },
        { name: 'Erdbeben', cost: 500, desc: '+8 Schaden, +0,3 Reichweite', fx: { add: { dmg: 8, range: 0.3 } } },
        { name: 'Bollwerk', cost: 1200, desc: 'Stärkerer Rückstoß, 15 % Betäubung', fx: { add: { knock: 0.4, 'stun.ch': 0.15, 'stun.dur': 0.8 } } },
        { name: 'Panzerbrecher', cost: 2600, desc: 'Getroffene verlieren 4 s ihren Panzer', fx: { add: { pierceArmor: 1 }, set: { brk: 4 } } },
        { name: 'Unerschütterlich', cost: 6500, desc: 'Schaden ×3, +0,8 Reichweite, 30 % Betäubung', fx: { mul: { dmg: 3 }, add: { range: 0.8, 'stun.ch': 0.15, 'stun.dur': 0.2 } } },
      ] },
      { id: 'siege', name: 'Belagerung', icon: '💥', tiers: [
        { name: 'Rückenkanone', cost: 300, desc: 'Mörser auf dem Panzer (Fläche, Reichweite 4,5)', fx: { add: { 'mortar.dmg': 14, 'mortar.rate': 0.45, 'mortar.aoe': 1.0, 'mortar.range': 4.5 } } },
        { name: 'Schwere Ladung', cost: 650, desc: 'Mörser +14 Schaden, größere Explosion', fx: { add: { 'mortar.dmg': 14, 'mortar.aoe': 0.3 } } },
        { name: 'Brandgeschosse', cost: 1400, desc: 'Mörser setzt in Brand', fx: { add: { 'mortar.burn': 9 } } },
        { name: 'Zwillingsrohr', cost: 3000, desc: 'Mörser-Tempo ×2', fx: { mul: { 'mortar.rate': 2 } } },
        { name: 'Bergbrecher', cost: 7000, desc: 'Mörser ×3, riesige Explosion, betäubt', fx: { mul: { 'mortar.dmg': 3 }, add: { 'mortar.aoe': 0.7, 'mortar.stun': 0.6 } } },
      ] },
      { id: 'titan', name: 'Titanenpanzer', icon: '🗿', tiers: [
        { name: 'Stachelpanzer', cost: 180, desc: '+4 Schaden', fx: { add: { dmg: 4 } } },
        { name: 'Schutzschild', cost: 450, desc: 'Türme in der Nähe sind vor Störung geschützt, +5 % Schaden', fx: { add: { 'support.range': 2, 'support.dmg': 0.05 }, set: { 'support.protect': true } } },
        { name: 'Schildwall', cost: 1100, desc: '+0,6 Reichweite, Tempo ×1,3', fx: { add: { range: 0.6 }, mul: { rate: 1.3 } } },
        { name: 'Titanenstoß', cost: 2600, desc: 'Gewaltiger Rückstoß, 50 % Verlangsamung', fx: { add: { knock: 0.8 }, set: { 'slow.pct': 0.5 } } },
        { name: 'Uralter Titan', cost: 6800, desc: 'Schaden ×3, trifft auch Fliegende', fx: { mul: { dmg: 3 }, add: { range: 0.6 }, set: { flying: true } } },
      ] },
    ],
    ability: { id: 'fortress', name: 'Panzerfestung', lvl: 8, stage: 1, cd: 40, desc: 'Gewaltige Schockwelle: schleudert alle Gegner in der Nähe zurück und verlangsamt sie stark.' },
    passives: {
      20: { name: 'Gezeitenpanzer', desc: 'Wasserbonus +15 %', fx: { add: { water: 0.15 } } },
      40: { name: 'Erdkern', desc: '+10 % Schaden, +0,2 Reichweite', fx: { mul: { dmg: 1.1 }, add: { range: 0.2 } } },
      50: { name: 'Weltenpanzer', desc: 'Meister: Wellen treffen Fliegende', fx: { set: { flying: true } } },
    },
    mastery: { title: 'Felsenherz', skins: [{ name: 'Jadepanzer', pal: 'moon' }, { name: 'Sternenpanzer', pal: 'star' }] },
  },

  // ───────────────────────── GEISTHIRSCH ─────────────────────────
  deer: {
    id: 'deer', name: 'Geisthirsch', role: 'Unterstützung / Wirtschaft', elements: ['spirit'],
    color: '#7be0a8', cost: 400, place: ['ground', 'high'], model: 'deer',
    lore: 'Wo der Geisthirsch grast, blühen die Kirschbäume außerhalb der Zeit. Seine Nähe gibt anderen Mut.',
    base: { dmg: 4, rate: 0.9, range: 2.6, proj: 'leaf', speed: 11, dmgType: 'spirit', 'slow.pct': 0.15, 'slow.dur': 0.8, 'support.range': 2.4, 'support.rate': 0.08 },
    forms: [
      { id: 'fawn', stage: 0, lvl: 1, cost: 0, name: 'Geisthirsch-Kitz', desc: 'Stärkt Türme in der Nähe (+8 % Tempo).' },
      { id: 'forest', stage: 1, lvl: 10, cost: 500, name: 'Waldhirsch', desc: 'Blühendes Geweih, stärkere Aura.', fx: { add: { 'support.rate': 0.04, 'support.range': 0.3, dmg: 2 } } },
      { id: 'celestial', stage: 2, lvl: 25, cost: 1800, name: 'Himmelshirsch', desc: 'Leuchtendes Geweih. Aura gibt auch Schaden.', fx: { add: { 'support.dmg': 0.06, 'support.rate': 0.03, dmg: 4 }, set: { dmgType: 'light', proj: 'light' } } },
    ],
    paths: [
      { id: 'guardian', name: 'Waldhüter', icon: '🌿', tiers: [
        { name: 'Wurzelgriff', cost: 200, desc: '+15 % Verlangsamung', fx: { add: { 'slow.pct': 0.15, 'slow.dur': 0.4 } } },
        { name: 'Dornenranken', cost: 500, desc: '+5 Schaden, Blätter durchbohren 3', fx: { add: { dmg: 5, pierce: 3 } } },
        { name: 'Hainwächter', cost: 1200, desc: 'Aura: +12 % Tempo, +10 % Reichweite', fx: { add: { 'support.rate': 0.12, 'support.rng': 0.1 } } },
        { name: 'Uralter Wald', cost: 2800, desc: 'Aura: +15 % Schaden', fx: { add: { 'support.dmg': 0.15, 'support.range': 0.4 } } },
        { name: 'Herz des Waldes', cost: 6500, desc: 'Aura: +20 % Tempo/Schaden, alle erkennen Getarnte', fx: { add: { 'support.rate': 0.2, 'support.dmg': 0.2, 'support.rng': 0.05 }, set: { 'support.camo': true } } },
      ] },
      { id: 'priest', name: 'Geistpriester', icon: '🪙', tiers: [
        { name: 'Opfergabe', cost: 250, desc: '+45 Münzen je Welle', fx: { add: { income: 45 } } },
        { name: 'Segensgeld', cost: 600, desc: '+90 Münzen je Welle', fx: { add: { income: 90 } } },
        { name: 'Glücksschrein', cost: 1400, desc: '+170 Münzen je Welle, kämpft schwächer', fx: { add: { income: 170 }, mul: { dmg: 0.6 } } },
        { name: 'Goldhain', cost: 3000, desc: '+380 Münzen je Welle', fx: { add: { income: 380 } } },
        { name: 'Tempel der Fülle', cost: 7000, desc: '+950 Münzen je Welle', fx: { add: { income: 950 } } },
      ] },
      { id: 'sky', name: 'Himmelshirsch', icon: '✨', tiers: [
        { name: 'Sternenblick', cost: 200, desc: 'Türme in der Aura erkennen Getarnte', fx: { set: { 'support.camo': true, camo: true } } },
        { name: 'Lichtstrahl', cost: 550, desc: '+6 Schaden (Licht)', fx: { add: { dmg: 6 }, set: { dmgType: 'light', proj: 'light' } } },
        { name: 'Himmelssegen', cost: 1300, desc: 'Aura: +12 % Schaden', fx: { add: { 'support.dmg': 0.12 } } },
        { name: 'Lichtgeweih', cost: 2900, desc: 'Jeder 3. Angriff: Lichtnova (×4)', fx: { set: { 'every.n': 3, 'every.mul': 4, 'every.aoe': 1.5, 'every.proj': 'nova', 'every.dmgType': 'light' } } },
        { name: 'Hirschgöttin', cost: 7200, desc: 'Schaden ×3, Aura +25 % Schaden, +15 % Tempo', fx: { mul: { dmg: 3 }, add: { 'support.dmg': 0.25, 'support.rate': 0.15 } } },
      ] },
    ],
    ability: { id: 'blessing', name: 'Segen des Hains', lvl: 8, stage: 1, cd: 50, desc: 'Alle Türme in der Nähe: +40 % Tempo, +20 % Schaden für 8 s.' },
    passives: {
      20: { name: 'Blütenduft', desc: 'Aura-Reichweite +0,3', fx: { add: { 'support.range': 0.3 } } },
      40: { name: 'Ewiger Frühling', desc: '+20 Münzen je Welle', fx: { add: { income: 20 } } },
      50: { name: 'Hainkönig', desc: 'Meister: Aura +5 % Tempo und Schaden', fx: { add: { 'support.rate': 0.05, 'support.dmg': 0.05 } } },
    },
    mastery: { title: 'Hainbewahrer', skins: [{ name: 'Herbstfell', pal: 'moon' }, { name: 'Sternenfell', pal: 'star' }] },
  },

  // ───────────────────────── SCHATTENRABE ─────────────────────────
  raven: {
    id: 'raven', name: 'Schattenrabe', role: 'Tarnung / Kritisch', elements: ['shadow'],
    color: '#9a7bff', cost: 350, place: ['ground', 'high'], model: 'raven',
    lore: 'Kein Feind bleibt vor dem Schattenraben verborgen. Er sieht durch Nebel, Tarnung und Lügen.',
    base: { dmg: 6, rate: 1.5, range: 3.4, proj: 'feather', speed: 18, camo: true, dmgType: 'shadow', 'crit.ch': 0.15, 'crit.mult': 2.5 },
    forms: [
      { id: 'raven', stage: 0, lvl: 1, cost: 0, name: 'Schattenrabe', desc: 'Erkennt Getarnte, trifft oft kritisch.' },
      { id: 'masked', stage: 1, lvl: 10, cost: 450, name: 'Maskenrabe', desc: 'Weiße Kampfmaske. Präziser.', fx: { mul: { dmg: 1.25 }, add: { 'crit.ch': 0.05 } } },
      { id: 'void', stage: 2, lvl: 25, cost: 1700, name: 'Leerenrabe', desc: 'Vier Schwingen aus Leere. Doppelte Federn.', fx: { mul: { dmg: 1.4 }, add: { shots: 1 } } },
    ],
    paths: [
      { id: 'night', name: 'Nacht', icon: '🌙', tiers: [
        { name: 'Nachtaugen', cost: 150, desc: '+0,6 Reichweite', fx: { add: { range: 0.6 } } },
        { name: 'Eulenblick', cost: 400, desc: 'Türme in der Nähe erkennen Getarnte', fx: { add: { 'support.range': 2.2 }, set: { 'support.camo': true } } },
        { name: 'Mondschwingen', cost: 1000, desc: '+1 Feder pro Angriff', fx: { add: { shots: 1 } } },
        { name: 'Nachtschwarm', cost: 2500, desc: '+2 Federn, Tempo ×1,3', fx: { add: { shots: 2 }, mul: { rate: 1.3 } } },
        { name: 'Ewige Nacht', cost: 6400, desc: '+3 Federn, Schaden ×2,2, Treffer markieren', fx: { add: { shots: 3, mark: 0.2 }, mul: { dmg: 2.2 } } },
      ] },
      { id: 'assassin', name: 'Assassine', icon: '🎯', tiers: [
        { name: 'Scharfe Federn', cost: 200, desc: '+3 Schaden', fx: { add: { dmg: 3 } } },
        { name: 'Schwachstelle', cost: 480, desc: '+15 % Krit', fx: { add: { 'crit.ch': 0.15 } } },
        { name: 'Todesmarke', cost: 1150, desc: 'Krits ×4, ignoriert 50 % Panzer', fx: { set: { 'crit.mult': 4 }, add: { pierceArmor: 0.5 } } },
        { name: 'Kopfgeld', cost: 2700, desc: '+10 % Krit, Bossschaden +30 %', fx: { add: { 'crit.ch': 0.1 }, mul: { bossMul: 1.3 } } },
        { name: 'Schattenklinge', cost: 7000, desc: 'Schaden ×3, Krits ×5', fx: { mul: { dmg: 3 }, add: { 'crit.ch': 0.1 }, set: { 'crit.mult': 5 } } },
      ] },
      { id: 'void', name: 'Leere', icon: '🕳', tiers: [
        { name: 'Leerenfeder', cost: 220, desc: 'Federn durchbohren 2 weitere', fx: { add: { pierce: 2 } } },
        { name: 'Leerenriss', cost: 520, desc: 'Ignoriert 30 % Panzer', fx: { add: { pierceArmor: 0.3 } } },
        { name: 'Verschlingen', cost: 1200, desc: 'Treffer: Gegner nehmen 15 % mehr Schaden', fx: { add: { mark: 0.15 } } },
        { name: 'Leerenschlund', cost: 2800, desc: 'Jeder 5. Angriff: Leerenkugel (×5, Fläche)', fx: { set: { 'every.n': 5, 'every.mul': 5, 'every.aoe': 1.4, 'every.proj': 'voidorb', 'every.dmgType': 'shadow' } } },
        { name: 'Herr der Leere', cost: 7600, desc: 'Jeder 3. Angriff: Leerenkugel (×8)', fx: { set: { 'every.n': 3, 'every.mul': 8 }, add: { 'every.aoe': 0.4 } } },
      ] },
    ],
    ability: { id: 'eclipse', name: 'Mondfinsternis', lvl: 8, stage: 1, cd: 50, desc: 'Alle Gegner werden 8 s enttarnt und nehmen 30 % mehr Schaden.' },
    passives: {
      20: { name: 'Schattenblick', desc: '+0,3 Reichweite', fx: { add: { range: 0.3 } } },
      40: { name: 'Rabenschwarm', desc: '+5 % Krit', fx: { add: { 'crit.ch': 0.05 } } },
      50: { name: 'Nachtkönig', desc: 'Meister: Krits ×1,5 stärker', fx: { mul: { 'crit.mult': 1.5 } } },
    },
    mastery: { title: 'Schattenseher', skins: [{ name: 'Silberfeder', pal: 'moon' }, { name: 'Sternenfeder', pal: 'star' }] },
  },
};

// ───────────────────────── DRACHENWOLF (Atem-Kegel, Eis/Feuer) ─────────────────────────
CREATURES.dragonwolf = {
  id: 'dragonwolf', name: 'Drachenwolf', role: 'Hybrid / Atem-Kegel', elements: ['ice', 'fire'],
  color: '#7ad0ff', cost: 550, place: ['ground', 'high'], model: 'dragonwolf',
  lore: 'Ein Wolf, dessen Ahnin ein Eisdrache war. Sein Atem friert Flüsse – oder bringt sie zum Kochen, wenn er wütend ist.',
  base: { atk: 'breath', dmg: 4, rate: 2, range: 2.2, dmgType: 'ice', cone: 0.75, 'slow.pct': 0.2, 'slow.dur': 0.8 },
  forms: [
    { id: 'pup', stage: 0, lvl: 1, cost: 0, name: 'Junger Drachenwolf', desc: 'Frostatem in einem Kegel, verlangsamt alle darin.' },
    { id: 'frostfang', stage: 1, lvl: 10, cost: 650, name: 'Frostfang', desc: 'Eishörner, breiterer Atem.', fx: { mul: { dmg: 1.3 }, add: { cone: 0.2, range: 0.2 } } },
    { id: 'skywolf', stage: 2, lvl: 25, cost: 2400, name: 'Sturmdrachen-Wolf', desc: 'Drachenschwingen. Jeder 5. Atem: Drachen-Nova.', fx: { mul: { dmg: 1.45 }, set: { 'every2.n': 5, 'every2.mul': 4, 'every2.aoe': 1.5, 'every2.proj': 'nova', 'every2.dmgType': 'ice' } } },
  ],
  paths: [
    { id: 'frost', name: 'Frost', icon: '❄', tiers: [
      { name: 'Eiszähne', cost: 200, desc: '+15 % Verlangsamung', fx: { add: { 'slow.pct': 0.15 } } },
      { name: 'Frostatem', cost: 480, desc: '+3 Schaden, Kälte hält länger', fx: { add: { dmg: 3, 'slow.dur': 1 } } },
      { name: 'Gefrieren', cost: 1150, desc: '12 % Chance zu erstarren (0,8 s)', fx: { add: { 'stun.ch': 0.12, 'stun.dur': 0.8 } } },
      { name: 'Permafrost', cost: 2700, desc: '+0,4 Reichweite, 60 % Verlangsamung', fx: { add: { range: 0.4 }, set: { 'slow.pct': 0.6 } } },
      { name: 'Weißer Winter', cost: 6900, desc: 'Schaden ×2,5, 25 % Erstarren, bricht Panzer', fx: { mul: { dmg: 2.5 }, add: { 'stun.ch': 0.13, 'stun.dur': 0.4 }, set: { brk: 2 } } },
    ] },
    { id: 'inferno', name: 'Inferno', icon: '🔥', tiers: [
      { name: 'Glutkehle', cost: 250, desc: 'Feueratem: setzt in Brand', fx: { set: { dmgType: 'fire' }, add: { 'burn.dps': 3, 'burn.dur': 2 } } },
      { name: 'Feuerlunge', cost: 550, desc: '+4 Schaden', fx: { add: { dmg: 4 } } },
      { name: 'Flammenwalze', cost: 1300, desc: 'Breiterer Kegel, Brand ×2', fx: { add: { cone: 0.35 }, mul: { 'burn.dps': 2 } } },
      { name: 'Höllenschlund', cost: 3100, desc: 'Tempo ×1,4, +8 Brand', fx: { mul: { rate: 1.4 }, add: { 'burn.dps': 8 } } },
      { name: 'Inferno-Drache', cost: 7400, desc: 'Schaden ×2,6, +25 Brand', fx: { mul: { dmg: 2.6 }, add: { 'burn.dps': 25 } } },
    ] },
    { id: 'dragon', name: 'Drache', icon: '🐉', tiers: [
      { name: 'Drachenschuppen', cost: 220, desc: '+0,3 Reichweite, +10 % Bossschaden', fx: { add: { range: 0.3 }, mul: { bossMul: 1.1 } } },
      { name: 'Schwingenschlag', cost: 500, desc: 'Atem stößt zurück', fx: { add: { knock: 0.3 } } },
      { name: 'Drachenblut', cost: 1250, desc: 'Jeder 4. Atem: Drachenfeuerball (×4)', fx: { set: { 'every.n': 4, 'every.mul': 4, 'every.aoe': 1.3, 'every.proj': 'fireball', 'every.dmgType': 'fire' } } },
      { name: 'Drachenzorn', cost: 2900, desc: '15 % Krit (×2,5)', fx: { add: { 'crit.ch': 0.15 }, set: { 'crit.mult': 2.5 } } },
      { name: 'Urdrache', cost: 7600, desc: 'Jeder 3. Atem: Feuerball ×7, Schaden ×1,6', fx: { set: { 'every.n': 3, 'every.mul': 7 }, mul: { dmg: 1.6 } } },
    ] },
  ],
  ability: { id: 'blizzard', name: 'Eissturm', lvl: 8, stage: 1, cd: 45, desc: 'Alle Gegner in der Nähe erstarren 2,5 s und nehmen schweren Frostschaden.' },
  passives: {
    20: { name: 'Kalte Glut', desc: '+10 % Verlangsamung', fx: { add: { 'slow.pct': 0.1 } } },
    40: { name: 'Drachenatem', desc: 'Kegel +0,15', fx: { add: { cone: 0.15 } } },
    50: { name: 'Eisfeuer-Herrscher', desc: 'Meister: +15 % Schaden', fx: { mul: { dmg: 1.15 } } },
  },
  mastery: { title: 'Frostzähmer', skins: [{ name: 'Glutfell', pal: 'moon' }, { name: 'Sternenfell', pal: 'star' }] },
};

// ───────────────────────── MANTISKLINGE (extremes Tempo, Nahkampf) ─────────────────────────
CREATURES.mantis = {
  id: 'mantis', name: 'Mantisklinge', role: 'Extremes Tempo / Nahkampf', elements: ['phys', 'shadow'],
  color: '#7af07a', cost: 400, place: ['ground', 'high'], model: 'mantis',
  lore: 'Die Mantisklingen trainieren tausend Jahre lang nur einen einzigen Schnitt – und führen ihn dann tausendmal pro Minute aus.',
  base: { atk: 'slash', dmg: 3.2, rate: 4, range: 1.45, dmgType: 'phys', cleave: 1 },
  forms: [
    { id: 'blade', stage: 0, lvl: 1, cost: 0, name: 'Mantisklinge', desc: 'Rasend schnelle Hiebe, trifft auch einen Nachbarn.' },
    { id: 'queen', stage: 1, lvl: 10, cost: 450, name: 'Sichelmeisterin', desc: 'Vier Sicheln, präziser.', fx: { mul: { dmg: 1.3, rate: 1.1 } } },
    { id: 'crimson', stage: 2, lvl: 25, cost: 1700, name: 'Purpurmantis', desc: 'Purpurne Klingen, mehr Nachbartreffer.', fx: { mul: { dmg: 1.45 }, add: { cleave: 1, pierceArmor: 0.3 } } },
  ],
  paths: [
    { id: 'assassin', name: 'Assassine', icon: '🗡', tiers: [
      { name: 'Schärfere Sicheln', cost: 180, desc: '+1,5 Schaden', fx: { add: { dmg: 1.5 } } },
      { name: 'Lautlos', cost: 420, desc: 'Erkennt Getarnte, 10 % Krit', fx: { set: { camo: true }, add: { 'crit.ch': 0.1 } } },
      { name: 'Todesstoß', cost: 1000, desc: '25 % Krit (×3)', fx: { add: { 'crit.ch': 0.15 }, set: { 'crit.mult': 3 } } },
      { name: 'Kopfjäger', cost: 2500, desc: '+40 % Bossschaden, +4 Schaden', fx: { mul: { bossMul: 1.4 }, add: { dmg: 4 } } },
      { name: 'Schattensense', cost: 6600, desc: 'Schaden ×2,5, Krits ×4', fx: { mul: { dmg: 2.5 }, set: { 'crit.mult': 4 } } },
    ] },
    { id: 'master', name: 'Klingenmeister', icon: '⚔', tiers: [
      { name: 'Flinke Klingen', cost: 200, desc: 'Tempo ×1,25', fx: { mul: { rate: 1.25 } } },
      { name: 'Doppelsichel', cost: 480, desc: '+1 Nachbartreffer', fx: { add: { cleave: 1 } } },
      { name: 'Klingenwirbel', cost: 1100, desc: '+2 Nachbartreffer, +0,3 Reichweite', fx: { add: { cleave: 2, range: 0.3 } } },
      { name: 'Tausend Schnitte', cost: 2600, desc: 'Tempo ×1,6', fx: { mul: { rate: 1.6 } } },
      { name: 'Sturm der Klingen', cost: 6400, desc: 'Tempo ×2, +3 Nachbartreffer', fx: { mul: { rate: 2 }, add: { cleave: 3 } } },
    ] },
    { id: 'reaper', name: 'Purpurschnitter', icon: '🩸', tiers: [
      { name: 'Blutsichel', cost: 220, desc: 'Blutung (2/s)', fx: { add: { 'burn.dps': 2, 'burn.dur': 2 } } },
      { name: 'Purpurklinge', cost: 520, desc: 'Schattenschaden, ignoriert 50 % Panzer', fx: { set: { dmgType: 'shadow' }, add: { pierceArmor: 0.5 } } },
      { name: 'Ernte', cost: 1200, desc: '+1 Münze je Kill', fx: { add: { bounty: 1 } } },
      { name: 'Seelenernte', cost: 2800, desc: 'Tempo ×1,3, +1 Münze je Kill', fx: { mul: { rate: 1.3 }, add: { bounty: 1 } } },
      { name: 'Purpurner Schnitter', cost: 7000, desc: 'Jeder 6. Hieb: Rundumschlag (×6)', fx: { set: { 'every.n': 6, 'every.mul': 6, 'every.aoe': 2.3, 'every.proj': 'reap', 'every.dmgType': 'shadow' } } },
    ] },
  ],
  ability: { id: 'flurry', name: 'Klingensturm', lvl: 8, stage: 1, cd: 40, desc: '6 s lang dreifaches Angriffstempo.' },
  passives: {
    20: { name: 'Jagdreflex', desc: '+10 % Tempo', fx: { mul: { rate: 1.1 } } },
    40: { name: 'Schnittmuster', desc: '+1 Nachbartreffer', fx: { add: { cleave: 1 } } },
    50: { name: 'Klingenheilige', desc: 'Meister: +5 % Krit', fx: { add: { 'crit.ch': 0.05 } } },
  },
  mastery: { title: 'Klingentänzer', skins: [{ name: 'Orchideenmantis', pal: 'moon' }, { name: 'Sternenmantis', pal: 'star' }] },
};

// ───────────────────────── FELSGOLEM (Fläche / Kontrolle) ─────────────────────────
CREATURES.golem = {
  id: 'golem', name: 'Felsgolem', role: 'Fläche / Betäubung', elements: ['earth'],
  color: '#c8a070', cost: 650, place: ['ground', 'high'], model: 'golem',
  lore: 'Ein Wächter aus dem Fels unter dem Schrein. Er schläft hundert Jahre und erwacht, wenn der Herzkristall flackert.',
  base: { atk: 'pulse', dmg: 14, rate: 0.42, range: 1.8, dmgType: 'earth', flying: false, camo: true, 'stun.ch': 0.15, 'stun.dur': 0.7 },
  forms: [
    { id: 'rock', stage: 0, lvl: 1, cost: 0, name: 'Felsgolem', desc: 'Stampft – betäubt Gegner in der Nähe.' },
    { id: 'crystal', stage: 1, lvl: 10, cost: 700, name: 'Kristallgolem', desc: 'Leuchtende Kristalle, häufiger Betäubung.', fx: { mul: { dmg: 1.3 }, add: { 'stun.ch': 0.05 } } },
    { id: 'titan', stage: 2, lvl: 25, cost: 2600, name: 'Bergtitan', desc: 'Ein wandelnder Berg.', fx: { mul: { dmg: 1.5 }, add: { range: 0.3 } } },
  ],
  paths: [
    { id: 'stone', name: 'Stein', icon: '🪨', tiers: [
      { name: 'Granitfäuste', cost: 220, desc: '+6 Schaden', fx: { add: { dmg: 6 } } },
      { name: 'Beben', cost: 520, desc: '+0,4 Reichweite', fx: { add: { range: 0.4 } } },
      { name: 'Felsbrecher', cost: 1200, desc: 'Getroffene verlieren 3 s ihren Panzer', fx: { set: { brk: 3 } } },
      { name: 'Erdriss', cost: 2800, desc: '25 % Betäubung (1 s)', fx: { add: { 'stun.ch': 0.1, 'stun.dur': 0.3 } } },
      { name: 'Weltenbeben', cost: 7000, desc: 'Schaden ×3, +0,6 Reichweite', fx: { mul: { dmg: 3 }, add: { range: 0.6 } } },
    ] },
    { id: 'obsidian', name: 'Obsidian', icon: '🌋', tiers: [
      { name: 'Obsidiansplitter', cost: 200, desc: 'Ignoriert 50 % Panzer', fx: { add: { pierceArmor: 0.5 } } },
      { name: 'Glasklingen', cost: 480, desc: '15 % Krit (×2,5)', fx: { add: { 'crit.ch': 0.15 }, set: { 'crit.mult': 2.5 } } },
      { name: 'Lavakern', cost: 1150, desc: 'Feuer: setzt in Brand', fx: { set: { dmgType: 'fire' }, add: { 'burn.dps': 6, 'burn.dur': 3 } } },
      { name: 'Magmaherz', cost: 2700, desc: 'Brand ×2, Tempo ×1,3', fx: { mul: { 'burn.dps': 2, rate: 1.3 } } },
      { name: 'Obsidiantitan', cost: 6800, desc: 'Schaden ×2,5, +20 Brand', fx: { mul: { dmg: 2.5 }, add: { 'burn.dps': 20 } } },
    ] },
    { id: 'mountain', name: 'Bergtitan', icon: '⛰', tiers: [
      { name: 'Felsenwurf', cost: 300, desc: 'Wirft Felsen (Fläche, Reichweite 5)', fx: { add: { 'mortar.dmg': 18, 'mortar.rate': 0.35, 'mortar.aoe': 1.1, 'mortar.range': 5 } } },
      { name: 'Felsbrocken', cost: 650, desc: 'Felsen +18 Schaden', fx: { add: { 'mortar.dmg': 18 } } },
      { name: 'Steinhagel', cost: 1400, desc: 'Felsen-Tempo ×1,8', fx: { mul: { 'mortar.rate': 1.8 } } },
      { name: 'Bergsturz', cost: 3000, desc: 'Größere Einschläge, betäuben', fx: { add: { 'mortar.aoe': 0.5, 'mortar.stun': 0.6 } } },
      { name: 'Gipfelsturm', cost: 7200, desc: 'Felsen ×3', fx: { mul: { 'mortar.dmg': 3 } } },
    ] },
  ],
  ability: { id: 'quake', name: 'Erdbeben', lvl: 8, stage: 1, cd: 45, desc: 'Alle Bodengegner in der Nähe: schwerer Schaden und 2 s Betäubung.' },
  passives: {
    20: { name: 'Steinhaut', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    40: { name: 'Grollen', desc: '+5 % Betäubung', fx: { add: { 'stun.ch': 0.05 } } },
    50: { name: 'Urfels', desc: 'Meister: +15 % Schaden', fx: { mul: { dmg: 1.15 } } },
  },
  mastery: { title: 'Bergrufer', skins: [{ name: 'Marmorgolem', pal: 'moon' }, { name: 'Sternengolem', pal: 'star' }] },
};

// ───────────────────────── GLÜCKSKATZE (Wirtschaft) ─────────────────────────
CREATURES.neko = {
  id: 'neko', name: 'Glückskatze', role: 'Wirtschaft / Glück', elements: ['light'],
  color: '#ffd257', cost: 450, place: ['ground', 'high'], model: 'neko',
  lore: 'Die winkende Katze am Tempeltor. Wer sie ehrt, dem fällt das Gold von selbst in die Hände – sagen die Händler von Ahnenhain.',
  base: { dmg: 3, rate: 0.8, range: 2.4, proj: 'coin', speed: 12, dmgType: 'light', income: 25, icap: 100 },
  forms: [
    { id: 'kitten', stage: 0, lvl: 1, cost: 0, name: 'Glückskätzchen', desc: 'Winkt Münzen herbei: +25 je Welle.' },
    { id: 'golden', stage: 1, lvl: 10, cost: 500, name: 'Goldene Glückskatze', desc: 'Goldenes Fell. +40 je Welle, 1 % Zinsen.', fx: { add: { income: 40, interest: 0.01, icap: 100 } } },
    { id: 'shrine', stage: 2, lvl: 25, cost: 2000, name: 'Tempelkatze', desc: 'Hüterin des Schreins. +120 je Welle, Glück +2.', fx: { add: { income: 120, lucky: 2, dmg: 4 } } },
  ],
  paths: [
    { id: 'vault', name: 'Schatzkammer', icon: '🏦', tiers: [
      { name: 'Spardose', cost: 250, desc: '2 % Zinsen auf deine Münzen je Welle', fx: { add: { interest: 0.02, icap: 100 } } },
      { name: 'Tresor', cost: 600, desc: '+2 % Zinsen, höhere Obergrenze', fx: { add: { interest: 0.02, icap: 250 } } },
      { name: 'Zinseszins', cost: 1500, desc: '+3 % Zinsen', fx: { add: { interest: 0.03, icap: 600 } } },
      { name: 'Goldspeicher', cost: 3200, desc: '+4 % Zinsen, viel höhere Obergrenze', fx: { add: { interest: 0.04, icap: 1600 } } },
      { name: 'Kaiserliche Schatzkammer', cost: 7500, desc: '+6 % Zinsen (bis 5.000 je Welle)', fx: { add: { interest: 0.06, icap: 3000 } } },
    ] },
    { id: 'market', name: 'Marktstand', icon: '🏮', tiers: [
      { name: 'Bauchladen', cost: 250, desc: '+50 Münzen je Welle', fx: { add: { income: 50 } } },
      { name: 'Teehaus', cost: 650, desc: '+110 Münzen je Welle', fx: { add: { income: 110 } } },
      { name: 'Marktplatz', cost: 1500, desc: '+240 Münzen je Welle', fx: { add: { income: 240 } } },
      { name: 'Handelskontor', cost: 3300, desc: '+520 Münzen je Welle', fx: { add: { income: 520 } } },
      { name: 'Goldene Straße', cost: 7800, desc: '+1.250 Münzen je Welle', fx: { add: { income: 1250 } } },
    ] },
    { id: 'luck', name: 'Glücksbringer', icon: '🍀', tiers: [
      { name: 'Glückspfote', cost: 200, desc: 'Besiegte Gegner in Reichweite: +1 Münze', fx: { add: { lucky: 1, range: 0.3 } } },
      { name: 'Winkekatze', cost: 550, desc: 'Aura: +6 % Tempo für Nachbarn', fx: { add: { 'support.range': 2.4, 'support.rate': 0.06 } } },
      { name: 'Goldregen-Pfote', cost: 1300, desc: 'Glück +2, Aura +6 % Schaden', fx: { add: { lucky: 2, 'support.dmg': 0.06 } } },
      { name: 'Glücksstern', cost: 2900, desc: 'Glück +3, Aura +6 % Tempo/Schaden', fx: { add: { lucky: 3, 'support.rate': 0.06, 'support.dmg': 0.06, range: 0.4 } } },
      { name: 'Fortuna', cost: 7000, desc: 'Glück +5, Aura +15 % Schaden, +10 % Tempo', fx: { add: { lucky: 5, 'support.dmg': 0.15, 'support.rate': 0.1 } } },
    ] },
  ],
  ability: { id: 'goldrain', name: 'Goldregen', lvl: 8, stage: 1, cd: 60, desc: 'Ein Münzregen: sofort 60 + 15 × Welle Münzen.' },
  passives: {
    20: { name: 'Glänzendes Fell', desc: '+15 Münzen je Welle', fx: { add: { income: 15 } } },
    40: { name: 'Sparsamkeit', desc: '+1 % Zinsen', fx: { add: { interest: 0.01, icap: 100 } } },
    50: { name: 'Glücksgöttin', desc: 'Meister: Glück +1, +30 je Welle', fx: { add: { lucky: 1, income: 30 } } },
  },
  mastery: { title: 'Glückskind', skins: [{ name: 'Mondkatze', pal: 'moon' }, { name: 'Sternenkatze', pal: 'star' }] },
};

// ───────────────────────── PHÖNIX (Feuer / Wiedergeburt) ─────────────────────────
CREATURES.phoenix = {
  id: 'phoenix', name: 'Phönix', role: 'Feuer / Wiedergeburt', elements: ['fire', 'light'],
  color: '#ff8a2a', cost: 700, place: ['ground', 'high', 'water'], model: 'phoenix',
  lore: 'Er verbrennt alle tausend Jahre zu Asche – und steigt heller wieder auf. Wo er kreist, verliert selbst die Nacht ihren Mut.',
  base: { proj: 'phoenix', dmg: 5, rate: 1.25, range: 3.2, speed: 13, pierce: 2, dmgType: 'fire', 'burn.dps': 2, 'burn.dur': 2 },
  forms: [
    { id: 'chick', stage: 0, lvl: 1, cost: 0, name: 'Glutküken', desc: 'Wirft Glutfedern, die durch zwei Gegner fliegen und anzünden.' },
    { id: 'firebird', stage: 1, lvl: 10, cost: 750, name: 'Feuervogel', desc: 'Schwingen aus Flammen. Mehr Schaden und Brand.', fx: { mul: { dmg: 1.35 }, add: { 'burn.dps': 2, pierce: 1, range: 0.2 } } },
    { id: 'sunbird', stage: 2, lvl: 25, cost: 2700, name: 'Sonnenphönix', desc: 'Leuchtet wie die Morgensonne. Lichtschaden durchdringt Widerstände.', fx: { mul: { dmg: 1.5 }, add: { 'burn.dps': 4, range: 0.3 }, set: { pierceArmor: 0.4 } } },
  ],
  paths: [
    { id: 'feathers', name: 'Glutfedern', icon: '🪶', tiers: [
      { name: 'Scharfe Kiele', cost: 230, desc: '+2 Schaden', fx: { add: { dmg: 2 } } },
      { name: 'Federfächer', cost: 520, desc: '3 Federn pro Wurf', fx: { add: { shots: 2, spread: 0.2 } } },
      { name: 'Brennende Kiele', cost: 1200, desc: '+2 Durchschlag, Tempo ×1,2', fx: { add: { pierce: 2 }, mul: { rate: 1.2 } } },
      { name: 'Federsturm', cost: 2800, desc: '5 Federn, +4 Schaden', fx: { add: { shots: 2, dmg: 4, spread: 0.1 } } },
      { name: 'Flügel der Sonne', cost: 7200, desc: 'Schaden ×2,5, Tempo ×1,4', fx: { mul: { dmg: 2.5, rate: 1.4 } } },
    ] },
    { id: 'flame', name: 'Sonnenflamme', icon: '☀', tiers: [
      { name: 'Glutherz', cost: 200, desc: 'Brand ×2', fx: { mul: { 'burn.dps': 2 } } },
      { name: 'Hitzeflimmern', cost: 500, desc: 'Jede 5. Feder: Feuerball (Fläche)', fx: { set: { 'every.n': 5, 'every.mul': 3, 'every.aoe': 1.2, 'every.proj': 'fireball', 'every.dmgType': 'fire' } } },
      { name: 'Sonnenwind', cost: 1150, desc: '+0,5 Reichweite, Brand länger', fx: { add: { range: 0.5, 'burn.dur': 2 } } },
      { name: 'Flammenkrone', cost: 2700, desc: 'Brand ×2,5, Feuerball jede 3.', fx: { mul: { 'burn.dps': 2.5 }, set: { 'every.n': 3 } } },
      { name: 'Zweite Sonne', cost: 7000, desc: 'Feuerbälle ×4, riesige Einschläge', fx: { mul: { 'every.mul': 4 }, add: { 'every.aoe': 1 } } },
    ] },
    { id: 'ash', name: 'Asche & Wiedergeburt', icon: '🔥', tiers: [
      { name: 'Warme Asche', cost: 250, desc: '+2 Leben je Welle', fx: { add: { lifeRegen: 2 } } },
      { name: 'Flammenkreis', cost: 600, desc: 'Aura: +10 % Schaden für Nachbarn', fx: { add: { 'support.range': 2.4, 'support.dmg': 0.1 } } },
      { name: 'Glutwacht', cost: 1400, desc: '+4 Leben je Welle, Aura +8 % Tempo', fx: { add: { lifeRegen: 4, 'support.rate': 0.08 } } },
      { name: 'Ewige Flamme', cost: 3000, desc: 'Aura +15 % Schaden, Nachbarn sehen Getarnte', fx: { add: { 'support.dmg': 0.15 }, set: { 'support.camo': true, camo: true } } },
      { name: 'Wiedergeburt', cost: 7500, desc: 'Einmal pro Run: bei 0 Leben mit 100 Leben wiederauferstehen', fx: { add: { rebirth: 100, lifeRegen: 4 } } },
    ] },
  ],
  ability: { id: 'sunrise', name: 'Sonnenaufgang', lvl: 8, stage: 1, cd: 55, desc: 'Ein Flammenrad: schwerer Feuerschaden und Brand in großem Umkreis, +5 Leben.' },
  passives: {
    20: { name: 'Glutkern', desc: '+15 % Brand', fx: { mul: { 'burn.dps': 1.15 } } },
    40: { name: 'Lichtschwingen', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    50: { name: 'Unsterblich', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Feuerhüter', skins: [{ name: 'Mondphönix', pal: 'moon' }, { name: 'Sternenphönix', pal: 'star' }] },
};

// ───────────────────────── SCHLANGENMAGIERIN (Gift & Fluch) ─────────────────────────
CREATURES.naga = {
  id: 'naga', name: 'Schlangenmagierin', role: 'Gift / Fluch', elements: ['shadow', 'spirit'],
  color: '#5fd08a', cost: 550, place: ['ground', 'high', 'water'], model: 'naga',
  lore: 'In den versunkenen Tempeln unter dem Ahnenhain lernen junge Nattern die alte Giftmagie. Wer ihrem Blick begegnet, wird langsam – und verwundbar.',
  base: { proj: 'venom', dmg: 3, rate: 1.4, range: 3.2, speed: 11, dmgType: 'shadow', poison: true, 'burn.dps': 3, 'burn.dur': 3, 'slow.pct': 0.15, 'slow.dur': 1 },
  forms: [
    { id: 'adder', stage: 0, lvl: 1, cost: 0, name: 'Kleine Natter', desc: 'Spuckt Giftkugeln: Gift über Zeit und leichte Verlangsamung.' },
    { id: 'cobra', stage: 1, lvl: 10, cost: 700, name: 'Kobra-Magierin', desc: 'Breite Haube, schwebende Giftkugel. Ihr Gift macht Gegner verwundbar.', fx: { mul: { dmg: 1.3 }, add: { 'burn.dps': 3, mark: 0.1, range: 0.2 } } },
    { id: 'priestess', stage: 2, lvl: 25, cost: 2600, name: 'Naga-Hohepriesterin', desc: 'Goldene Krone und Fluchrunen. Zwei Giftkugeln, sieht Getarnte.', fx: { mul: { dmg: 1.5 }, add: { shots: 1, 'burn.dps': 5, range: 0.3 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'poison', name: 'Gift', icon: '🧪', tiers: [
      { name: 'Giftzahn', cost: 200, desc: '+2 Gift pro Sekunde', fx: { add: { 'burn.dps': 2 } } },
      { name: 'Ätzende Spucke', cost: 450, desc: 'Gift hält länger, durchdringt Panzer', fx: { add: { 'burn.dur': 2, pierceArmor: 0.2 } } },
      { name: 'Giftwolke', cost: 1100, desc: 'Jede 4. Kugel platzt als Giftwolke', fx: { set: { 'every.n': 4, 'every.mul': 2.5, 'every.aoe': 1.2, 'every.proj': 'venom', 'every.dmgType': 'shadow' } } },
      { name: 'Nervengift', cost: 2600, desc: 'Gift ×2,5', fx: { mul: { 'burn.dps': 2.5 } } },
      { name: 'Basiliskengift', cost: 7000, desc: 'Gift ×3, Schaden ×2', fx: { mul: { 'burn.dps': 3, dmg: 2 } } },
    ] },
    { id: 'curse', name: 'Fluch', icon: '🔮', tiers: [
      { name: 'Böser Blick', cost: 250, desc: 'Getroffene nehmen +10 % Schaden', fx: { add: { mark: 0.1 } } },
      { name: 'Schwächung', cost: 550, desc: '+10 % Verwundbarkeit, +0,3 Reichweite', fx: { add: { mark: 0.1, range: 0.3 } } },
      { name: 'Fluchkette', cost: 1200, desc: 'Eine Kugel mehr', fx: { add: { shots: 1, spread: 0.25 } } },
      { name: 'Verdammnis', cost: 2800, desc: '+15 % Verwundbarkeit, Kritische Treffer', fx: { add: { mark: 0.15, 'crit.ch': 0.15 } } },
      { name: 'Seelenfluch', cost: 7200, desc: '+25 % Verwundbarkeit, Schaden ×2,2', fx: { add: { mark: 0.25 }, mul: { dmg: 2.2 } } },
    ] },
    { id: 'hypno', name: 'Hypnose', icon: '🌀', tiers: [
      { name: 'Starrer Blick', cost: 220, desc: '+15 % Verlangsamung', fx: { add: { 'slow.pct': 0.15 } } },
      { name: 'Trance', cost: 500, desc: '8 % Chance zu betäuben', fx: { add: { 'stun.ch': 0.08, 'stun.dur': 0.6 } } },
      { name: 'Schlangentanz', cost: 1150, desc: 'Tempo ×1,3', fx: { mul: { rate: 1.3 } } },
      { name: 'Bannkreis', cost: 2600, desc: '+10 % Betäubung, +15 % Verlangsamung', fx: { add: { 'stun.ch': 0.1, 'slow.pct': 0.15 } } },
      { name: 'Medusablick', cost: 6800, desc: 'Lange Betäubung, Schaden ×1,8', fx: { add: { 'stun.ch': 0.15, 'stun.dur': 0.6 }, mul: { dmg: 1.8 } } },
    ] },
  ],
  ability: { id: 'hex', name: 'Fluch der Naga', lvl: 8, stage: 1, cd: 45, desc: 'Alle Gegner in Reichweite: 8 s lang +40 % Schaden erleiden, stark verlangsamt, schweres Gift.' },
  passives: {
    20: { name: 'Giftdrüsen', desc: '+15 % Gift', fx: { mul: { 'burn.dps': 1.15 } } },
    40: { name: 'Schlangenauge', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    50: { name: 'Uralte Magie', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Giftmischer', skins: [{ name: 'Mondnatter', pal: 'moon' }, { name: 'Sternennatter', pal: 'star' }] },
};

// ───────────────────────── WINDMÖNCH (Wind & Rückstoß) ─────────────────────────
CREATURES.monk = {
  id: 'monk', name: 'Windmönch', role: 'Durchschlag / Rückstoß', elements: ['phys', 'light'],
  color: '#8fe0ff', cost: 600, place: ['ground', 'high'], model: 'monk',
  lore: 'Ein Äffchen, das im Bergkloster das Atmen lernte – so ruhig, dass der Wind ihm gehorcht. Seine Windklingen schneiden durch ganze Reihen.',
  base: { proj: 'windblade', dmg: 3.8, rate: 1.0, range: 3.0, speed: 16, pierce: 4, knock: 0.25, dmgType: 'phys' },
  forms: [
    { id: 'novice', stage: 0, lvl: 1, cost: 0, name: 'Windäffchen', desc: 'Wirft Windklingen, die 4 Gegner durchschneiden und zurückstoßen.' },
    { id: 'monk', stage: 1, lvl: 10, cost: 750, name: 'Windmönch', desc: 'Sitzt auf einer Wolke, Stab mit Windring. Stärkerer Rückstoß.', fx: { mul: { dmg: 1.3 }, add: { pierce: 2, knock: 0.1, range: 0.2 } } },
    { id: 'master', stage: 2, lvl: 25, cost: 2700, name: 'Sturmerleuchteter', desc: 'Schwebt in Windringen. Drei Klingen, sieht Getarnte.', fx: { mul: { dmg: 1.5 }, add: { shots: 2, spread: 0.35, range: 0.3 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'blades', name: 'Sturmklingen', icon: '🌪', tiers: [
      { name: 'Scharfer Wind', cost: 220, desc: '+1 Schaden', fx: { add: { dmg: 1 } } },
      { name: 'Doppelklinge', cost: 520, desc: 'Eine Klinge mehr', fx: { add: { shots: 1, spread: 0.25 } } },
      { name: 'Orkanklingen', cost: 1200, desc: '+4 Durchschlag, Tempo ×1,2', fx: { add: { pierce: 4 }, mul: { rate: 1.2 } } },
      { name: 'Klingenwirbel', cost: 2800, desc: '+2 Klingen, +3 Schaden', fx: { add: { shots: 2, dmg: 3 } } },
      { name: 'Himmelsschnitt', cost: 7200, desc: 'Schaden ×2,6, Tempo ×1,3', fx: { mul: { dmg: 2.6, rate: 1.3 } } },
    ] },
    { id: 'gale', name: 'Gegenwind', icon: '🍃', tiers: [
      { name: 'Böe', cost: 200, desc: 'Stärkerer Rückstoß', fx: { add: { knock: 0.15 } } },
      { name: 'Rückenwind', cost: 450, desc: '+0,4 Reichweite', fx: { add: { range: 0.4 } } },
      { name: 'Sturmmauer', cost: 1100, desc: 'Rückstoß + Verlangsamung', fx: { add: { knock: 0.25, 'slow.pct': 0.2, 'slow.dur': 1 } } },
      { name: 'Wirbelwind', cost: 2600, desc: 'Jede 5. Klinge: Wirbel mit Flächenschaden', fx: { set: { 'every.n': 5, 'every.mul': 3, 'every.aoe': 1.4, 'every.proj': 'windblade', 'every.dmgType': 'phys' } } },
      { name: 'Taifun', cost: 6900, desc: 'Wirbel jede 3., ×3 Schaden, riesiger Rückstoß', fx: { set: { 'every.n': 3 }, mul: { 'every.mul': 3 }, add: { 'every.aoe': 0.8, knock: 0.3 } } },
    ] },
    { id: 'zen', name: 'Erleuchtung', icon: '☯', tiers: [
      { name: 'Ruhe', cost: 260, desc: 'Aura: +6 % Tempo für Nachbarn', fx: { add: { 'support.range': 2.4, 'support.rate': 0.06 } } },
      { name: 'Klarer Geist', cost: 600, desc: 'Er und Nachbarn sehen Getarnte', fx: { set: { camo: true, 'support.camo': true } } },
      { name: 'Meditation', cost: 1300, desc: 'Aura: +8 % Tempo, +10 % Reichweite', fx: { add: { 'support.rate': 0.08, 'support.rng': 0.1 } } },
      { name: 'Innere Stärke', cost: 2900, desc: 'Aura: +12 % Schaden', fx: { add: { 'support.dmg': 0.12 } } },
      { name: 'Erleuchtet', cost: 7400, desc: 'Aura +15 % Schaden, +10 % Tempo, eigener Schaden ×1,5', fx: { add: { 'support.dmg': 0.15, 'support.rate': 0.1 }, mul: { dmg: 1.5 } } },
    ] },
  ],
  ability: { id: 'tornado', name: 'Wirbelsturm', lvl: 8, stage: 1, cd: 45, desc: 'Ein Tornado wirft alle Gegner in der Nähe weit zurück und verlangsamt sie.' },
  passives: {
    20: { name: 'Leichter Schritt', desc: '+10 % Tempo', fx: { mul: { rate: 1.1 } } },
    40: { name: 'Weiter Blick', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    50: { name: 'Windmeister', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Windhüter', skins: [{ name: 'Schneeaffe', pal: 'moon' }, { name: 'Sternenaffe', pal: 'star' }] },
};

// ───────────────────────── LEERENKATZE (Astralschaden) ─────────────────────────
CREATURES.voidcat = {
  id: 'voidcat', name: 'Leerenkatze', role: 'Astral / Fläche', elements: ['astral', 'shadow'],
  color: '#9a6aff', cost: 750, place: ['ground', 'high'], model: 'voidcat',
  lore: 'Sie kam durch einen Riss zwischen den Sternen. Ihr Fell ist ein Stück Nachthimmel, und ihr Astralschaden kennt keine Widerstände.',
  base: { proj: 'voidorb', dmg: 11, rate: 0.75, range: 3.4, speed: 10, aoe: 0.6, dmgType: 'astral' },
  forms: [
    { id: 'kitten', stage: 0, lvl: 1, cost: 0, name: 'Schattenkätzchen', desc: 'Leerenkugeln mit kleinem Flächenschaden. Astral ignoriert Widerstände.' },
    { id: 'void', stage: 1, lvl: 10, cost: 800, name: 'Leerenkatze', desc: 'Zwei Schweife und ein Sichelmond. Größere Einschläge, kritische Treffer.', fx: { mul: { dmg: 1.35 }, add: { aoe: 0.2, 'crit.ch': 0.1, range: 0.2 } } },
    { id: 'cosmic', stage: 2, lvl: 25, cost: 2900, name: 'Sternenschlingerin', desc: 'Schwebt mit kosmischer Mähne. Kleine Sterne kreisen um sie.', fx: { mul: { dmg: 1.5 }, add: { 'orbs.n': 2, 'orbs.dmg': 8, range: 0.3 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'void', name: 'Leere', icon: '⚫', tiers: [
      { name: 'Leerenkralle', cost: 250, desc: '+3 Schaden', fx: { add: { dmg: 3 } } },
      { name: 'Ereignishorizont', cost: 550, desc: 'Kritische Treffer ×2,5', fx: { add: { 'crit.ch': 0.15 }, set: { 'crit.mult': 2.5 } } },
      { name: 'Gravitation', cost: 1250, desc: 'Einschläge verlangsamen, größere Fläche', fx: { add: { 'slow.pct': 0.25, 'slow.dur': 1.2, aoe: 0.3 } } },
      { name: 'Singularität', cost: 2900, desc: 'Schaden ×2', fx: { mul: { dmg: 2 } } },
      { name: 'Schwarzes Loch', cost: 7600, desc: 'Schaden ×2,4, riesige Einschläge', fx: { mul: { dmg: 2.4 }, add: { aoe: 0.8 } } },
    ] },
    { id: 'rift', name: 'Riss', icon: '✶', tiers: [
      { name: 'Kleiner Riss', cost: 230, desc: 'Tempo ×1,15', fx: { mul: { rate: 1.15 } } },
      { name: 'Doppelriss', cost: 520, desc: 'Eine Kugel mehr', fx: { add: { shots: 1, spread: 0.3 } } },
      { name: 'Raumfalte', cost: 1100, desc: '+0,6 Reichweite', fx: { add: { range: 0.6 } } },
      { name: 'Sternenregen', cost: 2700, desc: 'Jeder 4. Angriff: 3 Sterne', fx: { set: { 'every.n': 4, 'every.mul': 2, 'every.shots': 3, 'every.aoe': 0.8, 'every.proj': 'star', 'every.dmgType': 'astral' } } },
      { name: 'Supernova', cost: 7200, desc: 'Sterne ×3, größer, Tempo ×1,3', fx: { mul: { 'every.mul': 3, rate: 1.3 }, add: { 'every.aoe': 1 } } },
    ] },
    { id: 'stardust', name: 'Sternenstaub', icon: '✧', tiers: [
      { name: 'Sternenaugen', cost: 220, desc: 'Sieht Getarnte', fx: { set: { camo: true } } },
      { name: 'Mondstaub', cost: 500, desc: 'Ein Stern kreist um sie', fx: { add: { 'orbs.n': 1, 'orbs.dmg': 5 } } },
      { name: 'Sternbild', cost: 1200, desc: '+2 Sterne, stärker', fx: { add: { 'orbs.n': 2, 'orbs.dmg': 6 } } },
      { name: 'Kometenschweif', cost: 2600, desc: 'Getroffene nehmen +15 % Schaden', fx: { add: { mark: 0.15 } } },
      { name: 'Galaxie', cost: 6800, desc: '+3 Sterne, Schaden ×1,8', fx: { add: { 'orbs.n': 3 }, mul: { dmg: 1.8, 'orbs.dmg': 2 } } },
    ] },
  ],
  ability: { id: 'rift', name: 'Realitätsriss', lvl: 8, stage: 1, cd: 60, desc: 'Der stärkste Gegner in Reichweite wird vom Riss verschluckt: gewaltiger Astralschaden.' },
  passives: {
    20: { name: 'Nachtfell', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } },
    40: { name: 'Sternensicht', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    50: { name: 'Herrin der Leere', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Sternenwanderer', skins: [{ name: 'Mondkatze', pal: 'moon' }, { name: 'Sonnenkatze', pal: 'star' }] },
};

// ───────────────────────── KAPPA (Wasser, Rückstoß, Gurkenhandel) ─────────────────────────
CREATURES.kappa = {
  id: 'kappa', name: 'Kappa', role: 'Wasser / Fläche', elements: ['ice', 'earth'],
  color: '#5fc8a0', cost: 500, place: ['ground', 'high', 'water'], model: 'kappa',
  lore: 'Ein Flusskobold mit einer Wasserschale auf dem Kopf. Er verbeugt sich höflich – und dann spült er alles weg. Für eine Gurke tut er fast alles.',
  base: { proj: 'bubble', dmg: 4, rate: 1.1, range: 2.8, speed: 10, aoe: 0.7, dmgType: 'phys', knock: 0.12, 'slow.pct': 0.2, 'slow.dur': 1, water: 0.3 },
  forms: [
    { id: 'kid', stage: 0, lvl: 1, cost: 0, name: 'Kappa-Kind', desc: 'Wirft Wasserblasen: kleine Fläche, Rückstoß, Verlangsamung. Im Wasser +30 % Tempo.' },
    { id: 'river', stage: 1, lvl: 10, cost: 650, name: 'Flusskappa', desc: 'Panzer aus Flusskieseln. Größere Blasen.', fx: { mul: { dmg: 1.35 }, add: { aoe: 0.3, range: 0.2 } } },
    { id: 'falls', stage: 2, lvl: 25, cost: 2500, name: 'Wasserfall-Kappa', desc: 'Trägt einen kleinen Wasserfall auf dem Rücken. Zwei Blasen, sieht Getarnte.', fx: { mul: { dmg: 1.5 }, add: { shots: 1, aoe: 0.2, range: 0.3 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'stream', name: 'Strömung', icon: '🌊', tiers: [
      { name: 'Volle Schale', cost: 200, desc: '+2 Schaden', fx: { add: { dmg: 2 } } },
      { name: 'Wirbelblasen', cost: 480, desc: 'Größere Fläche', fx: { add: { aoe: 0.4 } } },
      { name: 'Sturzbach', cost: 1150, desc: 'Tempo ×1,3, +1 Blase', fx: { mul: { rate: 1.3 }, add: { shots: 1, spread: 0.3 } } },
      { name: 'Hochwasser', cost: 2700, desc: 'Schaden ×2,2', fx: { mul: { dmg: 2.2 } } },
      { name: 'Flussgott', cost: 7000, desc: 'Schaden ×2,4, riesige Blasen', fx: { mul: { dmg: 2.4 }, add: { aoe: 0.8 } } },
    ] },
    { id: 'tide', name: 'Gezeiten', icon: '🌀', tiers: [
      { name: 'Sog', cost: 220, desc: '+15 % Verlangsamung', fx: { add: { 'slow.pct': 0.15 } } },
      { name: 'Brandung', cost: 500, desc: 'Stärkerer Rückstoß', fx: { add: { knock: 0.15 } } },
      { name: 'Strudel', cost: 1200, desc: 'Jede 4. Blase: großer Strudel', fx: { set: { 'every.n': 4, 'every.mul': 3, 'every.aoe': 1.6, 'every.proj': 'bubble', 'every.dmgType': 'phys' } } },
      { name: 'Springflut', cost: 2600, desc: '+20 % Verlangsamung, länger', fx: { add: { 'slow.pct': 0.2, 'slow.dur': 1 } } },
      { name: 'Mahlstrom', cost: 6800, desc: 'Strudel jede 2., ×3 Schaden', fx: { set: { 'every.n': 2 }, mul: { 'every.mul': 3 } } },
    ] },
    { id: 'cucumber', name: 'Gurkenhandel', icon: '🥒', tiers: [
      { name: 'Gurkenbeet', cost: 300, desc: '+30 Münzen je Welle', fx: { add: { income: 30 } } },
      { name: 'Gurkenstand', cost: 700, desc: '+50 Münzen je Welle', fx: { add: { income: 50 } } },
      { name: 'Gurkenmarkt', cost: 1600, desc: '+90 Münzen je Welle', fx: { add: { income: 90 } } },
      { name: 'Gurkenhandelshaus', cost: 3600, desc: '+180 Münzen je Welle', fx: { add: { income: 180 } } },
      { name: 'Gurkenimperium', cost: 8000, desc: '+400 Münzen je Welle', fx: { add: { income: 400 } } },
    ] },
  ],
  ability: { id: 'flood', name: 'Flutwelle', lvl: 8, stage: 1, cd: 45, desc: 'Eine Flutwelle spült alle Gegner in der Nähe zurück und verlangsamt sie stark.' },
  passives: {
    20: { name: 'Flussherz', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } },
    40: { name: 'Weiter Wurf', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    50: { name: 'Flussmeister', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Gurkenfreund', skins: [{ name: 'Mondkappa', pal: 'moon' }, { name: 'Sternenkappa', pal: 'star' }] },
};

// ───────────────────────── KIRIN (Licht, Kettenstrahlen, Segen) ─────────────────────────
CREATURES.kirin = {
  id: 'kirin', name: 'Kirin', role: 'Licht / Kette / Segen', elements: ['light', 'spirit'],
  color: '#ffe27a', cost: 750, place: ['ground', 'high'], model: 'kirin',
  lore: 'Ein Himmelswesen mit Hufen aus Licht. Wo es geht, wächst kein Unkraut – nur Mut. Seine Strahlen springen von Feind zu Feind.',
  base: { atk: 'chain', dmg: 11, rate: 0.9, range: 3.0, dmgType: 'light', 'chain.n': 2, 'chain.range': 2.2 },
  forms: [
    { id: 'foal', stage: 0, lvl: 1, cost: 0, name: 'Kirin-Fohlen', desc: 'Lichtstrahlen springen auf zwei weitere Gegner.' },
    { id: 'kirin', stage: 1, lvl: 10, cost: 800, name: 'Kirin', desc: 'Goldene Mähne und Geweih. Längere Ketten.', fx: { mul: { dmg: 1.35 }, add: { 'chain.n': 1, range: 0.2 } } },
    { id: 'celestial', stage: 2, lvl: 25, cost: 2900, name: 'Himmelskirin', desc: 'Schwebt auf Wolken, Heiligenschein. Sieht Getarnte.', fx: { mul: { dmg: 1.5 }, add: { 'chain.n': 1, range: 0.3 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'beam', name: 'Lichtstrahl', icon: '✨', tiers: [
      { name: 'Heller Strahl', cost: 250, desc: '+4 Schaden', fx: { add: { dmg: 4 } } },
      { name: 'Prisma', cost: 550, desc: 'Kette +2', fx: { add: { 'chain.n': 2 } } },
      { name: 'Strahlenkranz', cost: 1300, desc: 'Tempo ×1,3', fx: { mul: { rate: 1.3 } } },
      { name: 'Sonnenspeer', cost: 2900, desc: 'Schaden ×2, weniger Abfall', fx: { mul: { dmg: 2 }, set: { 'chain.fall': 0.9 } } },
      { name: 'Himmelsurteil', cost: 7400, desc: 'Schaden ×2,4, Kette +3', fx: { mul: { dmg: 2.4 }, add: { 'chain.n': 3 } } },
    ] },
    { id: 'glare', name: 'Heiliger Glanz', icon: '🔆', tiers: [
      { name: 'Blendung', cost: 230, desc: '10 % Chance zu betäuben', fx: { add: { 'stun.ch': 0.1, 'stun.dur': 0.5 } } },
      { name: 'Wahres Licht', cost: 520, desc: 'Sieht Getarnte', fx: { set: { camo: true } } },
      { name: 'Entlarvung', cost: 1200, desc: 'Getroffene nehmen +15 % Schaden', fx: { add: { mark: 0.15 } } },
      { name: 'Gleißen', cost: 2700, desc: '+20 % Krit, Krit ×2,5', fx: { add: { 'crit.ch': 0.2 }, set: { 'crit.mult': 2.5 } } },
      { name: 'Sonnenauge', cost: 7000, desc: '+15 % Verwundbarkeit, Schaden ×1,8', fx: { add: { mark: 0.15 }, mul: { dmg: 1.8 } } },
    ] },
    { id: 'bless', name: 'Segen', icon: '🕊', tiers: [
      { name: 'Gute Omen', cost: 260, desc: 'Aura: +6 % Schaden', fx: { add: { 'support.range': 2.6, 'support.dmg': 0.06 } } },
      { name: 'Glücksbringer', cost: 600, desc: '+2 Leben je Welle', fx: { add: { lifeRegen: 2 } } },
      { name: 'Heiliger Boden', cost: 1400, desc: 'Aura: +8 % Tempo, +10 % Reichweite', fx: { add: { 'support.rate': 0.08, 'support.rng': 0.1 } } },
      { name: 'Himmelsschutz', cost: 3000, desc: 'Aura schützt vor Lähmung, +8 % Schaden', fx: { add: { 'support.dmg': 0.08 }, set: { 'support.protect': true } } },
      { name: 'Göttlicher Segen', cost: 7600, desc: 'Aura +15 % Schaden, +10 % Tempo', fx: { add: { 'support.dmg': 0.15, 'support.rate': 0.1 } } },
    ] },
  ],
  ability: { id: 'radiance', name: 'Himmelsglanz', lvl: 8, stage: 1, cd: 50, desc: 'Kreaturen in der Nähe +40 % Schaden (8 s); Gegner in der Nähe werden verwundbar und vom Licht getroffen.' },
  passives: {
    20: { name: 'Lichthuf', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } },
    40: { name: 'Weiter Glanz', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } },
    50: { name: 'Himmelsbote', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Lichtträger', skins: [{ name: 'Mondkirin', pal: 'moon' }, { name: 'Sternenkirin', pal: 'star' }] },
};

// ───────────────────────── KOMAINU (Bossjäger, Nahkampf) ─────────────────────────
CREATURES.komainu = {
  id: 'komainu', name: 'Komainu', role: 'Bossjäger / Nahkampf', elements: ['earth', 'phys'],
  color: '#e8b04a', cost: 650, place: ['ground', 'high'], model: 'komainu',
  lore: 'Ein steinerner Löwenhund, der seit tausend Jahren vor dem Schrein wacht. Kleine Gegner langweilen ihn. Große Gegner – die beißt er.',
  base: { atk: 'slash', dmg: 21, rate: 0.9, range: 1.5, dmgType: 'phys', bossMul: 1.6, pierceArmor: 0.2 },
  forms: [
    { id: 'pup', stage: 0, lvl: 1, cost: 0, name: 'Komainu-Welpe', desc: 'Kräftige Bisse, +60 % Schaden gegen Bosse und Mini-Bosse.' },
    { id: 'guard', stage: 1, lvl: 10, cost: 700, name: 'Tempelwächter', desc: 'Lockige Steinmähne. Mehr Schaden, durchdringt Panzer.', fx: { mul: { dmg: 1.4 }, add: { pierceArmor: 0.2, range: 0.1 } } },
    { id: 'lion', stage: 2, lvl: 25, cost: 2700, name: 'Steinlöwe', desc: 'Goldene Mähne und Glutaugen. Bossschaden ×2,2.', fx: { mul: { dmg: 1.5, bossMul: 1.35 }, add: { range: 0.1 } } },
  ],
  paths: [
    { id: 'hunter', name: 'Bossjäger', icon: '👑', tiers: [
      { name: 'Scharfe Zähne', cost: 250, desc: '+5 Schaden', fx: { add: { dmg: 5 } } },
      { name: 'Riesenbiss', cost: 600, desc: 'Bossschaden ×1,3', fx: { mul: { bossMul: 1.3 } } },
      { name: 'Panzerbrecher', cost: 1300, desc: 'Durchdringt Panzer, Schaden ×1,3', fx: { add: { pierceArmor: 0.3 }, mul: { dmg: 1.3 } } },
      { name: 'Titanentöter', cost: 3000, desc: 'Bossschaden ×1,6', fx: { mul: { bossMul: 1.6 } } },
      { name: 'Göttlicher Wächter', cost: 7800, desc: 'Schaden ×2,5', fx: { mul: { dmg: 2.5 } } },
    ] },
    { id: 'roar', name: 'Gebrüll', icon: '🦁', tiers: [
      { name: 'Knurren', cost: 220, desc: 'Tempo ×1,15', fx: { mul: { rate: 1.15 } } },
      { name: 'Prankenhieb', cost: 500, desc: 'Trifft auch Nachbarn', fx: { add: { cleave: 1 } } },
      { name: 'Schreckensruf', cost: 1200, desc: '12 % Chance zu betäuben', fx: { add: { 'stun.ch': 0.12, 'stun.dur': 0.7 } } },
      { name: 'Rudelführer', cost: 2600, desc: 'Breiter Bogen, Tempo ×1,3', fx: { add: { cleave: 1 }, mul: { rate: 1.3 } } },
      { name: 'Donnergebrüll', cost: 6800, desc: 'Schaden ×2, längere Betäubung', fx: { mul: { dmg: 2 }, add: { 'stun.dur': 0.5 } } },
    ] },
    { id: 'watch', name: 'Wacht', icon: '⛩', tiers: [
      { name: 'Wachsam', cost: 240, desc: 'Sieht Getarnte', fx: { set: { camo: true } } },
      { name: 'Schreinwacht', cost: 560, desc: 'Aura schützt Nachbarn vor Lähmung', fx: { add: { 'support.range': 2.4 }, set: { 'support.protect': true } } },
      { name: 'Langer Sprung', cost: 1200, desc: '+0,5 Reichweite', fx: { add: { range: 0.5 } } },
      { name: 'Hüterstolz', cost: 2800, desc: 'Aura: +10 % Schaden gegen alles', fx: { add: { 'support.dmg': 0.1 } } },
      { name: 'Ewige Wacht', cost: 7200, desc: 'Aura +15 % Schaden, eigener Schaden ×1,6', fx: { add: { 'support.dmg': 0.15 }, mul: { dmg: 1.6 } } },
    ] },
  ],
  ability: { id: 'guardbite', name: 'Wächterbiss', lvl: 8, stage: 1, cd: 40, desc: 'Ein gewaltiger Biss in den stärksten Gegner in Reichweite – macht ihn 10 s lang verwundbar.' },
  passives: {
    20: { name: 'Steinherz', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } },
    40: { name: 'Sprungkraft', desc: '+0,15 Reichweite', fx: { add: { range: 0.15 } } },
    50: { name: 'Schreinhüter', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } },
  },
  mastery: { title: 'Schreinwächter', skins: [{ name: 'Jadelöwe', pal: 'moon' }, { name: 'Sternenlöwe', pal: 'star' }] },
};

export const CREATURE_IDS = Object.keys(CREATURES);
export const PATH_COLORS = ['#ff7a3d', '#5fd6ff', '#c39bff'];

// ═══════════════════════ v0.55: sechs neue Kreaturen ═══════════════════════
const T5 = (a) => a.map(([name, cost, desc, fx]) => ({ name, cost, desc, fx }));
// ───────── TANUKI (Verwandlung, Blätter, Glück) ─────────
CREATURES.tanuki = {
  id: 'tanuki', name: 'Tanuki', role: 'Täuschung / Gold', elements: ['earth', 'spirit'],
  color: '#c8904a', cost: 450, place: ['ground', 'high'], model: 'tanuki',
  lore: 'Ein runder Marderhund mit einem Blatt auf dem Kopf. Er verwandelt sich in Teekessel, Statuen – und manchmal in Ärger für alle Gegner.',
  base: { proj: 'leaf', dmg: 6.5, rate: 1.2, range: 2.9, speed: 12, dmgType: 'earth', 'stun.ch': 0.04, 'stun.dur': 0.5 },
  forms: [
    { id: 'pup', stage: 0, lvl: 1, cost: 0, name: 'Tanuki-Welpe', desc: 'Wirft Zauberblätter, die manchmal kurz verwirren.' },
    { id: 'trick', stage: 1, lvl: 10, cost: 550, name: 'Gaukler-Tanuki', desc: 'Strohhut und Sake-Flasche. Mehr Blätter.', fx: { mul: { dmg: 1.3 }, add: { shots: 1, spread: 0.25 } } },
    { id: 'kettle', stage: 2, lvl: 25, cost: 2300, name: 'Bunbuku-Meister', desc: 'Halb Teekessel, halb Tanuki. Verwirrt öfter, sieht Getarnte.', fx: { mul: { dmg: 1.5 }, add: { 'stun.ch': 0.06 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'leafstorm', name: 'Blattsturm', icon: '🍃', tiers: T5([
      ['Scharfe Blätter', 200, '+2 Schaden', { add: { dmg: 2 } }], ['Doppelblatt', 450, '+1 Blatt', { add: { shots: 1, spread: 0.2 } }],
      ['Wirbelblätter', 1100, 'Tempo ×1,35', { mul: { rate: 1.35 } }], ['Herbststurm', 2600, 'Schaden ×2,2, +2 Durchschlag', { mul: { dmg: 2.2 }, add: { pierce: 2 } }],
      ['Blätterorkan', 6800, 'Schaden ×2,5, +2 Blätter', { mul: { dmg: 2.5 }, add: { shots: 2 } }]]) },
    { id: 'shift', name: 'Verwandlung', icon: '🎭', tiers: T5([
      ['Trugbild', 220, '+5 % Verwirrung', { add: { 'stun.ch': 0.05 } }], ['Steinstatue', 500, 'Verwirrung länger', { add: { 'stun.dur': 0.4 } }],
      ['Teekessel-Trick', 1200, 'Jedes 5. Blatt: großer Kessel (×4, Fläche)', { set: { 'every.n': 5, 'every.mul': 4, 'every.aoe': 1.4, 'every.proj': 'leaf', 'every.dmgType': 'earth' } }],
      ['Hundert Gesichter', 2700, '+10 % Verwirrung, Getroffene +15 % Schaden', { add: { 'stun.ch': 0.1, mark: 0.15 } }],
      ['Großer Gestaltwandler', 7000, 'Kessel jedes 2. Blatt, ×3', { set: { 'every.n': 2 }, mul: { 'every.mul': 3 } }]]) },
    { id: 'belly', name: 'Glücksbauch', icon: '🍶', tiers: T5([
      ['Glücksblatt', 300, 'Besiegte in Reichweite: +3 Münzen', { add: { lucky: 3 } }], ['Sake-Stand', 700, '+50 Münzen je Welle', { add: { income: 50 } }],
      ['Goldener Bauch', 1600, 'Besiegte +6 Münzen', { add: { lucky: 6 } }], ['Teehaus', 3500, '+200 Münzen je Welle', { add: { income: 200 } }],
      ['Tanuki-Fürst', 8000, '+400 je Welle, Besiegte +10', { add: { income: 400, lucky: 10 } }]]) },
  ],
  ability: { id: 'transform', name: 'Große Verwandlung', lvl: 8, stage: 1, cd: 45, desc: 'Gegner in der Nähe werden zu Teekesseln: schwerer Schaden, 2,5 s erstarrt, je +8 Münzen.' },
  passives: { 20: { name: 'Glückspilz', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: 'Weiter Wurf', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } }, 50: { name: 'Meister der Masken', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } },
  mastery: { title: 'Teekessel', skins: [{ name: 'Mondtanuki', pal: 'moon' }, { name: 'Sternentanuki', pal: 'star' }] },
};
// ───────── SCHNEEHASE (Eis-Scharfschütze) ─────────
CREATURES.usagi = {
  id: 'usagi', name: 'Schneehase', role: 'Eis / Scharfschütze', elements: ['ice', 'light'],
  color: '#bfe8ff', cost: 600, place: ['ground', 'high'], model: 'usagi',
  lore: 'Der Mondhase stieg herab, um Eiszapfen zu stampfen. Er zielt mit langen Ohren – und trifft auf eine halbe Karte.',
  base: { proj: 'icicle', dmg: 22, rate: 0.5, range: 5.0, speed: 26, dmgType: 'ice', camo: true, 'slow.pct': 0.25, 'slow.dur': 1.5, 'crit.ch': 0.1, 'crit.mult': 2 },
  forms: [
    { id: 'kit', stage: 0, lvl: 1, cost: 0, name: 'Schneehäschen', desc: 'Sehr weite Reichweite, starke Eiszapfen, verlangsamt.' },
    { id: 'frost', stage: 1, lvl: 10, cost: 700, name: 'Frosthase', desc: 'Eisrüstung und Mondschärpe. Schneller.', fx: { mul: { dmg: 1.3, rate: 1.15 } } },
    { id: 'moon', stage: 2, lvl: 25, cost: 2800, name: 'Mondhase', desc: 'Leuchtender Mondhase mit Mörserkeule. Eiszapfen durchbohren.', fx: { mul: { dmg: 1.6 }, add: { pierce: 2, range: 0.4 } } },
  ],
  paths: [
    { id: 'snipe', name: 'Eiszapfen', icon: '🧊', tiers: T5([
      ['Spitze Zapfen', 220, '+8 Schaden', { add: { dmg: 8 } }], ['Kristallkern', 520, '+10 % Krit', { add: { 'crit.ch': 0.1 } }],
      ['Gletscherlanze', 1300, 'Schaden ×1,8, bricht Panzer', { mul: { dmg: 1.8 }, add: { pierceArmor: 0.5 } }], ['Kältetod', 3000, 'Krit ×2', { add: { 'crit.mult': 2 } }],
      ['Mondspeer', 7500, 'Schaden ×3, Bosse ×1,5', { mul: { dmg: 3, bossMul: 1.5 } }]]) },
    { id: 'blizzard', name: 'Schneesturm', icon: '❄', tiers: T5([
      ['Frostbiss', 200, '+15 % Verlangsamung', { add: { 'slow.pct': 0.15 } }], ['Schneegestöber', 480, 'Zapfen zersplittern (Fläche)', { add: { aoe: 0.6 } }],
      ['Frostnova', 1150, 'Jeder 3. Zapfen friert ein', { add: { 'stun.ch': 0.33, 'stun.dur': 0.8 } }], ['Ewiges Eis', 2700, 'Fläche +0,5, Verlangsamung länger', { add: { aoe: 0.5, 'slow.dur': 1.5 } }],
      ['Mondwinter', 7000, 'Schaden ×2,2, Einfrieren länger', { mul: { dmg: 2.2 }, add: { 'stun.dur': 0.6 } }]]) },
    { id: 'hop', name: 'Mondsprung', icon: '🌙', tiers: T5([
      ['Leichte Pfoten', 250, 'Tempo ×1,2', { mul: { rate: 1.2 } }], ['Doppelsprung', 600, '+1 Zapfen', { add: { shots: 1, spread: 0.1 } }],
      ['Mondlicht', 1400, 'Kreaturen in der Nähe +10 % Reichweite', { add: { 'support.range': 2.2, 'support.rng': 0.1 } }], ['Hasenrudel', 3200, 'Tempo ×1,5', { mul: { rate: 1.5 } }],
      ['Mondgott', 7600, '+2 Zapfen, Schaden ×1,8', { add: { shots: 2 }, mul: { dmg: 1.8 } }]]) },
  ],
  ability: { id: 'moonfall', name: 'Mondsturz', lvl: 8, stage: 1, cd: 50, desc: 'Ein Eismond stürzt auf den stärksten Gegner: riesiger Schaden und alle Gegner ringsum frieren 3 s ein.' },
  passives: { 20: { name: 'Kalte Ruhe', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: 'Lange Ohren', desc: '+0,3 Reichweite', fx: { add: { range: 0.3 } } }, 50: { name: 'Mondmeister', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } },
  mastery: { title: 'Mondläufer', skins: [{ name: 'Nachthase', pal: 'moon' }, { name: 'Sternenhase', pal: 'star' }] },
};
// ───────── KODAMA (Baumgeist, Unterstützung, Wurzeln) ─────────
CREATURES.kodama = {
  id: 'kodama', name: 'Kodama', role: 'Natur / Unterstützung', elements: ['earth', 'light'],
  color: '#b8f0a0', cost: 500, place: ['ground'], model: 'kodama',
  lore: 'Ein kleiner Baumgeist mit klapperndem Kopf. Wo er steht, wächst Moos auf den Steinen – und die Kreaturen ringsum werden stärker.',
  base: { atk: 'pulse', dmg: 5, rate: 0.6, range: 1.9, dmgType: 'earth', flying: false, camo: true, 'slow.pct': 0.3, 'slow.dur': 1.2, 'support.range': 2.4, 'support.dmg': 0.06, 'support.rate': 0.04 },
  forms: [
    { id: 'sprout', stage: 0, lvl: 1, cost: 0, name: 'Kodama-Sprössling', desc: 'Wurzelstöße verlangsamen; Kreaturen in der Nähe +6 % Schaden.' },
    { id: 'tree', stage: 1, lvl: 10, cost: 550, name: 'Waldkodama', desc: 'Moosmantel und Blätterkrone. Stärkere Aura.', fx: { add: { 'support.dmg': 0.04, 'support.rate': 0.03, range: 0.2 } } },
    { id: 'elder', stage: 2, lvl: 25, cost: 2400, name: 'Uralter Hüter', desc: 'Ein wandelnder Baum. Heilt am Wellenende Leben.', fx: { mul: { dmg: 1.8 }, add: { lifeRegen: 2, 'support.range': 0.4 } } },
  ],
  paths: [
    { id: 'roots', name: 'Wurzelgriff', icon: '🌿', tiers: T5([
      ['Dornwurzeln', 200, '+3 Schaden', { add: { dmg: 3 } }], ['Würgranken', 480, '+15 % Verlangsamung', { add: { 'slow.pct': 0.15 } }],
      ['Festwurzeln', 1150, '15 % Chance auf Festhalten', { add: { 'stun.ch': 0.15, 'stun.dur': 1 } }], ['Erdbeben', 2700, 'Schaden ×2,5, Reichweite +0,4', { mul: { dmg: 2.5 }, add: { range: 0.4 } }],
      ['Weltenwurzel', 7000, 'Schaden ×3, Festhalten länger', { mul: { dmg: 3 }, add: { 'stun.dur': 0.8 } }]]) },
    { id: 'grove', name: 'Hain', icon: '🌳', tiers: T5([
      ['Schattenspender', 250, 'Aura +4 % Schaden', { add: { 'support.dmg': 0.04 } }], ['Lichtung', 550, 'Aura größer', { add: { 'support.range': 0.5 } }],
      ['Waldlied', 1300, 'Aura +6 % Tempo', { add: { 'support.rate': 0.06 } }], ['Heiliger Hain', 3000, 'Aura +8 % Schaden, schützt vor Störung', { add: { 'support.dmg': 0.08 }, set: { 'support.protect': true } } ],
      ['Weltenbaum', 7200, 'Aura +12 % Schaden, +8 % Tempo', { add: { 'support.dmg': 0.12, 'support.rate': 0.08 } }]]) },
    { id: 'bloom', name: 'Blüte', icon: '🌸', tiers: T5([
      ['Heilmoos', 300, '+1 Leben je Welle', { add: { lifeRegen: 1 } }], ['Blütenregen', 700, '+40 Münzen je Welle', { add: { income: 40 } }],
      ['Lebensquelle', 1600, '+2 Leben je Welle', { add: { lifeRegen: 2 } }], ['Obstgarten', 3500, '+180 Münzen je Welle', { add: { income: 180 } }],
      ['Ewiger Frühling', 7800, '+4 Leben, +350 Münzen je Welle', { add: { lifeRegen: 4, income: 350 } }]]) },
  ],
  ability: { id: 'grovefx', name: 'Wurzelfalle', lvl: 8, stage: 1, cd: 45, desc: 'Wurzeln packen alle Gegner in der Nähe (3 s, Bosse kürzer); Kreaturen ringsum 10 s +30 % Tempo.' },
  passives: { 20: { name: 'Tiefe Wurzeln', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: 'Breite Krone', desc: '+0,3 Aura-Reichweite', fx: { add: { 'support.range': 0.3 } } }, 50: { name: 'Hainhüter', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } },
  mastery: { title: 'Waldgeist', skins: [{ name: 'Mondkodama', pal: 'moon' }, { name: 'Sternenkodama', pal: 'star' }] },
};
// ───────── KOI (Wasser, Durchschlag, wird zum Drachen) ─────────
CREATURES.koi = {
  id: 'koi', name: 'Koi', role: 'Wasser / Durchschlag', elements: ['ice', 'light'],
  color: '#ff8a4a', cost: 550, place: ['ground', 'water'], model: 'koi',
  lore: 'Ein goldroter Karpfen, der den Wasserfall hinaufschwimmen will. Wer es schafft, wird zum Drachen – sagt man.',
  base: { proj: 'bubble', dmg: 7, rate: 1.0, range: 3.0, speed: 16, pierce: 3, dmgType: 'ice', water: 0.4, knock: 0.08 },
  forms: [
    { id: 'fry', stage: 0, lvl: 1, cost: 0, name: 'Koi', desc: 'Schießt Wasserstrahlen, die 3 Gegner durchbohren. Im Wasser +40 % Tempo.' },
    { id: 'gold', stage: 1, lvl: 10, cost: 600, name: 'Goldkoi', desc: 'Goldene Schuppen, längere Flossen.', fx: { mul: { dmg: 1.35 }, add: { pierce: 2 } } },
    { id: 'dragon', stage: 2, lvl: 25, cost: 2700, name: 'Koi-Drache', desc: 'Hat den Wasserfall bezwungen: Drachenkopf, Schnurrhaare, schwebt.', fx: { mul: { dmg: 1.7 }, add: { pierce: 3, range: 0.3 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'jet', name: 'Wasserstrahl', icon: '💧', tiers: T5([
      ['Starker Strahl', 200, '+3 Schaden', { add: { dmg: 3 } }], ['Druckstrahl', 480, '+3 Durchschlag', { add: { pierce: 3 } }],
      ['Doppelstrahl', 1150, '+1 Strahl', { add: { shots: 1, spread: 0.15 } }], ['Hochdruck', 2700, 'Schaden ×2,3', { mul: { dmg: 2.3 } }],
      ['Drachenstrahl', 7000, 'Schaden ×2,6, Durchschlag +6', { mul: { dmg: 2.6 }, add: { pierce: 6 } }]]) },
    { id: 'falls', name: 'Wasserfall', icon: '🌊', tiers: T5([
      ['Strömung', 220, 'Stärkerer Rückstoß', { add: { knock: 0.12 } }], ['Wirbel', 500, '+20 % Verlangsamung', { add: { 'slow.pct': 0.2, 'slow.dur': 1 } }],
      ['Kaskade', 1200, 'Jeder 4. Strahl: Welle (×3, Fläche)', { set: { 'every.n': 4, 'every.mul': 3, 'every.aoe': 1.5, 'every.proj': 'bubble', 'every.dmgType': 'ice' } }],
      ['Sturzflut', 2700, 'Stärkerer Rückstoß, Verlangsamung länger', { add: { knock: 0.15, 'slow.dur': 1 } }], ['Drachentor', 6900, 'Welle jeder 2. Strahl, ×3', { set: { 'every.n': 2 }, mul: { 'every.mul': 3 } }]]) },
    { id: 'scale', name: 'Goldschuppe', icon: '✨', tiers: T5([
      ['Glanz', 260, '+10 % Krit', { add: { 'crit.ch': 0.1 } }], ['Spiegelschuppe', 600, 'Tempo ×1,25', { mul: { rate: 1.25 } }],
      ['Sonnenglanz', 1400, 'Krit ×2,5', { set: { 'crit.mult': 2.5 }, add: { 'crit.ch': 0.05 } }], ['Glückskoi', 3200, 'Besiegte in Reichweite +5 Münzen', { add: { lucky: 5 } }],
      ['Himmelskoi', 7400, 'Schaden ×2, Tempo ×1,3', { mul: { dmg: 2, rate: 1.3 } }]]) },
  ],
  ability: { id: 'dragongate', name: 'Drachentor', lvl: 8, stage: 1, cd: 55, desc: 'Ein Wasserdrache schießt den ganzen Pfad entlang: trifft jeden Gegner und spült ihn zurück.' },
  passives: { 20: { name: 'Strömungsgefühl', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: 'Weite Wellen', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } }, 50: { name: 'Teichmeister', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } },
  mastery: { title: 'Wasserfallbezwinger', skins: [{ name: 'Mondkoi', pal: 'moon' }, { name: 'Sternenkoi', pal: 'star' }] },
};
// ───────── HOTARU (Glühwürmchen-Schwarm, Licht, Enttarnen) ─────────
CREATURES.hotaru = {
  id: 'hotaru', name: 'Hotaru', role: 'Licht / Schwarm', elements: ['light', 'spirit'],
  color: '#e8ff6a', cost: 400, place: ['ground', 'high', 'water'], model: 'hotaru',
  lore: 'Ein Schwarm Glühwürmchen um eine Papierlaterne. Allein ist jedes winzig – zusammen erleuchten sie die Nacht und jedes Versteck.',
  base: { proj: 'firefly', dmg: 2.1, rate: 4.0, range: 2.7, speed: 12, dmgType: 'light', camo: true, homing: true, mark: 0.05 },
  forms: [
    { id: 'swarm', stage: 0, lvl: 1, cost: 0, name: 'Glühschwarm', desc: 'Sehr schnelle Lichtfunken, sieht Getarnte, Getroffene nehmen +5 % Schaden.' },
    { id: 'lantern', stage: 1, lvl: 10, cost: 500, name: 'Laternenschwarm', desc: 'Größere Laterne, mehr Glühwürmchen.', fx: { mul: { dmg: 1.3 }, add: { shots: 1, spread: 0.3 } } },
    { id: 'aurora', stage: 2, lvl: 25, cost: 2200, name: 'Nordlichtschwarm', desc: 'Ein leuchtender Wirbel in allen Farben.', fx: { mul: { dmg: 1.6, rate: 1.2 }, add: { mark: 0.05 } } },
  ],
  paths: [
    { id: 'spark', name: 'Funkenflug', icon: '✨', tiers: T5([
      ['Heller Funke', 180, '+1 Schaden', { add: { dmg: 1 } }], ['Schwarmflug', 420, 'Tempo ×1,3', { mul: { rate: 1.3 } }],
      ['Doppelschwarm', 1000, '+1 Funke', { add: { shots: 1 } }], ['Glutfunken', 2400, 'Schaden ×2,4, Brand', { mul: { dmg: 2.4 }, add: { 'burn.dps': 3, 'burn.dur': 2 } }],
      ['Sternenschwarm', 6500, 'Schaden ×2,5, +2 Funken', { mul: { dmg: 2.5 }, add: { shots: 2 } }]]) },
    { id: 'reveal', name: 'Laterne', icon: '🏮', tiers: T5([
      ['Leuchten', 220, 'Getroffene +5 % Schaden', { add: { mark: 0.05 } }], ['Weites Licht', 480, '+0,4 Reichweite', { add: { range: 0.4 } }],
      ['Blendlicht', 1100, '15 % Blendung (kurz betäubt)', { add: { 'stun.ch': 0.15, 'stun.dur': 0.4 } }], ['Wahrlicht', 2600, 'Getroffene +10 % Schaden, Kreaturen in der Nähe sehen Getarnte', { add: { mark: 0.1, 'support.range': 2.2 }, set: { 'support.camo': true } }],
      ['Sonnenlaterne', 6800, 'Getroffene +15 % Schaden, Blendung länger', { add: { mark: 0.15, 'stun.dur': 0.4 } }]]) },
    { id: 'dance', name: 'Lichttanz', icon: '💫', tiers: T5([
      ['Kreiseltanz', 250, '+1 Lichtkugel umkreist den Schwarm', { add: { 'orbs.n': 1, 'orbs.dmg': 3, 'orbs.r': 0.8 } }], ['Lichterkette', 600, '+1 Lichtkugel', { add: { 'orbs.n': 1, 'orbs.dmg': 2 } }],
      ['Leuchtfeuer', 1350, 'Kugeln ×2 Schaden', { mul: { 'orbs.dmg': 2 } }], ['Sternenreigen', 3100, '+2 Lichtkugeln', { add: { 'orbs.n': 2 } }],
      ['Galaxie', 7200, 'Kugeln ×3 Schaden, Schaden ×1,5', { mul: { 'orbs.dmg': 3, dmg: 1.5 } }]]) },
  ],
  ability: { id: 'lanternfx', name: 'Laternenflut', lvl: 8, stage: 1, cd: 40, desc: 'Tausend Glühwürmchen: alle Gegner der Karte werden enttarnt, geblendet (verlangsamt) und nehmen 8 s +25 % Schaden.' },
  passives: { 20: { name: 'Helle Nacht', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: 'Weiter Schein', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } }, 50: { name: 'Lichtmeister', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } },
  mastery: { title: 'Laternenträger', skins: [{ name: 'Mondschwarm', pal: 'moon' }, { name: 'Sternenschwarm', pal: 'star' }] },
};
// ───────── JORŌGUMO (Spinne, Netze, Gift) ─────────
CREATURES.kumo = {
  id: 'kumo', name: 'Jorōgumo', role: 'Schatten / Netz / Gift', elements: ['shadow', 'earth'],
  color: '#8a4aff', cost: 550, place: ['ground', 'high'], model: 'kumo',
  lore: 'Eine Spinnenfrau aus alten Geschichten, die ihre Fäden über ganze Täler spannt. Wer sich verfängt, wird langsam – sehr langsam.',
  base: { proj: 'silk', dmg: 4, rate: 1.2, range: 3.0, speed: 13, dmgType: 'shadow', poison: true, 'burn.dps': 2.5, 'burn.dur': 3, 'slow.pct': 0.3, 'slow.dur': 1.5 },
  forms: [
    { id: 'spiderling', stage: 0, lvl: 1, cost: 0, name: 'Spinnling', desc: 'Klebrige Giftfäden: stark verlangsamen und vergiften.' },
    { id: 'weaver', stage: 1, lvl: 10, cost: 600, name: 'Netzweberin', desc: 'Goldgestreifte Beine, ein Netz im Rücken.', fx: { mul: { dmg: 1.3 }, add: { 'burn.dps': 2, aoe: 0.4 } } },
    { id: 'queen', stage: 2, lvl: 25, cost: 2600, name: 'Jorōgumo-Königin', desc: 'Königin der Fäden. Netze fangen ganze Gruppen, sieht Getarnte.', fx: { mul: { dmg: 1.6 }, add: { aoe: 0.3, 'slow.pct': 0.1 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'web', name: 'Netz', icon: '🕸', tiers: T5([
      ['Klebfaden', 200, '+10 % Verlangsamung', { add: { 'slow.pct': 0.1 } }], ['Weites Netz', 480, 'Fläche +0,5', { add: { aoe: 0.5 } }],
      ['Fangnetz', 1150, '12 % Chance zu fesseln', { add: { 'stun.ch': 0.12, 'stun.dur': 1 } }], ['Stahlseide', 2700, 'Verlangsamung länger, Fesseln länger', { add: { 'slow.dur': 1.5, 'stun.dur': 0.6 } }],
      ['Weltennetz', 7000, 'Fläche +0,8, Schaden ×2', { add: { aoe: 0.8 }, mul: { dmg: 2 } }]]) },
    { id: 'venom', name: 'Gift', icon: '☠', tiers: T5([
      ['Giftzahn', 220, '+3 Gift/s', { add: { 'burn.dps': 3 } }], ['Lähmgift', 500, 'Gift länger', { add: { 'burn.dur': 2 } }],
      ['Nervengift', 1200, 'Gift ×2', { mul: { 'burn.dps': 2 } }], ['Schwarzer Biss', 2800, 'Gift ×2,2, Schaden ×1,8', { mul: { 'burn.dps': 2.2, dmg: 1.8 } }],
      ['Todesfaden', 7200, 'Gift ×3', { mul: { 'burn.dps': 3 } }]]) },
    { id: 'brood', name: 'Brut', icon: '🥚', tiers: T5([
      ['Spinnlinge', 260, 'Tempo ×1,2', { mul: { rate: 1.2 } }], ['Eiersack', 600, '+1 Faden', { add: { shots: 1, spread: 0.25 } }],
      ['Krabbelflut', 1400, 'Tempo ×1,4', { mul: { rate: 1.4 } }], ['Brutmutter', 3200, '+2 Fäden', { add: { shots: 2 } }],
      ['Spinnenkönigin', 7500, 'Schaden ×2,5, Tempo ×1,3', { mul: { dmg: 2.5, rate: 1.3 } }]]) },
  ],
  ability: { id: 'webfx', name: 'Netzfalle', lvl: 8, stage: 1, cd: 45, desc: 'Ein riesiges Netz fesselt alle Gegner in der Nähe 3 s (Bosse 1 s) und vergiftet sie stark.' },
  passives: { 20: { name: 'Feine Fäden', desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: 'Lange Beine', desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } }, 50: { name: 'Fadenmeisterin', desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } },
  mastery: { title: 'Netzweberin', skins: [{ name: 'Mondspinne', pal: 'moon' }, { name: 'Sternenspinne', pal: 'star' }] },
};

// ═══════════════════════ v0.61: sechs weitere Kreaturen ═══════════════════════
const PV = (a, b, c) => ({ 20: { name: a, desc: '+10 % Schaden', fx: { mul: { dmg: 1.1 } } }, 40: { name: b, desc: '+0,2 Reichweite', fx: { add: { range: 0.2 } } }, 50: { name: c, desc: 'Meister: +10 % Schaden', fx: { mul: { dmg: 1.1 } } } });
// ───────── KAMAITACHI (Sichelwiesel: sehr schneller Nahkampf, Krits) ─────────
CREATURES.itachi = {
  id: 'itachi', name: 'Kamaitachi', role: 'Wind / schneller Nahkampf', elements: ['phys', 'spirit'],
  color: '#bfe8d8', cost: 500, place: ['ground', 'high'], model: 'itachi',
  lore: 'Ein Wiesel, das auf dem Wirbelwind reitet. Man spürt nur einen Luftzug – und merkt erst später, dass man geschnitten wurde.',
  base: { atk: 'slash', dmg: 4.5, rate: 2.6, range: 1.5, dmgType: 'phys', cleave: 1, 'crit.ch': 0.15, flying: true },
  forms: [
    { id: 'kit', stage: 0, lvl: 1, cost: 0, name: 'Sichelwiesel', desc: 'Sehr schnelle Sichelhiebe, 15 % kritische Treffer.' },
    { id: 'gale', stage: 1, lvl: 10, cost: 550, name: 'Sturmwiesel', desc: 'Zwei Sichelschwänze, Halstuch im Wind.', fx: { mul: { dmg: 1.35 }, add: { cleave: 1, range: 0.15 } } },
    { id: 'trio', stage: 2, lvl: 25, cost: 2500, name: 'Kamaitachi-Trio', desc: 'Drei Wiesel in einem Wirbel: stoßen, schneiden, heilen. Sieht Getarnte.', fx: { mul: { dmg: 1.6, rate: 1.2 }, add: { 'crit.ch': 0.1 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'sickle', name: 'Sichel', icon: '🌙', tiers: T5([
      ['Scharfe Sichel', 190, '+2 Schaden', { add: { dmg: 2 } }], ['Doppelschnitt', 450, 'Tempo ×1,25', { mul: { rate: 1.25 } }],
      ['Blutmond', 1100, '+15 % Krit, Krit ×2,5', { add: { 'crit.ch': 0.15 }, set: { 'crit.mult': 2.5 } }], ['Windsense', 2600, 'Schaden ×2,3', { mul: { dmg: 2.3 } }],
      ['Tausend Schnitte', 6900, 'Schaden ×2,4, Tempo ×1,4', { mul: { dmg: 2.4, rate: 1.4 } }]]) },
    { id: 'gust', name: 'Wirbelwind', icon: '🌀', tiers: T5([
      ['Luftzug', 210, '+0,3 Reichweite', { add: { range: 0.3 } }], ['Windstoß', 480, 'Hiebe stoßen zurück', { add: { knock: 0.15 } }],
      ['Wirbel', 1150, 'Trifft 2 Gegner mehr', { add: { cleave: 2 } }], ['Sturmtanz', 2700, 'Verlangsamt 25 %, +0,3 Reichweite', { add: { 'slow.pct': 0.25, 'slow.dur': 1, range: 0.3 } }],
      ['Taifunsichel', 7000, 'Trifft 3 Gegner mehr, Schaden ×2', { add: { cleave: 3 }, mul: { dmg: 2 } }]]) },
    { id: 'salve', name: 'Heilsalbe', icon: '🍃', tiers: T5([
      ['Wachsam', 240, 'Sieht Getarnte', { set: { camo: true } }], ['Panzerschnitt', 560, 'Durchdringt 40 % Panzer', { add: { pierceArmor: 0.4 } }],
      ['Wundsalbe', 1300, '+1 Leben je Welle', { add: { lifeRegen: 1 } }], ['Schwachstelle', 3000, 'Getroffene +12 % Schaden', { add: { mark: 0.12 } }],
      ['Drei Brüder', 7200, 'Schaden ×1,8, +2 Leben je Welle, Bosse ×1,5', { mul: { dmg: 1.8, bossMul: 1.5 }, add: { lifeRegen: 2 } }]]) },
  ],
  ability: { id: 'sickles', name: 'Sichelsturm', lvl: 8, stage: 1, cd: 35, desc: 'Ein Wirbel aus Sicheln: jeder Gegner in der Nähe wird dreimal geschnitten (Panzer zählt nicht).' },
  passives: PV('Scharfer Wind', 'Langer Sprung', 'Windmeister'),
  mastery: { title: 'Sichelwind', skins: [{ name: 'Mondwiesel', pal: 'moon' }, { name: 'Sternenwiesel', pal: 'star' }] },
};
// ───────── AKABEKO (rote Glückskuh: Feueratem-Kegel, Rückstoß) ─────────
CREATURES.akabeko = {
  id: 'akabeko', name: 'Akabeko', role: 'Feuer / Kegel / Rückstoß', elements: ['fire', 'earth'],
  color: '#e8463a', cost: 600, place: ['ground'], model: 'akabeko',
  lore: 'Die rote Kuh mit dem Wackelkopf beschützte einst ein ganzes Dorf vor der Seuche. Wer sie reizt, bekommt heißen Dampf ins Gesicht.',
  base: { atk: 'breath', dmg: 4.5, rate: 1.7, range: 2.0, dmgType: 'fire', cone: 0.9, 'burn.dps': 2, 'burn.dur': 2, knock: 0.2, flying: false },
  forms: [
    { id: 'calf', stage: 0, lvl: 1, cost: 0, name: 'Rotkalb', desc: 'Schnaubt heißen Dampf in einem breiten Kegel: Brand und Rückstoß. Trifft keine Flieger.' },
    { id: 'bull', stage: 1, lvl: 10, cost: 650, name: 'Akabeko', desc: 'Goldene Hörner, Glücksmuster auf dem Fell.', fx: { mul: { dmg: 1.35 }, add: { 'burn.dps': 2, range: 0.2 } } },
    { id: 'gozu', stage: 2, lvl: 25, cost: 2800, name: 'Gozu-Stier', desc: 'Ein Stier mit Flammenmähne und Schmuckdecke. Der Dampf trifft jetzt auch Flieger.', fx: { mul: { dmg: 1.7 }, add: { cone: 0.2, range: 0.2 }, set: { flying: true } } },
  ],
  paths: [
    { id: 'steam', name: 'Glutdampf', icon: '♨', tiers: T5([
      ['Heißer Dampf', 220, '+2 Schaden', { add: { dmg: 2 } }], ['Zunder', 500, '+3 Brand/s', { add: { 'burn.dps': 3 } }],
      ['Dauerdampf', 1200, 'Tempo ×1,4', { mul: { rate: 1.4 } }], ['Glutatem', 2800, 'Schaden ×2,2, Brand ×2', { mul: { dmg: 2.2, 'burn.dps': 2 } }],
      ['Vulkanschnauben', 7200, 'Schaden ×2,5, Brand ×2', { mul: { dmg: 2.5, 'burn.dps': 2 } }]]) },
    { id: 'horn', name: 'Hornstoß', icon: '🐂', tiers: T5([
      ['Harte Hörner', 230, 'Stärkerer Rückstoß', { add: { knock: 0.15 } }], ['Breite Schultern', 520, 'Kegel breiter', { add: { cone: 0.25 } }],
      ['Stampfen', 1250, '12 % Betäubung', { add: { 'stun.ch': 0.12, 'stun.dur': 0.7 } }], ['Rammbock', 2900, 'Bosse ×1,6, Panzerbrechen 40 %', { mul: { bossMul: 1.6 }, add: { pierceArmor: 0.4 } }],
      ['Erdstier', 7300, 'Schaden ×2,2, längere Betäubung', { mul: { dmg: 2.2 }, add: { 'stun.dur': 0.6 } }]]) },
    { id: 'charm', name: 'Glücksbringer', icon: '🧧', tiers: T5([
      ['Wackelkopf', 250, '+0,3 Reichweite', { add: { range: 0.3 } }], ['Dorfwächter', 580, 'Aura: Nachbarn vor Lähmung geschützt', { add: { 'support.range': 2.4 }, set: { 'support.protect': true } }],
      ['Schutzzauber', 1350, '+1 Leben je Welle', { add: { lifeRegen: 1 } }], ['Glückskuh', 3100, 'Aura: +10 % Schaden', { add: { 'support.dmg': 0.1 } }],
      ['Heilige Kuh', 7400, 'Aura +12 % Schaden, +2 Leben je Welle, Schaden ×1,5', { add: { 'support.dmg': 0.12, lifeRegen: 2 }, mul: { dmg: 1.5 } }]]) },
  ],
  ability: { id: 'charge', name: 'Feuerstampede', lvl: 8, stage: 1, cd: 45, desc: 'Akabeko stürmt los: alle Gegner in der Nähe nehmen schweren Schaden, brennen und werden weit zurückgeschleudert.' },
  passives: PV('Dicke Haut', 'Weiter Dampf', 'Dorfheilige'),
  mastery: { title: 'Dorfbeschützer', skins: [{ name: 'Mondstier', pal: 'moon' }, { name: 'Sternenstier', pal: 'star' }] },
};
// ───────── DARUMA (Stehauf-Artillerie: große Reichweite, Flächenschaden) ─────────
CREATURES.daruma = {
  id: 'daruma', name: 'Daruma', role: 'Artillerie / Fläche', elements: ['fire', 'phys'],
  color: '#d8342c', cost: 700, place: ['ground', 'high'], model: 'daruma',
  lore: 'Siebenmal fallen, achtmal aufstehen. Wer dem Daruma einen Wunsch anvertraut, bekommt ihn – als Kanonenkugel zurück.',
  base: { proj: 'bomb', dmg: 15, rate: 0.5, range: 4.4, speed: 10, aoe: 1.0, dmgType: 'fire', flying: false, homing: true },
  forms: [
    { id: 'small', stage: 0, lvl: 1, cost: 0, name: 'Daruma', desc: 'Schleudert Glutkugeln sehr weit; großer Flächenschaden, aber langsam. Trifft keine Flieger.' },
    { id: 'wish', stage: 1, lvl: 10, cost: 750, name: 'Wunsch-Daruma', desc: 'Ein Auge ist ausgemalt: Der Wunsch ist ausgesprochen. Goldene Zeichen.', fx: { mul: { dmg: 1.4 }, add: { aoe: 0.2, range: 0.3 } } },
    { id: 'great', stage: 2, lvl: 25, cost: 3200, name: 'Großer Daruma', desc: 'Beide Augen offen, Rauchfahnen aus den Brauen. Riesige Einschläge.', fx: { mul: { dmg: 1.8 }, add: { aoe: 0.3, range: 0.3 } } },
  ],
  paths: [
    { id: 'shell', name: 'Glutkugel', icon: '💣', tiers: T5([
      ['Schwere Kugel', 260, '+6 Schaden', { add: { dmg: 6 } }], ['Großer Knall', 600, 'Fläche +0,3', { add: { aoe: 0.3 } }],
      ['Brandsatz', 1400, 'Brand 6/s', { add: { 'burn.dps': 6, 'burn.dur': 3 } }], ['Donnerkugel', 3200, 'Schaden ×2,4', { mul: { dmg: 2.4 } }],
      ['Weltenkugel', 7800, 'Schaden ×2,6, Fläche +0,5', { mul: { dmg: 2.6 }, add: { aoe: 0.5 } }]]) },
    { id: 'drum', name: 'Schnellfeuer', icon: '🥁', tiers: T5([
      ['Flinke Hände', 240, 'Tempo ×1,25', { mul: { rate: 1.25 } }], ['Weitwurf', 540, '+0,6 Reichweite', { add: { range: 0.6 } }],
      ['Doppelwurf', 1300, '+1 Kugel', { add: { shots: 1, spread: 0.35 } }], ['Trommelfeuer', 3000, 'Tempo ×1,5', { mul: { rate: 1.5 } }],
      ['Kugelhagel', 7400, '+2 Kugeln, Schaden ×1,6', { add: { shots: 2 }, mul: { dmg: 1.6 } }]]) },
    { id: 'stand', name: 'Stehauf', icon: '👁', tiers: T5([
      ['Erschütterung', 260, '10 % Betäubung', { add: { 'stun.ch': 0.1, 'stun.dur': 0.6 } }], ['Offenes Auge', 600, 'Sieht Getarnte, trifft Flieger', { set: { camo: true, flying: true } }],
      ['Mörserkopf', 1450, 'Zusätzlicher Mörser auf den stärksten Gegner', { set: { 'mortar.dmg': 40, 'mortar.rate': 0.3, 'mortar.aoe': 1.2, 'mortar.range': 6 } }], ['Panzerknacker', 3300, 'Bosse ×1,7, Panzerbrechen 50 %', { mul: { bossMul: 1.7 }, add: { pierceArmor: 0.5 } }],
      ['Achtmal aufstehen', 7600, 'Mörser ×3, längere Betäubung', { mul: { 'mortar.dmg': 3 }, add: { 'stun.dur': 0.6, 'mortar.stun': 1 } }]]) },
  ],
  ability: { id: 'sevenfalls', name: 'Siebenmal fallen', lvl: 8, stage: 1, cd: 50, desc: 'Sieben riesige Glutkugeln stürzen auf die sieben stärksten Gegner der Karte.' },
  passives: PV('Fester Stand', 'Weiter Wurf', 'Wunschmeister'),
  mastery: { title: 'Stehaufmann', skins: [{ name: 'Monddaruma', pal: 'moon' }, { name: 'Sternendaruma', pal: 'star' }] },
};
// ───────── BAKU (Traumfresser: Schlaf, Verwundbarkeit) ─────────
CREATURES.baku = {
  id: 'baku', name: 'Baku', role: 'Astral / Schlaf / Schwächen', elements: ['astral', 'spirit'],
  color: '#b89aff', cost: 650, place: ['ground', 'high'], model: 'baku',
  lore: 'Der Traumfresser hat einen Rüssel wie ein Tapir und frisst Albträume. Gegner, die er ansieht, werden sehr, sehr müde.',
  base: { proj: 'astral', dmg: 6, rate: 1.1, range: 3.0, speed: 12, dmgType: 'astral', homing: true, 'slow.pct': 0.2, 'slow.dur': 1.2, mark: 0.08, 'stun.ch': 0.08, 'stun.dur': 0.9 },
  forms: [
    { id: 'tapir', stage: 0, lvl: 1, cost: 0, name: 'Traumtapir', desc: 'Traumblasen machen müde (langsam), manchmal schläft der Gegner ein; Getroffene nehmen +8 % Schaden.' },
    { id: 'eater', stage: 1, lvl: 10, cost: 700, name: 'Baku', desc: 'Stoßzähne, Wolkenmähne, ein Mond auf der Stirn.', fx: { mul: { dmg: 1.35 }, add: { 'stun.ch': 0.04, mark: 0.04 } } },
    { id: 'lord', stage: 2, lvl: 25, cost: 3000, name: 'Traumfürst', desc: 'Schwebt auf einer Traumwolke, Sterne im Fell. Sieht Getarnte.', fx: { mul: { dmg: 1.7 }, add: { range: 0.4, aoe: 0.5 }, set: { camo: true } } },
  ],
  paths: [
    { id: 'night', name: 'Albtraum', icon: '🌑', tiers: T5([
      ['Böser Traum', 230, '+3 Schaden', { add: { dmg: 3 } }], ['Nachtmahr', 520, 'Tempo ×1,25', { mul: { rate: 1.25 } }],
      ['Traumsplitter', 1250, 'Fläche +0,7', { add: { aoe: 0.7 } }], ['Albtraumfürst', 2900, 'Schaden ×2,4', { mul: { dmg: 2.4 } }],
      ['Ewige Nacht', 7300, 'Schaden ×2,6, +1 Blase', { mul: { dmg: 2.6 }, add: { shots: 1, spread: 0.3 } }]]) },
    { id: 'sleep', name: 'Schlaf', icon: '💤', tiers: T5([
      ['Gähnen', 240, '+15 % Verlangsamung', { add: { 'slow.pct': 0.15 } }], ['Schlaflied', 540, '+6 % Schlaf-Chance', { add: { 'stun.ch': 0.06 } }],
      ['Tiefschlaf', 1300, 'Schlaf dauert länger', { add: { 'stun.dur': 0.8 } }], ['Traumnebel', 3000, 'Fläche +0,6, Verlangsamung länger', { add: { aoe: 0.6, 'slow.dur': 1.5 } }],
      ['Hundertjähriger Schlaf', 7400, '+10 % Schlaf-Chance, Schaden ×1,8', { add: { 'stun.ch': 0.1 }, mul: { dmg: 1.8 } }]]) },
    { id: 'feast', name: 'Traumfraß', icon: '✨', tiers: T5([
      ['Appetit', 260, 'Getroffene +6 % Schaden', { add: { mark: 0.06 } }], ['Traumsicht', 600, 'Sieht Getarnte, +0,4 Reichweite', { set: { camo: true }, add: { range: 0.4 } }],
      ['Süße Träume', 1400, 'Aura: +8 % Tempo', { add: { 'support.range': 2.4, 'support.rate': 0.08 } }], ['Festmahl', 3200, 'Getroffene +12 % Schaden', { add: { mark: 0.12 } }],
      ['Traumweber', 7500, 'Aura +10 % Tempo, +10 % Schaden', { add: { 'support.rate': 0.1, 'support.dmg': 0.1 } }]]) },
  ],
  ability: { id: 'dreamfx', name: 'Traumfraß', lvl: 8, stage: 1, cd: 50, desc: 'Alle Gegner in der Nähe schlafen 4 s ein (Bosse 1 s). Baku frisst ihre Träume: 10 s lang Schaden ×1,6.' },
  passives: PV('Guter Schlaf', 'Langer Rüssel', 'Traumhüter'),
  mastery: { title: 'Traumfresser', skins: [{ name: 'Mondbaku', pal: 'moon' }, { name: 'Sternenbaku', pal: 'star' }] },
};
// ───────── TSURU (Kranich: Scharfschütze mit Licht, heilt Leben) ─────────
CREATURES.tsuru = {
  id: 'tsuru', name: 'Tsuru', role: 'Licht / Scharfschütze / Heilung', elements: ['light', 'ice'],
  color: '#f4f8ff', cost: 750, place: ['ground', 'high', 'water'], model: 'tsuru',
  lore: 'Der Kranich lebt tausend Jahre. Wer tausend Papierkraniche faltet, dem erfüllt er einen Wunsch – meistens den nach Ruhe vor Dämonen.',
  base: { proj: 'crane', dmg: 22, rate: 0.5, range: 4.8, speed: 20, pierce: 2, dmgType: 'light', camo: true, homing: true, 'crit.ch': 0.15 },
  forms: [
    { id: 'chick', stage: 0, lvl: 1, cost: 0, name: 'Jungkranich', desc: 'Federpfeile aus Licht: sehr weite Reichweite, hoher Einzelschaden, sieht Getarnte.' },
    { id: 'crane', stage: 1, lvl: 10, cost: 800, name: 'Tsuru', desc: 'Rote Krone, schwarze Schwungfedern.', fx: { mul: { dmg: 1.4 }, add: { range: 0.3, 'crit.ch': 0.05 } } },
    { id: 'senba', stage: 2, lvl: 25, cost: 3400, name: 'Senbazuru', desc: 'Tausend Papierkraniche folgen ihm wie eine Schleppe.', fx: { mul: { dmg: 1.8 }, add: { pierce: 2, range: 0.4 } } },
  ],
  paths: [
    { id: 'quill', name: 'Federpfeil', icon: '🪶', tiers: T5([
      ['Spitze Feder', 280, '+8 Schaden', { add: { dmg: 8 } }], ['Weitblick', 640, '+0,6 Reichweite', { add: { range: 0.6 } }],
      ['Herzschuss', 1500, '+20 % Krit, Krit ×3', { add: { 'crit.ch': 0.2 }, set: { 'crit.mult': 3 } }], ['Himmelspfeil', 3400, 'Schaden ×2,5, Bosse ×1,5', { mul: { dmg: 2.5, bossMul: 1.5 } }],
      ['Tausendjahrpfeil', 8000, 'Schaden ×2,8', { mul: { dmg: 2.8 } }]]) },
    { id: 'fold', name: 'Papierkranich', icon: '📜', tiers: T5([
      ['Faltkunst', 260, 'Tempo ×1,25', { mul: { rate: 1.25 } }], ['Zwei Kraniche', 600, '+1 Pfeil', { add: { shots: 1, spread: 0.12 } }],
      ['Kranichschwarm', 1400, '+3 Durchschlag', { add: { pierce: 3 } }], ['Origami-Sturm', 3200, '+2 Pfeile', { add: { shots: 2 } }],
      ['Senbazuru', 7600, 'Tempo ×1,6, Schaden ×1,6', { mul: { rate: 1.6, dmg: 1.6 } }]]) },
    { id: 'grace', name: 'Langes Leben', icon: '❤', tiers: T5([
      ['Segen', 280, '+1 Leben je Welle', { add: { lifeRegen: 1 } }], ['Winterfeder', 620, '25 % Verlangsamung', { add: { 'slow.pct': 0.25, 'slow.dur': 1.2 } }],
      ['Schutzflügel', 1450, 'Aura: +8 % Schaden, Nachbarn sehen Getarnte', { add: { 'support.range': 2.6, 'support.dmg': 0.08 }, set: { 'support.camo': true } }], ['Tausend Jahre', 3300, '+2 Leben je Welle', { add: { lifeRegen: 2 } }],
      ['Unsterblicher Kranich', 7700, '+3 Leben je Welle, Aura +10 % Schaden', { add: { lifeRegen: 3, 'support.dmg': 0.1 } }]]) },
  ],
  ability: { id: 'cranes', name: 'Tausend Kraniche', lvl: 8, stage: 1, cd: 60, desc: 'Ein Schwarm Papierkraniche fliegt über die Karte: +8 Leben, jeder Gegner nimmt Lichtschaden und wird enttarnt.' },
  passives: PV('Scharfes Auge', 'Weite Schwingen', 'Tausendjähriger'),
  mastery: { title: 'Wunscherfüller', skins: [{ name: 'Mondkranich', pal: 'moon' }, { name: 'Sternenkranich', pal: 'star' }] },
};
// ───────── NAMAZU (Erdbeben-Wels: Bebenwellen, Betäubung, liebt Wasser) ─────────
CREATURES.namazu = {
  id: 'namazu', name: 'Namazu', role: 'Erde / Beben / Wasser', elements: ['earth', 'ice'],
  color: '#6a7ab8', cost: 600, place: ['ground', 'water'], model: 'namazu',
  lore: 'Unter den Inseln schläft ein riesiger Wels. Wenn er mit dem Schwanz schlägt, bebt die Erde – der kleine hier übt noch.',
  base: { atk: 'pulse', dmg: 10, rate: 0.5, range: 1.9, dmgType: 'earth', flying: false, camo: true, 'stun.ch': 0.12, 'stun.dur': 0.6, 'slow.pct': 0.15, 'slow.dur': 0.8, water: 0.35 },
  forms: [
    { id: 'whisker', stage: 0, lvl: 1, cost: 0, name: 'Bartwels', desc: 'Schwanzschläge lassen den Boden beben: trifft alles ringsum, betäubt manchmal. Im Wasser +35 % Tempo. Keine Flieger.' },
    { id: 'quake', stage: 1, lvl: 10, cost: 650, name: 'Bebenwels', desc: 'Lange Barteln, Steinplatten auf dem Rücken.', fx: { mul: { dmg: 1.4 }, add: { range: 0.2, 'stun.ch': 0.04 } } },
    { id: 'island', stage: 2, lvl: 25, cost: 2900, name: 'Ōnamazu', desc: 'Der große Wels trägt den Schlussstein Kaname-ishi und ein Stück Insel auf dem Rücken.', fx: { mul: { dmg: 1.8 }, add: { range: 0.3, 'stun.dur': 0.3 } } },
  ],
  paths: [
    { id: 'tremor', name: 'Beben', icon: '🌋', tiers: T5([
      ['Schwanzschlag', 220, '+5 Schaden', { add: { dmg: 5 } }], ['Nachbeben', 500, 'Tempo ×1,3', { mul: { rate: 1.3 } }],
      ['Erdspalte', 1200, '+0,4 Reichweite', { add: { range: 0.4 } }], ['Großes Beben', 2800, 'Schaden ×2,4', { mul: { dmg: 2.4 } }],
      ['Weltenbeben', 7200, 'Schaden ×2,6, Tempo ×1,3', { mul: { dmg: 2.6, rate: 1.3 } }]]) },
    { id: 'mud', name: 'Schlamm', icon: '🟤', tiers: T5([
      ['Schlammloch', 230, '+15 % Verlangsamung', { add: { 'slow.pct': 0.15 } }], ['Zäher Schlamm', 520, 'Verlangsamung länger', { add: { 'slow.dur': 1.2 } }],
      ['Treibsand', 1250, '+8 % Betäubung', { add: { 'stun.ch': 0.08 } }], ['Sumpf', 2900, '+20 % Verlangsamung, Getroffene +10 % Schaden', { add: { 'slow.pct': 0.2, mark: 0.1 } }],
      ['Bodenloser Schlund', 7300, 'Betäubung länger, Schaden ×1,8', { add: { 'stun.dur': 0.8 }, mul: { dmg: 1.8 } }]]) },
    { id: 'tide', name: 'Flutwelle', icon: '🌊', tiers: T5([
      ['Schwall', 240, 'Rückstoß', { add: { knock: 0.2 } }], ['Wasserfreund', 560, 'Im Wasser noch +25 % Tempo', { add: { water: 0.25 } }],
      ['Flutmörser', 1350, 'Schleudert Wasserbomben weit', { set: { 'mortar.dmg': 30, 'mortar.rate': 0.35, 'mortar.aoe': 1.2, 'mortar.range': 5 } }], ['Springflut', 3100, 'Stärkerer Rückstoß, Mörser ×2', { add: { knock: 0.2 }, mul: { 'mortar.dmg': 2 } }],
      ['Tsunamiwels', 7400, 'Mörser ×2,5 und betäubt', { mul: { 'mortar.dmg': 2.5 }, add: { 'mortar.stun': 1 } }]]) },
  ],
  ability: { id: 'quakefx', name: 'Großes Beben', lvl: 8, stage: 1, cd: 55, desc: 'Die ganze Karte bebt: jeder Gegner am Boden nimmt Schaden und ist 2 s betäubt (Bosse 0,5 s).' },
  passives: PV('Dicke Haut', 'Lange Barteln', 'Bebenmeister'),
  mastery: { title: 'Inselträger', skins: [{ name: 'Mondwels', pal: 'moon' }, { name: 'Sternenwels', pal: 'star' }] },
};

// ═══════════════════════ v0.57: vierte Entwicklungsstufe (Urform) für alle Kreaturen außer Kitsune ═══════════════════════
// Ab Charakter-Lv 35. Im Modell eine eigene Schicht (render/megaforms.js → apexLayer). Schaltet die Ultimate „Urkraft“ frei.
export const APEX_LVL = 35;
const APEX = {
  tiger:      ['Raijin-Bestie', 'Donnertrommeln im Rücken: Blitze springen auf 2 weitere Gegner.', { mul: { dmg: 1.6 }, add: { 'chain.n': 2 } }, 'Himmelsdonner'],
  turtle:     ['Weltenschildkröte', 'Trägt einen Berg auf dem Panzer. Größere Beben.', { mul: { dmg: 1.7 }, add: { range: 0.3 } }, 'Weltenbeben'],
  deer:       ['Ahnenhirsch', 'Geweih aus Licht. Die Aura wird deutlich stärker.', { mul: { dmg: 1.5 }, add: { 'support.rate': 0.06, 'support.dmg': 0.06 } }, 'Ahnensegen'],
  raven:      ['Yatagarasu', 'Die dreibeinige Sonnenkrähe. Mehr kritische Treffer.', { mul: { dmg: 1.6 }, add: { 'crit.ch': 0.1 } }, 'Sonnenfinsternis'],
  dragonwolf: ['Ōkami-Drache', 'Halb Wolf, halb Himmelsdrache. Breiterer, weiterer Atem.', { mul: { dmg: 1.6 }, add: { cone: 0.2, range: 0.3 } }, 'Drachenheulen'],
  mantis:     ['Klingenkaiserin', 'Sensen aus Mondstahl. Trifft einen Gegner mehr.', { mul: { dmg: 1.6 }, add: { cleave: 1 } }, 'Tausend Sensen'],
  golem:      ['Urgebirge', 'Ein wandelndes Gebirge. Betäubt öfter.', { mul: { dmg: 1.7 }, add: { 'stun.ch': 0.08 } }, 'Bergsturz'],
  neko:       ['Glücksgöttin', 'Goldene Katze der sieben Glücksgötter. Viel mehr Münzen.', { mul: { dmg: 1.5 }, add: { income: 150, lucky: 4 } }, 'Goldenes Zeitalter'],
  phoenix:    ['Ewiger Phönix', 'Flammen in allen Farben. Stärkerer Brand.', { mul: { dmg: 1.6 }, add: { 'burn.dps': 6 } }, 'Ewige Flamme'],
  naga:       ['Schlangenkaiserin', 'Neun Schlangenköpfe als Krone. Stärkeres Gift.', { mul: { dmg: 1.6 }, add: { 'burn.dps': 5 } }, 'Giftiger Thron'],
  monk:       ['Windheiliger', 'Schwebt auf einem Wirbelsturm. Klingen durchbohren 3 Gegner mehr.', { mul: { dmg: 1.6 }, add: { pierce: 3 } }, 'Himmelsatem'],
  voidcat:    ['Weltenverschlingerin', 'Ein Sternenhimmel im Fell. Größere Einschläge.', { mul: { dmg: 1.6 }, add: { aoe: 0.4 } }, 'Ereignishorizont'],
  kappa:      ['Flusskönig', 'Krone aus Wasser. Eine Blase mehr, größere Fläche.', { mul: { dmg: 1.6 }, add: { aoe: 0.3, shots: 1 } }, 'Königsflut'],
  kirin:      ['Sternenkirin', 'Hufe hinterlassen Sternbilder. Ketten springen 2 Gegner weiter.', { mul: { dmg: 1.6 }, add: { 'chain.n': 2 } }, 'Sternenlauf'],
  komainu:    ['Shishi-Gott', 'Der göttliche Löwenhund. Zermalmt Bosse.', { mul: { dmg: 1.7, bossMul: 1.3 } }, 'Göttergebrüll'],
  tanuki:     ['Tanuki-Daimyō', 'Fürst aller Gestaltwandler. Ein Blatt mehr, verwirrt öfter.', { mul: { dmg: 1.6 }, add: { shots: 1, 'stun.ch': 0.05 } }, 'Fürstliche Täuschung'],
  usagi:      ['Tsukuyomi-Hase', 'Bote des Mondgottes. Mehr kritische Treffer.', { mul: { dmg: 1.7 }, add: { 'crit.ch': 0.1 } }, 'Vollmondnacht'],
  kodama:     ['Weltenbaum-Geist', 'Ein Geist so alt wie der Wald. Stärkere Aura, heilt mehr.', { mul: { dmg: 1.6 }, add: { 'support.dmg': 0.08, lifeRegen: 2 } }, 'Erwachen des Waldes'],
  koi:        ['Ryū, Himmelsdrache', 'Der Koi ist ganz zum Drachen geworden. Strahlen durchbohren 4 Gegner mehr.', { mul: { dmg: 1.7 }, add: { pierce: 4 } }, 'Drachenaufstieg'],
  hotaru:     ['Sternenmeer-Schwarm', 'So viele Lichter wie Sterne. Ein Funke mehr.', { mul: { dmg: 1.6 }, add: { shots: 1, mark: 0.05 } }, 'Sternennacht'],
  kumo:       ['Tsuchigumo-Kaiserin', 'Die Erdspinne der Legenden. Größere Netze, stärkeres Gift.', { mul: { dmg: 1.6 }, add: { aoe: 0.4, 'burn.dps': 4 } }, 'Kaiserliches Netz'],
  itachi:     ['Shinatsuhiko-Wiesel', 'Bote des Windgottes. Mehr Krits, trifft 2 Gegner mehr.', { mul: { dmg: 1.6 }, add: { 'crit.ch': 0.1, cleave: 2 } }, 'Götterwind'],
  akabeko:    ['Gozu-Tennō', 'Der Stiergott der Seuchenabwehr. Breiterer Kegel, stärkerer Brand.', { mul: { dmg: 1.6 }, add: { cone: 0.25, 'burn.dps': 6 } }, 'Stiergott-Zorn'],
  daruma:     ['Bodhi-Daruma', 'Der erleuchtete Daruma. Größere Einschläge, eine Kugel mehr.', { mul: { dmg: 1.6 }, add: { aoe: 0.4, shots: 1 } }, 'Erleuchtung'],
  baku:       ['Traumkaiser', 'Herrscher über alle Träume. Mehr Schlaf, Getroffene nehmen mehr Schaden.', { mul: { dmg: 1.6 }, add: { 'stun.ch': 0.06, mark: 0.08 } }, 'Kaisertraum'],
  tsuru:      ['Himmelskranich', 'Reittier der Unsterblichen. Mehr Krits, 2 Durchschlag mehr.', { mul: { dmg: 1.7 }, add: { 'crit.ch': 0.1, pierce: 2 } }, 'Flug der Unsterblichen'],
  namazu:     ['Weltenwels', 'Der Wels, auf dem die Inseln ruhen. Größere Beben, betäubt öfter.', { mul: { dmg: 1.7 }, add: { range: 0.4, 'stun.ch': 0.06 } }, 'Inselbeben'],
};
for (const id in APEX) {
  const d = CREATURES[id], [name, desc, fx, ult] = APEX[id], last = d.forms[d.forms.length - 1];
  d.forms.push({ id: 'apex', stage: 3, lvl: APEX_LVL, cost: Math.round(last.cost * 1.8 / 100) * 100, name, desc: 'Urform. ' + desc, fx, apex: true });
  d.ultimate = { id: 'apex', name: ult, stage: 3, cd: 75, dur: 10, desc: 'Urkraft: 10 s lang Schaden ×2, Tempo ×1,5 und +1 Reichweite. Die Fähigkeit ist sofort wieder bereit.' };
}
