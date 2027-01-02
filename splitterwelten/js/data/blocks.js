// Baustoffe und Bauformen. Ein Feld der Welt ist EINE Zahl: Stoff (9 Bit) | Form (4 Bit) | Lage (3 Bit).
export const pack = (m, form = 0, lage = 0) => m | form << 9 | lage << 13;
export const stoff = v => v & 511, form = v => v >> 9 & 15, lage = v => v >> 13 & 7;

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
  neu(k + '_st', n + ': Stamm', `st_${k}_o st_${k} st_${k}_o`, holz);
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

export const GRUPPEN = { natur: 'Natur', stein: 'Stein', holz: 'Holz', erz: 'Erze', pflanze: 'Pflanzen', bau: 'Bauen', farbe: 'Farben', werk: 'Werkzeug', roh: 'Material', essen: 'Essen' };
// Bauformen: jeder Baustoff kann jede Form
export const FORMEN = [
  ['block', 'Block'], ['platte', 'Platte'], ['schraege', 'Schräge'], ['treppe', 'Treppe'], ['saeule', 'Säule'], ['wand', 'Wandplatte'], ['klein', 'Kleiner Würfel'],
];
// Körper einer Form in Sechzehnteln
const dreh = (b, r) => { let [x0, y0, z0, x1, y1, z1] = b; for (; r > 0; r--) [x0, z0, x1, z1] = [16 - z1, x0, 16 - z0, x1]; return [x0, y0, z0, x1, y1, z1]; };
const kopf = b => [b[0], 16 - b[4], b[2], b[3], 16 - b[1], b[5]];
function bau(f, l) {
  const r = l & 3, um = l & 4, fertig = a => a.map(b => dreh(um ? kopf(b) : b, r));
  if (f === 1) return [l & 1 ? [0, 8, 0, 16, 16, 16] : [0, 0, 0, 16, 8, 16]];
  if (f === 2) return fertig([[0, 0, 0, 16, 2, 16], [2, 2, 0, 16, 5, 16], [5, 5, 0, 16, 8, 16], [8, 8, 0, 16, 11, 16], [11, 11, 0, 16, 16, 16]]);
  if (f === 3) return fertig([[0, 0, 0, 16, 8, 16], [8, 8, 0, 16, 16, 16]]);
  if (f === 4) return [l === 1 ? [0, 4, 4, 16, 12, 12] : l === 2 ? [4, 4, 0, 12, 12, 16] : [4, 0, 4, 12, 16, 12]];
  if (f === 5) return fertig([[13, 0, 0, 16, 16, 16]]);
  if (f === 6) { const x = l & 1 ? 8 : 0, y = l & 2 ? 8 : 0, z = l & 4 ? 8 : 0; return [[x, y, z, x + 8, y + 8, z + 8]]; }
  return [[0, 0, 0, 16, 16, 16]];
}
const merk = [];
export const koerper = v => merk[v >> 9] ||= bau(form(v), lage(v));
const KRAUT = [[3, 0, 3, 13, 12, 13]];
export const griff = v => S[stoff(v)].art === 'kraut' ? KRAUT : koerper(v);   // was man antippen kann
export const fest = v => { const m = v & 511; return m > 0 && S[m].art !== 'kraut' && S[m].art !== 'wasser'; };
export const dicht = v => v > 0 && v < 512 && S[v].art === 'voll';           // lässt kein Licht durch
export const ersetzbar = v => v === 0 || (S[v & 511].art === 'kraut' && !S[v & 511].bleibt) || S[v & 511].art === 'wasser';
