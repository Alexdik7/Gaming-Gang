// Erfolge, Abzeichen und Ränge: das Langzeitziel. Reine Daten und Rechnung, ohne Bild. Gezählt wird in js/erfolge.js, die Regeln der Partie kennen nichts davon.
import { TOWERS, TOWER_IDS } from './towers.js';
import { HEROES, HERO_IDS } from './heroes.js';
import { WISSEN_IDS, MAXL } from './wissen.js';
import { MAP_IDS } from './map.js';
import { REGEL_IDS } from './regeln.js';
import { KOST } from './kostueme.js';
import { FORMS } from './endformen.js';
export const N = n => Math.round(n).toLocaleString('de-DE');
export const GRUPPEN = { kampf: 'Kampf', karten: 'Karten', affen: 'Affen', samml: 'Sammlung', kniff: 'Kniffe' };
// Lohn je Stufe: Goldnüsse und Pokale. Stufe 4 bringt dazu einen Sofort-Affen in Gold, Stufe 5 einen in Kristall
export const LOHN_E = [15, 30, 60, 120, 250], SEL_E = ['', '', '', 'gold', 'kristall'];
// id: [Gruppe, Bild, Name, Aufgabe(Zahl), Grenzen]. Der Stand dazu kommt aus werte() in js/erfolge.js
export const ZIELE = {
  pop: ['kampf', 'zn12', 'Plopp!', n => `${N(n)} Schichten platzen lassen`, [5e3, 75e3, 5e5, 25e5, 1e7]],
  rd: ['kampf', 'zn2', 'Standhaft', n => `${N(n)} Runden überstehen`, [40, 250, 1000, 3000, 8000]],
  big: ['kampf', 'dg5', 'Dicke Brocken', n => `${N(n)} große Brocken knacken`, [5, 100, 1000, 5000, 20000]],
  ab: ['kampf', 'zn13', 'Knopfdrücker', n => `${N(n)} Fähigkeiten einsetzen`, [10, 100, 500, 2000, 6000]],
  frei: ['kampf', 'ko10', 'Kein Ende in Sicht', n => `Im freien Spiel Runde ${n} schaffen`, [70, 85, 100, 120, 150]],
  sterne: ['karten', 'sy12', 'Sternensammler', n => `${n} Sterne holen`, [3, 10, 25, 45, MAP_IDS.length * 3]],
  med: ['karten', 'sy11', 'Regelbrecher', n => n > 1 ? `${n} Medaillen holen` : 'Eine Medaille holen', [1, 10, 35, 80, MAP_IDS.length * REGEL_IDS.length]],
  reise: ['karten', 'sy8', 'Weltreise', n => n > 1 ? `Auf ${n} Karten gewinnen` : 'Eine Karte gewinnen', [1, 5, 10, 15, MAP_IDS.length]],
  schwer: ['karten', 'zn7', 'Harte Schale', n => n > 1 ? `${n} Karten auf Schwer gewinnen` : 'Eine Karte auf Schwer gewinnen', [1, 3, 8, 14, MAP_IDS.length]],
  siege: ['karten', 'ko11', 'Siegertyp', n => n > 1 ? `${n} Partien gewinnen` : 'Eine Partie gewinnen', [1, 10, 40, 120, 300]],
  xr: ['karten', 'dg14', 'Reisefieber', n => n > 1 ? `${n} Expeditionen schaffen` : 'Eine Expedition schaffen', [1, 3, 8, 20, 50]],
  xs: ['karten', 'ko10', 'Ohne Umweg', n => n > 1 ? `${n} Reisen ohne zweite Chance schaffen` : 'Eine Reise ohne zweite Chance schaffen', [1, 2, 3, 4, 6]],
  xe: ['karten', 'dg15', 'Immer weiter', n => `In der Reise ohne Ende Etappe ${n} schaffen`, [3, 6, 10, 15, 20]],
  koop: ['karten', 'ko15', 'Beste Freunde', n => n > 1 ? `${n} Partien zusammen gewinnen` : 'Eine Partie zusammen gewinnen', [1, 5, 20, 60]],
  gabe: ['karten', 'ko12', 'Großzügig', n => `${N(n)} Münzen an Freunde schicken`, [500, 5000, 50000]],
  bau: ['affen', 'sy7', 'Baumeister', n => `${N(n)} Affen aufstellen`, [10, 100, 500, 2000, 6000]],
  s5: ['affen', 'dg0', 'Spitzenklasse', n => n > 1 ? `${n}-mal Stufe 5 kaufen` : 'Einmal Stufe 5 kaufen', [1, 10, 50, 200, 600]],
  pfad: ['affen', 'dg3', 'Alle Wege', n => `${n} verschiedene Pfade bis Stufe 5 bringen`, [3, 15, 35, 60, TOWER_IDS.length * 3]],
  end: ['affen', 'dg11', 'Verschmolzen', n => n > 1 ? `${n} verschiedene Endformen erschaffen` : 'Eine Endform erschaffen', [1, 3, 5, Object.keys(FORMS).length]],
  grad: ['affen', 'dg15', 'Reine Kraft', n => `Eine Endform auf Grad ${n} bringen`, [20, 40, 60, 80, 100]],
  saga: ['affen', 'sy6', 'Heldensaga', n => n > 1 ? `${n} verschiedene Helden auf Level 20 bringen` : 'Einen Helden auf Level 20 bringen', [1, 4, 8, 12, HERO_IDS.length]],
  abz: ['affen', 'ko0', 'Ordensträger', n => `${n} Abzeichen abholen`, [3, 15, 45, 90, (TOWER_IDS.length + HERO_IDS.length) * 4]],
  lvl: ['samml', 'zn3', 'Alter Hase', n => `Level ${n} erreichen`, [5, 15, 30, 50, MAXL]],
  held: ['samml', 'sy1', 'Heldenrunde', n => n > 1 ? `${n} Helden freikaufen` : 'Einen Helden freikaufen', [1, 4, 8, HERO_IDS.filter(h => HEROES[h].nuss).length]],
  akad: ['samml', 'sy5', 'Bücherwurm', n => `${n} Felder der Akademie lernen`, [5, 25, 60, 110, WISSEN_IDS.length]],
  kost: ['samml', 'sy9', 'Modeaffe', n => n > 1 ? `${n} Kostüme kaufen` : 'Ein Kostüm kaufen', [1, 5, 12, 22, Object.keys(KOST).length]],
  sof: ['samml', 'sy2', 'Aus dem Ärmel', n => n > 1 ? `${n} Sofort-Affen aufstellen` : 'Einen Sofort-Affen aufstellen', [1, 10, 40, 100]],
  jok: ['samml', 'jo5', 'Volle Trickkiste', n => n > 1 ? `${n} Joker einsetzen` : 'Einen Joker einsetzen', [1, 10, 40, 120, 300]],
};
export const ZIEL_IDS = Object.keys(ZIELE);
// Kniffe: besondere Siege, jeder nur einmal, nur allein. t = Merkzettel der Partie { leak, ab, sell, max, held, arten }. wann: 'won' Sieg, 'end' nach jeder Runde, 'lost' Niederlage
const RANG = { leicht: 0, mittel: 1, schwer: 2 }, ab = (w, d) => RANG[w.diff] >= RANG[d], S5 = w => w.towers.filter(t => !t.hero && !t.end && Math.max(...t.tiers) === 5).length;
export const KNIFFE = {
  weste: { i: 'zn0', n: 'Weiße Weste', d: 'Auf Mittel gewinnen, ohne ein Leben zu verlieren', c: 60, wann: 'won', f: (w, t) => ab(w, 'mittel') && !t.leak },
  weste2: { i: 'dg6', n: 'Unberührbar', d: 'Auf Schwer gewinnen, ohne ein Leben zu verlieren', c: 150, wann: 'won', f: (w, t) => ab(w, 'schwer') && !t.leak },
  klein: { i: 'zn4', n: 'Kleines Team', d: 'Auf Mittel gewinnen mit höchstens 4 Affen samt Held', c: 80, wann: 'won', f: (w, t) => ab(w, 'mittel') && t.max <= 4 },
  klein2: { i: 'ko8', n: 'Nur die Besten', d: 'Auf Schwer gewinnen mit höchstens 6 Affen samt Held', c: 150, wann: 'won', f: (w, t) => ab(w, 'schwer') && t.max <= 6 },
  ohne: { i: 'dg14', n: 'Selbst ist der Affe', d: 'Auf Mittel gewinnen, ohne einen Helden zu holen', c: 80, wann: 'won', f: (w, t) => ab(w, 'mittel') && !t.held },
  sorte: { i: 'dg0', n: 'Eine Sorte', d: 'Auf Mittel gewinnen mit nur einer Affenart. Held erlaubt', c: 100, wann: 'won', f: (w, t) => ab(w, 'mittel') && t.arten.length === 1 },
  still: { i: 'ko9', n: 'Finger weg', d: 'Auf Mittel gewinnen, ohne eine Fähigkeit einzusetzen', c: 80, wann: 'won', f: (w, t) => ab(w, 'mittel') && !t.ab },
  bunt: { i: 'dg3', n: 'Bunte Truppe', d: 'Mit 12 verschiedenen Affenarten auf dem Feld gewinnen', c: 60, wann: 'won', f: w => new Set(w.towers.filter(t => !t.hero).map(t => t.type)).size >= 12 },
  knapp: { i: 'ko7', n: 'Um Haaresbreite', d: 'Mit höchstens 3 Leben gewinnen, nicht bei „Ein Leben“', c: 60, wann: 'won', f: w => w.lives <= 3 && w.regel !== 'pur' },
  drei: { i: 'zn3', n: 'Dreifache Spitze', d: 'Mit drei Affen auf Stufe 5 gewinnen', c: 60, wann: 'won', f: w => S5(w) >= 3 },
  profi: { i: 'sy8', n: 'Meisterprüfung', d: 'Eine Karte für Experten auf Schwer gewinnen', c: 150, wann: 'won', f: w => ab(w, 'schwer') && w.map.stufe === 'Experte' },
  voll: { i: 'sy7', n: 'Volles Haus', d: '25 Affen gleichzeitig auf dem Feld haben', c: 60, wann: 'end', f: w => w.towers.length >= 25 },
  reich: { i: 'dg1', n: 'Sparfuchs', d: '10.000 Münzen auf einmal besitzen', c: 60, wann: 'end', f: w => w.coins >= 1e4 },
  allein: { i: 'sy12', n: 'Einer für alle', d: 'Gewinnen, obwohl nur ein einziger Affe auf dem Feld war', c: 250, wann: 'won', geheim: 1, f: (w, t) => t.max === 1 },
  verkauf: { i: 'sy9', n: 'Ausverkauf', d: 'In einer Partie 20 Affen verkaufen', c: 30, wann: 'end', geheim: 1, f: (w, t) => t.sell >= 20 },
  auweia: { i: 'zn5', n: 'Aller Anfang ist schwer', d: 'Vor Runde 10 verlieren', c: 20, wann: 'lost', geheim: 1, f: w => !w.fs && w.round < 10 },
};
export const KNIFF_IDS = Object.keys(KNIFFE), KNIFF_POKAL = 4;
// Abzeichen je Affe und Held: Siegpunkte sammelt, wer beim Sieg auf dem Feld steht (Affen ab Stufe 3, Helden ab Level 10)
export const ABZ = [{ n: 'Bronze', sel: 'bronze', p: 2, c: 10 }, { n: 'Silber', sel: 'silber', p: 10, c: 25 }, { n: 'Gold', sel: 'gold', p: 30, c: 60 }, { n: 'Kristall', sel: 'kristall', p: 75, c: 150 }], PUNKT = { leicht: 1, mittel: 2, schwer: 3 }, AB_STUFE = 3, AB_LEVEL = 10;
export const FIGUREN = [...TOWER_IDS, ...HERO_IDS], figName = k => (TOWERS[k] || HEROES[k]).name;
// Ränge nach Pokalen. Jeder neue Rang bringt einen Sofort-Affen
export const RAENGE = [['Nestling', 0], ['Blattputzer', 8, 'silber'], ['Astschwinger', 25, 'silber'], ['Lianenläufer', 50, 'gold'], ['Fährtenleser', 90, 'gold'], ['Gelee-Schreck', 140, 'gold'], ['Baumwächter', 200, 'gold'], ['Kronenkletterer', 280, 'kristall'], ['Häuptling', 370, 'kristall'], ['Urwaldmeister', 480, 'kristall'], ['Dschungelgeist', 610, 'kristall'], ['Legende', 750, 'kristall']];
export const rangVon = p => { let i = 0; while (RAENGE[i + 1] && p >= RAENGE[i + 1][1]) i++; return i; };
