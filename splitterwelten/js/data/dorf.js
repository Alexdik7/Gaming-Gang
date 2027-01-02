// Dorfbewohner in Zahlen: Namen, Berufe, was sie sagen und was der Händler anbietet. Regeln stehen in js/sim/dorf.js
import { ID } from './blocks.js';
export const MAX_BEWOHNER = 10;
export const LEUTE = ['Jorin', 'Wanda', 'Tebbe', 'Alma', 'Korbin', 'Nele', 'Hauke', 'Svea', 'Matteo', 'Runa', 'Ivo', 'Leni', 'Ansgar', 'Mirja', 'Dario', 'Fenja', 'Ole', 'Tamsin', 'Enno', 'Yaren'];
// Kennung: [Name, was er tut, was er braucht, Zeichen im 24er-Feld]
export const BERUFE = {
  haendler: ['Händler', 'Tauscht jeden Tag andere Waren mit dir, auch Seltenes, Möbel und Baupläne.', 'Braucht nichts weiter.', 'M4 9l1-4h14l1 4M5 9v10h14V9M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M10 19v-5h4v5'],
  bauer: ['Bauer', 'Erntet reife Felder in der Nähe und sät neu aus.', 'Braucht eine Kiste beim Haus und Ackerboden im Umkreis von 18 Blöcken. Saat nimmt er aus der Kiste.', 'M12 21V9M12 13c-4 0-5-3-5-5 3 0 5 2 5 5zM12 11c4 0 5-3 5-5-3 0-5 2-5 5zM12 18c-3 0-4-2-4-4 2 0 4 2 4 4zM12 17c3 0 4-2 4-4-2 0-4 2-4 4z'],
  hirte: ['Hirte', 'Sammelt Wolle, Milch und Eier deiner zahmen Tiere und füttert hungrige.', 'Braucht eine Kiste beim Haus und zahme Tiere im Umkreis von 24 Blöcken. Futter nimmt er aus der Kiste.', 'M9 21V8c0-5 7-5 7 0 0 3-4 3-4 1M6 21h6'],
  koch: ['Koch', 'Kocht aus dem, was in den Kisten der Bewohner liegt, von jedem Gericht bis zu sechs.', 'Braucht eine Kiste und eine Kochstelle beim Haus.', 'M5 11h14v5c0 3-2 4-4 4H9c-2 0-4-1-4-4zM3 11h18M9 8c-2-2 1-2 0-4M14 8c-2-2 1-2 0-4'],
  wache: ['Wache', 'Geht nachts ums Dorf und kämpft gegen Nachtwesen.', 'Eine Kiste beim Haus ist nützlich: Dorthin kommt die Beute.', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 7v9'],
};
// Was er gerade sagt, je nach Lage
export const SPRUCH = {
  neu: ['Ein Haus mit Tür, Bett und Licht. Mehr habe ich nie gesucht.', 'Ich bin lange gelaufen. Darf ich bleiben? Arbeiten kann ich auch.'],
  haus: ['In meinem Haus zieht es. Irgendwo fehlt eine Wand, ein Dach, eine Tür oder Licht.'], bett: ['Mein Bett ist weg. Zeig mir ein anderes, dann ziehe ich um.'],
  kiste: ['Wohin mit allem? Stell mir eine Kiste ins Haus oder gleich daneben.'], herd: ['Ohne Kochstelle wird das nichts. Stell eine ins Haus oder davor.'], zutat: ['In den Kisten liegt gerade nichts, woraus ich etwas kochen könnte.'],
  feld: ['Kein Acker in der Nähe. Mit einer Feldhacke machst du mir einen.'], saat: ['Der Acker liegt brach. Leg mir Saat in die Kiste.'], tier: ['Ich sehe hier kein zahmes Tier, um das ich mich kümmern könnte.'],
  ruhe: ['Gestern war mir etwas auf den Fersen. Heute bleibe ich lieber beim Haus.'], nacht: ['Es ist spät. Morgen früh bin ich wieder da.'], angst: ['Pst. Da draußen ist etwas.'],
  haendler: ['Schau dich um. Morgen habe ich wieder andere Sachen.', 'Ich nehme, was du anbaust, und gebe, was du nirgends findest.'], bauer: ['Die Halme stehen gut. Ich lege alles in die Kiste.', 'Erst ernten, dann säen. So war es schon immer.'],
  hirte: ['Den Tieren geht es gut. Wolle und Milch liegen in der Kiste.', 'Ein sattes Tier ist ein freundliches Tier.'], koch: ['Was die Kisten hergeben, kommt in den Topf.', 'Probier etwas. Es liegt in der Kiste.'], wache: ['Schlaf ruhig. Ich drehe meine Runden.', 'Sie kommen im Dunkeln. Ich auch.'],
};
// Angebote: [was man bekommt, wie viel, wofür, wie oft am Tag]
const W = [['splitter_d', 1, [['gold_b', 2]], 1], ['splitter_d', 1, [['kaesebrot', 3]], 1], ['quarz_d', 3, [['brot', 4]], 2], ['quarz_d', 2, [['kupfer_b', 4]], 2], ['azur_d', 4, [['wolle', 4]], 2], ['gold_b', 1, [['kaese', 4]], 2], ['gold_b', 2, [['apfelkuchen', 2]], 1], ['eisen_b', 2, [['korn', 16]], 3], ['eisen_b', 1, [['ei', 5]], 3], ['kupfer_b', 3, [['ruebe', 10]], 3], ['kupfer_b', 3, [['tomate', 8]], 3], ['saat_mond', 2, [['korn', 10]], 2], ['saat_kuerbis', 3, [['knolle', 8]], 2], ['saat_schote', 2, [['kohl', 6]], 2], ['saat_tomate', 3, [['korn', 8]], 2], ['sattel', 1, [['wolle', 6], ['kupfer_b', 2]], 1], ['glas', 12, [['knolle', 6]], 3], ['marmor', 12, [['kohle_d', 8]], 3], ['festmahl', 1, [['splitter_d', 1]], 1], ['herzstein', 1, [['splitter_d', 3], ['gold_b', 3]], 1]];
const M = [['globus', 1, [['azur_d', 6], ['gold_b', 1]], 1], ['standuhr', 1, [['kupfer_b', 4], ['brot', 4]], 1], ['harfe', 1, [['gold_b', 2], ['wolle', 3]], 1], ['vogelbauer', 1, [['quarz_d', 4], ['gold_b', 1]], 1], ['kronleuchter', 1, [['korn', 20]], 1], ['sessel_rot', 2, [['ei', 6]], 1], ['sessel_blau', 2, [['kohl', 8]], 1], ['bueste', 1, [['kaese', 3]], 1], ['buecher', 2, [['ruebe', 12]], 2], ['palme_topf', 2, [['tomate', 6]], 2], ['kamin', 1, [['kohle_d', 12]], 1]];
export const WAREN = [...W, ...M];
export const PLANPREIS = { mit7: [['korn', 20], ['gold_b', 1]], mit8: [['kaesebrot', 2], ['eisen_b', 4]], mit9: [['ei', 6], ['ruebe', 8]] };
const zieh = (l, n, r) => { l = [...l]; const a = []; while (a.length < n && l.length) a.push(l.splice(r() * l.length | 0, 1)[0]); return a; };
// Angebote eines Händlers an einem Tag. Gleicher Händler, gleicher Tag: gleiche Waren auf allen Handys
export function angebote(nr, tag) { let s = (nr * 7919 + tag * 104729 + 17) >>> 0; const r = () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 1013 >>> 0; return (s ^ s >>> 13) % 100000 / 100000; }; r(); const pl = Object.keys(PLANPREIS), p = pl[(nr + tag) % pl.length]; return [...zieh(W, 4, r), ...zieh(M, 2, r)].map(([k, n, f, mal]) => ({ id: ID[k], n, f: f.map(([q, m]) => [ID[q], m]), mal })).concat({ plan: p, n: 1, f: PLANPREIS[p].map(([q, m]) => [ID[q], m]), mal: 1 }); }
// Alte Truhen in den Ruinen
export const FUNDE = [[['fackel', 4, 8], ['brot', 1, 3], ['stock', 2, 6], ['faser', 3, 8]], [['kupfer_b', 1, 4], ['eisen_b', 1, 2], ['quarz_d', 1, 3], ['azur_d', 1, 4], ['kohle_d', 3, 8]], [['saat_kohl', 1, 3], ['saat_tomate', 1, 3], ['saat_schote', 1, 2], ['saat_mond', 1, 2], ['saat_kuerbis', 1, 2]], [['gold_b', 1, 1], ['splitter_d', 1, 1], ['staub', 2, 4], ['sattel', 1, 1], ['mosaik', 4, 8], ['kassette', 4, 8]]];
export function fund(r = Math.random, F = FUNDE) { const c = {}; for (const g of F) { const [k, a, b] = g[r() * g.length | 0]; c[ID[k]] = (c[ID[k]] || 0) + a + (r() * (b - a + 1) | 0); } return c; }
