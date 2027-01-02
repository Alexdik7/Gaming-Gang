// Alles, was kein Baustoff ist: Werkzeuge, Rohstoffe, Essen. Dazu Rezepte, Schmelzen, Beute. Nummern ab 1000, nur hinten anhängen.
import { S, ID, stoff, lage } from './blocks.js'; import { FELD, GERICHTE } from './hof.js'; import { RUNEN, RGR, STAEBE } from './magie.js';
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

// v0.5 Hof
neu('harke1', 'Feldhacke', { gr: 'werk', wz: 'harke', stufe: 1, haelt: 90, wucht: 2, text: 'Macht aus Erde einen Acker' }); neu('harke3', 'Kupferfeldhacke', { gr: 'werk', wz: 'harke', stufe: 3, haelt: 320, wucht: 3, text: 'Pflügt, sät und erntet drei mal drei Felder, solange du sie dabeihast' });
neu('schere', 'Schere', { gr: 'werk', wz: 'schere', stufe: 3, haelt: 160, wucht: 2, text: 'Zum Scheren zahmer Wollhörner' }); const Ho = (k, n, text, o) => neu(k, n, { gr: 'hof', text, ...o });
Ho('krug', 'Milchkrug', 'Zum Melken, einer reicht für immer'); Ho('sattel', 'Sattel', 'Für zahme Windläufer und Steinkeiler');
for (const [k, n] of [['korn', 'Kornsaat'], ['kohl', 'Kohlsaat'], ['tomate', 'Tomatensaat'], ['schote', 'Schotensaat'], ['kuerbis', 'Kürbiskerne'], ['mond', 'Mondbeersaat']]) Ho('saat_' + k, n, 'Auf Ackerboden säen', { saat: k === 'mond' ? 'mondbeere' : k });
Ho('korn', 'Goldkorn', 'Für Mehl, und viele Tiere mögen es'); Ho('mehl', 'Mehl', 'Zum Backen'); Ho('zucker', 'Schilfzucker', 'Zum Backen und für Getränke'); Ho('milch', 'Milch', 'Vom zahmen Glockler'); Ho('ei', 'Plusterei', 'Vom zahmen Pluster'); Ho('butter', 'Butter', 'Aus Milch'); Ho('kaese', 'Käse', 'Aus viel Milch'); Ho('wolle', 'Wolle', 'Wird zu Tuch');
const Er = (k, n, satt, o) => neu(k, n, { gr: 'essen', satt, heil: 0, text: `Macht ${satt} satt, gekocht viel besser`, ...o });
Er('ruebe', 'Glutrübe', 3, { saat: 'ruebe', text: 'Essen oder wieder einpflanzen' }); Er('knolle', 'Erdknolle', 1, { saat: 'knolle', text: 'Einpflanzen oder kochen' }); Er('kohl', 'Blaukohl', 3); Er('tomate', 'Sonnentomate', 3); Er('schote', 'Feuerschote', 1); Er('mondbeere', 'Mondbeere', 2);
for (const [k, n, , satt, heil, wirk] of GERICHTE) neu(k, n, { gr: 'essen', satt, heil, wirk, text: `Macht ${satt} satt` + (heil ? `, heilt ${heil}` : '') });

// v0.7 Technik
R('kupfer_g', 'Kupfergrieß', 'Aus dem Erzspalter. Jeder Grieß wird ein Barren'); R('eisen_g', 'Eisengrieß', 'Aus dem Erzspalter. Jeder Grieß wird ein Barren'); R('gold_g', 'Goldgrieß', 'Aus dem Erzspalter. Jeder Grieß wird ein Barren');
neu('draht', 'Kupferdraht', { gr: 'technik', text: 'Erst einen Schalter antippen, dann alles, was er schalten soll. Nutzt sich nicht ab' }); neu('lore', 'Lore', { gr: 'technik', text: 'Auf Schienen setzen, antippen und losfahren' });

// v0.8 Magie
const Ma = (k, n, text, o) => neu(k, n, { gr: 'magie', text, ...o }); for (const k in STAEBE) Ma(k, STAEBE[k].n, `${STAEBE[k].plaetze} Runen, ${STAEBE[k].kraft} Magiekraft` + (STAEBE[k].macht > 1 ? `, Zauber treffen ${Math.round(STAEBE[k].macht * 100 - 100)} % stärker` : ''), { stab: 1 });
Ma('rune', 'Leere Rune', 'Wird am Runentisch zu einem Zauber'); for (const k in RUNEN) Ma('r_' + k, 'Rune ' + RUNEN[k].n, RUNEN[k].t, { rune: k });

for (const [k, t] of [['herd', 'Hier kochst du alles vom Hof'], ['trog', 'Futter hinein, zahme Tiere bedienen sich'], ['brunnen', 'Macht Ackerboden ringsum feucht'], ['scheuche_u', 'Pflanzen in der Nähe wachsen schneller'], ['heu', 'Baustoff vom Feld']]) S[ID[k]].text = t;
// ---- Abbauen ----
const BRAUCHT = { kohle: 1, kupfer: 2, eisen: 2, gold: 3, sonnenquarz: 3, azur: 4, splitter: 4 };
export function werkArt(s) { if (s.ton === 'holz') return 'axt'; if (s.art === 'modell' && s.ton === 'stein') return 'hacke'; if (s.art !== 'voll') return ''; if (s.gr === 'natur' && s.k !== 'eis') return 'schaufel'; return s.ton === 'stein' || s.k === 'eis' ? 'hacke' : ''; }
export const braucht = s => BRAUCHT[s.k] || (s.gr === 'stein' ? 1 : 0);
// Sekunden zum Abbauen mit Werkzeug w (oder nichts)
export function dauer(s, w) { const a = werkArt(s), passt = w && w.wz === a, n = braucht(s); return s.hart * 1.35 * (n && !(passt && w.stufe >= n) ? 2.4 : 1) / (passt ? STUFEN[w.stufe].tempo : 1); }
// Was fällt heraus? [[Nummer, Anzahl]…]
const ERZ = { kohle: ['kohle_d', 1, 2], kupfer: ['kupfer_d', 1, 2], eisen: ['eisen_d', 1, 1], gold: ['gold_d', 1, 1], sonnenquarz: ['quarz_d', 1, 3], azur: ['azur_d', 2, 4], splitter: ['splitter_d', 1, 1] };
export function beute(v, w, r = Math.random) {
  const s = S[stoff(v)], n = braucht(s); if (s.feld) { const F = FELD[s.feld], reif = (lage(v) & 3) === 3; return F.saat === F.frucht ? [[ID[F.saat], reif ? F.n[0] + (r() * (F.n[1] - F.n[0] + 1) | 0) : 1]] : [...(reif ? [[ID[F.frucht], F.n[0] + (r() * (F.n[1] - F.n[0] + 1) | 0)]] : []), [ID[F.saat], reif && r() < .6 ? 2 : 1]]; } if (!s.gr && !s.gibt) return []; if (n && !(w?.wz === 'hacke' && w.stufe >= n)) return [];
  const e = ERZ[s.k]; if (e) return [[ID[e[0]], e[1] + (r() * (e[2] - e[1] + 1) | 0)]];
  if (s.k === 'halm') { const q = r(); return q < .5 ? [[ID.faser, 1]] : q < .68 ? [[ID.saat_korn, 1]] : q > .88 ? [[s.id, 1]] : []; } if (s.k === 'farn') return [[ID.farn, 1], ...(r() < .5 ? [[ID.faser, 1]] : [])];
  if (s.k === 'dorn') return [[ID.beere, 1 + (r() * 3 | 0)], ...(r() < .4 ? [[ID.stock, 1]] : []), ...(r() < .15 ? [[s.id, 1]] : [])];
  const l = [[s.gibt ? ID[s.gibt] : s.id, 1]]; if (s.art === 'laub') { if (ID['setz_' + s.k.slice(0, -3)] && r() < .07) l.push([ID['setz_' + s.k.slice(0, -3)], 1]); const q = r(); if (q < .12 && s.k !== 'tanne_la') l.push([s.k === 'palme_la' ? ID.dattel : ID.apfel, 1]); else if (q > .9) l.push([ID.stock, 1]); } return l;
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
// ---- v0.4 Bau-Paket ----
const bauR = (k, n, ...a) => rz('bau', 'tisch', k, n, ...a), moe = (k, n, ...a) => rz('moebel', 'tisch', k, n, ...a), tuchV = k => 'tuch_' + k;
bauR('glatt', 4, ['ziegel', 4]); bauR('zier', 4, ['glatt', 4]); bauR('pflaster', 4, ['kies', 2], ['stein', 2]); bauR('moosziegel', 4, ['ziegel', 4], ['farn', 1]); bauR('rissziegel', 4, ['ziegel', 4], ['kies', 1]);
bauR('schiefer', 6, ['tief', 4], ['ton', 2]); bauR('granit', 6, ['stein', 4], ['backstein', 2]); bauR('basalt', 6, ['tief', 4], ['#kohle', 1]); bauR('kalk', 6, ['stein', 4], ['sand', 2]); for (const k of ['schiefer', 'granit', 'basalt', 'kalk']) bauR(k + '_z', 4, [k, 4]);
bauR('kassette', 4, ['marmor', 4]); bauR('kannelur', 4, ['marmor', 4]); bauR('terrakotta', 4, ['backstein', 2], ['ton', 2]); bauR('mosaik', 8, ['marmor', 8], ['azur_d', 2]);
bauR('kupfer_bl', 8, ['kupfer_b', 2]); bauR('kupfer_gr', 8, ['kupfer_bl', 8], ['farn', 1]); bauR('eisen_bl', 8, ['eisen_b', 2]); bauR('gold_bl', 8, ['gold_b', 2]); bauR('gitter', 8, ['eisen_b', 1]);
for (const b of ['linde', 'bernstein', 'tanne', 'bluete', 'palme']) bauR(b + '_pk', 4, [b + '_br', 4]); bauR('mooreiche', 8, ['#br', 8], ['#kohle', 1]); bauR('weissholz', 8, ['#br', 8], ['putz_weiss', 1]); bauR('balken', 4, ['#st', 4]);
bauR('fachwerk_x', 4, ['fachwerk', 4]); bauR('fachwerk_i', 4, ['fachwerk', 4]); bauR('schindel_g', 6, ['schindel', 6], ['farn', 1]); bauR('schindel_s', 6, ['schiefer', 4]); bauR('schindel_h', 6, ['#br', 4]);
bauR('glas_s', 4, ['glas', 4], ['stock', 2]); bauR('glas_r', 4, ['glas', 4], ['stein', 1]); for (const [k, f] of [['rot', 'mohn'], ['gelb', 'stern'], ['gruen', 'farn'], ['blau', 'glocke']]) bauR('bunt_' + k, 4, ['glas', 4], [f, 1]); bauR('bunt_lila', 4, ['glas', 4], ['mohn', 1], ['glocke', 1]);
bauR('papier', 2, ['faser', 4], ['stock', 2], ['fackel', 1]); bauR('hecke', 4, ['farn', 2], ['stock', 2]);
for (const [k, br] of [['moor', 'mooreiche'], ['weiss', 'weissholz']]) bauR(`tuer_${k}_u`, 1, [br, 6]); bauR('tuer_glas_u', 1, ['#br', 2], ['glas', 4]); bauR('tuer_eisen_u', 1, ['eisen_b', 3]);
rz('farbe', 'tisch', 'tuch_weiss', 4, ['faser', 4]); rz('farbe', 'tisch', 'tuch_weiss', 8, ['fell', 2]); for (const [k, ...z] of [['grau', 'stein'], ['schwarz', '#kohle'], ['rot', 'mohn'], ['orange', 'mohn', 'stern'], ['gelb', 'stern'], ['gruen', 'farn'], ['tuerkis', 'glocke', 'farn'], ['blau', 'glocke'], ['lila', 'mohn', 'glocke'], ['rosa', 'mohn', 'sand'], ['braun', 'erde']]) rz('farbe', 'tisch', tuchV(k), 8, ['tuch_weiss', 8], ...z.map(q => [q, 1]));
moe('stuhl', 2, ['#br', 3], ['stock', 2]); moe('hocker', 2, ['#br', 2], ['stock', 2]); moe('bank', 2, ['#br', 4], ['eisen_b', 1]); moe('tisch', 2, ['#br', 4], ['stock', 2]); moe('tisch_d', 2, ['mooreiche', 4], ['stock', 2]); moe('tisch_m', 2, ['marmor', 4], ['eisen_b', 1]);
for (const k of ['rot', 'gruen', 'blau']) { moe('sessel_' + k, 1, ['#br', 2], [tuchV(k), 3]); moe(`bett_${k}_f`, 1, ['#br', 4], [tuchV(k), 2], ['tuch_weiss', 1]); }
moe('buecher', 1, ['#br', 4], ['faser', 3]); moe('wandbrett', 2, ['#br', 3], ['ton', 1]); moe('schrank', 1, ['#br', 8], ['gold_d', 1]); moe('schrank', 1, ['#br', 8], ['kupfer_b', 1]); moe('fass', 1, ['#br', 6], ['eisen_b', 1]); moe('theke', 2, ['weissholz', 4], ['glatt', 2]); moe('spuele', 1, ['weissholz', 3], ['glatt', 2], ['eisen_b', 1]);
for (const k of ['mohn', 'glocke', 'stern']) moe('topf_' + k, 1, ['terrakotta', 1], [k, 1]); moe('palme_topf', 1, ['terrakotta', 1], ['hecke', 1], ['stock', 1]); moe('kasten', 1, ['#br', 2], ['mohn', 1], ['stern', 1]);
moe('haengelampe', 2, ['eisen_b', 1], ['fackel', 2]); moe('wandlampe', 2, ['stock', 2], ['fackel', 2], ['faser', 2]); moe('stehlampe', 1, ['kupfer_b', 1], ['fackel', 1]); moe('kronleuchter', 1, ['gold_b', 2], ['fackel', 4]); moe('kerzen', 2, ['fell', 1], ['faser', 1]); moe('kamin', 1, ['backstein', 6], ['#st', 1], ['#kohle', 1]);
moe('leiter', 4, ['stock', 7]); moe('falltuer', 2, ['#br', 4]); moe('tor', 1, ['#br', 2], ['stock', 4]); for (const [k, f] of [['gruen', 'farn'], ['blau', 'glocke'], ['holz', 'erde']]) moe('laden_' + k, 2, ['#br', 3], [f, 1]);
for (const k of ['rot', 'blau', 'weiss']) moe('vorhang_' + k, 2, [tuchV(k), 2], ['stock', 1]); for (const k of ['rot', 'blau', 'gelb']) moe('fahne_' + k, 1, [tuchV(k), 2], ['stock', 2]); moe('teppich', 2, ['tuch_rot', 1], ['tuch_gelb', 1], ['tuch_blau', 1]);
moe('bild1', 1, ['tuch_weiss', 1], ['stock', 4], ['farn', 1]); moe('bild2', 1, ['tuch_weiss', 1], ['stock', 4], ['glocke', 1]); moe('bild3', 1, ['tuch_weiss', 1], ['stock', 4], ['mohn', 1]); moe('uhr', 1, ['#br', 2], ['kupfer_b', 1]); moe('bueste', 1, ['marmor', 3]);
// ---- v0.5 Hof und Küche ('topf' = an der Kochstelle) ----
const hof = (k, n, ...a) => rz('hof', 'tisch', k, n, ...a); hof('harke1', 1, ['#br', 2], ['stock', 2]); hof('harke3', 1, ['kupfer_b', 2], ['stock', 2]); hof('herd', 1, ['#stein', 6], ['#st', 1], ['#kohle', 1]); hof('schere', 1, ['kupfer_b', 2]); hof('krug', 1, ['ton', 3]); hof('sattel', 1, ['fell', 3], ['faser', 4], ['kupfer_b', 1]);
hof('trog', 1, ['#br', 4], ['faser', 2]); hof('brunnen', 1, ['mauer', 6], ['#br', 2], ['kupfer_b', 1]); hof('heu', 2, ['korn', 2], ['faser', 2]); hof('scheuche_u', 1, ['kuerbis', 1], ['stock', 3], ['heu', 1]); hof('kuerbis_l', 1, ['kuerbis', 1], ['fackel', 1]); hof('saat_kuerbis', 3, ['kuerbis', 1]); rz('farbe', 'tisch', 'tuch_weiss', 4, ['wolle', 1]); rz('grund', 'tisch', 'matte', 1, ['wolle', 2], ['#br', 2]);
const zut = (k, n, ...a) => rz('zutat', 'topf', k, n, ...a); zut('mehl', 1, ['korn', 2]); zut('zucker', 2, ['schilf', 1]); zut('butter', 1, ['milch', 1]); zut('kaese', 1, ['milch', 2]); rz('topf', 'topf', 'eintopf', 1, ['braten', 1], ['pilz', 1], ['beere', 2]); for (const [k, , gr, , , , aus] of GERICHTE) rz(gr, 'topf', k, 1, ...aus);
export const RGRUPPEN = { ...RGR, zutat: 'Zutaten', topf: 'Herzhaft', back: 'Gebackenes', trunk: 'Getränke', grund: 'Grundlagen', technik: 'Technik', magie: 'Magie', werk: 'Werkzeug', hof: 'Hof', roh: 'Material', bau: 'Bauen', moebel: 'Möbel', farbe: 'Farben', essen: 'Essen' };
// ---- v0.6 ----
for (const [k, t] of [['herzstein', 'Nachtwesen tauchen im Umkreis von 24 Blöcken nicht mehr auf'], ['globus', 'Zeigt den Himmel, wie er früher war'], ['standuhr', 'Geht seit Jahrhunderten nach'], ['harfe', 'Spielt leise, wenn es windig ist'], ['vogelbauer', 'Macht warmes Licht']]) S[ID[k]].text = t;
rz('grund', 'tisch', 'herzstein', 1, ['splitter_d', 4], ['gold_b', 2], ['quarz_d', 2], ['glatt', 4]);
// ---- v0.7 Technik ----
const te = (k, n, ...a) => rz('technik', 'tisch', k, n, ...a);
te('welle', 4, ['#br', 2], ['kupfer_b', 1]); te('zahnrad', 2, ['#br', 3], ['kupfer_b', 2]); te('wasserrad', 1, ['#br', 8], ['welle', 1], ['eisen_b', 1]); te('windrad', 1, ['#br', 6], ['tuch_weiss', 4], ['welle', 1], ['eisen_b', 1]); te('dampf', 1, ['ofen', 1], ['kupfer_b', 6], ['eisen_b', 2], ['glas', 1]);
te('spalter', 1, ['eisen_b', 4], ['zahnrad', 1], ['#stein', 6]); te('hochofen', 1, ['ofen', 1], ['backstein', 8], ['eisen_b', 3], ['zahnrad', 1]); te('saege', 1, ['eisen_b', 2], ['#br', 6], ['zahnrad', 1]); te('holzer', 1, ['eisen_b', 4], ['#br', 4], ['zahnrad', 1]); te('bohrer', 1, ['eisen_b', 8], ['zahnrad', 2], ['splitter_d', 1]);
te('band', 6, ['faser', 4], ['stock', 2], ['kupfer_b', 1]); te('band', 6, ['fell', 1], ['stock', 2], ['kupfer_b', 1]); te('band_s', 2, ['band', 2], ['stock', 1]); te('greifer', 1, ['eisen_b', 1], ['kupfer_b', 1], ['stock', 2]);
te('schiene', 12, ['eisen_b', 2], ['stock', 4]); te('schiene_s', 4, ['schiene', 4], ['#br', 1]); te('lore', 1, ['eisen_b', 4], ['#br', 2]); te('aufzug', 2, ['eisen_b', 2], ['#br', 2], ['faser', 4]);
te('draht', 1, ['kupfer_b', 2]); te('hebel', 2, ['stock', 1], ['#stein', 1]); te('knopf', 2, ['kupfer_b', 1], ['#stein', 1]); te('tritt', 2, ['glatt', 2]); te('klampe', 2, ['glas', 2], ['quarz_d', 1], ['eisen_b', 1]); te('geheim_ziegel', 2, ['ziegel', 2], ['zahnrad', 1]); te('geheim_mauer', 2, ['mauer', 2], ['zahnrad', 1]); te('geheim_buch', 1, ['buecher', 1], ['zahnrad', 1]);
for (const [k, t] of [['welle', 'Trägt die Kraft in gerader Linie weiter'], ['zahnrad', 'Gibt die Kraft nach allen Seiten weiter, auch um Ecken'], ['wasserrad', 'Liefert 6 Kraft, sobald es ins Wasser ragt'], ['windrad', 'Liefert bis 10 Kraft. Je höher und freier, desto mehr'], ['dampf', 'Liefert 16 Kraft, braucht Holz oder Kohle'],
  ['spalter', 'Macht aus einem Erz zwei Grieß, also doppelt so viele Barren. Mahlt auch Korn und Stein. Braucht 4 Kraft'], ['hochofen', 'Schmilzt viel schneller und ohne Brennstoff. Braucht 5 Kraft'], ['saege', 'Sechs Bretter aus jedem Stamm. Braucht 2 Kraft'], ['holzer', 'Fällt Bäume im Umkreis von 7 Blöcken und pflanzt nach. Braucht 3 Kraft'], ['bohrer', 'Gräbt unter sich einen Schacht, drei mal drei, bis ganz nach unten. Braucht 6 Kraft'],
  ['band', 'Trägt alles in Blickrichtung davon, auch dich. Läuft ohne Kraft'], ['band_s', 'Förderband, das einen Block hinaufführt'], ['greifer', 'Nimmt hinter sich etwas heraus und legt es vor sich ab. Mit Filter wird er zum Sortierer'], ['schiene', 'Verbindet sich von selbst, auch zu Kurven und Kreuzungen'], ['schiene_s', 'Führt einen Block hinauf'], ['aufzug', 'In jedes Stockwerk einen, genau übereinander. Springen fährt hoch, Schleichen hinunter'],
  ['hebel', 'Schaltet Türen, Lampen und Maschinen an und aus'], ['knopf', 'Schaltet für vier Sekunden an'], ['tritt', 'Schaltet, solange jemand darauf steht'], ['klampe', 'Helles Licht, lässt sich schalten'], ['geheim_ziegel', 'Sieht aus wie eine Wand und öffnet sich nur mit einem Schalter'], ['geheim_mauer', 'Sieht aus wie eine Wand und öffnet sich nur mit einem Schalter'], ['geheim_buch', 'Sieht aus wie ein Regal und öffnet sich nur mit einem Schalter']]) S[ID[k]].text = t;
for (const k of ['linde', 'bernstein', 'tanne', 'bluete', 'palme']) S[ID['setz_' + k]].text = 'Auf Erde, Wiese oder Sand pflanzen. Wächst in einem halben Tag';
// ---- v0.8 Magie ('runen' = am Runentisch) ----
const mg = (k, n, ...a) => rz('magie', 'tisch', k, n, ...a); mg('runentisch', 1, ['glatt', 4], ['kupfer_b', 2], ['staub', 4]); mg('stab1', 1, ['stock', 3], ['staub', 3]); mg('stab3', 1, ['stab1', 1], ['quarz_d', 4], ['gold_b', 1]); mg('stab5', 1, ['stab3', 1], ['splitter_d', 3], ['azur_d', 4]); mg('torstein', 1, ['glatt', 6], ['gold_b', 1], ['splitter_d', 1]); mg('staub', 5, ['splitter_d', 1]);
rz('magie', 'runen', 'rune', 2, ['#stein', 2], ['staub', 1]); for (const k in RUNEN) rz(RUNEN[k].gr, 'runen', 'r_' + k, 1, ['rune', 1], ...RUNEN[k].aus);
for (const [k, t] of [['runentisch', 'Hier entstehen Runen. Du setzt sie in den Stab und verzauberst dein Werkzeug'], ['torstein', 'Zwischen Torsteinen reist du in einem Augenblick. Jeder bekommt einen Namen'], ['schwebelicht', 'Hängt in der Luft und leuchtet']]) S[ID[k]].text = t;
// ---- Ofen ----
export const SCHMELZ = {}; for (const [a, b] of [['kupfer_g', 'kupfer_b'], ['eisen_g', 'eisen_b'], ['gold_g', 'gold_b'], ['kupfer_d', 'kupfer_b'], ['kupfer', 'kupfer_b'], ['eisen_d', 'eisen_b'], ['eisen', 'eisen_b'], ['gold_d', 'gold_b'], ['gold', 'gold_b'], ['sand', 'glas'], ['ton', 'backstein'], ['stein', 'marmor'], ['fleisch', 'braten'], ['kappe', 'pilz'], ['apfel', 'bratapfel'], ...GR['#st'].map(k => [k, 'kohle_d'])]) SCHMELZ[ID[a]] = ID[b];
export const GARZEIT = 6, BRENN = { [ID.kohle_d]: 48, [ID.kohle]: 48, [ID.stock]: 3 }; for (const k of GR['#br']) BRENN[ID[k]] = 6; for (const k of GR['#st']) BRENN[ID[k]] = 12;
