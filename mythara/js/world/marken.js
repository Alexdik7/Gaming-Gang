// Wegmarken: Freiluft-Karten ohne Stadt (weniger als zwei Häuser) bekommen je Welt kleine Schauplätze am Wegrand – ein Lagerfeuer
// mit einer Reisenden (einmaliges Geschenk, Flag wm_<karte>) und zwei, drei Dinge zum Ansehen. Fest berechnet, Wege-Test wie in leben.js. IDs: wm_.
import { MAPS } from './maps.js';
import './leben.js';
import { say } from '../ui/ui.js';

const SOLID = 'TPbrfX~WO ', GROSS = { stall: [2, 1], table: [2, 1], machine: [2, 1], shrine: [2, 1], bed: [1, 2] };
const WELT = {
  1: { leute: ['elder', 'girl', 'smith', 'kid'], gabe: ['heilbeere', 'siegelstein', 'heilkraut'], dinge: [
      ['ruin', 'Eine gestürzte Säule. Die Zeichen darauf sind älter als jede Stadt in Vaelis – und jemand hat frische Blumen davorgelegt.'],
      ['milestone', 'Ein Meilenstein. Die Zahl ist verwittert, aber darunter hat jemand geritzt: „Fast da. Halt durch.“'],
      ['scarecrow', 'Eine Vogelscheuche. Auf ihrem Hut sitzt ein Nest. Sie nimmt ihre Arbeit nicht sehr ernst.'],
      ['log', 'Ein umgestürzter Stamm. Im Moos wachsen Pilze in einer Reihe, als hätte sie jemand gepflanzt.']],
    sagt: ['Setz dich ruhig. Das Feuer reicht für zwei. Und nimm das hier – ich trage zu viel mit mir herum.', 'Ich laufe diesen Weg seit dreißig Jahren. Er ist jedes Mal ein anderer. Hier, für unterwegs.', 'Du siehst aus, als hättest du noch weit zu gehen. Dann brauchst du das dringender als ich.'],
    danach: ['Das Feuer geht nicht aus, solange jemand vorbeikommt. So ist das mit Wegen.', 'Geh nur. Ich bleibe noch, bis die Glut müde wird.', 'Grüß die nächste Stadt von mir. Sie weiß schon, von wem.'] },
  2: { leute: ['ys_mann', 'ys_frau', 'ys_seemann'], gabe: ['heiltrank', 'heilbeere', 'siegelstein'], dinge: [
      ['cairn', 'Ein Steinmann. Wer vorbeigeht, legt einen Stein dazu, damit der Nächste den Weg im Schneetreiben findet.'],
      ['snowman', 'Ein Schneemann mit Schal. Auf einem Brettchen steht: „Wächter des Weges. Bitte nicht füttern.“'],
      ['ruin', 'Eine geborstene Säule, halb im Eis. Die Runen darauf leuchten schwach, wenn dein Atem sie trifft.'],
      ['log', 'Ein angefrorener Stamm. Jemand hat eine Kerbe für jeden Winter hineingeschlagen. Es sind sehr viele.']],
    sagt: ['Komm ans Feuer, sonst frierst du mir fest. Und steck das ein – bei der Kälte braucht man Vorrat.', 'In Ysmar lässt man keinen am Feuer vorbeigehen. Nimm. Das gehört sich so.', 'Deine Mythen zittern. Wärmt euch auf. Und das hier ist für den Rest des Weges.'],
    danach: ['Leg einen Scheit nach, bevor du gehst. Der Nächste dankt es dir.', 'Hörst du das Eis? Nein? Gut. Dann ist heute ein guter Tag zum Laufen.', 'Ich warte auf den Schlitten. Er kommt. Irgendwann kommt er immer.'] },
  3: { leute: ['so_mann', 'so_frau'], gabe: ['heiltrank', 'aethertrank', 'heilbeere'], dinge: [
      ['obelisk', 'Ein Stundenstein. Sein Schatten sollte wandern. Am Fuß sind hundert Jahre lang dieselbe Stelle blank gestanden.'],
      ['wreck', 'Ein zerbrochenes Wagenrad, halb im Sand. Die Karawane ist ohne es weitergezogen – vor langer Zeit.'],
      ['cairn', 'Ein Steinhaufen als Wegzeichen. Obenauf liegt eine Tonscherbe mit einem Pfeil und dem Wort „Wasser“.'],
      ['ruin', 'Eine gestürzte Säule. Auf der Schattenseite ist der Stein kühl. Jemand hat dort eine Kuhle hineingesessen.']],
    sagt: ['Schatten ist hier das Kostbarste. Setz dich. Und nimm das – ich teile lieber, als es zu schleppen.', 'Wer in der Wüste Feuer macht, will Gesellschaft, keine Wärme. Hier, für dich.', 'Die Karawane hat mich vorgeschickt. Ich sollte längst weiter sein. Nimm das, dann hat die Rast einen Sinn.'],
    danach: ['Trink, bevor du Durst hast. Das ist die ganze Weisheit der Wüste.', 'Ich zähle die Stunden nicht mehr. Ich zähle die Brunnen.', 'Geh mit dem Wind im Rücken. Er meint es gut. Meistens.'] },
};
const num = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
for (const [id, M] of Object.entries(MAPS)) {
  if (M.indoor || M.sea || M.raetsel || M.dunkel || (M.houses || []).length >= 2 || !M.rows.some(r => r.includes('='))) continue;
  const Wd = WELT[M.welt || 1], rows = M.rows, H = rows.length, W = rows[0].length; if (W * H < 300) continue;
  let seed = num(id + 'wm'); const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  M.things ||= []; M.npcs ||= []; const hs = M.houses || [];
  const haus = (x, y) => hs.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h), ding = (x, y) => M.things.some(t => { const [w, h] = GROSS[t.t] || [1, 1]; return x >= t.x && x < t.x + w && y >= t.y && y < t.y + h; });
  const nah = (x, y, L, d) => (L || []).some(o => Math.abs(o.x - x) + Math.abs(o.y - y) <= d);
  const tuer = (x, y) => hs.some(b => Math.abs(x - (b.x + (b.door ?? b.w >> 1))) <= 1 && Math.abs(y - b.y - b.h) <= 1) || (M.exits || []).some(e => Math.abs(y - e.y) <= 2 && x >= e.x - 2 && x <= e.x + (e.w || 1) + 1) || (M.exits || []).some(e => e.h && Math.abs(x - e.x) <= 2 && y >= e.y - 2 && y <= e.y + e.h + 1);
  const geh = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !SOLID.includes(rows[y][x]) && !haus(x, y) && !ding(x, y);
  const amWeg = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => rows[y + dy]?.[x + dx] === '=');
  const frei = (x, y) => geh(x, y) && rows[y][x] === '.' && !tuer(x, y) && !nah(x, y, M.npcs, 2) && !nah(x, y, M.things, 1) && !nah(x, y, M.items, 1);
  const pfad = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (rows[y][x] === '=') pfad.push([x, y]); const start = pfad[0];
  const reich = () => { const S = new Set(), Q = [start]; while (Q.length) { const [x, y] = Q.pop(), k = x + y * W; if (S.has(k) || !geh(x, y)) continue; S.add(k); Q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } return S.size; };
  const setze = t => { const vor = reich(); M.things.push(t); if (reich() !== vor - 1) { M.things.pop(); return false; } return true; };
  const L = []; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if (frei(x, y) && amWeg(x, y)) L.push([x, y]);
  const zieh = ok => { for (let k = 0; k < 30 && L.length; k++) { const [x, y] = L.splice(rnd() * L.length | 0, 1)[0]; if (frei(x, y) && (!ok || ok(x, y))) return [x, y]; } return null; };
  // Lagerfeuer mit Reisender: Feuer am Weg, die Figur auf einem freien Feld daneben (nicht auf dem Weg)
  { const p = zieh((x, y) => [[1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => frei(x + dx, y + dy) && rows[y + dy][x + dx] === '.'));
    if (p && setze({ t: 'campfire', x: p[0], y: p[1], text: 'Ein Lagerfeuer. Es knackt leise und riecht nach Harz.' })) { const [dx, dy] = [[1, 0], [-1, 0], [0, -1]].find(([dx, dy]) => frei(p[0] + dx, p[1] + dy) || (geh(p[0] + dx, p[1] + dy) && rows[p[1] + dy][p[0] + dx] === '.' && !nah(p[0] + dx, p[1] + dy, M.npcs, 1))) || [0, 0];
      if (dx || dy) { const vor = reich(), n = { id: `wm_${id}_r`, look: Wd.leute[num(id) % Wd.leute.length], x: p[0] + dx, y: p[1] + dy, dir: dx > 0 ? 'left' : dx < 0 ? 'right' : 'down', name: num(id) % 2 ? 'Reisende' : 'Reisender' }; M.things.push({ t: '_', x: n.x, y: n.y }); const ok = reich() === vor - 1; M.things.pop(); if (ok) M.npcs.push(n); } } }
  // zwei bis drei Dinge zum Ansehen, weit auseinander
  const gesetzt = []; const anz = W * H > 900 ? 3 : 2, ab = num(id) % Wd.dinge.length;
  for (let i = 0; i < anz; i++) { const p = zieh((x, y) => !gesetzt.some(g => Math.abs(g[0] - x) + Math.abs(g[1] - y) < 9) && !M.things.some(t => t.t === 'campfire' && Math.abs(t.x - x) + Math.abs(t.y - y) < 7)); if (!p) break; const [t, text] = Wd.dinge[(ab + i) % Wd.dinge.length]; if (setze({ t, x: p[0], y: p[1], text })) gesetzt.push(p); }
}
export async function talk(G, n, W) {
  if (!n.id?.startsWith('wm_')) return false; const Wd = WELT[W.M.welt || 1], f = G.state.flags, k = num(n.id), key = n.id.slice(0, -2), N = { name: n.name };
  if (!f[key]) { await say(Wd.sagt[k % Wd.sagt.length], N); f[key] = 1; await G.give(Wd.gabe[k % Wd.gabe.length], 2, true); return true; }
  await say(Wd.danach[(k + Math.floor((G.state.play || 0) / 300)) % Wd.danach.length], N); return true;
}
