// Leben in den Städten: jede Stadt (Freiluft-Karte mit mindestens drei Häusern) bekommt automatisch Kleinkram vor den Häusern,
// einen Marktstand am Weg, zwei zahme Mythen und zwei Spaziergänger. Alles wird beim Laden einmal fest berechnet (gleicher Ort bei jedem Start);
// ein Wege-Test stellt sicher, dass kein Gegenstand etwas absperrt. IDs beginnen mit lb_.
import { MAPS } from './maps.js';
import './geheim.js';
import { say } from '../ui/ui.js';
import { sfx } from '../engine.js';
import { SPECIES } from '../data/data.js';

const SOLID = 'TPbrfX~WO ', GROSS = { stall: [2, 1], table: [2, 1], machine: [2, 1], shrine: [2, 1], bed: [1, 2] };
const WELT = {
  1: { deko: ['barrel', 'pots', 'bench', 'hay', 'crate'], tiere: ['funkmaus', 'flatterik', 'spross'], leute: ['kid', 'girl', 'elder', 'smith'],
    tier: ['{n} schnuppert an deiner Hand und niest.', '{n} läuft dir zwei Schritte nach und tut dann so, als wäre nichts.', '{n} gehört hier allen und niemandem. Es lässt sich kurz kraulen.'],
    sagt: ['Seit die Pumpen leiser laufen, hört man abends wieder die Frösche.', 'Am Markt gibt es heute frische Heilbeeren. Sagt man. Ich war noch nicht da.', 'Die Hallenmeister sind strenger geworden. Meine Nichte hat es dreimal versucht.', 'Wenn du über den Pass willst: früh losgehen. Nachmittags zieht es zu.', 'Mein Großvater hat noch einen Wächter gesehen. Behauptet er. Er behauptet viel.', 'Schönes Team hast du da. Pass gut auf sie auf.'] },
  2: { deko: ['woodpile', 'barrel', 'crate', 'bench'], tiere: ['flockel', 'firnwicht'], leute: ['ys_mann', 'ys_frau', 'ys_kind', 'ys_seemann'],
    tier: ['{n} hat Schnee auf der Nase und merkt es nicht.', '{n} rollt sich vor deinen Füßen zusammen. Warm ist es dort offenbar.', '{n} wartet hier jeden Tag auf die Fischer.'],
    sagt: ['Holz hacken, Holz stapeln, Holz verbrennen. So geht der Winter in Ysmar.', 'Wenn das Eis singt, bleibt man an Land. Das lernt hier jedes Kind.', 'Die Fischer sagen, unter dem Eis ist es wärmer als darüber. Ich glaube ihnen kein Wort.', 'Zieh dir was über die Ohren. Du siehst aus wie jemand aus dem Süden.', 'Im Langhaus brennt immer ein Feuer. Wer friert, darf hinein. Auch Fremde.', 'Meine Mythe mag den Schnee. Ich nicht. Wir haben uns geeinigt: Sie geht raus, ich koche.'] },
  3: { deko: ['urn', 'pots', 'crate', 'bench', 'barrel'], tiere: ['koernling', 'duenenwicht'], leute: ['so_mann', 'so_frau', 'so_kind'],
    tier: ['{n} liegt im einzigen Schatten weit und breit und rührt sich nicht.', '{n} gräbt ein Loch, sieht hinein und ist zufrieden.', '{n} folgt den Wasserträgern. Manchmal fällt ein Tropfen ab.'],
    sagt: ['Wasser zuerst, dann reden. So ist es Brauch.', 'Der Händler dort schwört, seine Datteln seien von gestern. Hier ist immer gestern.', 'Bleib im Schatten der Häuser. Die Mitte der Straße gehört der Sonne.', 'Die Karawane ist überfällig. Das ist sie immer. Trotzdem schaut jeder nach Osten.', 'Meine Großmutter erzählt von kühlen Nächten. Wir Kinder dachten, sie erfindet das.', 'Wer einen Krug zerbricht, trägt eine Woche Wasser. Ich trage seit einem Monat.'],
    nacht: ['Hast du es gesehen? Sterne. Ich wusste nicht, dass es so viele sind.', 'Es ist kühl. Ich habe meine Großmutter um ihre Decke gebeten. Sie hat geweint vor Freude.', 'Abends sitzt jetzt die halbe Straße draußen und schaut einfach nach oben.'] },
};
const num = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
for (const [id, M] of Object.entries(MAPS)) {
  if (M.indoor || (M.houses || []).length < 3 || M.raetsel) continue;
  const Wd = WELT[M.welt || 1], rows = M.rows, H = rows.length, W = rows[0].length; let seed = num(id); const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  M.things ||= []; M.npcs ||= [];
  const haus = (x, y) => M.houses.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h), ding = (x, y) => M.things.some(t => { const [w, h] = GROSS[t.t] || [1, 1]; return x >= t.x && x < t.x + w && y >= t.y && y < t.y + h; });
  const tuer = (x, y) => M.houses.some(b => Math.abs(x - (b.x + (b.door ?? b.w >> 1))) <= 1 && y === b.y + b.h) || (M.exits || []).some(e => Math.abs(y - e.y) <= 1 && x >= e.x - 1 && x <= e.x + (e.w || 1)) || (M.exits || []).some(e => e.h && Math.abs(x - e.x) <= 1 && y >= e.y - 1 && y <= e.y + e.h);
  const geh = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !SOLID.includes(rows[y][x]) && !haus(x, y) && !ding(x, y);
  const frei = (x, y) => geh(x, y) && '.,'.includes(rows[y][x]) && !tuer(x, y) && !M.npcs.some(n => Math.abs(n.x - x) + Math.abs(n.y - y) <= 1) && !(M.items || []).some(i => i.x === x && i.y === y);
  const start = (() => { const b = M.houses[0]; return [b.x + (b.door ?? b.w >> 1), b.y + b.h]; })();
  const reich = () => { const S = new Set(), Q = [start]; while (Q.length) { const [x, y] = Q.pop(), k = x + y * W; if (S.has(k) || !geh(x, y)) continue; S.add(k); Q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } return S.size; };
  const setze = (t, n) => { const vor = reich(); M.things.push(t); if (reich() !== vor - n) { M.things.pop(); return false; } return true; }; // nichts darf abgeschnitten werden
  // Kleinkram an den Hausecken
  M.houses.forEach((b, i) => { const y = b.y + b.h, x = rnd() < 0.5 ? b.x : b.x + b.w - 1; if (frei(x, y)) setze({ t: Wd.deko[(i + id.length) % Wd.deko.length], x, y }, 1); });
  // ein Marktstand: zwei freie Felder, darunter Weg
  { const L = []; for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 3; x++) if (frei(x, y) && frei(x + 1, y) && rows[y + 1][x] === '=' && rows[y + 1][x + 1] === '=' && !haus(x, y - 1)) L.push([x, y]); for (let k = 0; k < 6 && L.length; k++) { const [x, y] = L.splice(rnd() * L.length | 0, 1)[0]; if (setze({ t: 'stall', x, y, v: id.length % 3 }, 2)) break; } }
  // zahme Mythen und Spaziergänger auf freiem Boden mit Platz ringsum
  const P = []; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if (frei(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => geh(x + dx, y + dy)).length >= 3) P.push([x, y]);
  const platz = () => { for (let k = 0; k < 20 && P.length; k++) { const [x, y] = P.splice(rnd() * P.length | 0, 1)[0]; if (frei(x, y)) return [x, y]; } return null; };
  for (let i = 0; i < 2; i++) { const p = platz(); if (!p) break; const sp = Wd.tiere[(i + id.length) % Wd.tiere.length]; M.npcs.push({ id: `lb_${id}_t${i}`, beast: sp, x: p[0], y: p[1], name: SPECIES[sp].name, wander: 3 }); }
  for (let i = 0; i < 2; i++) { const p = platz(); if (!p) break; M.npcs.push({ id: `lb_${id}_p${i}`, look: Wd.leute[(i + num(id)) % Wd.leute.length], x: p[0], y: p[1], dir: 'down', name: i ? 'Spaziergängerin' : 'Spaziergänger', wander: 2 }); }
}
export async function talk(G, n, W) {
  if (!n.id?.startsWith('lb_')) return false; const Wd = WELT[W.M.welt || 1], k = num(n.id) + Math.floor((G.state.play || 0) / 240);
  if (n.beast) { sfx.cry(SPECIES[n.beast].cry); await say(Wd.tier[k % Wd.tier.length].replace('{n}', n.name)); return true; }
  const L = Wd.nacht && G.state.flags.so_nacht && W.night() ? Wd.nacht : Wd.sagt; await say(L[k % L.length], { name: n.name }); return true;
}
