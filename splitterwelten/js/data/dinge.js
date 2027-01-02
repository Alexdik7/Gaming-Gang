// Alles, was kein Baustoff ist: Werkzeuge, Rohstoffe, Essen. Dazu Rezepte, Schmelzen, Beute. Nummern ab 1000, nur hinten anhängen.
import { S, ID, stoff } from './blocks.js';
export const D = [], AB = 1000;
const neu = (k, name, o) => { const d = { k, name, ding: 1, ...o }; d.id = D.push(d) - 1 + AB; ID[k] = d.id; };
export const I = id => id >= AB ? D[id - AB] : S[id];
export const STUFEN = [null, { k: 'holz', n: 'Holz', tempo: 2, haelt: 60 }, { k: 'stein', n: 'Stein', tempo: 3, haelt: 130 }, { k: 'kupfer', n: 'Kupfer', tempo: 4.2, haelt: 220 }, { k: 'eisen', n: 'Eisen', tempo: 5.6, haelt: 420 }, { k: 'splitter', n: 'Splitter', tempo: 8, haelt: 1400 }];
const WZ = { hacke: ['hacke', 2, 'Für Stein und Erze'], axt: ['axt', 3, 'Für alles aus Holz'], schaufel: ['schaufel', 1.5, 'Für Erde, Sand und Schnee'], klinge: ['klinge', 4, 'Zum Kämpfen'] };
for (let i = 1; i < 6; i++) for (const w in WZ) neu(w + i, STUFEN[i].n + WZ[w][0], { gr: 'werk', wz: w, stufe: i, haelt: STUFEN[i].haelt, wucht: Math.round(WZ[w][1] + (i - 1) * (w === 'klinge' ? 1.5 : 1)), text: WZ[w][2] });
const R = (k, n, t) => neu(k, n, { gr: 'roh', text: t });
R('stock', 'Stock', 'Griff für Werkzeug und Fackeln'); R('faser', 'Pflanzenfaser', 'Aus hohem Gras und Farn'); R('fell', 'Fell', 'Von Wollhörnern und Steinkeilern');
R('kohle_d', 'Kohle', 'Brennt lange'); R('kupfer_d', 'Rohkupfer', 'Im Ofen schmelzen'); R('eisen_d', 'Roheisen', 'Im Ofen schmelzen'); R('gold_d', 'Rohgold', 'Im Ofen schmelzen');
R('kupfer_b', 'Kupferbarren', 'Für Werkzeug und Lampen'); R('eisen_b', 'Eisenbarren', 'Für starkes Werkzeug'); R('gold_b', 'Goldbarren', 'Edel und weich');
R('quarz_d', 'Sonnenquarz', 'Leuchtet von innen'); R('azur_d', 'Azurstein', 'Tiefblau, gut zum Färben'); R('splitter_d', 'Weltensplitter', 'Ein Stück der zerbrochenen Welt'); R('staub', 'Splitterstaub', 'Bleibt von Splitterlingen übrig');
const E = (k, n, satt, heil, t) => neu(k, n, { gr: 'essen', satt, heil, text: t || `Macht ${satt} satt` + (heil ? `, heilt ${heil}` : '') });
E('beere', 'Dornbeeren', 2, 0); E('apfel', 'Lindenapfel', 4, 0); E('dattel', 'Datteln', 3, 0); E('fleisch', 'Rohes Fleisch', 2, 0, 'Besser erst braten'); E('braten', 'Braten', 9, 2); E('pilz', 'Gebratener Pilz', 5, 1); E('bratapfel', 'Bratapfel', 6, 2); E('eintopf', 'Wandereintopf', 14, 6);

// ---- Abbauen ----
const BRAUCHT = { kohle: 1, kupfer: 2, eisen: 2, gold: 3, sonnenquarz: 3, azur: 4, splitter: 4 };
export function werkArt(s) { if (s.ton === 'holz') return 'axt'; if (s.art !== 'voll') return ''; if (s.gr === 'natur' && s.k !== 'eis') return 'schaufel'; return s.ton === 'stein' || s.k === 'eis' ? 'hacke' : ''; }
export const braucht = s => BRAUCHT[s.k] || (s.gr === 'stein' ? 1 : 0);
// Sekunden zum Abbauen mit Werkzeug w (oder nichts)
export function dauer(s, w) { const a = werkArt(s), passt = w && w.wz === a, n = braucht(s); return s.hart * 1.35 * (n && !(passt && w.stufe >= n) ? 2.4 : 1) / (passt ? STUFEN[w.stufe].tempo : 1); }
// Was fällt heraus? [[Nummer, Anzahl]…]
const ERZ = { kohle: ['kohle_d', 1, 2], kupfer: ['kupfer_d', 1, 2], eisen: ['eisen_d', 1, 1], gold: ['gold_d', 1, 1], sonnenquarz: ['quarz_d', 1, 3], azur: ['azur_d', 2, 4], splitter: ['splitter_d', 1, 1] };
export function beute(v, w, r = Math.random) {
  const s = S[stoff(v)], n = braucht(s); if (!s.gr && !s.gibt) return []; if (n && !(w?.wz === 'hacke' && w.stufe >= n)) return [];
  const e = ERZ[s.k]; if (e) return [[ID[e[0]], e[1] + (r() * (e[2] - e[1] + 1) | 0)]];
  if (s.k === 'halm') { const q = r(); return q < .5 ? [[ID.faser, 1]] : q > .88 ? [[s.id, 1]] : []; } if (s.k === 'farn') return [[ID.farn, 1], ...(r() < .5 ? [[ID.faser, 1]] : [])];
  if (s.k === 'dorn') return [[ID.beere, 1 + (r() * 3 | 0)], ...(r() < .4 ? [[ID.stock, 1]] : []), ...(r() < .15 ? [[s.id, 1]] : [])];
  const l = [[s.gibt ? ID[s.gibt] : s.id, 1]]; if (s.art === 'laub') { const q = r(); if (q < .12 && s.k !== 'tanne_la') l.push([s.k === 'palme_la' ? ID.dattel : ID.apfel, 1]); else if (q > .9) l.push([ID.stock, 1]); } return l;
}
// ---- Werken: ort '' = überall, 'tisch' = nur am Werktisch. '#…' = Gruppe ----
export const GR = { '#br': ['linde_br', 'bernstein_br', 'tanne_br', 'bluete_br', 'palme_br'], '#st': ['linde_st', 'bernstein_st', 'tanne_st', 'bluete_st', 'palme_st'], '#stein': ['stein', 'tief', 'mauer'], '#kohle': ['kohle_d', 'kohle'], '#glut': ['quarz_d', 'kupfer_b', 'leucht'] };
export const GRN = { '#br': 'Bretter', '#st': 'Stamm', '#stein': 'Stein', '#kohle': 'Kohle', '#glut': 'Quarz, Kupfer oder Leuchtkraut' };
export const REZEPTE = []; const rz = (gr, ort, gibt, n, ...aus) => REZEPTE.push({ i: REZEPTE.length, gr, ort, gibt: ID[gibt], n, aus });
for (const b of ['linde', 'bernstein', 'tanne', 'bluete', 'palme']) rz('grund', '', b + '_br', 4, [b + '_st', 1]);
rz('grund', '', 'stock', 4, ['#br', 2]); rz('grund', '', 'werktisch', 1, ['#br', 4]); rz('grund', '', 'fackel', 4, ['stock', 1], ['#kohle', 1]);
rz('grund', 'tisch', 'ofen', 1, ['#stein', 8]); rz('grund', 'tisch', 'kiste', 1, ['#br', 8]); rz('grund', 'tisch', 'tuer_u', 1, ['#br', 6]); rz('grund', 'tisch', 'matte', 1, ['fell', 2], ['#br', 2]); rz('grund', 'tisch', 'matte', 1, ['faser', 8], ['#br', 2]);
['#br', '#stein', 'kupfer_b', 'eisen_b', 'splitter_d'].forEach((m, i) => { for (const [w, n, g] of [['hacke', 3, 2], ['axt', 3, 2], ['schaufel', 1, 2], ['klinge', 2, 1]]) rz('werk', 'tisch', w + (i + 1), 1, [m, n], ['stock', g]); });
rz('roh', 'tisch', 'splitter_d', 1, ['staub', 6]); rz('roh', 'tisch', 'faser', 2, ['schilf', 1]);
rz('essen', 'tisch', 'eintopf', 1, ['braten', 1], ['pilz', 1], ['beere', 2]);
rz('bau', 'tisch', 'mauer', 4, ['stein', 4]); rz('bau', 'tisch', 'ziegel', 4, ['stein', 4]); rz('bau', 'tisch', 'tiefziegel', 4, ['tief', 4]); rz('bau', 'tisch', 'fliese', 4, ['marmor', 4]);
rz('bau', 'tisch', 'schindel', 6, ['backstein', 4]); rz('bau', 'tisch', 'schindel_b', 6, ['schindel', 6], ['azur_d', 1]); rz('bau', 'tisch', 'schindel_b', 6, ['schindel', 6], ['glocke', 2]); rz('bau', 'tisch', 'stroh', 3, ['faser', 6]); rz('bau', 'tisch', 'fachwerk', 4, ['#br', 2], ['ton', 2]); rz('bau', 'tisch', 'laterne', 2, ['glas', 4], ['#glut', 1]);
rz('farbe', 'tisch', 'putz_weiss', 8, ['sand', 4], ['ton', 2]);
for (const [k, ...m] of [['grau', 'stein'], ['schwarz', '#kohle'], ['rot', 'mohn'], ['orange', 'mohn', 'stern'], ['gelb', 'stern'], ['gruen', 'farn'], ['tuerkis', 'glocke', 'farn'], ['blau', 'glocke'], ['lila', 'mohn', 'glocke'], ['rosa', 'mohn', 'sand'], ['braun', 'erde']]) rz('farbe', 'tisch', 'putz_' + k, 8, ['putz_weiss', 8], ...m.map(q => [q, 1]));
export const RGRUPPEN = { grund: 'Grundlagen', werk: 'Werkzeug', roh: 'Material', bau: 'Bauen', farbe: 'Farben', essen: 'Essen' };
// ---- Ofen ----
export const SCHMELZ = {}; for (const [a, b] of [['kupfer_d', 'kupfer_b'], ['kupfer', 'kupfer_b'], ['eisen_d', 'eisen_b'], ['eisen', 'eisen_b'], ['gold_d', 'gold_b'], ['gold', 'gold_b'], ['sand', 'glas'], ['ton', 'backstein'], ['stein', 'marmor'], ['fleisch', 'braten'], ['kappe', 'pilz'], ['apfel', 'bratapfel'], ...GR['#st'].map(k => [k, 'kohle_d'])]) SCHMELZ[ID[a]] = ID[b];
export const GARZEIT = 6, BRENN = { [ID.kohle_d]: 48, [ID.kohle]: 48, [ID.stock]: 3 }; for (const k of GR['#br']) BRENN[ID[k]] = 6; for (const k of GR['#st']) BRENN[ID[k]] = 12;
