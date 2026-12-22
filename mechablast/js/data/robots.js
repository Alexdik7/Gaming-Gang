// Roboter-Definitionen: rein datengetrieben. Ein neuer Roboter = ein Eintrag hier
// + ein Modell-Bauplan in render/robots/ + (optional) eigene Fähigkeiten in ABILITIES.
// Jede Upgrade-Stufe verändert die Werte über `mod(s)`; das Aussehen liest der Bauplan direkt aus `tiers`.

const W = (o) => Object.assign({ kind: 'bolt', cd: 1, dmg: 1, ap: 0, splash: 0, speed: 30, multi: 1, salvo: 1, windup: 0.08, air: true, ground: true, burn: 0, stun: 0, cluster: 0, bossMul: 1 }, o);

export const ABILITIES = {
  hyperspeed: { name: 'Hyper-Speed', icon: '⚡', cd: 45, dur: 8, desc: 'Feuert 8 s lang dreimal so schnell.' },
  plasmaburst: { name: 'Plasmastoß', icon: '☄', cd: 50, dur: 1.2, desc: 'Ein Plasmastrahl durchschlägt alle Gegner in einer Linie.' },
  phase: { name: 'Phasenmantel', icon: '◈', cd: 40, dur: 6, desc: '6 s unstörbar, Schaden ×2,5.' },
  overdrive: { name: 'Overdrive', icon: '✦', cd: 60, dur: 10, desc: 'Roboter und Drohnen feuern 10 s lang 2,5-mal so schnell.' },
  barrage: { name: 'Raketenhagel', icon: '☢', cd: 55, dur: 2.4, desc: 'Raketen regnen auf Gegner der ganzen Karte.' },
  titan: { name: 'Titanschuss', icon: '➶', cd: 60, dur: 1.4, desc: 'Ein Schuss mit gewaltigem Schaden auf den stärksten Gegner.' },
  shockwave: { name: 'Schockwelle', icon: '◎', cd: 40, dur: 1.0, desc: 'Schleudert Bodengegner zurück und betäubt sie.' },
  overload: { name: 'Überladung', icon: '▲', cd: 50, dur: 8, desc: 'Roboter im Feld feuern 8 s lang doppelt so schnell.' },
  emp: { name: 'EMP-Welle', icon: '✺', cd: 45, dur: 1.0, desc: 'Legt alle Gegner im Feld lahm und zerreißt Schilde.' },
  orbital: { name: 'Orbitalschlag', icon: '✧', cd: 60, dur: 1.4, desc: 'Ein Strahl aus dem All trifft den stärksten Gegner und alles um ihn herum.' },
  hunt: { name: 'Treibjagd', icon: '✜', cd: 45, dur: 1.0, desc: 'Markiert 10 s lang alle Gegner der ganzen Karte.' },
  repair: { name: 'Reparaturimpuls', icon: '✚', cd: 60, dur: 1.2, desc: 'Stellt Kernenergie her und weckt alle gestörten Roboter.' },
};

export const ROBOTS = {
  flitz: {
    name: 'FLITZ', cls: 'Scout', col: '#3fe0ff', cost: 220,
    blurb: 'Leichter Späher mit Armblaster. Schnelle Schussfolge, starke Einzelziel-Wirkung.',
    base: () => ({ range: 6.5, detect: false, resist: 0, drones: 0, droneMul: 0.6,
      weapons: { blaster: W({ kind: 'bolt', cd: 0.4, dmg: 2, speed: 34, windup: 0.06, barrels: 1 }) },
      aura: null, field: null, eco: null, abilities: [] }),
    paths: [
      { name: 'Schussfolge', ups: [
        { n: 'Zielerfassung', d: 'Mehr Reichweite, etwas schneller.', c: 130, mod: s => { s.range += 1; s.weapons.blaster.cd *= 0.9; } },
        { n: 'Schnelllader', d: 'Deutlich schnellere Schussfolge.', c: 260, mod: s => { s.weapons.blaster.cd *= 0.72; } },
        { n: 'Zwillingsblaster', d: 'Zweiter Blaster am linken Arm: doppelte Schussfolge.', c: 620, mod: s => { s.weapons.blaster.cd *= 0.5; s.weapons.blaster.barrels = 2; } },
        { n: 'Fächersalve', d: 'Jeder Schuss trifft bis zu drei Ziele.', c: 1700, mod: s => { s.weapons.blaster.multi = 3; } },
        { n: 'Hyper-Speed', d: 'Dauerfeuer. Fähigkeit: Hyper-Speed.', c: 5200, mod: s => { s.weapons.blaster.cd *= 0.5; s.weapons.blaster.dmg += 1; s.abilities.push('hyperspeed'); } },
      ] },
      { name: 'Durchschlag', ups: [
        { n: 'Hartkern', d: 'Mehr Schaden je Treffer.', c: 150, mod: s => { s.weapons.blaster.dmg += 1; } },
        { n: 'Panzerbrecher', d: 'Durchdringt Panzerung.', c: 340, mod: s => { s.weapons.blaster.dmg += 1; s.weapons.blaster.ap += 4; } },
        { n: 'Sprengkopf', d: 'Treffer explodieren in kleinem Umkreis.', c: 780, mod: s => { s.weapons.blaster.dmg += 2; s.weapons.blaster.splash = 1.2; s.weapons.blaster.kind = 'blast'; } },
        { n: 'Plasmalader', d: 'Plasma ignoriert Panzerung, viel mehr Schaden.', c: 2100, mod: s => { s.weapons.blaster.dmg += 7; s.weapons.blaster.ap = 99; s.weapons.blaster.kind = 'plasma'; } },
        { n: 'Plasmakanone', d: 'Gewaltige Plasmakugeln. Fähigkeit: Plasmastoß.', c: 6400, mod: s => { s.weapons.blaster.dmg *= 3; s.weapons.blaster.splash = 2.1; s.weapons.blaster.cd *= 1.15; s.abilities.push('plasmaburst'); } },
      ] },
      { name: 'Spezial', ups: [
        { n: 'Sensorkopf', d: 'Sieht getarnte Gegner, mehr Reichweite.', c: 180, mod: s => { s.detect = true; s.range += 1.5; } },
        { n: 'Ausweichkreisel', d: 'Störimpulse wirken nur noch 40 % so lang.', c: 240, mod: s => { s.resist = 0.6; } },
        { n: 'Phasenmantel', d: 'Fähigkeit: 6 s unstörbar mit Schaden ×2,5.', c: 900, mod: s => { s.abilities.push('phase'); s.weapons.blaster.dmg += 1; } },
        { n: 'Minidrohnen', d: 'Zwei Drohnen kreisen und schießen mit.', c: 1900, mod: s => { s.drones = 2; } },
        { n: 'Overdrive', d: 'Vier Drohnen mit vollem Schaden. Fähigkeit: Overdrive.', c: 5600, mod: s => { s.drones = 4; s.droneMul = 1; s.abilities.push('overdrive'); } },
      ] },
    ],
  },

  bollwerk: {
    name: 'BOLLWERK', cls: 'Heavy', col: '#ff9a3d', cost: 480,
    blurb: 'Schwerer Kettenläufer mit Raketenbatterie. Flächenschaden gegen Gruppen und Panzerung.',
    base: () => ({ range: 7, detect: false, resist: 0, drones: 0, droneMul: 0,
      weapons: { rocket: W({ kind: 'rocket', cd: 1.8, dmg: 6, ap: 1, splash: 1.6, speed: 13, windup: 0.28, barrels: 2 }) },
      aura: null, field: null, eco: null, abilities: [], fire: null }),
    paths: [
      { name: 'Raketen', ups: [
        { n: 'Großer Sprengkopf', d: 'Größere, stärkere Explosionen.', c: 260, mod: s => { s.weapons.rocket.splash += 0.5; s.weapons.rocket.dmg += 2; } },
        { n: 'Doppelwerfer', d: 'Zwei Raketen je Salve.', c: 520, mod: s => { s.weapons.rocket.salvo = 2; } },
        { n: 'Streuraketen', d: 'Raketen zerplatzen in vier Sprengsätze.', c: 1250, mod: s => { s.weapons.rocket.cluster = 4; s.weapons.rocket.dmg += 2; } },
        { n: 'Raketenhagel', d: 'Vier Raketen je Salve. Fähigkeit: Raketenhagel.', c: 2900, mod: s => { s.weapons.rocket.salvo = 4; s.weapons.rocket.cd *= 0.9; s.abilities.push('barrage'); } },
        { n: 'Weltuntergangs-Batterie', d: 'Sechs schwere Raketen je Salve, Hagel dreimal so dicht.', c: 9500, mod: s => { s.weapons.rocket.salvo = 6; s.weapons.rocket.dmg *= 2.2; s.weapons.rocket.splash += 0.6; s.barrageMul = 3; } },
      ] },
      { name: 'Kanone', ups: [
        { n: 'Schweres Kaliber', d: 'Brustkanone: harter Einzelschuss.', c: 300, mod: s => { s.weapons.cannon = W({ kind: 'shell', cd: 2.2, dmg: 16, ap: 4, speed: 44, windup: 0.22 }); } },
        { n: 'Wolframkern', d: 'Kanone durchschlägt schwere Panzerung.', c: 480, mod: s => { s.weapons.cannon.dmg = 28; s.weapons.cannon.ap = 12; } },
        { n: 'Schockgranate', d: 'Kanonentreffer betäuben im Umkreis.', c: 1100, mod: s => { s.weapons.cannon.stun = 0.9; s.weapons.cannon.splash = 1.3; s.weapons.cannon.dmg = 34; } },
        { n: 'Schienenkanone', d: 'Der Schuss durchschlägt alle Gegner in einer Linie.', c: 3200, mod: s => { Object.assign(s.weapons.cannon, { kind: 'rail', dmg: 90, ap: 99, splash: 0, cd: 2.4, windup: 0.5 }); s.range += 2; } },
        { n: 'Titanbrecher', d: 'Doppelter Schaden gegen Bosse. Fähigkeit: Titanschuss.', c: 8800, mod: s => { s.weapons.cannon.dmg = 300; s.weapons.cannon.bossMul = 2; s.abilities.push('titan'); } },
      ] },
      { name: 'Brand', ups: [
        { n: 'Brandsatz', d: 'Raketen setzen Gegner in Brand.', c: 280, mod: s => { s.weapons.rocket.burn = 3; } },
        { n: 'Wurfarm', d: 'Wirft Napalm-Kanister, die den Weg anzünden.', c: 640, mod: s => { s.weapons.napalm = W({ kind: 'canister', cd: 4.2, dmg: 4, splash: 1.7, speed: 11, windup: 0.42, air: false }); s.fire = { r: 1.7, dur: 4, dps: 6 }; } },
        { n: 'Feuerteppich', d: 'Größere, längere, heißere Brandflächen.', c: 1400, mod: s => { s.weapons.napalm.cd = 3; s.fire = { r: 2.4, dur: 6, dps: 13 }; s.weapons.rocket.burn = 6; } },
        { n: 'Schockwelle', d: 'Fähigkeit: schleudert Bodengegner zurück.', c: 2600, mod: s => { s.abilities.push('shockwave'); s.fire.dps = 20; } },
        { n: 'Vulkanofen', d: 'Zwei Kanister je Wurf, weißglühende Flammen.', c: 8200, mod: s => { s.weapons.napalm.salvo = 2; s.fire = { r: 2.8, dur: 7, dps: 60 }; s.weapons.rocket.burn = 25; s.shockMul = 2.5; } },
      ] },
    ],
  },

  funke: {
    name: 'FUNKE', cls: 'Support', col: '#59f08a', cost: 380,
    blurb: 'Schwebender Helfer. Verstärkt Roboter im Feld, bremst Gegner und repariert den Kern.',
    base: () => ({ range: 5.5, detect: false, resist: 0.3, drones: 0, droneMul: 0,
      weapons: { arc: W({ kind: 'arc', cd: 0.9, dmg: 1, ap: 99, speed: 0, windup: 0.12, chain: 1 }) },
      aura: { rate: 0.08, dmg: 0, range: 0, shield: 0 }, field: null, eco: null, abilities: [] }),
    paths: [
      { name: 'Verstärker', ups: [
        { n: 'Taktgeber', d: 'Roboter im Feld feuern 15 % schneller.', c: 240, mod: s => { s.aura.rate = 0.15; } },
        { n: 'Zielhilfe', d: 'Roboter im Feld: +12 % Reichweite.', c: 300, mod: s => { s.aura.range = 0.12; } },
        { n: 'Kraftfeld', d: 'Roboter im Feld: +25 % Schaden.', c: 950, mod: s => { s.aura.dmg = 0.25; s.aura.rate = 0.2; } },
        { n: 'Überladung', d: 'Fähigkeit: doppelte Schussfolge im Feld.', c: 2200, mod: s => { s.abilities.push('overload'); s.range += 1; } },
        { n: 'Hauptrechner', d: 'Riesiges Feld: +40 % Tempo, +60 % Schaden, +20 % Reichweite.', c: 7600, mod: s => { s.aura = { rate: 0.4, dmg: 0.6, range: 0.2, shield: s.aura.shield }; s.range += 2.5; } },
      ] },
      { name: 'Störfeld', ups: [
        { n: 'Bremsfeld', d: 'Gegner im Feld sind 20 % langsamer.', c: 260, mod: s => { s.field = { slow: 0.2, reveal: false, shred: 0 }; } },
        { n: 'Enttarner', d: 'Enttarnt Gegner im Feld für alle. Bremst 30 %.', c: 320, mod: s => { s.field.slow = 0.3; s.field.reveal = true; s.detect = true; } },
        { n: 'Rostnebel', d: 'Gegner im Feld verlieren 5 Panzerung.', c: 1000, mod: s => { s.field.shred = 5; s.weapons.arc.dmg = 3; s.weapons.arc.chain = 2; } },
        { n: 'EMP-Welle', d: 'Fähigkeit: legt Gegner im Feld lahm.', c: 2400, mod: s => { s.abilities.push('emp'); s.field.slow = 0.38; } },
        { n: 'Zeitfeld', d: 'Gegner kriechen (−55 %), Kettenblitz trifft fünf Ziele.', c: 7200, mod: s => { s.field.slow = 0.55; s.field.shred = 8; s.weapons.arc.dmg = 14; s.weapons.arc.chain = 5; s.weapons.arc.cd = 0.6; } },
      ] },
      { name: 'Versorgung', ups: [
        { n: 'Schrottsammler', d: '+45 Schrott am Ende jeder Welle.', c: 300, mod: s => { s.eco = { wave: 45, lives: 0, bounty: 0 }; } },
        { n: 'Schutzschirm', d: 'Roboter im Feld: Störimpulse wirken 70 % kürzer.', c: 350, mod: s => { s.aura.shield = 0.7; s.resist = 0.7; } },
        { n: 'Kernflicker', d: '+2 Kernenergie je Welle, +90 Schrott.', c: 1100, mod: s => { s.eco.wave = 90; s.eco.lives = 2; } },
        { n: 'Reparaturimpuls', d: 'Fähigkeit: +15 Kernenergie, weckt alle Roboter.', c: 2000, mod: s => { s.abilities.push('repair'); s.eco.wave = 140; } },
        { n: 'Fabrikkern', d: '+350 Schrott und +5 Kernenergie je Welle, +20 % Beute im Feld.', c: 7000, mod: s => { s.eco = { wave: 350, lives: 5, bounty: 0.2 }; s.repairMul = 2; } },
      ] },
    ],
  },
  // `mark`: Treffer markieren das Ziel, alle Roboter richten daran mehr Schaden an. `chain` bei snipe = Zahl der getroffenen Ziele (Querschläger).
  luchs: {
    name: 'LUCHS', cls: 'Sniper', col: '#ff6fc0', cost: 360,
    blurb: 'Vierbeiniger Scharfschütze. Trifft sofort und sehr weit, schießt aber langsam.',
    base: () => ({ range: 11, detect: false, resist: 0, drones: 0, droneMul: 0, mark: 0,
      weapons: { rifle: W({ kind: 'snipe', cd: 1.7, dmg: 10, ap: 4, speed: 0, windup: 0.3, chain: 1, barrels: 1, crit: 0 }) },
      aura: null, field: null, eco: null, abilities: [] }),
    paths: [
      { name: 'Kaliber', ups: [
        { n: 'Langlauf', d: 'Längerer Lauf, mehr Schaden.', c: 190, mod: s => { s.weapons.rifle.dmg += 6; } },
        { n: 'Stahlmantel', d: 'Durchdringt schwere Panzerung, etwas mehr Reichweite.', c: 420, mod: s => { s.weapons.rifle.dmg += 8; s.weapons.rifle.ap = 12; s.range += 1.5; } },
        { n: 'Magnetspulen', d: 'Viel mehr Wucht, Treffer betäuben kurz.', c: 1150, mod: s => { s.weapons.rifle.dmg += 18; s.weapons.rifle.stun = 0.35; s.weapons.rifle.ap = 99; } },
        { n: 'Volltreffer', d: 'Jeder vierte Schuss richtet vierfachen Schaden an.', c: 2800, mod: s => { s.weapons.rifle.dmg += 22; s.weapons.rifle.crit = 4; } },
        { n: 'Sternenlanze', d: 'Gewaltiger Schaden, stark gegen Bosse. Fähigkeit: Orbitalschlag.', c: 8600, mod: s => { s.weapons.rifle.dmg = 210; s.weapons.rifle.bossMul = 1.5; s.abilities.push('orbital'); } },
      ] },
      { name: 'Automatik', ups: [
        { n: 'Halbautomat', d: 'Lädt deutlich schneller nach.', c: 200, mod: s => { s.weapons.rifle.cd *= 0.75; } },
        { n: 'Querschläger', d: 'Der Schuss springt auf zwei weitere Gegner über.', c: 460, mod: s => { s.weapons.rifle.chain = 3; } },
        { n: 'Trommelmagazin', d: 'Noch schneller, mehr Schaden.', c: 1200, mod: s => { s.weapons.rifle.cd *= 0.65; s.weapons.rifle.dmg += 4; } },
        { n: 'Doppellauf', d: 'Zwei Läufe im Wechsel, springt auf vier weitere Gegner.', c: 2700, mod: s => { s.weapons.rifle.cd *= 0.6; s.weapons.rifle.barrels = 2; s.weapons.rifle.chain = 5; s.weapons.rifle.windup = 0.12; } },
        { n: 'Kugelsturm', d: 'Dauerfeuer mit Querschlägern. Fähigkeit: Hyper-Speed.', c: 7600, mod: s => { s.weapons.rifle.cd *= 0.5; s.weapons.rifle.dmg += 7; s.weapons.rifle.chain = 6; s.abilities.push('hyperspeed'); } },
      ] },
      { name: 'Aufklärung', ups: [
        { n: 'Wärmebild', d: 'Sieht getarnte Gegner, mehr Reichweite.', c: 170, mod: s => { s.detect = true; s.range += 2; } },
        { n: 'Zielmarkierung', d: 'Getroffene Gegner nehmen 4 s lang 15 % mehr Schaden von allen.', c: 360, mod: s => { s.mark = 0.15; } },
        { n: 'Satellitensicht', d: 'Reichweite über die ganze Karte. Markierung 25 %.', c: 1000, mod: s => { s.range = 60; s.mark = 0.25; s.weapons.rifle.dmg += 8; } },
        { n: 'Treibjagd', d: 'Fähigkeit: markiert alle Gegner der Karte.', c: 2300, mod: s => { s.abilities.push('hunt'); s.weapons.rifle.dmg += 14; } },
        { n: 'Jagdleitung', d: 'Markierung 50 %, schnellere und viel stärkere Schüsse.', c: 7000, mod: s => { s.mark = 0.5; s.weapons.rifle.dmg += 70; s.weapons.rifle.cd *= 0.7; } },
      ] },
    ],
  },
};

export const ROBOT_IDS = Object.keys(ROBOTS);

// Werte aus Grundwerten + gekauften Stufen berechnen.
export function buildStats(id, tiers) {
  const R = ROBOTS[id], s = R.base();
  for (let p = 0; p < 3; p++) for (let i = 0; i < tiers[p]; i++) R.paths[p].ups[i].mod(s);
  return s;
}

// Mehrpfad-Regel: Was darf als Nächstes gekauft werden?
export function canTier(tiers, p, max = [5, 2]) {
  const n = tiers[p] + 1;
  if (n > 5) return false;
  const others = [0, 1, 2].filter(i => i !== p).map(i => tiers[i]);
  const used = others.filter(v => v > 0).length;
  if (tiers[p] === 0 && used >= 2) return false;        // dritter Pfad gesperrt
  const hiOther = Math.max(...others);
  if (n > max[1] && hiOther > max[1]) return false;     // nur ein Pfad über Stufe 2
  return true;
}

export function upCost(id, p, tier, costMul = 1) { return Math.round(ROBOTS[id].paths[p].ups[tier].c * costMul / 5) * 5; }
export function baseCost(id, costMul = 1) { return Math.round(ROBOTS[id].cost * costMul / 5) * 5; }
