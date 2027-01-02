// Baustoffe und Bauformen. Ein Feld der Welt ist EINE Zahl: Stoff (9 Bit) | Form (4 Bit) | Lage (3 Bit).
import { FELD } from './hof.js';
export const pack = (m, form = 0, lage = 0) => m | form << 9 | lage << 13;
export const stoff = v => v & 511, form = v => v >> 9 & 15, lage = v => v >> 13 & 7;

export const RI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const dreh = (b, r) => { let [x0, y0, z0, x1, y1, z1] = b; for (; r > 0; r--) [x0, z0, x1, z1] = [16 - z1, x0, 16 - z0, x1]; return [x0, y0, z0, x1, y1, z1]; };
export const ZEIG = { an: false };                 // Bildchen, Hand und Vorschau zeigen auch die sonst bewegten Teile
export const TEX = [];                             // Namen der Bildlagen, Reihenfolge = Nummer
const T = n => { let i = TEX.indexOf(n); if (i < 0) i = TEX.push(n) - 1; return i; };
export const S = [null];                           // Stoffe nach Nummer
export const ID = { luft: 0 };
// art: voll | laub | glas | kraut | wasser
function neu(k, name, tex, o = {}) {
  const [oben, seite = oben, unten = oben] = tex.split(' ');
  const s = { k, name, t: [T(oben), T(seite), T(unten)], hart: 1, ton: 'stein', art: 'voll', licht: 0, gr: 'stein', form: 1, ...o };
  s.id = S.push(s) - 1; ID[k] = s.id;
}
const erde = { hart: .7, ton: 'erde', gr: 'natur' }, kraut = { art: 'kraut', hart: .1, ton: 'laub', gr: 'pflanze', form: 0 };
const holz = { hart: 1.3, ton: 'holz', gr: 'holz' }, laub = { art: 'laub', hart: .35, ton: 'laub', gr: 'pflanze' };
// Natur
neu('urfels', 'Urfels', 'urfels', { hart: Infinity, gr: '' });
neu('stein', 'Graustein', 'stein', { hart: 1.6 });
neu('tief', 'Tiefenstein', 'tief', { hart: 2.3 });
neu('erde', 'Erde', 'erde', erde);
neu('gras', 'Wiesenboden', 'gras gras_s erde', { ...erde, gibt: 'erde' });
neu('schnee', 'Schnee', 'schnee schnee_s erde', { ...erde, ton: 'schnee' });
neu('sand', 'Dünensand', 'sand', { ...erde, ton: 'sand' });
neu('sandstein', 'Sandstein', 'sandstein sandstein_s sandstein', { hart: 1.2 });
neu('kies', 'Kies', 'kies', { ...erde, ton: 'sand' });
neu('moor', 'Moorboden', 'moor moor_s moor', erde);
neu('ton', 'Lehm', 'lehm', erde);
neu('eis', 'Eis', 'eis', { hart: .9, ton: 'glas', gr: 'natur' });
neu('wasser', 'Wasser', 'wasser', { art: 'wasser', hart: Infinity, gr: '', form: 0 });
// Bäume
for (const [k, n] of [['linde', 'Linde'], ['bernstein', 'Bernsteinbaum'], ['tanne', 'Blautanne'], ['bluete', 'Blütenbaum'], ['palme', 'Dünenpalme']]) {
  neu(k + '_st', n + ': Stamm', `st_${k}_o st_${k} st_${k}_o`, { ...holz, achse: 1 });
  neu(k + '_la', n + ': Laub', 'la_' + k, laub);
  neu(k + '_br', n + ': Bretter', 'br_' + k, holz);
}
neu('pilz_st', 'Riesenpilz: Stiel', 'pilz_st', { ...holz, hart: .6 });
neu('pilz_hut', 'Riesenpilz: Hut', 'pilz_hut', { ...holz, hart: .6, ton: 'laub' });
// Erze
const erz = (k, n, hart, licht = 0) => neu(k, n, k, { hart, licht, gr: 'erz' });
erz('kohle', 'Kohleerz', 2); erz('kupfer', 'Kupfererz', 2.3); erz('eisen', 'Eisenerz', 2.8); erz('gold', 'Golderz', 3);
erz('sonnenquarz', 'Sonnenquarz', 3, 9); erz('azur', 'Azurader', 3.3); erz('splitter', 'Splitterkristall', 3.6, 11);
// Pflanzen
for (const [k, n, l] of [['halm', 'Hohes Gras'], ['mohn', 'Glutmohn'], ['glocke', 'Blauglocke'], ['stern', 'Sternblume'], ['farn', 'Farn'], ['schilf', 'Schilf'], ['dorn', 'Dornstrauch'], ['leucht', 'Leuchtkraut', 10], ['kappe', 'Moorkappe', 5]])
  neu(k, n, 'k_' + k, { ...kraut, licht: l || 0 });
// Bauen
neu('mauer', 'Bruchsteinmauer', 'mauer', { hart: 1.7, gr: 'bau' });
neu('ziegel', 'Steinziegel', 'ziegel', { hart: 1.7, gr: 'bau' });
neu('tiefziegel', 'Tiefenziegel', 'tiefziegel', { hart: 2, gr: 'bau' });
neu('backstein', 'Backstein', 'backstein', { hart: 1.6, gr: 'bau' });
neu('fliese', 'Marmorfliese', 'fliese', { hart: 1.6, gr: 'bau' });
neu('marmor', 'Marmor', 'marmor', { hart: 1.6, gr: 'bau' });
neu('schindel', 'Rote Dachschindel', 'schindel', { hart: 1.2, gr: 'bau' });
neu('schindel_b', 'Blaue Dachschindel', 'schindel_b', { hart: 1.2, gr: 'bau' });
neu('stroh', 'Strohdach', 'stroh', { hart: .5, ton: 'laub', gr: 'bau' });
neu('fachwerk', 'Fachwerk', 'br_linde fachwerk br_linde', { ...holz, gr: 'bau' });
neu('glas', 'Fensterglas', 'glas', { art: 'glas', hart: .4, ton: 'glas', gr: 'bau' });
neu('laterne', 'Laternenblock', 'laterne', { hart: .6, ton: 'glas', licht: 15, gr: 'bau' });
for (const [k, n] of [['weiss', 'Weißer'], ['grau', 'Grauer'], ['schwarz', 'Schwarzer'], ['rot', 'Roter'], ['orange', 'Oranger'], ['gelb', 'Gelber'], ['gruen', 'Grüner'], ['tuerkis', 'Türkiser'], ['blau', 'Blauer'], ['lila', 'Lila'], ['rosa', 'Rosa'], ['braun', 'Brauner']])
  neu('putz_' + k, n + ' Putz', 'putz_' + k, { hart: 1.1, gr: 'farbe' });

// Benutzbares (v0.2): nurForm = feste Bauform, nutz = was beim Antippen geschieht, bleibt = wird beim Bauen nicht ersetzt
neu('werktisch', 'Werktisch', 'werk_o werk_s br_linde', { ...holz, gr: 'bau', form: 0, nutz: 'tisch' });
neu('ofen', 'Ofen', 'ofen_o ofen_s ofen_o', { hart: 1.7, gr: 'bau', form: 0, nutz: 'ofen' });
neu('ofen_an', 'Ofen', 'ofen_o ofen_h ofen_o', { hart: 1.7, gr: '', form: 0, nutz: 'ofen', gibt: 'ofen', licht: 12, glut: 90 });
neu('kiste', 'Kiste', 'kiste_o kiste_s kiste_o', { ...holz, gr: 'bau', form: 0, nutz: 'kiste' });
neu('fackel', 'Fackel', 'k_fackel', { ...kraut, ton: 'holz', gr: 'bau', licht: 14, bleibt: 1, starr: 1 });
neu('matte', 'Schlafmatte', 'matte matte_s br_linde', { ...holz, ton: 'laub', hart: .5, gr: 'bau', form: 0, nurForm: 1, nutz: 'matte' });
neu('tuer_u', 'Holztür', 'br_linde tuer_u br_linde', { ...holz, gr: 'bau', form: 0, nurForm: 5, nutz: 'tuer' });
neu('tuer_o', 'Holztür', 'br_linde tuer_o br_linde', { ...holz, gr: '', form: 0, nurForm: 5, nutz: 'tuer', gibt: 'tuer_u' });

// ---- v0.4 Bau-Paket ----
const B = (k, n, tex, o) => neu(k, n, tex, { hart: 1.6, gr: 'bau', ...o });
for (const [k, n] of [['schiefer', 'Schiefer'], ['granit', 'Rotgranit'], ['basalt', 'Basalt'], ['kalk', 'Kalkstein']]) { B(k, n, k); B(k + '_z', n + 'ziegel', k + '_z'); }
B('glatt', 'Glatter Stein', 'glatt'); B('kassette', 'Marmorkassette', 'kassette'); B('moosziegel', 'Bemooste Ziegel', 'moosziegel'); B('rissziegel', 'Rissige Ziegel', 'rissziegel'); B('pflaster', 'Kopfsteinpflaster', 'pflaster'); B('zier', 'Zierstein', 'glatt zier glatt');
B('kannelur', 'Marmorschaft', 'marmor kannelur marmor', { achse: 1 }); B('terrakotta', 'Terrakotta', 'terrakotta'); B('mosaik', 'Azurmosaik', 'mosaik');
B('kupfer_bl', 'Kupferplatten', 'kupfer_bl', { hart: 2 }); B('kupfer_gr', 'Grünes Kupfer', 'kupfer_gr', { hart: 2 }); B('eisen_bl', 'Eisenplatten', 'eisen_bl', { hart: 2.4 }); B('gold_bl', 'Goldplatten', 'gold_bl', { hart: 2 });
for (const [k, n] of [['linde', 'Linde'], ['bernstein', 'Bernsteinbaum'], ['tanne', 'Blautanne'], ['bluete', 'Blütenbaum'], ['palme', 'Dünenpalme']]) B(k + '_pk', 'Parkett: ' + n, 'pk_' + k, holz);
B('mooreiche', 'Mooreiche: Bretter', 'br_moor', holz); B('weissholz', 'Weiße Bretter', 'br_weiss', holz); B('balken', 'Dunkler Balken', 'balken_o balken balken_o', { ...holz, achse: 1, gr: 'bau' });
B('fachwerk_x', 'Fachwerk mit Kreuz', 'br_linde fachwerk_x br_linde', { ...holz, gr: 'bau' }); B('fachwerk_i', 'Fachwerk mit Pfosten', 'br_linde fachwerk_i br_linde', { ...holz, gr: 'bau' });
B('schindel_g', 'Grüne Dachschindel', 'schindel_g', { hart: 1.2 }); B('schindel_s', 'Schieferdach', 'schindel_s', { hart: 1.2 }); B('schindel_h', 'Holzschindel', 'schindel_h', { ...holz, gr: 'bau' });
const gl = { art: 'glas', hart: .4, ton: 'glas' }; B('glas_s', 'Sprossenfenster', 'glas_s', gl); B('glas_r', 'Rautenfenster', 'glas_r', gl); for (const [k, n] of [['rot', 'Rotes'], ['gelb', 'Gelbes'], ['gruen', 'Grünes'], ['blau', 'Blaues'], ['lila', 'Lila']]) B('bunt_' + k, n + ' Buntglas', 'bunt_' + k, gl);
B('gitter', 'Eisengitter', 'gitter', { ...gl, hart: 2, ton: 'stein' }); B('papier', 'Papierlampe', 'papier', { hart: .4, ton: 'laub', licht: 14, glut: 120 }); B('hecke', 'Hecke', 'hecke', { hart: .5, ton: 'laub' });
const TUCH = [['weiss', 'Weißes'], ['grau', 'Graues'], ['schwarz', 'Schwarzes'], ['rot', 'Rotes'], ['orange', 'Oranges'], ['gelb', 'Gelbes'], ['gruen', 'Grünes'], ['tuerkis', 'Türkises'], ['blau', 'Blaues'], ['lila', 'Lila'], ['rosa', 'Rosa'], ['braun', 'Braunes']];
for (const [k, n] of TUCH) neu('tuch_' + k, n + ' Tuch', 'tuch_' + k, { hart: .5, ton: 'laub', gr: 'farbe' });
// Möbel: modell(offen, nachbar) = Kästen [x0 y0 z0 x1 y1 z1 Bild Glut?]. Rücken zeigt nach +x, vorn ist −x. an: wand | decke | boden, durch = man läuft hindurch
const m = (k, n, tex, modell, o = {}) => neu(k, n, tex, { art: 'modell', hart: .8, ton: 'holz', gr: 'moebel', form: 0, modell, ...o });
const q = (...a) => { a[6] = T(a[6]); return a; }, kl = (x0, z0, x1, z1, h, t, d = 2) => [q(x0, 0, z0, x0 + d, h, z0 + d, t), q(x1 - d, 0, z0, x1, h, z0 + d, t), q(x0, 0, z1 - d, x0 + d, h, z1, t), q(x1 - d, 0, z1 - d, x1, h, z1, t)];
m('stuhl', 'Stuhl', 'br_linde', () => [...kl(3, 3, 13, 13, 7, 'br_moor'), q(3, 7, 3, 13, 8.5, 13, 'br_linde'), q(11.5, 8.5, 3, 13, 18 - 2, 4.5, 'br_moor'), q(11.5, 8.5, 11.5, 13, 16, 13, 'br_moor'), q(12, 10, 4.5, 12.8, 11.5, 11.5, 'br_linde'), q(12, 13, 4.5, 12.8, 15.5, 11.5, 'br_linde')], { nutz: 'sitz' });
m('hocker', 'Hocker', 'br_linde', () => [...kl(4, 4, 12, 12, 7, 'br_moor'), q(3, 7, 3, 13, 9, 13, 'br_linde')], { nutz: 'sitz' });
m('bank', 'Gartenbank', 'br_linde', (o, n) => [...(n(0, -1) === ID.bank ? [] : [q(3, 0, 1, 14, 7, 3, 'eisen_bl')]), ...(n(0, 1) === ID.bank ? [] : [q(3, 0, 13, 14, 7, 15, 'eisen_bl')]), q(3, 7, 0, 7.5, 8.5, 16, 'br_linde'), q(8.5, 7, 0, 13, 8.5, 16, 'br_linde'), q(13, 9.5, 0, 14.5, 12, 16, 'br_linde'), q(13, 13, 0, 14.5, 15.5, 16, 'br_linde')], { nutz: 'sitz' });
for (const [k, n] of [['rot', 'Roter'], ['gruen', 'Grüner'], ['blau', 'Blauer']]) m('sessel_' + k, n + ' Sessel', 'tuch_' + k, (o, n) => { const t = 'tuch_' + k, l = n(0, -1) & 511, r = n(0, 1) & 511, e = ID['sessel_' + k]; return [q(2, 0, 1, 14, 2, 15, 'br_moor'), q(2, 2, 0, 15, 6, 16, t), q(2, 6, l === e ? 0 : 3, 12, 8, r === e ? 16 : 13, t), q(12, 6, 0, 15.5, 16, 16, t), ...(l === e ? [] : [q(2, 6, 0, 12, 11, 3, t)]), ...(r === e ? [] : [q(2, 6, 13, 12, 11, 16, t)])]; }, { nutz: 'sitz', ton: 'laub' });
for (const [k, n, p, b] of [['tisch', 'Tisch', 'br_linde', 'br_moor'], ['tisch_d', 'Dunkler Tisch', 'br_moor', 'br_moor'], ['tisch_m', 'Marmortisch', 'marmor', 'eisen_bl']]) m(k, n, p, (o, n) => { const e = ID[k], a = [n(-1, 0), n(1, 0), n(0, -1), n(0, 1)].map(v => (v & 511) === e); return [q(0, 13, 0, 16, 15, 16, p), ...[[1, 1, 0, 2], [13, 1, 1, 2], [1, 13, 0, 3], [13, 13, 1, 3]].filter(c => !a[c[2]] && !a[c[3]]).map(c => q(c[0], 0, c[1], c[0] + 2, 13, c[1] + 2, b))]; });
m('buecher', 'Bücherregal', 'br_moor', () => [q(7, 0, 0, 16, 1, 16, 'br_moor'), q(7, 15, 0, 16, 16, 16, 'br_moor'), q(7, 7.5, 1, 16, 8.5, 15, 'br_moor'), q(7, 1, 0, 16, 15, 1, 'br_moor'), q(7, 1, 15, 16, 15, 16, 'br_moor'), q(9, 1, 1, 16, 7.5, 15, 'buch'), q(9, 8.5, 1, 16, 15, 15, 'buch')]);
m('wandbrett', 'Wandbrett', 'br_linde', () => [q(9, 7, 0, 16, 8, 16, 'br_linde'), q(14, 4, 2, 16, 7, 3, 'br_moor'), q(14, 4, 13, 16, 7, 14, 'br_moor'), q(11, 8, 2, 14, 12, 5, 'terrakotta'), q(11.5, 8, 7, 13.5, 11, 9, 'tuch_blau'), q(11, 8, 11, 14, 10, 14, 'kupfer_bl')], { an: 'wand' });
m('schrank', 'Schrank', 'br_moor', () => [q(3, 1, 0, 16, 15, 16, 'br_moor'), q(2, 15, 0, 16, 16, 16, 'br_linde'), q(3, 0, 1, 15, 1, 15, 'br_moor'), q(2.2, 2, 1, 3, 14, 7.6, 'br_linde'), q(2.2, 2, 8.4, 3, 14, 15, 'br_linde'), q(1.6, 7, 6, 2.2, 9, 7, 'gold_bl'), q(1.6, 7, 9, 2.2, 9, 10, 'gold_bl')], { nutz: 'kiste' });
m('fass', 'Fass', 'fass', () => [q(3, 0, 1, 13, 16, 15, 'fass'), q(1, 0, 3, 3, 16, 13, 'fass'), q(13, 0, 3, 15, 16, 13, 'fass'), q(.5, 3, 3.5, 1, 5, 12.5, 'eisen_bl'), q(.5, 11, 3.5, 1, 13, 12.5, 'eisen_bl')], { nutz: 'kiste' });
for (const [k, n] of [['rot', 'Rotes'], ['gruen', 'Grünes'], ['blau', 'Blaues']]) {
  m(`bett_${k}_f`, n + ' Bett', 'tuch_' + k, () => [q(0, 0, 1, 2, 6, 3, 'br_moor'), q(0, 0, 13, 2, 6, 15, 'br_moor'), q(0, 3, 0, 1.5, 9, 16, 'br_moor'), q(1.5, 3, 0, 16, 5, 16, 'br_moor'), q(1.5, 5, .5, 16, 8, 15.5, 'tuch_' + k)], { nutz: 'matte', paar: [1, 0, 0, `bett_${k}_k`] });
  m(`bett_${k}_k`, n + ' Bett', 'tuch_' + k, () => [q(14, 0, 1, 16, 6, 3, 'br_moor'), q(14, 0, 13, 16, 6, 15, 'br_moor'), q(14.5, 3, 0, 16, 13, 16, 'br_moor'), q(0, 3, 0, 14.5, 5, 16, 'br_moor'), q(0, 5, .5, 5, 8, 15.5, 'tuch_' + k), q(5, 5, .5, 14.5, 7.5, 15.5, 'tuch_weiss'), q(8, 7.5, 2.5, 13.5, 9.5, 13.5, 'tuch_weiss')], { gr: '', nutz: 'matte', gibt: `bett_${k}_f`, paar: [-1, 0, 0, `bett_${k}_f`] });
}
for (const [k, n, b] of [['mohn', 'Glutmohn im Topf', 'tuch_rot'], ['glocke', 'Blauglocken im Topf', 'tuch_blau'], ['stern', 'Sternblumen im Topf', 'tuch_weiss']]) m('topf_' + k, n, 'terrakotta', () => [q(5.5, 0, 5.5, 10.5, 5, 10.5, 'terrakotta'), q(5, 5, 5, 11, 6, 11, 'terrakotta'), q(5.5, 6, 5.5, 10.5, 8.5, 10.5, 'hecke'), q(5.8, 8.5, 6, 7.8, 11.5, 8, b), q(8.5, 8.5, 5.6, 10.5, 10.5, 7.6, b), q(7.6, 8.5, 8.6, 9.8, 12.5, 10.6, b)], { an: 'boden', ton: 'stein' });
m('palme_topf', 'Topfbäumchen', 'terrakotta', () => [q(4.5, 0, 4.5, 11.5, 5, 11.5, 'terrakotta'), q(7.3, 5, 7.3, 8.7, 9, 8.7, 'st_linde'), q(4, 8, 4, 12, 14, 12, 'hecke'), q(5.5, 14, 5.5, 10.5, 16, 10.5, 'hecke')], { an: 'boden', ton: 'stein' });
m('kasten', 'Blumenkasten', 'br_moor', () => [q(10, 1, 0, 16, 6, 16, 'br_moor'), q(11, 6, .5, 15.5, 8, 15.5, 'hecke'), q(11.5, 8, 2, 13.5, 10, 4, 'tuch_rot'), q(12.5, 8, 6, 14.5, 10.5, 8, 'tuch_weiss'), q(11.5, 8, 10, 13.5, 9.8, 12, 'tuch_gelb'), q(13, 8, 12.5, 15, 10.5, 14.5, 'tuch_rot')], { an: 'wand' });
const L = { ton: 'glas', hart: .4, glut: 150 };
m('haengelampe', 'Hängelaterne', 'eisen_bl', () => [q(7.5, 12, 7.5, 8.5, 16, 8.5, 'balken'), q(5, 10.5, 5, 11, 12, 11, 'balken'), q(5.7, 4.5, 5.7, 10.3, 10.5, 10.3, 'papier', 1), q(5, 3.5, 5, 11, 4.5, 11, 'balken')], { ...L, licht: 14, an: 'decke' });
m('kronleuchter', 'Kronleuchter', 'gold_bl', () => [q(7.5, 7, 7.5, 8.5, 16, 8.5, 'gold_bl'), q(6.5, 5, 6.5, 9.5, 7, 9.5, 'gold_bl'), q(1, 5.5, 7.4, 15, 6.5, 8.6, 'gold_bl'), q(7.4, 5.5, 1, 8.6, 6.5, 15, 'gold_bl'), ...[[1, 7], [13, 7], [7, 1], [7, 13]].flatMap(([a, b]) => [q(a, 6.5, b, a + 2, 9.5, b + 2, 'tuch_weiss'), q(a + .5, 9.5, b + .5, a + 1.5, 11.5, b + 1.5, 'papier', 1)])], { ...L, licht: 15, an: 'decke' });
m('stehlampe', 'Tischlampe', 'papier', () => [q(5.5, 0, 5.5, 10.5, 1, 10.5, 'balken'), q(7.3, 1, 7.3, 8.7, 6, 8.7, 'gold_bl'), q(4.5, 6, 4.5, 11.5, 12, 11.5, 'papier', 1)], { ...L, licht: 13, an: 'boden' });
m('kerzen', 'Kerzen', 'tuch_weiss', () => [q(4, 0, 6, 6, 6, 8, 'tuch_weiss'), q(4.6, 6, 6.6, 5.4, 8, 7.4, 'papier', 1), q(8, 0, 9, 10, 4, 11, 'tuch_weiss'), q(8.6, 4, 9.6, 9.4, 6, 10.4, 'papier', 1), q(9, 0, 4, 11, 8, 6, 'tuch_weiss'), q(9.6, 8, 4.6, 10.4, 10, 5.4, 'papier', 1)], { ...L, licht: 10, an: 'boden', durch: 1 });
m('wandlampe', 'Wandlampe', 'papier', () => [q(15, 5, 6, 16, 11, 10, 'balken'), q(11, 6, 7.4, 15, 7, 8.6, 'balken'), q(10, 7, 6, 14, 12, 10, 'papier', 1), q(9.6, 12, 5.6, 14.4, 13, 10.4, 'balken')], { ...L, licht: 13, an: 'wand', durch: 1 });
m('kamin', 'Kamin', 'backstein', () => [q(4, 0, 0, 16, 2, 16, 'glatt'), q(6, 2, 0, 16, 12, 3, 'backstein'), q(6, 2, 13, 16, 12, 16, 'backstein'), q(14, 2, 3, 16, 12, 13, 'basalt'), q(4, 12, 0, 16, 14, 16, 'glatt'), q(6, 14, 1, 16, 16, 15, 'backstein'), q(8, 2, 4, 11, 4, 12, 'st_linde'), q(9, 4, 5, 12, 8, 11, 'feuer', 1)], { ton: 'stein', licht: 13, glut: 220, hart: 1.6 });
m('leiter', 'Leiter', 'br_linde', () => [q(14, 0, 2, 15.5, 16, 4, 'br_linde'), q(14, 0, 12, 15.5, 16, 14, 'br_linde'), ...[2, 6, 10, 14].map(y => q(14.3, y, 4, 15.2, y + 1.2, 12, 'br_linde'))], { an: 'wand', leiter: 1, durch: 1, hart: .5 });
m('falltuer', 'Falltür', 'br_moor', o => o ? [q(14, 0, 0, 16, 16, 16, 'br_moor'), q(13.4, 3, 0, 14, 5, 16, 'eisen_bl'), q(13.4, 11, 0, 14, 13, 16, 'eisen_bl')] : [q(0, 14, 0, 16, 16, 16, 'br_moor'), q(3, 13.4, 0, 5, 14, 16, 'eisen_bl'), q(11, 13.4, 0, 13, 14, 16, 'eisen_bl')], { nutz: 'klappe' });
m('tor', 'Gartentor', 'br_linde', o => [q(7, 0, 0, 9, 16, 2, 'br_linde'), q(7, 0, 14, 9, 16, 16, 'br_linde'), ...(o ? [q(9, 4, 0, 15, 6, 1.5, 'br_linde'), q(9, 11, 0, 15, 13, 1.5, 'br_linde'), q(13.500, 4, 0, 15, 13, 1.5, 'br_linde'), q(9, 4, 14.5, 15, 6, 16, 'br_linde'), q(9, 11, 14.5, 15, 13, 16, 'br_linde'), q(13.500, 4, 14.5, 15, 13, 16, 'br_linde')] : [q(7.3, 4, 2, 8.7, 6, 14, 'br_linde'), q(7.3, 11, 2, 8.7, 13, 14, 'br_linde'), q(7.3, 6, 6, 8.7, 11, 7.5, 'br_linde'), q(7.3, 6, 8.5, 8.7, 11, 10, 'br_linde')])], { nutz: 'klappe' });
for (const [k, n, t] of [['gruen', 'Grüner', 'putz_gruen'], ['blau', 'Blauer', 'putz_blau'], ['holz', 'Brauner', 'br_moor']]) m('laden_' + k, n + ' Fensterladen', t, o => o ? [q(14.5, 0, -0 + 0, 16, 16, 4, t), q(14.5, 0, 12, 16, 16, 16, t)] : [q(14.5, 0, 0, 16, 16, 7.7, t), q(14.5, 0, 8.3, 16, 16, 16, t), q(14, 7, 6, 14.5, 9, 10, 'eisen_bl')], { nutz: 'klappe', an: 'wand' });
for (const [k, n] of [['rot', 'Roter'], ['blau', 'Blauer'], ['weiss', 'Weißer']]) m('vorhang_' + k, n + ' Vorhang', 'tuch_' + k, o => [q(14, 14.6, 0, 15, 15.6, 16, 'gold_bl'), ...(o ? [[0, 2], [2, 4], [12, 14], [14, 16]] : [0, 2, 4, 6, 8, 10, 12, 14].map(z => [z, z + 2])).map(([a, b], i) => q(13.6 + i % 2 * .7, 0, a, 14.6 + i % 2 * .7, 14.6, b, 'tuch_' + k))], { nutz: 'klappe', an: 'wand', durch: 1, ton: 'laub' });
for (const [i, n] of [[1, 'Bild: Berge'], [2, 'Bild: Mondnacht'], [3, 'Bild: Blume']]) m('bild' + i, n, 'bild' + i, () => [q(15, 2, 1, 16, 14, 15, 'gold_bl'), q(14.700, 3, 2, 15, 13, 14, 'bild' + i)], { an: 'wand', durch: 1 });
for (const [k, n] of [['rot', 'Rote'], ['blau', 'Blaue'], ['gelb', 'Gelbe']]) m('fahne_' + k, n + ' Fahne', 'tuch_' + k, () => [q(14, 15, 1, 15.5, 16, 15, 'br_moor'), q(14.4, 3, 2, 15, 15, 14, 'tuch_' + k), q(14.4, 0, 2, 15, 3, 5, 'tuch_' + k), q(14.4, 0, 11, 15, 3, 14, 'tuch_' + k), q(14.1, 7, 6, 14.4, 11, 10, 'gold_bl')], { an: 'wand', durch: 1, ton: 'laub' });
m('uhr', 'Wanduhr', 'uhr', () => [q(14.5, 2, 2, 16, 14, 14, 'br_moor'), q(14.2, 3, 3, 14.5, 13, 13, 'uhr')], { an: 'wand', durch: 1 });
m('bueste', 'Büste', 'marmor', () => [q(3, 0, 3, 13, 2, 13, 'marmor'), q(4.5, 2, 4.5, 11.5, 6, 11.5, 'kannelur'), q(5, 6, 3.5, 11, 9, 12.5, 'marmor'), q(6.5, 9, 6.5, 9.5, 10, 9.5, 'marmor'), q(5.5, 10, 5.5, 10.5, 15, 10.5, 'marmor'), q(6.5, 14, 5, 11.2, 16, 11, 'marmor'), q(5, 11.5, 7.4, 5.5, 13, 8.6, 'marmor')], { ton: 'stein', hart: 1.4 });
m('theke', 'Küchentheke', 'glatt', () => [q(3, 1, 0, 16, 14, 16, 'br_weiss'), q(4, 0, 0, 16, 1, 16, 'basalt'), q(2, 14, 0, 16, 16, 16, 'glatt'), q(2.4, 2, 1, 3, 9, 15, 'br_linde'), q(2.4, 10, 1, 3, 13, 15, 'br_linde'), q(1.8, 11, 6, 2.4, 12, 10, 'eisen_bl'), q(1.8, 7, 6, 2.4, 8, 10, 'eisen_bl')]);
m('spuele', 'Waschtisch', 'glatt', () => [q(3, 1, 0, 16, 13, 16, 'br_weiss'), q(4, 0, 0, 16, 1, 16, 'basalt'), q(2, 13, 0, 4, 16, 16, 'glatt'), q(13, 13, 0, 16, 16, 16, 'glatt'), q(4, 13, 0, 13, 16, 2, 'glatt'), q(4, 13, 14, 13, 16, 16, 'glatt'), q(4, 13, 2, 13, 14.5, 14, 'wasser')], { ton: 'stein' });
m('teppich', 'Bunter Teppich', 'teppich', () => [q(0, 0, 0, 16, 1, 16, 'teppich')], { an: 'boden', ton: 'laub', hart: .3 });
// weitere Türen
for (const [k, n, br] of [['moor', 'Dunkle Tür', 'br_moor'], ['weiss', 'Weiße Tür', 'br_weiss'], ['glas', 'Glastür', 'br_linde'], ['eisen', 'Eisentür', 'eisen_bl']]) { const o = { ...holz, ton: k === 'eisen' ? 'stein' : 'holz', form: 0, nurForm: 5, nutz: 'tuer' }; neu(`tuer_${k}_u`, n, `${br} tuer_${k}_u ${br}`, { ...o, gr: 'bau', paar: [0, 1, 0, `tuer_${k}_o`] }); neu(`tuer_${k}_o`, n, `${br} tuer_${k}_o ${br}`, { ...o, gr: '', gibt: `tuer_${k}_u`, oben: 1, paar: [0, -1, 0, `tuer_${k}_u`] }); }
S[ID.tuer_u].paar = [0, 1, 0, 'tuer_o']; Object.assign(S[ID.tuer_o], { paar: [0, -1, 0, 'tuer_u'], oben: 1 });

// ---- v0.5 Hof: Pflanzen stehen auf Ackerboden, ihre Wachstumsstufe ist die Lage (0–3) ----
for (const k in FELD) { neu('f_' + k, FELD[k].name, `p_${k}3`, { ...kraut, gr: '', bleibt: 1, feld: k }); S[ID['f_' + k]].stufen = [0, 1, 2, 3].map(i => T(`p_${k}${i}`)); }
neu('acker', 'Ackerboden', 'acker erde erde', { ...erde, gr: '', gibt: 'erde' }); neu('acker_n', 'Feuchter Ackerboden', 'acker_n erde erde', { ...erde, gr: '', gibt: 'erde' });
B('kuerbis', 'Laternenkürbis', 'kuerbis_o kuerbis_s kuerbis_o', { ...holz, hart: .6, gr: 'bau' }); B('kuerbis_l', 'Kürbislaterne', 'kuerbis_o kuerbis_g kuerbis_o', { ...holz, hart: .6, gr: 'bau', licht: 14, glut: 200 }); B('heu', 'Strohballen', 'heu_o heu_s heu_o', { hart: .4, ton: 'laub', achse: 1 });
m('herd', 'Kochstelle', 'mauer', () => [q(1, 0, 1, 15, 4, 15, 'mauer'), q(3, 4, 3, 13, 4.5, 13, 'basalt'), q(4, 4, 7, 12, 5.500, 9, 'st_linde'), q(7, 4, 4, 9, 5.500, 12, 'st_linde'), q(6, 4.5, 6, 10, 7, 10, 'feuer', 1), q(0, 0, 6.500, 1.500, 15, 9.500, 'eisen_bl'), q(14.500, 0, 6.500, 16, 15, 9.500, 'eisen_bl'), q(0, 14, 7.300, 16, 15, 8.700, 'eisen_bl'), q(7.500, 12, 7.500, 8.500, 14, 8.500, 'eisen_bl'), q(4, 7, 4, 12, 11, 12, 'topf'), q(3.500, 11, 3.500, 12.500, 12, 5, 'topf'), q(3.500, 11, 11, 12.500, 12, 12.500, 'topf'), q(3.500, 11, 5, 5, 12, 11, 'topf'), q(11, 11, 5, 12.500, 12, 11, 'topf'), q(5, 11, 5, 11, 11.400, 11, 'suppe')], { nutz: 'topf', ton: 'stein', hart: 1.4, licht: 10, glut: 200, gr: 'bau' });
m('brunnen', 'Brunnen', 'mauer', () => [q(1, 0, 1, 15, 2, 15, 'mauer'), q(1, 2, 1, 4, 9, 15, 'mauer'), q(12, 2, 1, 15, 9, 15, 'mauer'), q(4, 2, 1, 12, 9, 4, 'mauer'), q(4, 2, 12, 12, 9, 15, 'mauer'), q(4, 2, 4, 12, 7, 12, 'wasser'), q(7, 9, 1.5, 9, 14, 3.5, 'balken'), q(7, 9, 12.5, 9, 14, 14.5, 'balken'), q(7.3, 11.500, 3.5, 8.7, 12.7, 12.5, 'br_linde'), q(7.7, 9.5, 7.7, 8.3, 11.5, 8.3, 'balken'), q(2, 14, 0, 14, 15, 16, 'schindel'), q(5, 15, 0, 11, 16, 16, 'schindel')], { ton: 'stein', hart: 1.4, gr: 'bau' });
m('trog', 'Futtertrog', 'br_moor', () => [q(3, 0, 1, 13, 3, 3, 'balken'), q(3, 0, 13, 13, 3, 15, 'balken'), q(2, 3, 0, 14, 4, 16, 'br_moor'), q(2, 4, 0, 3.500, 9, 16, 'br_moor'), q(12.500, 4, 0, 14, 9, 16, 'br_moor'), q(3.500, 4, 0, 12.500, 9, 1.500, 'br_moor'), q(3.500, 4, 14.500, 12.500, 9, 16, 'br_moor'), q(3.500, 4, 1.500, 12.500, 7, 14.500, 'heu_o')], { nutz: 'kiste', gr: 'bau' });
m('scheuche_u', 'Vogelscheuche', 'heu_s', () => [q(7.200, 0, 7.200, 8.800, 16, 8.800, 'br_linde'), q(4.500, 7, 4, 11.500, 16, 12, 'tuch_rot'), q(4.200, 6, 3.700, 11.800, 8, 12.300, 'heu_s')], { gr: 'bau', hart: .5, paar: [0, 1, 0, 'scheuche_o'] });
m('scheuche_o', 'Vogelscheuche', 'heu_s', () => [q(4.500, 0, 4, 11.500, 3, 12, 'tuch_rot'), q(6, 0, 1.5, 10, 3, 4, 'tuch_rot'), q(6, 0, 12, 10, 3, 14.5, 'tuch_rot'), q(6.500, .2, 0, 9.500, 2.600, 1.5, 'heu_s'), q(6.500, .2, 14.5, 9.500, 2.600, 16, 'heu_s'), q(4.500, 3, 4.500, 11.500, 10, 11.500, 'kuerbis_s'), q(4.200, 6.500, 5.800, 4.600, 8, 7, 'papier', 1), q(4.200, 6.500, 9, 4.600, 8, 10.200, 'papier', 1), q(4.200, 4.400, 6, 4.600, 5.200, 10, 'papier', 1), q(2.500, 10, 2.500, 13.500, 11, 13.500, 'heu_o'), q(5, 11, 5, 11, 14, 11, 'heu_o'), q(4.900, 11, 4.900, 11.100, 12, 11.100, 'tuch_blau')], { gr: '', gibt: 'scheuche_u', hart: .5, licht: 0, glut: 160, oben: 1, paar: [0, -1, 0, 'scheuche_u'] });

// ---- v0.6 Ruinen und Dorf. Lesestein und alte Truhe stehen nur in Ruinen, die vier Möbel gibt es nur beim Händler ----
m('pult', 'Lesestein', 'rissziegel', () => [q(3, 0, 3, 13, 3, 13, 'moosziegel'), q(5, 3, 5, 11, 10, 11, 'rissziegel'), q(3, 10, 2, 7, 11, 14, 'glatt'), q(6, 11, 2, 10, 12, 14, 'glatt'), q(9, 12, 2, 13, 13.500, 14, 'glatt'), q(4, 11.100, 4, 7, 12, 12, 'papier', 1), q(7, 12.100, 4, 10, 13, 12, 'papier', 1)], { nutz: 'seite', gr: '', hart: Infinity, ton: 'stein', licht: 9, glut: 90 });
m('truhe_alt', 'Alte Truhe', 'br_moor', () => [q(2, 0, 1, 14, 9, 15, 'br_moor'), q(1.500, 9, .5, 14.500, 14, 15.500, 'br_moor'), q(1.200, 0, 3, 14.800, 14.300, 4.500, 'kupfer_gr'), q(1.200, 0, 11.500, 14.800, 14.300, 13, 'kupfer_gr'), q(1, 6.500, 6.500, 2, 10.500, 9.500, 'gold_bl')], { nutz: 'kiste', gr: '', gibt: 'kiste', hart: 1.2 });
m('herzstein', 'Herzstein', 'glatt', () => [q(2, 0, 2, 14, 2, 14, 'glatt'), q(4, 2, 4, 12, 3.500, 12, 'gold_bl'), q(5.500, 3.500, 5.500, 10.500, 13, 10.500, 'splitter', 1), q(4, 6, 6.500, 12, 11, 9.500, 'splitter', 1), q(6.500, 6, 4, 9.500, 11, 12, 'splitter', 1), q(6.700, 13, 6.700, 9.300, 15.500, 9.300, 'splitter', 1)], { gr: 'bau', ton: 'glas', hart: 1.4, licht: 15, glut: 210 });
m('globus', 'Himmelskugel', 'azur', () => [q(4, 0, 4, 12, 1.500, 12, 'br_moor'), q(7, 1.500, 7, 9, 4, 9, 'gold_bl'), q(4, 5, 5, 12, 13, 11, 'azur'), q(5, 5, 4, 11, 13, 12, 'azur'), q(5, 4, 5, 11, 14, 11, 'azur'), q(7.300, 3.500, 3, 8.700, 14.500, 3.600, 'gold_bl'), q(7.300, 14, 3, 8.700, 14.700, 13, 'gold_bl'), q(7.300, 3.500, 12.400, 8.700, 14.500, 13, 'gold_bl')]);
m('standuhr', 'Standuhr', 'uhr', () => [q(5, 0, 3, 15, 2, 13, 'br_moor'), q(6, 2, 4, 14, 9, 12, 'br_bernstein'), q(5, 9, 3, 15, 15, 13, 'br_moor'), q(6, 15, 5, 14, 16, 11, 'gold_bl'), q(4.700, 9.500, 4.500, 5, 14.500, 11.500, 'uhr'), q(5.700, 3, 7.500, 6, 7, 8.500, 'gold_bl'), q(5.500, 2.500, 6.800, 6, 4, 9.200, 'gold_bl')]);
m('harfe', 'Harfe', 'gold_bl', () => [q(6, 0, 2, 10, 1.500, 14, 'br_moor'), q(7, 1.500, 2, 9, 16, 4, 'gold_bl'), q(7, 14, 4, 9, 16, 9, 'gold_bl'), q(7, 12, 8, 9, 14.500, 12, 'gold_bl'), q(7, 1.500, 11.500, 9, 12.500, 14, 'br_bernstein'), ...[5, 6.500, 8, 9.500, 11].map((z, i) => q(7.900, 1.500, z, 8.100, 14 - i * .4, z + .2, 'papier'))]);
m('vogelbauer', 'Glühvogelkäfig', 'gold_bl', () => [q(4, 0, 4, 12, 1, 12, 'gold_bl'), ...[4, 6.500, 9, 11.500].flatMap(a => [q(a, 1, 4, a + .4, 12, 4.400, 'gold_bl'), q(a, 1, 11.600, a + .4, 12, 12, 'gold_bl'), q(4, 1, a, 4.400, 12, a + .4, 'gold_bl'), q(11.600, 1, a, 12, 12, a + .4, 'gold_bl')]), q(4, 12, 4, 12, 13, 12, 'gold_bl'), q(6, 13, 6, 10, 14.500, 10, 'gold_bl'), q(7.700, 14.500, 7.700, 8.300, 16, 8.300, 'gold_bl'), q(5, 4, 7.700, 11, 4.500, 8.300, 'br_moor'), q(6.500, 4.500, 6.800, 9, 7, 9.200, 'papier', 1), q(5.800, 6, 7.200, 7.500, 8, 8.800, 'papier', 1)], { ton: 'glas', licht: 13, glut: 160 });

// ---- v0.7 Technik. tk = Art der Technik: welle | rad | quelle | mach | band | greif | schalt | schiene | lift. voll = Modell fürs Bildchen (im Spiel zeichnet render/technik.js die bewegten Teile).
// achse = Lage ist eine Achse (0 hoch, 1 x, 2 z), achse 2 = nur liegend nach Blickrichtung. Sonst zeigt die Lage in Blickrichtung (+x im Modell).
const t7 = (k, n, tex, modell, o = {}) => m(k, n, tex, modell, { gr: 'technik', hart: 1, ton: 'holz', ...o }), eis = { ton: 'stein' };
t7('welle', 'Welle', 'eisen_bl', () => [q(5, 5, 5, 11, 11, 11, 'eisen_bl')], { tk: 'welle', achse: 1, voll: (o, n, l) => [q(5, 5, 5, 11, 11, 11, 'eisen_bl'), l === 1 ? q(0, 6.500, 6.500, 16, 9.500, 9.500, 'balken') : l === 2 ? q(6.500, 6.500, 0, 9.500, 9.500, 16, 'balken') : q(6.500, 0, 6.500, 9.500, 16, 9.500, 'balken')] });
const gest = [0, 14].flatMap(y => [q(0, y, 0, 16, y + 2, 2, 'balken'), q(0, y, 14, 16, y + 2, 16, 'balken'), q(0, y, 2, 2, y + 2, 14, 'balken'), q(14, y, 2, 16, y + 2, 14, 'balken')]).concat([[0, 0], [14, 0], [0, 14], [14, 14]].map(([x, z]) => q(x, 2, z, x + 2, 14, z + 2, 'balken')));
t7('zahnrad', 'Getriebe', 'balken', () => gest, { tk: 'rad', voll: () => [...gest, q(3, 6, 5, 13, 10, 11, 'kupfer_bl'), q(5, 6, 3, 11, 10, 13, 'kupfer_bl'), q(6.500, 2, 6.500, 9.500, 14, 9.500, 'eisen_bl')] });
const lager = [q(10, 4, 4, 16, 12, 12, 'balken'), q(8.500, 5.500, 5.500, 10, 10.500, 10.500, 'eisen_bl')], quelle = { tk: 'quelle', nutz: 'maschine' };
t7('wasserrad', 'Wasserrad', 'br_linde', () => lager, { ...quelle, voll: () => [q(8, 6.500, 6.500, 16, 9.500, 9.500, 'eisen_bl'), q(4, 1, 5, 11, 3, 11, 'br_linde'), q(4, 13, 5, 11, 15, 11, 'br_linde'), q(4, 5, 1, 11, 11, 3, 'br_linde'), q(4, 5, 13, 11, 11, 15, 'br_linde'), q(4, 3, 3, 11, 5, 5, 'br_moor'), q(4, 11, 3, 11, 13, 5, 'br_moor'), q(4, 3, 11, 11, 5, 13, 'br_moor'), q(4, 11, 11, 11, 13, 13, 'br_moor'), q(6, 3, 7, 9, 13, 9, 'balken'), q(6, 7, 3, 9, 9, 13, 'balken')] });
t7('windrad', 'Windrad', 'tuch_weiss', () => lager, { ...quelle, voll: () => [q(6, 6.500, 6.500, 16, 9.500, 9.500, 'eisen_bl'), q(4, 7.300, 0, 5, 8.700, 16, 'balken'), q(4, 0, 7.300, 5, 16, 8.700, 'balken'), q(4.200, 9, 0, 4.700, 12.500, 6, 'tuch_weiss'), q(4.200, 3.500, 10, 4.700, 7, 16, 'tuch_weiss'), q(4.200, 10, 9, 4.700, 16, 12.500, 'tuch_rot'), q(4.200, 0, 3.500, 4.700, 6, 7, 'tuch_rot')] });
t7('dampf', 'Dampfkessel', 'kupfer_bl', () => [q(0, 0, 0, 16, 5, 16, 'backstein'), q(-0 + 0, 1, 5, .5, 4, 11, 'basalt'), q(2, 5, 1, 14, 13, 15, 'kupfer_bl'), q(1, 5, 3, 15, 13, 13, 'kupfer_bl'), q(1.500, 7, .5, 14.500, 8, 15.500, 'eisen_bl'), q(4, 13, 4, 12, 14.500, 12, 'kupfer_bl'), q(10, 13, 6, 13, 16, 9, 'eisen_bl'), q(.5, 9.500, 7, 1, 11.500, 9, 'papier', 1)], { ...quelle, ...eis, hart: 1.8 });
const mach = { tk: 'mach', nutz: 'maschine', ...eis, hart: 1.6 }, fuss = q(0, 0, 0, 16, 3, 16, 'glatt');
t7('spalter', 'Erzspalter', 'masch', () => [fuss, q(1, 3, 0, 15, 9, 2, 'masch'), q(1, 3, 14, 15, 9, 16, 'masch'), q(0, 3, 2, 2, 9, 14, 'masch'), q(14, 3, 2, 16, 9, 14, 'masch'), q(0, 13, 0, 16, 16, 2, 'eisen_bl'), q(0, 13, 14, 16, 16, 16, 'eisen_bl'), q(0, 13, 2, 2, 16, 14, 'eisen_bl'), q(14, 13, 2, 16, 16, 14, 'eisen_bl'), q(0, 9, 0, 2, 13, 2, 'eisen_bl'), q(14, 9, 0, 16, 13, 2, 'eisen_bl'), q(0, 9, 14, 2, 13, 16, 'eisen_bl'), q(14, 9, 14, 16, 13, 16, 'eisen_bl')], { ...mach, voll: () => [fuss, q(0, 3, 0, 16, 9, 16, 'masch'), q(0, 13, 0, 16, 16, 2, 'eisen_bl'), q(0, 13, 14, 16, 16, 16, 'eisen_bl'), q(0, 13, 2, 2, 16, 14, 'eisen_bl'), q(14, 13, 2, 16, 16, 14, 'eisen_bl'), q(0, 9, 0, 2, 13, 2, 'eisen_bl'), q(0, 9, 14, 2, 13, 16, 'eisen_bl'), q(14, 9, 0, 16, 13, 2, 'eisen_bl'), q(3, 9, 2, 7.500, 13, 14, 'tief'), q(8.500, 9, 2, 13, 13, 14, 'tief')] });
t7('hochofen', 'Hochofen', 'backstein', () => [q(0, 0, 0, 16, 2, 16, 'basalt'), q(1, 2, 1, 15, 11, 15, 'backstein'), q(0, 2, 0, 3, 11, 3, 'masch'), q(0, 2, 13, 3, 11, 16, 'masch'), q(13, 2, 0, 16, 11, 3, 'masch'), q(13, 2, 13, 16, 11, 16, 'masch'), q(0, 9, 0, 16, 11, 16, 'masch'), q(3, 11, 3, 13, 14, 13, 'backstein'), q(4.500, 14, 4.500, 11.500, 16, 11.500, 'basalt'), q(.6, 3, 4, 1, 8, 12, 'basalt')], { ...mach, hart: 1.9 });
t7('saege', 'Sägewerk', 'br_linde', () => [q(1, 0, 1, 4, 10, 4, 'balken'), q(12, 0, 1, 15, 10, 4, 'balken'), q(1, 0, 12, 4, 10, 15, 'balken'), q(12, 0, 12, 15, 10, 15, 'balken'), q(0, 10, 0, 16, 12, 16, 'br_linde'), q(2, 5, 4, 14, 10, 12, 'masch')], { ...mach, ton: 'holz', voll: () => [q(1, 0, 1, 4, 10, 4, 'balken'), q(12, 0, 1, 15, 10, 4, 'balken'), q(1, 0, 12, 4, 10, 15, 'balken'), q(0, 10, 0, 16, 12, 16, 'br_linde'), q(2, 5, 4, 14, 10, 12, 'masch'), q(4, 12, 7.600, 12, 15, 8.400, 'eisen_bl'), q(6, 15, 7.600, 10, 16, 8.400, 'eisen_bl')] });
t7('bohrer', 'Tiefenbohrer', 'masch', () => [...[[0, 0], [13, 0], [0, 13], [13, 13]].map(([x, z]) => q(x, 0, z, x + 3, 16, z + 3, 'eisen_bl')), q(0, 9, 0, 16, 14, 16, 'masch'), q(3, 14, 3, 13, 16, 13, 'kupfer_bl')], { ...mach, voll: () => [...[[0, 0], [13, 0], [0, 13], [13, 13]].map(([x, z]) => q(x, 0, z, x + 3, 16, z + 3, 'eisen_bl')), q(0, 9, 0, 16, 14, 16, 'masch'), q(3, 14, 3, 13, 16, 13, 'kupfer_bl'), q(5, 5, 5, 11, 9, 11, 'tief'), q(6.500, 1, 6.500, 9.500, 5, 9.500, 'eisen_bl')] });
t7('holzer', 'Holzfäller', 'masch', () => [fuss, q(2, 3, 2, 14, 11, 14, 'masch'), q(5, 11, 5, 11, 13, 11, 'kupfer_bl')], { ...mach, voll: () => [fuss, q(2, 3, 2, 14, 11, 14, 'masch'), q(7, 11, 7, 9, 14, 9, 'eisen_bl'), q(1, 14, 7, 15, 15, 9, 'eisen_bl'), q(7, 14, 1, 9, 15, 15, 'eisen_bl')] });
const bn = { tk: 'band', nutz: 'band', hart: .5 }; t7('band', 'Förderband', 'band', () => [q(0, 0, 2, 16, 3, 14, 'band'), q(0, 0, 0, 16, 4, 2, 'masch'), q(0, 0, 14, 16, 4, 16, 'masch')], { ...bn, flach: 1 });
t7('band_s', 'Steigband', 'band', () => [0, 1, 2, 3].flatMap(i => [q(i * 4, 0, 2, i * 4 + 4, 5 + i * 3.500, 14, 'band'), q(i * 4, 0, 0, i * 4 + 4, 5.500 + i * 3.500, 2, 'masch'), q(i * 4, 0, 14, i * 4 + 4, 5.500 + i * 3.500, 16, 'masch')]), bn);
t7('greifer', 'Greifarm', 'kupfer_bl', () => [q(2, 0, 2, 14, 3, 14, 'masch'), q(5, 3, 5, 11, 6, 11, 'kupfer_bl')], { tk: 'greif', nutz: 'maschine', hart: .8, voll: () => [q(2, 0, 2, 14, 3, 14, 'masch'), q(5, 3, 5, 11, 6, 11, 'kupfer_bl'), q(7, 6, 7, 9, 13, 9, 'eisen_bl'), q(7, 12, 7, 15, 14, 9, 'eisen_bl'), q(13, 8, 5.500, 15, 12, 7, 'kupfer_bl'), q(13, 8, 9, 15, 12, 10.500, 'kupfer_bl')] });
// Schienen: d = Richtungen, in denen es weitergeht. Dieselbe Regel benutzt die Lore (sim/schienen.js)
export const schienenArme = n => RI.map(([a, b], i) => { const w = n(a, b), s = S[w & 511]; return s?.k === 'schiene' || (s?.k === 'schiene_s' && (w >> 13 & 3) === i); });
const gleis = (r, x0 = 0) => [q(x0, 1, 3, 16, 2.500, 4.500, 'eisen_bl'), q(x0, 1, 11.500, 16, 2.500, 13, 'eisen_bl')].map(b => dreh(b, r).concat(b.slice(6))), schwelle = (x, r) => dreh([x, 0, 1, x + 2.500, 1, 15], r).concat(T('br_moor'));
t7('schiene', 'Schiene', 'eisen_bl', (o, n, l) => { const a = schienenArme(n), d = [0, 1, 2, 3].filter(i => a[i]); if (d.length > 2) return [schwelle(1, 0), schwelle(12.500, 0), ...gleis(0), ...gleis(1)]; if (d.length === 2 && (d[0] ^ d[1]) & 1) { const r = d[1] === 3 && d[0] === 0 ? 3 : d[0]; return [[8, 1, 3, 16, 2.5, 4.5], [6, 1, 3, 8, 2.5, 5], [4.5, 1, 4.5, 6.5, 2.5, 6.5], [3, 1, 6, 5, 2.5, 8], [3, 1, 8, 4.5, 2.5, 16], [13, 1, 11.5, 16, 2.5, 13], [11.5, 1, 13, 13, 2.5, 16], [12, 1, 12, 13.5, 2.5, 13.5]].map(b => dreh(b, r).concat(T('eisen_bl'))).concat([dreh([12, 0, 1, 14.5, 1, 15], r), dreh([1, 0, 12, 15, 1, 14.5], r), dreh([5, 0, 5, 10, 1, 10], r)].map(b => b.concat(T('br_moor')))); } const r = d.length ? d[0] & 1 : l === 2 ? 1 : 0; return [schwelle(1, r), schwelle(6.750, r), schwelle(12.500, r), ...gleis(r)]; }, { tk: 'schiene', achse: 2, an: 'boden', durch: 1, hart: .4, flach: 1 });
t7('schiene_s', 'Schienenrampe', 'eisen_bl', () => [...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [q(i * 2, i * 2, 3, i * 2 + 2, i * 2 + 2, 4.500, 'eisen_bl'), q(i * 2, i * 2, 11.500, i * 2 + 2, i * 2 + 2, 13, 'eisen_bl')]), ...[1, 5, 9, 13].map(x => q(x, Math.max(0, x - 1.500), 1, x + 2, x + .2, 15, 'br_moor'))], { tk: 'schiene', an: 'boden', durch: 1, hart: .4 });
t7('aufzug', 'Aufzug', 'masch', () => [q(0, 0, 0, 16, 2, 16, 'masch'), ...[[0, 0], [15, 0], [0, 15], [15, 15]].map(([x, z]) => q(x, 2, z, x + 1, 16, z + 1, 'eisen_bl'))], { tk: 'lift', hart: 1 });
const wandT = { tk: 'schalt', an: 'wand', durch: 1, hart: .4 }; t7('hebel', 'Hebel', 'glatt', o => [q(14, 4, 5, 16, 12, 11, 'glatt'), ...(o ? [q(11, 8.500, 7, 14, 10, 9, 'br_linde'), q(9.500, 9.500, 6.800, 12, 11.800, 9.200, 'papier', 1)] : [q(11, 6, 7, 14, 7.500, 9, 'br_linde'), q(9.500, 4.200, 6.800, 12, 6.500, 9.200, 'putz_rot')])], { ...wandT, nutz: 'hebel', licht: 0 });
t7('knopf', 'Knopf', 'glatt', o => [q(15, 5, 5, 16, 11, 11, 'glatt'), q(o ? 14.600 : 13.500, 6.500, 6.500, 15, 9.500, 9.500, 'kupfer_bl')], { ...wandT, nutz: 'hebel' });
t7('tritt', 'Trittplatte', 'glatt', o => [q(1, 0, 1, 15, o ? .5 : 1.500, 15, 'glatt')], { tk: 'schalt', an: 'boden', durch: 1, hart: .4, flach: 1, ...eis });
t7('klampe', 'Kristalllampe', 'eisen_bl', () => [q(2, 2, 2, 14, 14, 14, 'splitter', 1), ...gest.map(b => [...b.slice(0, 6), T('eisen_bl')])], { ton: 'glas', licht: 15, glut: 190, hart: .6 });
for (const [k, n, tx] of [['ziegel', 'Ziegelwand', 'ziegel'], ['mauer', 'Bruchsteinwand', 'mauer'], ['buch', 'Bücherwand', 'buch']]) t7('geheim_' + k, 'Geheimtür: ' + n, tx, o => [o ? q(0, 0, 14, 16, 16, 16, tx) : q(0, 0, 0, 16, 16, 16, tx)], { ...eis, geheim: 1, hart: 1.4 });
// Setzlinge: daraus wächst ein Baum
export const BAUMART = ['linde', 'bernstein', 'tanne', 'bluete', 'palme']; for (const [i, k] of BAUMART.entries()) neu('setz_' + k, 'Setzling: ' + ['Linde', 'Bernsteinbaum', 'Blautanne', 'Blütenbaum', 'Dünenpalme'][i], 'z_' + k, { ...kraut, baum: k, bleibt: 1 });
// Lampen mit Schalter: zu jeder gehört eine dunkle
export const DUNKEL = {}, HELL = {}; for (const k of ['laterne', 'papier', 'kuerbis_l', 'haengelampe', 'wandlampe', 'stehlampe', 'kronleuchter', 'klampe']) { const s = S[ID[k]], { modell, k: _, id: __, t, name, ...o } = s; neu(k + '_aus', name, t.map(i => TEX[i]).join(' '), { ...o, licht: 0, gr: '', gibt: k, ...(modell ? { modell: (a, b, c) => modell(a, b, c).map(x => x.slice(0, 7)) } : {}) }); DUNKEL[s.id] = ID[k + '_aus']; HELL[ID[k + '_aus']] = s.id; }
// v0.8 Magie
const gl8 = { ton: 'stein', gr: 'magie' };
m('runentisch', 'Runentisch', 'tief', () => [q(2, 0, 2, 14, 3, 14, 'tief'), q(4, 3, 4, 12, 9, 12, 'glatt'), q(5.500, 4, 3.600, 10.500, 8, 12.400, 'azur'), q(3.600, 4, 5.500, 12.400, 8, 10.500, 'azur'), q(1, 9, 1, 15, 12, 15, 'tief'), q(1.500, 12, 1.500, 14.500, 12.600, 14.500, 'gold_bl'), q(3, 12.600, 3, 13, 13, 13, 'br_moor'), q(7, 13, 4, 9, 13.400, 12, 'splitter', 1), q(4, 13, 7, 12, 13.400, 9, 'splitter', 1), ...[[2, 2], [12.500, 2], [2, 12.500], [12.500, 12.500]].map(([a, b]) => q(a, 12.600, b, a + 1.500, 15.500, b + 1.500, 'splitter', 1))], { ...gl8, hart: 1.6, licht: 9, glut: 150, nutz: 'runen' });
m('torstein', 'Torstein', 'glatt', () => [q(1, 0, 1, 15, 2, 15, 'tief'), q(2, 2, 5, 5, 14, 11, 'glatt'), q(11, 2, 5, 14, 14, 11, 'glatt'), q(1.500, 13, 4.500, 14.500, 16, 11.500, 'glatt'), q(5, 2, 7.500, 11, 13, 8.500, 'splitter', 1), q(7, 13.500, 4, 9, 15.500, 12, 'gold_bl'), q(3, 5, 4.700, 4, 11, 11.300, 'azur'), q(12, 5, 4.700, 13, 11, 11.300, 'azur')], { ...gl8, hart: 2, licht: 11, glut: 190, nutz: 'torstein' });
m('schwebelicht', 'Schwebelicht', 'papier', () => [q(6.500, 6.500, 6.500, 9.500, 9.500, 9.500, 'papier', 1), q(7.200, 5.300, 7.200, 8.800, 10.700, 8.800, 'papier', 1), q(5.300, 7.200, 7.200, 10.700, 8.800, 8.800, 'papier', 1), q(7.200, 7.200, 5.300, 8.800, 8.800, 10.700, 'papier', 1)], { ton: 'glas', gr: '', hart: .15, licht: 14, glut: 235, durch: 1 });

// v0.9 Glutwelt
const glutB = { hart: 1.8 }, pfl9 = { ...kraut };
neu('lava', 'Lava', 'lava', { art: 'wasser', hart: Infinity, gr: '', form: 0, heiss: 1, licht: 14 });
neu('glutstein', 'Glutgestein', 'glutstein', { hart: 1.5 }); neu('asche', 'Asche', 'asche', { hart: .6, ton: 'sand', gr: 'natur' }); neu('kohlerde', 'Kohlerde', 'kohlerde kohlerde_s kohlerde_s', { ...erde });
neu('bsaeule', 'Basaltsäule', 'bsaeule_o bsaeule_s bsaeule_o', { hart: 1.7 }); neu('magma', 'Glutriss', 'magma', { hart: 1.4, licht: 8, glut: 210 }); neu('obsidian', 'Obsidian', 'obsidian', { hart: 4.5 }); neu('schwefelst', 'Schwefelstein', 'schwefelst', { hart: 1.2 });
neu('gluteisen', 'Gluteisenerz', 'gluteisen', { hart: 3, gr: 'erz', licht: 4, glut: 190 }); neu('schwefel', 'Schwefelerz', 'schwefel', { hart: 2, gr: 'erz' }); neu('glutkristall', 'Glutkristall', 'glutkristall', { hart: 3.4, gr: 'erz', licht: 9, glut: 190 });
neu('kohl_st', 'Kohlholzstamm', 'st_kohl_o st_kohl st_kohl_o', { ...holz }); neu('kohl_la', 'Glutlaub', 'la_kohl', { ...laub, licht: 4, glut: 120 }); neu('kohl_br', 'Kohlholzbretter', 'br_kohl', { ...holz });
neu('glutgras', 'Glimmgras', 'k_glutgras', { ...pfl9 }); neu('feuerblume', 'Feuerlilie', 'k_feuerblume', { ...pfl9, licht: 5, glut: 110 }); neu('schwefelkr', 'Schwefelblüte', 'k_schwefel', { ...pfl9, ton: 'glas' });
neu('geysir', 'Geysir', 'geysir schwefelst schwefelst', { hart: 1.2, gr: 'natur', ton: 'stein' });
B('obsidian_gl', 'Glatter Obsidian', 'obsidian_gl', glutB); B('obsidian_zi', 'Obsidianziegel', 'obsidian_zi', glutB); B('obsidian_fl', 'Obsidianfliesen', 'obsidian_fl', glutB); B('aschziegel', 'Aschziegel', 'aschziegel', glutB); B('glutziegel', 'Glutziegel', 'glutziegel', { ...glutB, licht: 6, glut: 200 });
B('magmalampe', 'Magmalampe', 'magmalampe', { hart: .6, licht: 15, glut: 220, ton: 'glas' }); B('schindel_o', 'Obsidianschindeln', 'schindel_o', glutB); B('kohl_pk', 'Kohlholzparkett', 'pk_kohl', { ...holz, gr: 'bau' }); B('glutglas', 'Glutglas', 'glutglas', { art: 'glas', ton: 'glas', hart: .4 });
const ankerM = () => [q(1, 0, 1, 15, 2, 15, 'obsidian_gl'), q(3, 2, 3, 13, 4, 13, 'gold_bl'), q(2, 4, 7, 4, 13, 9, 'obsidian_gl'), q(12, 4, 7, 14, 13, 9, 'obsidian_gl'), q(7, 4, 2, 9, 13, 4, 'obsidian_gl'), q(7, 4, 12, 9, 13, 14, 'obsidian_gl'), q(2, 12, 2, 14, 13.500, 14, 'gold_bl'), q(5.500, 5, 5.500, 10.500, 11, 10.500, 'splitter', 1), q(6.500, 13.500, 6.500, 9.500, 16, 9.500, 'splitter', 1)];
m('anker', 'Weltenanker', 'obsidian_gl', ankerM, { ...gl8, nutz: 'anker', licht: 12, glut: 190 }); m('anker_alt', 'Alter Weltenanker', 'obsidian_gl', ankerM, { ton: 'stein', gr: '', nutz: 'anker', hart: Infinity, licht: 12, glut: 190 });
m('altar', 'Amboss des Schmieds', 'obsidian_gl', () => [q(2, 0, 3, 14, 3, 13, 'obsidian_gl'), q(4, 3, 5, 12, 8, 11, 'obsidian_gl'), q(0, 8, 3, 16, 13, 13, 'eisen_bl'), q(2, 13, 5, 14, 13.600, 11, 'magma', 1)], { ton: 'stein', gr: '', nutz: 'altar', hart: Infinity, licht: 10, glut: 220 });
m('glutherz', 'Weltenherz der Glut', 'glutkristall', () => [q(3, 0, 3, 13, 2, 13, 'obsidian_gl'), q(4.500, 2, 4.500, 11.500, 3.500, 11.500, 'gold_bl'), q(5, 5, 6, 11, 12, 10, 'magma', 1), q(4, 7, 6.500, 12, 13, 9.500, 'magma', 1), q(6, 3.500, 6.500, 10, 6, 9.500, 'magma', 1), q(6.500, 7, 5, 9.500, 11, 11, 'glutkristall', 1)], { ...gl8, licht: 14, glut: 230 });

// v0.10 Himmelsinseln
neu('herde', 'Himmelserde', 'herde', { ...erde }); neu('hgras', 'Himmelswiese', 'gras hgras_s herde', { ...erde, gibt: 'herde' }); neu('hstein', 'Wolkenstein', 'hstein', { hart: 1.4 }); neu('sturmstein', 'Sturmschiefer', 'sturmstein_o sturmstein sturmstein_o', { hart: 2.2 });
neu('wolke', 'Festwolke', 'wolke', { federt: 1, hart: .3, ton: 'schnee', gr: 'natur', weich: 1 }); neu('hauch', 'Hauchwolke', 'hauch', { hart: .2, ton: 'schnee', gr: 'natur', weich: 1, hauch: 1 });
neu('windquell', 'Windquell', 'windquell hstein hstein', { hart: 1.2, gr: 'natur', licht: 6, glut: 90 });
neu('himmelssilber', 'Himmelssilbererz', 'himmelssilber', { hart: 3, gr: 'erz' }); neu('windkristall', 'Windkristall', 'windkristall', { hart: 2.6, gr: 'erz', ton: 'glas', licht: 9, glut: 150 }); neu('sturmperle', 'Sturmperlenerz', 'sturmperle', { hart: 3.6, gr: 'erz', licht: 6, glut: 190 });
neu('weide_st', 'Silberweidenstamm', 'st_weide_o st_weide st_weide_o', { ...holz }); neu('weide_la', 'Silberlaub', 'la_weide', { ...laub }); neu('weide_br', 'Silberweidenbretter', 'br_weide', { ...holz }); neu('setz_weide', 'Setzling: Silberweide', 'z_weide', { ...kraut, baum: 'weide', bleibt: 1 });
neu('windhalm', 'Windhalm', 'k_windhalm', { ...pfl9 }); neu('sternblume', 'Silberstern', 'k_sternblume', { ...pfl9, licht: 6, glut: 120 }); neu('glockenlicht', 'Himmelsglocke', 'k_glockenlicht', { ...pfl9 });
B('hstein_gl', 'Glatter Wolkenstein', 'hstein_gl'); B('hstein_zi', 'Wolkenziegel', 'hstein_zi'); B('hstein_fl', 'Himmelsfliesen', 'hstein_fl'); B('hsaeule', 'Geriffelter Wolkenstein', 'hstein_gl hsaeule hstein_gl'); B('hstein_gold', 'Wolkenstein mit Goldrand', 'hstein_gold'); B('sturmziegel', 'Sturmziegel', 'sturmziegel', { hart: 2 });
B('dach_h', 'Himmelsschindeln', 'dach_h'); B('dach_s', 'Silberschindeln', 'dach_s'); B('weide_pk', 'Silberweidenparkett', 'pk_weide', { ...holz, gr: 'bau' }); B('wolkenglas', 'Wolkenglas', 'wolkenglas', { art: 'glas', ton: 'glas', hart: .4 }); B('silber_bl', 'Silberblock', 'silber_bl', { hart: 2.4 }); B('sternlampe', 'Sternlampe', 'sternlampe', { hart: .6, licht: 15, glut: 220, ton: 'glas' });
m('windspiel', 'Windspiel', 'silber_bl', () => [q(4, 14, 4, 12, 15, 12, 'br_weide'), q(7.500, 15, 7.500, 8.500, 16, 8.500, 'gold_bl'), q(4.500, 5, 4.500, 5.700, 14, 5.700, 'silber_bl'), q(10.300, 7, 4.500, 11.500, 14, 5.700, 'silber_bl'), q(4.500, 8, 10.300, 5.700, 14, 11.500, 'silber_bl'), q(10.300, 4, 10.300, 11.500, 14, 11.500, 'silber_bl'), q(7.600, 8, 7.600, 8.400, 14, 8.400, 'gold_bl'), q(6.800, 5.500, 6.800, 9.200, 8, 9.200, 'windkristall', 1)], { an: 'decke', durch: 1, hart: .3, ton: 'glas', licht: 5, glut: 110, nutz: 'klang' });
m('mobile', 'Sternenmobile', 'gold_bl', () => [q(7.700, 12, 7.700, 8.300, 16, 8.300, 'gold_bl'), q(1, 11.500, 7.600, 15, 12.200, 8.400, 'gold_bl'), q(7.600, 11, 1, 8.400, 11.600, 15, 'gold_bl'), q(1, 7, 7, 3, 9, 9, 'papier', 1), q(13, 5, 7, 15, 7, 9, 'papier', 1), q(7, 6, 1, 9, 8, 3, 'windkristall', 1), q(7, 8, 13, 9, 10, 15, 'papier', 1), ...[[1.800, 9, 7.800], [13.800, 7, 7.800], [7.800, 8, 1.800], [7.800, 10, 13.800]].map(([a, b, c]) => q(a, b, c, a + .4, 11.6, c + .4, 'silber_bl'))], { an: 'decke', durch: 1, hart: .3, ton: 'glas', licht: 12, glut: 200 });
m('sturmglocke', 'Sturmglocke', 'gold_bl', () => [q(0, 0, 5, 3, 2, 11, 'sturmziegel'), q(13, 0, 5, 16, 2, 11, 'sturmziegel'), q(.500, 2, 6.500, 2.500, 15, 9.500, 'br_weide'), q(13.500, 2, 6.500, 15.500, 15, 9.500, 'br_weide'), q(0, 14, 6, 16, 16, 10, 'br_weide'), q(7, 12.500, 7, 9, 14, 9, 'silber_bl'), q(5.500, 9, 5.500, 10.500, 12.500, 10.500, 'gold_bl'), q(4.800, 6, 4.800, 11.200, 9, 11.200, 'gold_bl'), q(4, 4.500, 4, 12, 6, 12, 'gold_bl'), q(7.200, 3, 7.200, 8.800, 5, 8.800, 'sturmperle', 1)], { ton: 'stein', gr: '', nutz: 'altar', hart: Infinity, licht: 10, glut: 190 });
m('himmelsherz', 'Weltenherz des Himmels', 'windkristall', () => [q(3, 0, 3, 13, 2, 13, 'hstein_gl'), q(4.500, 2, 4.500, 11.500, 3.500, 11.500, 'gold_bl'), q(5, 5, 6, 11, 12, 10, 'windkristall', 1), q(4, 7, 6.500, 12, 13, 9.500, 'windkristall', 1), q(6, 3.500, 6.500, 10, 6, 9.500, 'windkristall', 1), q(6.500, 7, 5, 9.500, 11, 11, 'sternlampe', 1)], { ...gl8, licht: 14, glut: 230 });
// v0.11 Kristalltiefe
neu('tfels', 'Tiefenfels', 'tfels', { hart: 1.5 }); neu('nachtfels', 'Nachtfels', 'nachtfels_o nachtfels nachtfels_o', { hart: 2.3 }); neu('tmoos', 'Schimmermoos', 'tmoos tmoos_s tfels', { ...erde, licht: 2, glut: 26 });
neu('mondstein', 'Mondsteinerz', 'mondstein', { hart: 3, gr: 'erz', licht: 3, glut: 70 }); neu('echoerz', 'Echoerz', 'echoerz', { hart: 3.6, gr: 'erz', licht: 6, glut: 190 });
for (const [k, n] of [['kr_violett', 'Veilchenkristall'], ['kr_blau', 'Tiefenkristall'], ['kr_rose', 'Rosenkristall']]) neu(k, n, k, { hart: 2.4, gr: 'erz', ton: 'glas', licht: 10, glut: 150 });
neu('glimm_st', 'Leuchtpilzstiel', 'st_glimm_o st_glimm st_glimm_o', { ...holz }); neu('glimm_hut', 'Leuchtpilzhut', 'glimm_hut glimm_hut glimm_lam', { ...laub, art: 'voll', licht: 11, glut: 120 }); neu('glimm_hutv', 'Violetter Pilzhut', 'glimm_hutv glimm_hutv glimm_lam', { ...laub, art: 'voll', licht: 11, glut: 120 }); neu('glimm_br', 'Pilzbretter', 'br_glimm', { ...holz });
neu('wurzel_st', 'Riesenwurzel', 'st_wurzel_o st_wurzel st_wurzel_o', { ...holz }); neu('wurzel_br', 'Wurzelbretter', 'br_wurzel', { ...holz }); neu('setz_glimm', 'Setzling: Leuchtpilz', 'z_glimm', { ...kraut, baum: 'glimm', bleibt: 1, licht: 5, glut: 110 });
neu('glimmpilz', 'Glimmpilze', 'k_glimmpilz', { ...pfl9, licht: 7, glut: 130 }); neu('tfarn', 'Tiefenfarn', 'k_tfarn', { ...pfl9 }); neu('klangblume', 'Klangblume', 'k_klangblume', { ...pfl9, licht: 6, glut: 120 }); neu('ranke', 'Leuchtranke', 'k_ranke', { ...pfl9, bleibt: 1, licht: 7, glut: 120 });
B('tfels_gl', 'Glatter Tiefenfels', 'tfels_gl'); B('tfels_zi', 'Tiefenziegel', 'tfels_zi'); B('tfels_fl', 'Sternfliesen', 'tfels_fl', { licht: 3, glut: 90 }); B('tsaeule', 'Gedrehter Tiefenfels', 'tfels_gl tsaeule tfels_gl'); B('tfels_kr', 'Tiefenfels mit Kristallband', 'tfels_kr', { glut: 120, licht: 5 }); B('nacht_zi', 'Nachtziegel', 'nacht_zi', { hart: 2 }); B('mond_bl', 'Mondsteinblock', 'mond_bl', { hart: 2.2, licht: 2, glut: 40 });
B('dach_t', 'Veilchenschindeln', 'dach_t'); B('dach_p', 'Pilzschindeln', 'dach_p'); B('glimm_pk', 'Pilzholzparkett', 'pk_glimm', { ...holz, gr: 'bau' }); B('kristallglas', 'Veilchenglas', 'kristallglas', { art: 'glas', ton: 'glas', hart: .4 }); B('rosenglas', 'Rosenglas', 'rosenglas', { art: 'glas', ton: 'glas', hart: .4 }); B('kristalllampe', 'Kristalllampe', 'kristalllampe', { hart: .6, licht: 15, glut: 220, ton: 'glas' });
// Klangkristalle: jeder Ton hat seine eigene Farbe und seine eigene Form
const klk = (k, n, f, kr) => m(k, n, kr[0][6], () => [q(3, 0, 3, 13, 2, 13, 'tfels_gl'), q(4, 2, 4, 12, 3, 12, 'mond_bl'), ...kr.map(a => q(...a, 1))], { ton: 'glas', gr: 'magie', hart: 1.2, licht: 7, glut: 140, nutz: 'klangkr', klang: f });
klk('klang1', 'Klangkristall: Rose, tief', 1, [[4.5, 3, 4.5, 11.5, 9, 11.5, 'kl_rose'], [6, 9, 6, 10, 11, 10, 'kl_rose']]);
klk('klang2', 'Klangkristall: Gold, warm', 2, [[6, 3, 6, 10, 13, 10, 'kl_gold'], [3.5, 3, 7, 6, 7, 9, 'kl_gold'], [10, 3, 7, 12.5, 7, 9, 'kl_gold']]);
klk('klang3', 'Klangkristall: Türkis, hell', 3, [[4.5, 3, 7, 7, 14, 9.5, 'kl_tuerkis'], [9, 3, 7, 11.5, 11, 9.5, 'kl_tuerkis']]);
klk('klang4', 'Klangkristall: Violett, hoch', 4, [[7, 3, 7, 9.5, 16, 9.5, 'kl_violett'], [4, 3, 4, 6, 8, 6, 'kl_violett'], [10, 3, 10, 12, 8, 12, 'kl_violett'], [4, 3, 10, 6, 6, 12, 'kl_violett'], [10, 3, 4, 12, 6, 6, 'kl_violett']]);
m('klangstein', 'Singender Stein', 'mond_bl', () => [q(2, 0, 2, 14, 2, 14, 'tfels_gl'), q(4, 2, 4, 12, 10, 12, 'nacht_zi'), q(3, 10, 3, 13, 12, 13, 'mond_bl'), q(5, 12, 5, 11, 15, 11, 'kl_weiss', 1), q(3.6, 4, 6, 4.1, 8, 10, 'kl_weiss', 1), q(11.9, 4, 6, 12.4, 8, 10, 'kl_weiss', 1), q(6, 4, 3.6, 10, 8, 4.1, 'kl_weiss', 1), q(6, 4, 11.9, 10, 8, 12.4, 'kl_weiss', 1)], { ton: 'glas', gr: '', hart: Infinity, licht: 9, glut: 190, nutz: 'klangstein' });
neu('klangwand', 'Stumme Wand', 'klangwand', { hart: Infinity, gr: '' }); neu('klangtor', 'Klangtor', 'klangtor', { hart: Infinity, gr: '', ton: 'glas', licht: 6, glut: 130 });
m('stimmgabel', 'Die große Stimmgabel', 'mond_bl', () => [q(1, 0, 1, 15, 2, 15, 'nacht_zi'), q(4, 2, 4, 12, 4, 12, 'tfels_kr'), q(7, 4, 7, 9, 8, 9, 'mond_bl'), q(3, 7, 6.8, 13, 9, 9.2, 'mond_bl'), q(3, 9, 6.8, 5.4, 16, 9.2, 'mond_bl'), q(10.6, 9, 6.8, 13, 16, 9.2, 'mond_bl'), q(7, 10, 7, 9, 13, 9, 'kl_weiss', 1)], { ton: 'glas', gr: '', nutz: 'altar', hart: Infinity, licht: 10, glut: 190 });
m('tiefenherz', 'Weltenherz der Tiefe', 'kl_violett', () => [q(3, 0, 3, 13, 2, 13, 'nacht_zi'), q(4.5, 2, 4.5, 11.5, 3.5, 11.5, 'mond_bl'), q(5, 5, 6, 11, 12, 10, 'kl_violett', 1), q(4, 7, 6.5, 12, 13, 9.5, 'kl_rose', 1), q(6, 3.5, 6.5, 10, 6, 9.5, 'kl_violett', 1), q(6.5, 7, 5, 9.5, 11, 11, 'kl_weiss', 1)], { ...gl8, licht: 14, glut: 230 });
m('kristallluester', 'Kristalllüster', 'mond_bl', () => [q(7.5, 11, 7.5, 8.5, 16, 8.5, 'gold_bl'), q(2, 10, 7.3, 14, 11, 8.7, 'gold_bl'), q(7.3, 10, 2, 8.7, 11, 14, 'gold_bl'), q(2, 6, 7, 4, 10, 9, 'kl_violett', 1), q(12, 6, 7, 14, 10, 9, 'kl_violett', 1), q(7, 6, 2, 9, 10, 4, 'kl_rose', 1), q(7, 6, 12, 9, 10, 14, 'kl_rose', 1), q(6.8, 4, 6.8, 9.2, 10, 9.2, 'kl_weiss', 1)], { an: 'decke', durch: 1, hart: .3, ton: 'glas', licht: 14, glut: 210 });
m('pilzlampe', 'Pilzlampe', 'glimm_hut', () => [q(5, 0, 5, 11, 4, 11, 'backstein'), q(7, 4, 7, 9, 10, 9, 'st_glimm'), q(4, 9, 4, 12, 12, 12, 'glimm_hut', 1), q(5.5, 12, 5.5, 10.5, 13.5, 10.5, 'glimm_hut', 1)], { an: 'boden', hart: .3, ton: 'laub', licht: 13, glut: 150 });
// Bilder, die nur in Möbeln vorkommen, gleich anmelden, sonst fehlen sie in den fertigen Bildlagen
for (const s of S) if (s?.modell) for (const o of [false, true]) { s.modell(o, () => 0, 0); s.voll?.(o, () => 0, 0); }

export const GRUPPEN = { natur: 'Natur', stein: 'Stein', holz: 'Holz', erz: 'Erze', pflanze: 'Pflanzen', bau: 'Bauen', moebel: 'Möbel', farbe: 'Farben', technik: 'Technik', magie: 'Magie', werk: 'Werkzeug', roh: 'Material', hof: 'Hof', essen: 'Essen' };
// Bauformen: jeder Baustoff kann jede Form
export const FORMEN = [
  ['block', 'Block'], ['platte', 'Platte'], ['schraege', 'Schräge'], ['treppe', 'Treppe'], ['saeule', 'Säule'], ['wand', 'Wandplatte'], ['klein', 'Kleiner Würfel'],
  ['zaun', 'Zaun'], ['scheibe', 'Scheibe'], ['kante', 'Balken'], ['bogen', 'Bogen'], ['rund', 'Rundsäule'], ['flach', 'Flache Schräge'], ['brett', 'Brett'], ['first', 'Dachfirst'],
];
// Körper einer Form in Sechzehnteln
const kopf = b => [b[0], 16 - b[4], b[2], b[3], 16 - b[1], b[5]];
function bau(f, l) {
  const r = l & 3, um = l & 4, fertig = a => a.map(b => dreh(um ? kopf(b) : b, r));
  if (f === 1) return [l & 1 ? [0, 8, 0, 16, 16, 16] : [0, 0, 0, 16, 8, 16]];
  if (f === 2) return fertig([[0, 0, 0, 16, 2, 16], [2, 2, 0, 16, 5, 16], [5, 5, 0, 16, 8, 16], [8, 8, 0, 16, 11, 16], [11, 11, 0, 16, 16, 16]]);
  if (f === 3) return fertig([[0, 0, 0, 16, 8, 16], [8, 8, 0, 16, 16, 16]]);
  if (f === 4) return [l === 1 ? [0, 4, 4, 16, 12, 12] : l === 2 ? [4, 4, 0, 12, 12, 16] : [4, 0, 4, 12, 16, 12]];
  if (f === 5) return fertig([[13, 0, 0, 16, 16, 16]]);
  if (f === 6) { const x = l & 1 ? 8 : 0, y = l & 2 ? 8 : 0, z = l & 4 ? 8 : 0; return [[x, y, z, x + 8, y + 8, z + 8]]; }
  if (f === 7) return [[6, 0, 6, 10, 16, 10]]; if (f === 8) return [[7, 0, 7, 9, 16, 9]];
  if (f === 9) return fertig([[8, 0, 0, 16, 8, 16]]);
  if (f === 10) return fertig([[15, 2, 0, 16, 6, 16], [14, 6, 0, 16, 8, 16], [13, 8, 0, 16, 10, 16], [11, 10, 0, 16, 12, 16], [9, 12, 0, 16, 14, 16], [5, 14, 0, 16, 15, 16], [0, 15, 0, 16, 16, 16]]);
  if (f === 11) return [l === 1 ? [0, 2, 2, 16, 14, 14] : l === 2 ? [2, 2, 0, 14, 14, 16] : [2, 0, 2, 14, 16, 14]];
  if (f === 12) { const h = um ? 8 : 0; return [[0, 0, 0, 16, h + 2, 16], [4, h + 2, 0, 16, h + 4, 16], [8, h + 4, 0, 16, h + 6, 16], [12, h + 6, 0, 16, h + 8, 16]].map(b => dreh(b, r)); }
  if (f === 13) return [[0, [0, 14, 7][l] || 0, 0, 16, ([0, 14, 7][l] || 0) + 2, 16]];
  if (f === 14) return [[0, 0, 0, 16, 2, 16], [3, 2, 3, 13, 5, 13], [6, 5, 6, 10, 8, 10]];
  return [[0, 0, 0, 16, 16, 16]];
}
// ---- Formen, die ihre Nachbarn kennen. n(dx, dz) = Wert des Feldes daneben. Nichts davon wird gespeichert ----
export const NULL = () => 0, EINZEL = 15; // EINZEL: voller Würfel, der an allen Seiten gezeichnet wird
const KON = new Set([2, 3, 7, 8, 12, 14]), voll = v => v > 0 && form(v) === 0 && (S[v & 511].art === 'voll');
export const kennt = v => KON.has(form(v)) || !!S[v & 511]?.modell;
// Zaun und Scheibe: in welche Richtungen verbunden
export const arme = (v, n) => RI.map(([a, b]) => { const w = n(a, b); if (!w) return false; const s = S[w & 511]; return form(v) === form(w) || voll(w) || (form(v) === 8 && s.art === 'glas' && !form(w)) || (form(v) === 7 && s.k === 'tor'); });
// Treppen und Schrägen: laufen sie um eine Ecke? [Richtung, innen] oder null
export function ecke(v, n) {
  const f = form(v), l = lage(v), r = l & 3, D = RI[r], gl = w => w && form(w) === f && !S[w & 511].modell && (lage(w) & 4) === (l & 4), frei = e => { const w = n(...RI[e]); return !(gl(w) && lage(w) === l); };
  let w = n(D[0], D[1]); if (gl(w) && (lage(w) ^ r) & 1) { const e = lage(w) & 3; if (frei(e + 2 & 3)) return [e, false]; }
  w = n(-D[0], -D[1]); if (gl(w) && (lage(w) ^ r) & 1) { const e = lage(w) & 3; if (frei(e)) return [e, true]; } return null;
}
const schnitt = (a, b) => { const c = [0, 1, 2].map(i => Math.max(a[i], b[i])).concat([3, 4, 5].map(i => Math.min(a[i], b[i]))); return c[0] < c[3] && c[1] < c[4] && c[2] < c[5] ? c : null; };
// Kästen eines Möbels, gedreht: [x0 y0 z0 x1 y1 z1 Bild Glut]
export function teile(v, n = NULL) { const s = S[v & 511], l = lage(v), M = ZEIG.an && s.voll || s.modell; if (s.achse) return M(false, n, l); const r = l & 3, c = Math.round(Math.cos(r * Math.PI / 2)), d = Math.round(Math.sin(r * Math.PI / 2)); return M(!!(l & 4), (a, b) => n(a * c - b * d, a * d + b * c)).map(b => [...dreh(b, r), b[6], b[7]]); }
export function koerperAn(v, n) {
  if (!kennt(v)) return koerper(v); const f = form(v);
  if (S[v & 511].modell) return teile(v, n);
  if (f === 7 || f === 8) { const a = arme(v, n), d = f === 7 ? [[12, 15], [5, 8]] : [[0, 16]], w = f === 7 ? 1 : 1, k = f === 7 ? 10 : 9, l = koerper(v).slice(); a.forEach((an, r) => { if (an) for (const [u, o] of d) l.push(dreh([k, u, 8 - w, 16, o, 8 + w], r)); }); return l; }
  if (f === 14) return koerper(v); const e = ecke(v, n); if (!e) return koerper(v);
  const A = koerper(v), B = koerper(pack(v & 511, f, e[0] | lage(v) & 4)); if (e[1]) return [...A, ...B.slice(1)]; return A.flatMap((a, i) => { const c = schnitt(a, B[i]); return c ? [c] : []; });
}
// ---- Drehen und Spiegeln eines Wertes (Baupläne, Spiegelbau) ----
const RICHT = new Set([2, 3, 5, 9, 10, 12]), richt = v => (S[v & 511].modell && !S[v & 511].achse) || RICHT.has(form(v)), mitL = (v, l) => v & 8191 | l << 13;
export const drehV = (v, r) => { r &= 3; if (!v || !r) return v; const l = lage(v), f = form(v); if (richt(v)) return mitL(v, l & 4 | (l & 3) + r & 3); if (f === 4 || f === 11 || (!f && S[v & 511].achse)) return r & 1 && l ? mitL(v, 3 - l) : v; if (f === 6) { let x = l & 1, z = l >> 2; for (let i = 0; i < r; i++) [x, z] = [1 - z, x]; return mitL(v, x | l & 2 | z << 2); } return v; };
export const spiegelV = (v, achse) => { if (!v) return v; const l = lage(v), x = achse === 'x'; if (richt(v)) return mitL(v, l & 4 | (x ? 2 - (l & 3) : -(l & 3)) & 3); if (form(v) === 6) return mitL(v, l ^ (x ? 1 : 4)); return v; };
// Zweite Hälfte von Tür oder Bett: [dx, dy, dz, Wert] oder null
export const partner = v => { const s = S[v & 511]; if (!s?.paar) return null; const [a, y, , k] = s.paar, d = RI[lage(v) & 3]; return [d[0] * a, y, d[1] * a, v & ~511 | ID[k]]; };
const merk = [];
export const koerper = v => merk[v >> 9] ||= bau(form(v), lage(v));
const KRAUT = [[3, 0, 3, 13, 12, 13]];
export const griff = (v, n = NULL) => S[stoff(v)].art === 'kraut' ? KRAUT : koerperAn(v, n);   // was man antippen kann
export const fest = v => { const m = v & 511; if (!m) return false; const s = S[m]; return s.art !== 'kraut' && s.art !== 'wasser' && !s.durch; };
export const dicht = v => v > 0 && v < 512 && S[v].art === 'voll';           // lässt kein Licht durch
export const ersetzbar = v => v === 0 || (S[v & 511].art === 'kraut' && !S[v & 511].bleibt) || S[v & 511].art === 'wasser';
