// Etappe 6 – Erkundung: Verstecke abseits der Wege, Wettermale, die Wächterkammer und Bewohner, die auf deine Entscheidungen reagieren.
// Alle Plätze werden beim Laden aus der Karte berechnet (fester Zufall je Karte) und dabei auf Erreichbarkeit geprüft – nichts kann einen Weg versperren.
import { say, ask, toast } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import './durchgang.js'; // Karten von Ysmar, Solmere und die Durchgänge müssen stehen, bevor Verstecke verteilt werden

const T = 16, SOLID = 'TPbrfX~W ', SZ = { table: [2, 1], machine: [2, 1], shrine: [2, 1], bed: [1, 2] }, K = (x, y) => x + ',' + y;
// Karte → [Stufe der Fundstücke, Anzahl Verstecke]
export const REGION = { lindenhain: [0, 1], lindenpfad: [0, 3], erlenpass: [0, 3], erlenfurt: [0, 1], aussenposten: [1, 2], kuestenweg: [1, 3], salzwacht: [1, 1], hohlweg: [2, 3], glutheim: [2, 1], nebelmoor: [2, 3], schlucht: [2, 2], torfstedt: [2, 1], fjordholm: [3, 1], firnweg: [3, 3], firnpass: [3, 3], glimmvik: [3, 1], reusvik: [3, 2], ewigeis: [3, 3], hochwacht: [3, 2], gipfelsteig: [3, 3], kratersee: [3, 2], safrana: [3, 1], duenenweg: [3, 3], karawanenstrasse: [3, 3], qasr: [3, 1], sonnenstrasse: [3, 3], mirabad: [3, 1], schattenschlucht: [3, 2], salzpfanne: [3, 3], tamrit: [3, 1], glockensteig: [3, 2], sonnentreppe: [3, 3], hochrast: [3, 1], lichttreppe: [3, 3], tempelhof: [3, 1], erlenforst: [0, 2], wurzelgrotte: [2, 1], zisterne: [3, 1] };
const POOL = [[['heiltrank', 2], ['siegelstein', 3], ['heilbeere', 3], ['lockbeere', 2]], [['aethertrank', 1], ['glanzsiegel', 2], ['heilkraut', 2], ['kraeutertee', 1]], [['sternsiegel', 1], ['aethertrank', 2], ['glanzsiegel', 3], ['schattenstein', 1], ['lichtstein', 1], ['felsstein', 1]], [['sternsiegel', 2], ['aethertrank', 3], ['froststein', 1], ['glanzsiegel', 4], ['sturmstein', 1], ['flutstein', 1]]];
// Wettermale: Wetter → [Karte, Name, Zeichen, Belohnung]
export const MALE = { sturm: ['lindenpfad', 'Sturmmal', 'eine Wolke mit drei Blitzen', 'sturmstein'], regen: ['kuestenweg', 'Flutmal', 'eine Welle', 'flutstein'], hitze: ['hohlweg', 'Glutmal', 'eine Flamme', 'glutstein'] };
const WXN = { sturm: 'Sturm', regen: 'Regen', hitze: 'Hitze' }, ORDER = ['regen', 'sturm', 'hitze'], SIGN = { regen: 'Welle', sturm: 'Wolke', hitze: 'Flamme' };
export const SPOTS = {}; let seq = [];

const rng = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function grid(M) {
  const occ = new Set(), ch = (x, y) => M.rows[y]?.[x] ?? ' ';
  for (const b of M.houses || []) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) occ.add(K(x, y));
  for (const t of M.things || []) { const [w, h] = SZ[t.t] || [1, 1]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) occ.add(K(t.x + i, t.y + j)); }
  for (const n of M.npcs || []) occ.add(K(n.x, n.y)); for (const i of M.items || []) occ.add(K(i.x, i.y));
  const free = (x, y) => !SOLID.includes(ch(x, y)) && !occ.has(K(x, y)), keep = [];
  for (const e of M.exits || []) for (let j = 0; j < (e.h || 1); j++) for (let i = 0; i < (e.w || 1); i++) keep.push([e.x + i, e.y + j, 3]);
  for (const b of M.houses || []) keep.push([b.x + b.door, b.y + b.h, 2]);
  for (const o of [...(M.npcs || []), ...(M.things || []), ...(M.items || [])]) keep.push([o.x, o.y, 2]);
  const reach = () => { const seen = new Set(), q = keep.filter(([x, y]) => free(x, y)).map(([x, y]) => [x, y]); q.forEach(([x, y]) => seen.add(K(x, y)));
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(x + dx, y + dy); if (!seen.has(k) && free(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen;
    };
  const near = (x, y) => keep.some(([kx, ky, r]) => Math.max(Math.abs(kx - x), Math.abs(ky - y)) <= r);
  const walls = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !free(x + dx, y + dy)).length;
  // Für sichtbare Steine: kein Baum daneben oder davor, dessen Krone sie verdecken würde
  const tree = (x, y) => 'TP'.includes(ch(x, y)), open = (x, y) => free(x, y + 1) && ![[-1, 0], [1, 0], [-1, 1], [1, 1], [0, 2], [-1, 2], [1, 2]].some(([dx, dy]) => tree(x + dx, y + dy)), show = (x, y) => y > 3 && open(x, y) && walls(x, y) >= 1;
  return { M, occ, ch, free, reach, near, walls, open, show };
}
// Sucht einen freien, erreichbaren Platz. solid: der Platz wird danach belegt und darf nichts abschneiden.
function pick(g, R, ok, solid, far = []) {
  const base = g.reach(), L = [];
  for (let y = 1; y < g.M.rows.length - 1; y++) for (let x = 1; x < g.M.rows[0].length - 1; x++) if ((g.ch(x, y) === '.' || (g.M.indoor && g.ch(x, y) === 'x')) && !((x < 3 || x > g.M.rows[0].length - 4) && (y < 3 || y > g.M.rows.length - 4)) && base.has(K(x, y)) && !g.near(x, y) && ok(x, y) && far.every(([fx, fy]) => Math.abs(fx - x) + Math.abs(fy - y) >= 6)) L.push([x, y]);
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  for (const [x, y] of L) { if (!solid) return [x, y]; g.occ.add(K(x, y)); if (g.reach().size === base.size - 1) return [x, y]; g.occ.delete(K(x, y)); }
  return null;
}

// Geheime Kammer unter dem Erlenpass
{ const g = Array.from({ length: 13 }, (_, y) => Array.from({ length: 13 }, (_, x) => (x < 2 || y < 2 || x > 10 || y > 10 ? 'X' : '.'))); for (let y = 4; y < 13; y++) g[y][6] = '=';
  MAPS.kammer = { name: 'Wächterkammer', sub: 'Unter dem Erlenpass', rows: g.map(r => r.join('')), seed: 611, music: 'moor', npcs: [],
    things: [{ t: 'sign', x: 6, y: 3, text: 'In den Fels gemeißelt, von vielen Händen blank gerieben:\n„Erst fiel der Regen. Dann sang der Wind. Zuletzt erwachte die Glut. So wurde Vaelis – in dieser Folge, in keiner anderen.“' }, { t: 'lamp', x: 3, y: 3 }, { t: 'lamp', x: 9, y: 3 }, { t: 'mal', x: 4, y: 6, gh: 'p_sturm' }, { t: 'mal', x: 8, y: 6, gh: 'p_regen' }, { t: 'mal', x: 6, y: 7, gh: 'p_hitze' }],
    exits: [{ x: 6, y: 12, w: 1, to: 'erlenpass', tx: 1, ty: 1 }] }; }

// Bewohner, die auf Entscheidungen reagieren
const orden = f => [1, 2, 3, 4, 5, 6, 7, 8].filter(n => f['orden_' + n]).length;
const STIMMEN = {
  lindenhain: ['Altbauer Henrik', 'elder', (s, f) => [
    f.pumpe === 'aus' ? 'Henrik: Du hast die Pumpe am Außenposten abgestellt, heißt es. Der Teich ist seit Tagen klar. Ich habe es nachgeprüft. Zweimal.' : f.pumpe === 'drossel' ? 'Henrik: Halbe Kraft für die Pumpe, sagen sie. Der Teich ist halb klar. Ich bin halb zufrieden.' : f.pumpe === 'kaputt' ? 'Henrik: Den Knall vom Außenposten hat man bis hierher gehört. Der Teich ist klar – aber Brakks Leute grüßen im Dorf keinen mehr.' : 'Henrik: Früher roch der Wind hier nach Linden. Jetzt riecht er nach Regen, der nicht kommen will.',
    f.ende ? 'Henrik: Und nun ist auch der Berg still. Ich hätte nicht gedacht, dass ich das noch erlebe.' : null,
    f.mal_sturm ? 'Henrik: Das Sturmmal summt wieder, sagst du? Meine Großmutter hätte dir dafür einen Kuchen gebacken.' : 'Henrik: Am Lindenpfad steht ein alter Stein mit drei Blitzen. Meine Großmutter sagte, er summt, wenn ein Sturm aufzieht.']],
  salzwacht: ['Netzflickerin Odda', 'mum', (s, f) => [
    f.licht === 'gilde' ? 'Odda: Der Leuchtturm brennt wieder für alle. Die Gildenboote finden heim. Die Helix-Kähne leider auch.' : f.licht === 'helix' ? 'Odda: Der Turm leuchtet jetzt im Takt von Helix. Pünktlich ist er, das muss man ihm lassen. Nur: für wen?' : f.licht === 'aus' ? 'Odda: Dunkler Turm, dunkler Hafen. Ich flicke die Netze jetzt nach Gefühl.' : 'Odda: Die Netze reißen öfter als früher. Das Wasser zieht anders, seit die Pumpen laufen.',
    f.pumpe7 === 'aus' ? 'Odda: Seit das große Werk draußen schweigt, sind die Netze wieder voll. Und die Lohntüten der Werkleute leer. Beides stimmt.' : f.pumpe7 === 'umbau' ? 'Odda: Das Werk läuft auf halber Kraft, und der halbe Fang ist zurück. Mit halben Sachen kann ich leben.' : f.pumpe7 === 'kaputt' ? 'Odda: Die Trümmer vom Werk treiben immer noch an. Ich fische mehr Blech als Fisch.' : null,
    f.mal_regen ? 'Odda: Das Flutmal ist wach? Dann wundert mich nicht, dass die Möwen wieder tiefer fliegen.' : 'Odda: Am Küstenweg steht ein Stein mit einer Welle darauf. Bei Regen ist er warm. Fass ihn an, wenn es schüttet.']],
  glutheim: ['Aschenfeger Bero', 'ranger', (s, f) => [
    f.rat === 'freie' ? 'Bero: Streik. Deine Stimme im Rat, richtig? Zum ersten Mal fege ich hier abends keine Asche. Ich weiß gar nicht, wohin mit mir.' : f.rat === 'gilde' ? 'Bero: Die Gilde durchsucht die Zentrale, weil du so gestimmt hast. Seitdem rennen die Schreiber mit Kisten durch die Gassen.' : f.rat === 'helix' ? 'Bero: Schlichtung mit Helix also. Die Schlote rauchen weiter. Ich habe Arbeit – ob das gut ist, frag mich in einem Jahr.' : 'Bero: Jeden Morgen fege ich, jeden Abend ist es wieder grau. Der Berg atmet aus, sagen die Alten.',
    f.ende === 'siegel' ? 'Bero: Seit der Schacht versiegelt ist, fällt kaum noch Asche. Ich fege jetzt Laub. Laub! In Glutheim!' : f.ende === 'bund' ? 'Bero: Drei Parteien, ein Vertrag. Gestritten wird weiter – aber jetzt an einem Tisch statt an drei Zäunen.' : f.ende === 'speicher' ? 'Bero: Varns Speicher brummt Tag und Nacht. Die Asche ist weg. Das Brummen bleibt.' : f.ende === 'feuer' ? 'Bero: Von der Zentrale steht nur noch das Tor. Die Kinder spielen dort Wächter und Räuber.' : null,
    f.mal_hitze ? 'Bero: Das Glutmal glüht wieder. Die Kumpel legen jetzt morgens die Hand darauf. Für Glück im Schacht.' : 'Bero: Im Hohlweg steht ein Stein mit einer Flamme. Bei großer Hitze glüht er von innen, sagen die Kumpel.']],
  torfstedt: ['Torfmädchen Imke', 'girl', (s, f) => { const n = orden(f); return [
    n === 0 ? 'Imke: Du hast noch gar keinen Orden? Die Hallen stehen doch allen offen!' : n < 5 ? `Imke: ${n === 1 ? 'Ein Orden' : n + ' Orden'}! Zeig mal! … Die sind ja schwerer, als sie aussehen.` : 'Imke: So viele Orden! Wenn ich groß bin, will ich die auch. Oder wenigstens einen. Den mit dem Nebel.',
    f.kammer ? 'Imke: Du warst in der Kammer unter dem Pass? Oma sagt, die gibt es gar nicht. Oma sagt viel.' : 'Imke: Fels-Mythen riechen, wo etwas vergraben ist. Und manchmal glitzert der Boden, wenn man nah genug dran ist. Dann A drücken!']; }],
};

// Platzieren: zuerst feste Dinge, dann Verstecke
for (const [k, [map]] of Object.entries(MALE)) { const M = MAPS[map], g = grid(M), p = pick(g, rng(hash(map) + 11), g.show, true) || pick(g, rng(hash(map) + 12), g.open, true); if (p) (M.things ||= []).push({ t: 'mal', x: p[0], y: p[1], gh: k }); }
{ const M = MAPS.erlenpass, g = grid(M), p = pick(g, rng(4711), (x, y) => g.show(x, y) && y < M.rows.length / 2, true) || pick(g, rng(4712), g.open, true);
  if (p) { M.things.push({ t: 'mal', x: p[0], y: p[1], gh: 'tor' }); const d = [[0, 1], [-1, 0], [1, 0], [0, -1]].find(([dx, dy]) => g.free(p[0] + dx, p[1] + dy)); Object.assign(MAPS.kammer.exits[0], { tx: p[0] + d[0], ty: p[1] + d[1] }); } }
for (const [map, [name, look]] of Object.entries(STIMMEN)) { const M = MAPS[map]; if (!M) continue; const g = grid(M), road = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g.ch(x + dx, y + dy) === '='), p = pick(g, rng(hash(map) + 5), (x, y) => road(x, y) && g.walls(x, y) >= 1, true) || pick(g, rng(hash(map) + 5), road, true); if (p) M.npcs.push({ id: 'ge_' + map, look, x: p[0], y: p[1], dir: 'down', name }); }
{ const M = MAPS.erlenfurt, g = grid(M), road = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g.ch(x + dx, y + dy) === '='), p = pick(g, rng(99), (x, y) => road(x, y) && g.walls(x, y) >= 1, true) || pick(g, rng(99), road, true); if (p) M.npcs.push({ id: 'ge_yselle', look: 'girl', x: p[0], y: p[1], dir: 'down', name: 'Kartografin Yselle' }); }
for (const [map, [tier, n]] of Object.entries(REGION)) { const M = MAPS[map]; if (!M) continue; const g = grid(M), R = rng(hash(map) + 3), L = [];
  for (let i = 0; i < n; i++) { const p = pick(g, R, (x, y) => g.walls(x, y) >= 2, false, L) || pick(g, R, (x, y) => g.walls(x, y) >= 1, false, L); if (!p) break; L.push(p); g.occ.add(K(p[0], p[1])); }
  SPOTS[map] = L.map(([x, y], i) => { const it = POOL[tier][(hash(map) + i * 5) % POOL[tier].length]; return { x, y, item: it[0], n: it[1], flag: `vst_${map}_${i}` }; }); }
{ const s = { x: 9, y: 9, item: 'aethertrank', n: 2, flag: 'vst_kammer_0' }; SPOTS.kammer = [s]; }
export const TOTAL = Object.values(SPOTS).reduce((a, L) => a + L.length, 0);
export const found = s => Object.values(SPOTS).reduce((a, L) => a + L.filter(p => s.flags[p.flag]).length, 0);
const open = (s, map) => (SPOTS[map] || []).filter(p => !s.flags[p.flag]);
const spark = (W, x, y, n, c = '#fff6b0') => { for (let i = 0; i < n; i++) W.parts.push({ x: x * T + 3 + Math.random() * 10, y: y * T + 6 + Math.random() * 8, vx: (Math.random() - 0.5) * 10, vy: -12 - Math.random() * 22, l: 0.7, ml: 0.7, c, z: 3 }); };

// Bei jedem Schritt: Verstecke in der Nähe glitzern, wache Male funkeln
export function step(G, W) { const s = G.state, p = W.p; for (const o of open(s, W.id)) { const d = Math.abs(o.x - p.x) + Math.abs(o.y - p.y); if (d <= 4 && Math.random() < 0.6) spark(W, o.x, o.y, d <= 2 ? 3 : 1); }
  for (const t of W.things) if (t.gh && MALE[t.gh] && (s.flags['mal_' + t.gh] || s.wx === t.gh) && Math.abs(t.x - p.x) + Math.abs(t.y - p.y) <= 6) spark(W, t.x, t.y - 0.4, 2, '#9fe8ff'); }

// A-Taste: Mal, Säule oder Versteck vor (oder unter) der Figur
export async function act(G, W, x, y, t) {
  const s = G.state, f = s.flags;
  if (t?.gh) { await mal(G, W, t); return true; }
  if (W.npcAt(x, y) || t || W.items.some(i => i.x === x && i.y === y)) return false;
  const o = open(s, W.id).find(o => (o.x === x && o.y === y) || (o.x === W.p.x && o.y === W.p.y)); if (!o) return false;
  f[o.flag] = true;
  sfx.ok();
  spark(W, o.x, o.y, 14);
  await wait(0.25);
  await say('Zwischen Wurzeln und Steinen ist etwas versteckt!');
  await G.give(o.item, o.n);
  toast(`Versteck ${found(s)} von ${TOTAL} gefunden`);
  return true;
}
async function mal(G, W, t) {
  const s = G.state, f = s.flags, k = t.gh;
  if (MALE[k]) { const [, name, sign, item] = MALE[k];
    if (f['mal_' + k]) return say(`Das ${name} summt leise vor sich hin. Es ist wach.`);
    if (s.wx !== k) return say([`Ein hüfthoher Stein. Eingeritzt ist ${sign}.`, `Er ist kalt und stumm. Vielleicht erwacht er, wenn das Wetter zu seinem Zeichen passt. (${WXN[k]})`]);
    f['mal_' + k] = true; sfx.strong(); E.shake = 0.6; spark(W, t.x, t.y, 20, '#9fe8ff'); await wait(0.4);
    await say([`Der ${WXN[k]} fährt in den Stein. Die Rillen füllen sich mit Licht – das ${name} erwacht!`, 'Aus einer Fuge im Sockel rollt dir etwas vor die Füße.']); await G.give(item, 1);
    const n = Object.keys(MALE).filter(m => f['mal_' + m]).length; return n === 3 ? say('Alle drei Male sind wach. Weit oben am Erlenpass antwortet ein tiefer Ton.') : toast(`${n} von 3 Wettermalen erwacht`); }
  if (k === 'tor') { const n = Object.keys(MALE).filter(m => f['mal_' + m]).length;
    if (n < 3) return say(['Ein alter Stein mit drei Vertiefungen: Wolke, Welle, Flamme.', n ? `${n} von 3 leuchten schwach. Die übrigen Male schlafen noch – irgendwo in Vaelis.` : 'Alle drei sind dunkel. Irgendwo in Vaelis müssen die passenden Male stehen: am Lindenpfad, an der Küste, im Hohlweg.']);
    if (!(await ask('Der Stein ist zur Seite geglitten. Dahinter führen Stufen in die Tiefe. Hinabsteigen?'))) return;
    sfx.back?.();
    await fadeTo(1, 0.35);
    seq = [];
    W.load('kammer', 6, 10, 'up');
    return fadeTo(0, 0.35);
    }
  const p = k.slice(2);
  if (f.kammer) return say('Die Säule leuchtet ruhig. Die Kammer hat gesagt, was sie zu sagen hatte.');
  if (p !== ORDER[seq.length]) { seq = []; sfx.bump(); E.shake = 0.3; return say(`Du legst die Hand auf die Säule mit der ${SIGN[p]}. Alle Lichter erlöschen. Die Folge stimmt nicht.`); }
  seq.push(p); sfx.ok(); spark(W, t.x, t.y, 12, '#9fe8ff'); if (seq.length < 3) return say(`Die Säule mit der ${SIGN[p]} leuchtet auf.`);
  f.kammer = true; E.shake = 0.7; sfx.strong(); await wait(0.5);
  await say(['Regen, Wind, Glut – die drei Säulen leuchten gemeinsam. Im Boden öffnet sich eine Nische.', 'Darin liegt eine Steintafel: „Wir waren drei, weil keiner von uns allein das Maß halten konnte.“', '„Wer uns trennt, bekommt Wetter. Wer uns hört, bekommt Jahreszeiten.“', 'Unter der Tafel haben die alten Hüter etwas für den hinterlegt, der die Folge kennt.']);
  await G.give('waechtersiegel', 1); await G.give('sternsiegel', 2);
}

// Spürnase: zeigt zum nächsten Versteck der Gegend (kostet keine Pause)
export async function spur(G, m) { const W = G.world, p = W.p, L = open(G.state, W.id); if (!L.length) return false;
  const o = L.reduce((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y) <= Math.abs(b.x - p.x) + Math.abs(b.y - p.y) ? a : b)), dx = o.x - p.x, dy = o.y - p.y, d = Math.abs(dx) + Math.abs(dy);
  const ns = Math.abs(dy) * 2 > Math.abs(dx) ? (dy < 0 ? 'Nord' : 'Süd') : '', ew = Math.abs(dx) * 2 > Math.abs(dy) ? (dx < 0 ? 'west' : 'ost') : '', dir = ns && ew ? ns + ew + 'en' : ns ? ns + 'en' : ew === 'west' ? 'Westen' : 'Osten';
  sfx.bump();
  await say(d <= 2 ? `${m.name} scharrt aufgeregt am Boden. Das Versteck ist direkt hier! (A drücken)` : `${m.name} hebt die Nase und zieht nach ${dir}. Dort ist etwas versteckt – ${d <= 8 ? 'ganz in der Nähe' : d <= 18 ? 'ein Stück entfernt' : 'weit entfernt'}.`);
  return true;
  }

export async function talk(G, n) {
  if (!n.id?.startsWith('ge_')) return false; const s = G.state, f = s.flags, N = { name: n.name };
  if (n.id !== 'ge_yselle') { await say(STIMMEN[n.id.slice(3)][2](s, f).filter(Boolean), N); return true; }
  const c = found(s), rest = Object.entries(SPOTS).map(([m, L]) => [MAPS[m].name, L.filter(p => !f[p.flag]).length]).filter(r => r[1]);
  await say([f.pass === 'gilde' ? 'Yselle: Über den Pass kamst du an den Seilen der Gilde, richtig? Die hängen noch. Ich benutze sie jede Woche.' : f.pass === 'helix' ? 'Yselle: Den Pass habt ihr freigesprengt. Meine Karte von dort stimmt seitdem nicht mehr. Danke auch.' : 'Yselle: Ich zeichne Karten von Vaelis. Die Wege kennt jeder – mich interessiert, was daneben liegt.', `Yselle: Die alten Hüter haben überall Vorräte versteckt. Du hast ${c} von ${TOTAL} Verstecken gefunden.`, rest.length ? 'Yselle: Laut meinen Notizen liegt noch etwas hier: ' + rest.slice(0, 3).map(r => `${r[0]} (${r[1]})`).join(', ') + (rest.length > 3 ? ' – und an weiteren Orten.' : '.') : 'Yselle: Du hast jedes einzelne gefunden. Ich muss meine Karte neu zeichnen – mit deinem Namen in der Ecke.'], N);
  for (const [i, need, item, cnt] of [[1, 6, 'aethertrank', 3], [2, 14, 'sternsiegel', 2], [3, TOTAL, 'waechtersiegel', 1]]) if (c >= need && !f['fund_' + i]) { f['fund_' + i] = true; await say(`Yselle: ${need === TOTAL ? 'Alle Verstecke' : need + ' Verstecke'}! Das ist eine Belohnung wert.`, N); await G.give(item, cnt); }
  if (!f.kammer) await say(Object.keys(MALE).every(m => f['mal_' + m]) ? 'Yselle: Alle drei Wettermale sind wach? Dann sieh dir den Stein oben am Erlenpass an. Sofort. Und erzähl mir alles!' : 'Yselle: Oben am Erlenpass steht ein Stein mit drei Vertiefungen: Wolke, Welle, Flamme. Auf keiner meiner Karten steht, wohin er führt.', N);
  return true;
}
