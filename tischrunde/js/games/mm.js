// Montagsmaler: einer zeichnet ein Wort, alle anderen raten per Texteingabe. Reine Regeln ohne DOM.
// Striche: { c: farbe 0–6, w: breite, p: [x, y, x, y, …] } mit Koordinaten 0–1000. Neue Punkte gehen als kleines
// Ereignis an alle (cmd gibt { x } zurück), der volle Stand reist nur mit, wenn sich sonst etwas ändert.
import { norm } from './slf.js';
export const WORDS = ['Katze', 'Hund', 'Haus', 'Baum', 'Sonne', 'Mond', 'Auto', 'Fahrrad', 'Schiff', 'Flugzeug', 'Brille', 'Uhr', 'Schlüssel', 'Regenschirm', 'Banane', 'Apfel', 'Pizza', 'Eis', 'Kuchen', 'Kerze',
  'Gitarre', 'Trommel', 'Fußball', 'Angel', 'Zelt', 'Leiter', 'Hammer', 'Schere', 'Besen', 'Eimer', 'Koffer', 'Brücke', 'Turm', 'Burg', 'Insel', 'Vulkan', 'Regenbogen', 'Wolke', 'Blitz', 'Schneemann',
  'Elefant', 'Giraffe', 'Schlange', 'Schnecke', 'Spinne', 'Fisch', 'Hai', 'Krake', 'Pinguin', 'Eule', 'Schmetterling', 'Biene', 'Maus', 'Igel', 'Frosch', 'Krokodil', 'Pferd', 'Kuh', 'Schwein', 'Huhn',
  'Krone', 'Ring', 'Herz', 'Stern', 'Rakete', 'Roboter', 'Gespenst', 'Drache', 'Pirat', 'Zauberer', 'Clown', 'Koch', 'Polizist', 'Feuerwehr', 'Arzt', 'Astronaut', 'Taucher', 'König', 'Hexe', 'Ritter',
  'Zahnbürste', 'Badewanne', 'Dusche', 'Toilette', 'Bett', 'Sofa', 'Lampe', 'Fernseher', 'Kühlschrank', 'Treppe', 'Fenster', 'Tür', 'Schornstein', 'Briefkasten', 'Ampel', 'Zebrastreifen', 'Tankstelle', 'Kran', 'Traktor', 'Zug',
  'Hubschrauber', 'Heißluftballon', 'Fallschirm', 'Skateboard', 'Schlitten', 'Ski', 'Surfbrett', 'Anker', 'Leuchtturm', 'Schatzkarte', 'Kaktus', 'Palme', 'Pilz', 'Tulpe', 'Sonnenblume', 'Kürbis', 'Karotte', 'Erdbeere', 'Ananas', 'Käse',
  'Hamburger', 'Pommes', 'Spaghetti', 'Brezel', 'Ei', 'Würstchen', 'Popcorn', 'Lutscher', 'Kaffee', 'Flasche', 'Rucksack', 'Schuh', 'Socke', 'Hut', 'Schal', 'Handschuh', 'Krawatte', 'Kleid', 'Gürtel', 'Knopf',
  'Buch', 'Bleistift', 'Pinsel', 'Brief', 'Zeitung', 'Kamera', 'Handy', 'Kopfhörer', 'Mikrofon', 'Trompete', 'Klavier', 'Geige', 'Würfel', 'Spielkarte', 'Puzzle', 'Drachen steigen lassen', 'Schaukel', 'Rutsche', 'Sandburg', 'Luftballon',
  'Zahn', 'Auge', 'Nase', 'Ohr', 'Hand', 'Fuß', 'Bart', 'Skelett', 'Muskel', 'Pflaster', 'Thermometer', 'Waage', 'Magnet', 'Glühbirne', 'Batterie', 'Steckdose', 'Staubsauger', 'Wecker', 'Kalender', 'Geschenk'];
export const PICK = 15000, SHOW = 6000, MAXPTS = 9000;
export const options = o => ({ rounds: [1, 2, 3].includes(+(o && o.rounds)) ? +o.rounds : 2, secs: [60, 80, 100].includes(+(o && o.secs)) ? +o.secs : 80 });
const mask = (w, n) => [...w].map((ch, i) => /[ -]/.test(ch) ? ch : i < n ? ch : '_').join('');

function newTurn(st, now, rnd) {
  const n = st.ps.length; st.drawer = st.k % n; st.round = Math.floor(st.k / n) + 1;
  const free = WORDS.filter(w => !st.used.includes(w)); st.choices = [];
  while (st.choices.length < 3) { const w = free.splice(Math.floor(rnd() * free.length), 1)[0]; st.choices.push(w); }
  st.phase = 'pick'; st.end = now + PICK; st.word = ''; st.strokes = []; st.pts = 0; st.got = st.ps.map(() => 0); st.turnPts = st.ps.map(() => 0); st.chat = []; st.hint = 0; st.n++;
}
function begin(st, i, now) { st.word = st.choices[i]; st.used.push(st.word); st.phase = 'draw'; st.end = now + st.secs * 1000; st.n++; }
function endTurn(st, now) { st.phase = 'show'; st.end = now + SHOW; st.n++; }

export const mm = {
  id: 'mm', name: 'Montagsmaler', icon: '🎨', min: 2, max: 6, hot: false,
  sub: 'Einer zeichnet, alle raten', defaults: { rounds: 2, secs: 80 }, options,
  init(ps, o, now, rnd = Math.random) {
    const st = Object.assign({ ps, k: 0, used: [], total: ps.map(() => 0), over: false, n: 0 }, options(o));
    newTurn(st, now, rnd); return st;
  },
  // Befehle – Zeichner: pick {i} · ink {k, c, w, p} · undo · clear   Rater: guess {g}
  cmd(st, pi, c, now) {
    if (st.over) return 'vorbei';
    const draws = pi === st.drawer;
    if (c.t === 'pick') { if (!draws || st.phase !== 'pick' || !st.choices[c.i | 0]) return 'geht nicht'; begin(st, c.i | 0, now); return; }
    if (st.phase !== 'draw') return 'gerade nicht';
    if (c.t === 'ink') {
      const k = c.k | 0, p = Array.isArray(c.p) ? c.p.slice(0, 400).map(v => Math.max(0, Math.min(1000, v | 0))) : [];
      if (!draws || p.length < 2 || p.length % 2 || st.pts + p.length / 2 > MAXPTS) return 'geht nicht';
      if (k === st.strokes.length) st.strokes.push({ c: Math.max(0, Math.min(6, c.c | 0)), w: Math.max(2, Math.min(60, c.w | 0)), p: [] });
      else if (k !== st.strokes.length - 1) return 'falscher Strich';
      const s = st.strokes[k]; s.p.push(...p); st.pts += p.length / 2;
      return { x: { k, c: s.c, w: s.w, p } };
    }
    if (c.t === 'undo') { if (!draws || !st.strokes.length) return 'geht nicht'; st.pts -= st.strokes.pop().p.length / 2; st.n++; return; }
    if (c.t === 'clear') { if (!draws) return 'geht nicht'; st.strokes = []; st.pts = 0; st.n++; return; }
    if (c.t === 'guess') {
      const t = String(c.g || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (draws || st.got[pi] || !t) return 'geht nicht';
      if (norm(t) === norm(st.word)) {
        const p = 10 + Math.ceil(10 * Math.max(0, st.end - now) / (st.secs * 1000));
        st.got[pi] = p; st.turnPts[pi] = p; st.total[pi] += p; st.turnPts[st.drawer] += 5; st.total[st.drawer] += 5;
        st.chat.push({ p: pi, ok: 1 });
        if (st.got.every((g, i) => g || i === st.drawer)) endTurn(st, now);
      } else st.chat.push({ p: pi, t });
      if (st.chat.length > 30) st.chat.shift();
      st.n++; return;
    }
    return 'unbekannt';
  },
  tick(st, now, rnd = Math.random) {
    if (st.over) return false;
    if (st.phase === 'draw' && !st.hint && st.end - now < st.secs * 500) { st.hint = 1; st.n++; return true; }   // zur Halbzeit: erster Buchstabe
    if (now < st.end) return false;
    if (st.phase === 'pick') begin(st, 0, now);
    else if (st.phase === 'draw') endTurn(st, now);
    else { st.k++; if (st.k >= st.rounds * st.ps.length) { st.over = true; st.phase = 'end'; } else newTurn(st, now, rnd); }
    return true;
  },
  // Das Wort kennt nur, wer zeichnet oder es schon erraten hat; die Auswahl sieht nur der Zeichner
  view(st, mine, now) {
    const me = mine.length ? mine[0] : -1, knows = st.phase === 'show' || me === st.drawer || (me >= 0 && st.got[me]);
    return { ps: st.ps, rounds: st.rounds, secs: st.secs, round: st.round, drawer: st.drawer, phase: st.phase, total: st.total, got: st.got, turnPts: st.turnPts, chat: st.chat.slice(-6), over: st.over, n: st.n,
      left: Math.max(0, st.end - now), word: st.word && knows ? st.word : '', mask: st.word ? mask(st.word, st.hint) : '', len: st.word.replace(/[ -]/g, '').length,
      choices: st.phase === 'pick' && me === st.drawer ? st.choices : null, strokes: st.strokes.map(s => ({ c: s.c, w: s.w, p: s.p.slice() })), full: st.pts > MAXPTS - 300 };
  },
  ranking(st) { return st.ps.map((p, i) => ({ i, name: p.name, pts: st.total[i] })).sort((a, b) => b.pts - a.pts); }
};
