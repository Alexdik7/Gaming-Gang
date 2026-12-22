// Gegner der Schrott-Legion. Aussehen: render/enemies.js (gleicher Schlüssel).
export const ENEMIES = {
  swirl:    { name: 'Schwirrer', hp: 6, speed: 3.57, reward: 3, leak: 1, r: 0.32, info: 'Schnell, aber zerbrechlich.' },
  runner:   { name: 'Läufer', hp: 10, speed: 2.04, reward: 5, leak: 1, r: 0.4, info: 'Der einfache Fußsoldat der Legion.' },
  armor:    { name: 'Panzerling', hp: 42, speed: 1.53, reward: 12, leak: 2, r: 0.48, armor: 3, info: 'Panzerplatten schlucken schwache Treffer. Durchschlag oder Plasma hilft.' },
  colossus: { name: 'Koloss', hp: 280, speed: 0.94, reward: 42, leak: 6, r: 0.7, armor: 1, info: 'Langsam, aber enorm zäh.' },
  phantom:  { name: 'Phantom', hp: 30, speed: 2.38, reward: 14, leak: 2, r: 0.4, stealth: true, info: 'Getarnt. Nur Roboter mit Sensoren oder ein Enttarner-Feld sehen es.' },
  glider:   { name: 'Gleiter', hp: 32, speed: 2.55, reward: 12, leak: 2, r: 0.45, fly: true, info: 'Fliegt über Feuer und Schockwellen hinweg.' },
  mender:   { name: 'Flicker', hp: 55, speed: 1.7, reward: 18, leak: 2, r: 0.42, heal: 9, healR: 3, info: 'Repariert Gegner in seiner Nähe. Zuerst ausschalten.' },
  jammer:   { name: 'Störer', hp: 75, speed: 1.61, reward: 22, leak: 3, r: 0.46, jam: { every: 6, r: 5, dur: 2.5, tele: 0.9 }, info: 'Schaltet den nächsten Roboter kurz ab. Der gelbe Ring warnt vorher.' },
  centurion:{ name: 'Zenturio', hp: 440, speed: 1.19, reward: 85, leak: 8, r: 0.62, armor: 4, shield: 160, split: ['runner', 4], elite: true, info: 'Elite mit Schild, der sich nach kurzer Ruhe wieder auflädt. Zerfällt in Läufer.' },
  brood:    { name: 'Schwarmmutter', hp: 320, speed: 1.1, reward: 60, leak: 8, r: 0.66, spawn: { type: 'swirl', every: 2.4 }, info: 'Setzt unterwegs Schwirrer aus.' },
  breaker:  { name: 'BRECHER', hp: 2600, speed: 0.61, reward: 900, leak: 50, r: 1.5, armor: 2, boss: 'breaker', info: 'Boss. Ruft Verstärkung, hebt einen Schild und stampft Roboter im roten Kreis aus.' },
  leviathan:{ name: 'LEVIATHAN', hp: 15000, speed: 0.47, reward: 2500, leak: 9999, r: 1.9, armor: 6, fly: true, boss: 'leviathan', info: 'Boss. Fliegender Träger: Zielstrahl auf den wertvollsten Roboter, setzt Gleiter aus, Schild im Wechsel. Erreicht er den Kern, ist der Einsatz verloren.' },
};
export const ENEMY_IDS = Object.keys(ENEMIES);
