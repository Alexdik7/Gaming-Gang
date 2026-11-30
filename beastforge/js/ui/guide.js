// Spielhilfe: kurze Erklärungen aller Systeme, aus dem Pause-Menü und den Optionen erreichbar.
// Zahlen kommen aus config.js, damit die Hilfe nach Balance-Änderungen stimmt.
import { BAL } from '../config.js';
import { APEX_LVL } from '../data/creatures.js';
import { FUSE, FUSIONS } from '../data/fusions.js';

const pct = v => Math.round(v * 100) + ' %';
export const GUIDE = () => [
  { icon: '🐾', title: 'Kreaturen & Pfade', text: `Jede Kreatur hat <b>3 Pfade</b> mit je 5 Stufen. Du darfst höchstens 2 Pfade ausbauen, und nur einer davon geht über Stufe ${BAL.cross.second} hinaus. Stufe 5 gibt es je Kreatur nur auf einem Pfad.` },
  { icon: '🌱', title: 'Entwicklungen', text: `Kreaturen sammeln dauerhaft <b>Charakter-XP</b>. Mit dem Level schalten sie neue Formen frei, die du im Kampf mit Münzen erweckst. Ab Level ${APEX_LVL} gibt es die <b>Urform</b> mit der Ultimate „Urkraft“.` },
  { icon: '✦', title: 'Mega-Formen', text: `Eine Kreatur mit einem Pfad auf <b>Stufe 5</b>, ${BAL.run.mega.kills} Besiegten im Run und Charakter-Level ${BAL.run.mega.lvl} kann zur Mega-Form werden. Der Pfad bestimmt die Art: <b>Zorn</b> (Explosionen), <b>Bann</b> (betäubt, stärkt andere) oder <b>Klinge</b> (kritische Treffer). Jede Art hat eine eigene Spezialattacke.` },
  { icon: '⚭', title: 'Fusionen', text: `Stelle zwei passende Kreaturen höchstens ${FUSE.range} Felder auseinander, erwecke beide mindestens einmal und verschmelze sie im Upgrade-Fenster. Es gibt ${FUSIONS.length} Fusionen – der <b>⚭-Knopf</b> oben zeigt alle Rezepte. Auch Fusionen können Mega werden (${BAL.run.megaFuse.kills} Besiegte, Level ${BAL.run.megaFuse.lvl}).` },
  { icon: '⛩', title: 'Ahnenform', text: 'Hast du von einer Kreatur alle drei Pfade auf Stufe 5 (auf drei Exemplaren), verschmelzen sie zur Ahnenform. Das geht mehrmals – jeder Grad macht sie stärker.' },
  { icon: '🔥', title: 'Combo', text: `Besiegst du Gegner schnell hintereinander (innerhalb von ${BAL.combo.window} s), wächst die <b>Combo</b>. An festen Stufen gibt es Bonus-Münzen und kürzere Abklingzeiten.` },
  { icon: '🌈', title: 'Elemente & Reaktionen', text: `Trifft ein zweites Element auf einen Gegner, der schon eines trägt, löst das eine <b>Reaktion</b> aus (z. B. Feuer + Eis). Mehrere Reaktionen kurz nacheinander ergeben eine <b>Kettenreaktion</b> mit +${pct(BAL.elem.chainMul)} je Glied. Mische also deine Elemente.` },
  { icon: '👹', title: 'Bosse', text: `Vor seinem Atem lädt ein Boss ${BAL.boss.tele} s auf – rote Kreise zeigen die Ziele. In dieser Zeit nimmt er <b>+${pct(BAL.boss.weakMul)} Schaden</b>. Genug Schaden <b>unterbricht</b> den Angriff, und der Boss taumelt. Hebe Fähigkeiten und Kräfte für diesen Moment auf.` },
  { icon: '🐺', title: 'Rudel & Synergien', text: `Kreaturen, die dicht beieinander stehen (${BAL.run.packR} Felder), bilden ein <b>Rudel</b> und stärken sich. Bestimmte Paare haben zusätzlich eine <b>Synergie</b> – die Liste steht in der Kreaturen-Sammlung.` },
  { icon: '⚡', title: 'Kräfte', text: 'Kräfte sind Verbrauchsgegenstände: Seelenbombe, Frost, Raserei, Münzregen, Heilung und Sofort-Kreaturen. Du bekommst sie für Runs, Tagesaufgaben und aus Truhen. Der ⚡-Knopf oben öffnet sie.' },
  { icon: '🤝', title: 'Koop', text: `Jeder Spieler hat eigenes Geld, eigene Kreaturen und einen eigenen Helden. Stehen Kreaturen <b>beider</b> Spieler nah beieinander (${BAL.coop.linkR} Felder), entsteht ein <b>Seelenband</b>: +${pct(BAL.coop.linkDmg)} Schaden und +${pct(BAL.coop.linkRate)} Tempo für beide.` },
  { icon: '⛩', title: 'Akademie, Turm & Events', text: 'Shinobi-Punkte gibst du in der <b>Akademie</b> für dauerhafte Boni aus; Meisterprüfungen schalten Spezialisierungen frei. Der <b>Prüfungsturm</b> hat 10 Etagen mit eigenen Regeln. Jede Woche läuft ein <b>Event</b> mit eigenem Event-Kampf. Für fast alles gibt es Truhen.' },
];
const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
export const guideHtml = () => `<div class="guide">${GUIDE().map((g, i) => `<details ${i === 0 ? 'open' : ''}><summary><span>${g.icon}</span>${esc(g.title)}</summary><p>${g.text}</p></details>`).join('')}</div>`;
