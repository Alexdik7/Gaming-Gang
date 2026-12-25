// Gelee-Arten. 1–6 sind Schichten: Farbe = Zahl der Schichten. Ab 7 steckt der Inhalt (kids) in einer Hülle mit eigener Zähigkeit (hp).
// Schadensarten als Bits, damit die Prüfung im dichten Kampf nichts kostet. im = prallt ab. 0 als Schadensart trifft immer.
export const S = 1, E = 2, I = 4, H = 8, M = 16;           // Spitz, Explosion, Eis, Hitze, Magie
export const DMG = [[S, 'Spitzes'], [E, 'Explosionen'], [I, 'Eis'], [H, 'Hitze'], [M, 'Magie']];
export const GELS = [{ name: '', col: '#fff', v: 0, im: 0 },
  { name: 'Kirsche', col: '#F02746', v: 64 }, { name: 'Orange', col: '#FF8611', v: 72 }, { name: 'Zitrone', col: '#FFDC19', v: 80 },
  { name: 'Limette', col: '#83D913', v: 88 }, { name: 'Blaubeere', col: '#148CFA', v: 96 }, { name: 'Traube', col: '#A635ED', v: 104 },
  { name: 'Lakritz', col: '#3a3440', v: 100, hp: 1, kids: [6, 6], im: E, tip: 'Explosionen prallen ab. Nüsse, Wurfsterne und Magie wirken.' },
  { name: 'Frostgelee', col: '#7fdcff', v: 104, hp: 1, kids: [6, 6], im: I, tip: 'Lässt sich nicht einfrieren. Alles andere wirkt.' },
  { name: 'Prisma', col: '#e6b8ff', v: 110, hp: 1, kids: [6, 6], im: M, tip: 'Schluckt Magie und Trommelschläge. Spitzes und Explosionen wirken.' },
  { name: 'Dosengelee', col: '#b9c2cc', v: 66, hp: 2, kids: [7], im: S, tip: 'Spitzes prallt am Blech ab. Explosionen, Hitze und Magie wirken.' },
  { name: 'Kandis', col: '#ffab1e', v: 98, hp: 10, kids: [9, 8], im: 0, tip: 'Harte Zuckerkruste. Braucht viele Treffer.' },
  { name: 'Wackelpudding', col: '#e8233f', v: 40, hp: 130, kids: [11, 11, 11], big: 1, im: 0, tip: 'Großer Brocken. Lässt sich nicht anhalten oder schieben. Raketen und Haftladungen wirken am besten.' },
  { name: 'Puddingberg', col: '#13c7a4', v: 32, hp: 420, kids: [12, 12, 12], big: 2, im: 0, tip: 'Darin stecken drei Wackelpuddings.' },
  { name: 'Götterspeisen-Koloss', col: '#9a2ee0', v: 24, hp: 1500, kids: [13, 13, 13], big: 3, im: 0, tip: 'Darin stecken drei Puddingberge.' },
  { name: 'Schattenpudding', col: '#3b3a78', v: 100, hp: 120, kids: [11, 11, 11], big: 1, im: S | E, cam: 1, tip: 'Schnell und getarnt. Spitzes und Explosionen prallen ab, Magie, Hitze und Eis wirken.' },
  { name: 'Gelee-Kaiser', col: '#ffc21e', v: 18, hp: 5200, kids: [14, 14, 15, 15], big: 4, im: 0, tip: 'Der Größte von allen. Er kommt nur auf Schwer.' }];
export const EXTRA = { c: ['Getarnt', 'Nur Affen mit scharfen Augen sehen getarnte Gelees: Schattenaffe, Nusswerfer mit Höhenblick, Sternenmagier mit Mondlicht.'], r: ['Nachwachsend', 'Bildet nach kurzer Zeit neue Schichten. Schnell ganz platzen lassen!'], f: ['Zuckerguss', 'Die Glasur macht die Hülle doppelt so zäh.'] };
export const hpOf = (c, f) => (GELS[c].hp || 0) * (f && c >= 10 ? 2 : 1);
// Schichten insgesamt, so viele Leben kostet ein Durchbruch
export const layers = (c, f, hp = hpOf(c, f)) => c <= 6 ? c : hp + GELS[c].kids.reduce((s, k) => s + layers(k, f), 0);
