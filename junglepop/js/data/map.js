import { WEGE, LOCH } from './wege.js';
// Karten: je 1000 × 560 Kartenpunkte, Ursprung links oben. pts = Weg, wasser/fels = Formen, spots = gute Plätze für Hinweise.
// pts2 = zweiter Weg. mauer = versperrt die Sicht. hind = lässt sich gegen Münzen wegräumen (id, Form, Preis c, Name n, art fürs Bild, mauer: 1 = versperrt auch die Sicht).
// lava = wie Wasser, aber dort baut niemand. nebel = Schwaden { id, e }: Gelees darin gelten als getarnt. hind mit nebel: id = räumt diese Schwade mit weg. sagt = eigene Worte für Fels und Mauer.
// bild = Boden aus der Zeichnung (assets/boden/<id>.webp), der Weg steht dann in wege.js. mitte: 1 = das Ziel liegt mitten auf der Karte, dort steht das Haus der Karte. bruecke = Stellen [s, w]: dort läuft der Weg auf einer Brücke über sich selbst (s = Wegstrecke, w = halbe Länge samt Auslauf).
// weiche: 1 = je Runde läuft nur einer der beiden Wege, abwechselnd. loch = Tunnel [i, j]: zwischen diesen Wegpunkten sind die Gelees unter der Erde. land = Umrisse, alles andere ist Wasser. fels-Formen mit n sagen, was dort steht.
// mehr = dritter, vierter … Weg. eis = Strecken von Punkt zu Punkt, auf denen Gelees rutschen. takt = [Dauer, davon Eilgang] in Sekunden: Das Förderband läuft am Ende jedes Takts schnell. rohr = Punkte, bis zu denen die Wege in einem Rohr verlaufen. strudel = [x, y]: dort enden alle Wege. abgrund: 1 = außerhalb von land geht es in die Tiefe. kurve = wie weit Biegungen gerundet werden.
// Form: { e: [x, y, rx, ry] } Ellipse, { r: [x0, y0, x1, y1] } Rechteck { l: [[x, y], …], w } Band mit runden Biegungen oder { p: [[x, y], …] } Umriss. Aussehen in js/render/landschaft.js über id.
export const KW = 1000, KH = 560;
const PX = (...L) => L.map(([x, y]) => [x / 1.4, y / 1.407]);   // Bildpunkte der Zeichnung (1400 × 788) → Kartenpunkte
export const MAPS = {
  lichtung: { name: 'Lichtung', stufe: 'Anfänger', bild: 1, sagt: { fels: 'Hier steht eine Steinfigur' }, info: 'Wiese im Dschungel, viel Platz auf beiden Seiten.',
    pts: [[0, 145], [245, 145], [245, 393], [469, 393], [469, 121], [759, 121], [759, 363], [1000, 363]],
    fels: [{ e: [90, 492, 62, 46] }],
    spots: { nuss: [151, 228], trommel: [357, 321], boeller: [630, 224], eis: [556, 257], fang: [850, 270] } },
  strand: { name: 'Bananenstrand', stufe: 'Anfänger', bild: 1, sagt: { fels: 'Hier liegen Strandsachen' }, info: 'Langer Bohlenweg am Meer, dazu eine kleine Lagune.',
    pts: [[0, 120], [410, 120], [410, 285], [130, 285], [130, 445], [600, 445], [600, 190], [1000, 190]],
    wasser: [{ e: [1080, 400, 380, 420] }, { e: [541, 66, 78, 52] }],
    fels: [{ e: [712, 58, 48, 40] }, { e: [122, 510, 64, 30] }],
    spots: { nuss: [226, 203], trommel: [505, 330], boeller: [505, 205], eis: [330, 366], fang: [690, 280] } },
  dorf: { name: 'Baumhausdorf', stufe: 'Anfänger', bild: 1, sagt: { fels: 'Hier steht ein Baumhaus' }, info: 'Langer Weg durchs Dorf. Baumstämme und Steine kannst du gegen Münzen wegräumen.',
    pts: [[0, 330], [165, 330], [165, 110], [395, 110], [395, 440], [625, 440], [625, 165], [845, 165], [845, 400], [1000, 400]],
    fels: [{ e: [58, 138, 50, 40] }, { e: [735, 392, 50, 40] }, { e: [246, 494, 54, 40] }, { e: [520, 60, 50, 38] }],
    hind: [{ id: 1, e: [282, 236, 62, 30], c: 200, n: 'Baumstamm', art: 'stamm' }, { id: 2, e: [510, 306, 50, 42], c: 450, n: 'Felsen', art: 'stein' }, { id: 3, e: [735, 268, 52, 32], c: 350, n: 'Baumstamm', art: 'stamm' }, { id: 4, e: [76, 442, 48, 32], c: 150, n: 'Gestrüpp', art: 'busch' }],
    spots: { nuss: [280, 180], trommel: [500, 370], boeller: [510, 230], eis: [320, 350], fang: [920, 270] } },
  schnecke: { name: 'Schneckenhaus', stufe: 'Anfänger', info: 'Der Weg dreht sich in einer langen Spirale bis ins Schneckenhaus.', sagt: { fels: 'Hier liegt das Schneckenhaus' }, bild: 1, mitte: 1, gap: 60, tempo: 1.15,
    pts: WEGE.schnecke[0], fels: [{ e: [512, 252, 74, 52] }], spots: { nuss: [298, 226], trommel: [760, 274], boeller: [610, 304], eis: [160, 340], fang: [730, 388] } },
  zucker: { name: 'Zuckerbäckerei', stufe: 'Anfänger', info: 'Erst eine große Runde, dann links und rechts an der Torte vorbei.', sagt: { fels: 'Hier steht die Torte' }, bild: 1, gap: 60, tempo: 1.15, tipp: 'Vor der Torte teilt sich der Weg. Die Gelees laufen abwechselnd oben und unten herum.',
    pts: WEGE.zucker[0], pts2: WEGE.zucker[1], kreuz: [796, 279], fels: [{ e: [500, 306, 92, 62] }], spots: { nuss: [46, 178], trommel: [274, 274], boeller: [724, 274], eis: [952, 184], fang: [40, 370] } },
  fluss: { name: 'Flussschleife', stufe: 'Fortgeschritten', bild: 1, info: 'Der Fluss legt sich um die Mitte. Zwei Brücken führen hinüber.',
    pts: [[0, 110], [170, 110], [170, 285], [560, 285], [560, 505], [1000, 505]],
    wasser: [{ l: [[790, -90], [765, 85], [600, 128], [392, 128], [318, 270], [360, 392], [500, 404], [700, 404], [835, 318], [905, 215], [1100, 185], [1500, 205]], w: 104 }],
    spots: { nuss: [100, 215], trommel: [470, 208], boeller: [640, 316], eis: [250, 200], fang: [870, 430] } },
  tempel: { name: 'Alter Tempel', stufe: 'Fortgeschritten', bild: 1, info: 'Mauern versperren die Sicht. Nur wer freie Bahn hat, trifft.',
    pts: [[0, 452], [215, 452], [215, 108], [785, 108], [785, 452], [1000, 452]],
    mauer: [{ r: [362, 208, 638, 356] }, { r: [84, 196, 112, 352] }, { r: [888, 196, 916, 352] }, { e: [350, 470, 19, 19] }, { e: [650, 470, 19, 19] }],
    hind: [{ id: 1, r: [446, 436, 554, 466], c: 700, n: 'Mauerstück', art: 'mauer', mauer: 1 }, { id: 2, e: [90, 66, 46, 34], c: 250, n: 'Steinhaufen', art: 'stein' }, { id: 3, e: [908, 66, 46, 34], c: 250, n: 'Steinhaufen', art: 'stein' }],
    spots: { nuss: [146, 372], trommel: [296, 188], boeller: [704, 188], eis: [296, 330], fang: [704, 330] } },
  pilz: { name: 'Pilzwald', stufe: 'Fortgeschritten', bild: 1, sagt: { fels: 'Hier wächst ein Pilz' }, info: 'Zwei Wege kreuzen sich. Die Gelees kommen abwechselnd auf beiden.',
    pts: [[0, 446], [98, 446], [98, 112], [258, 112], [258, 432], [614, 432], [614, 236], [1000, 236]],
    kreuz: [258, 292], pts2: [[0, 292], [440, 292], [440, 104], [794, 104], [794, 446], [936, 446], [936, 112], [1000, 112]],
    fels: [{ e: [180, 506, 60, 36] }, { e: [866, 44, 50, 32] }, { e: [708, 508, 50, 32] }, { e: [350, 40, 48, 30] }],
    spots: { nuss: [170, 220], trommel: [360, 360], boeller: [690, 170], eis: [560, 210], fang: [720, 320] } },
  brezel: { name: 'Brezelbahn', stufe: 'Fortgeschritten', info: 'Ein Weg wie eine Brezel. Auf drei Brücken läuft er über sich selbst.', bild: 1, gap: 60, tempo: 1.15, bruecke: [[288, 72], [1210, 72], [2348, 72]],
    pts: WEGE.brezel[0], spots: { nuss: [484, 322], trommel: [286, 208], boeller: [700, 202], eis: [400, 196], fang: [664, 424] } },
  weiche: { name: 'Weichenbahnhof', stufe: 'Fortgeschritten', info: 'Nach jeder Runde stellt der Hebel die Weiche um. Dann rollt alles über das andere Gleis.', bild: 1, gap: 60, weiche: 1, tempo: .82, tipp: 'Der Hebel und die Pfeile zeigen das Gleis der nächsten Runde. Danach ist das andere dran.',
    pts: WEGE.weiche[0], pts2: WEGE.weiche[1], hebel: [161, 181], fels: [{ r: [380, 118, 622, 238], n: 'Hier steht der Bahnhof' }, { r: [38, 24, 130, 176], n: 'Hier steht der Wasserturm' }, { r: [140, 106, 182, 202], n: 'Hier steht der Weichenhebel' }], spots: { nuss: [270, 280], trommel: [730, 280], boeller: [146, 346], eis: [856, 346], fang: [500, 330] } },
  piraten: { name: 'Piratenbucht', stufe: 'Fortgeschritten', info: 'Quer über ein gestrandetes Schiff. Affen dürfen an Deck, Boote rundherum ins Wasser.', bild: 1, gap: 60,
    pts: WEGE.piraten[0], land: [{ p: PX([0, -400], [150, -400], [150, 20], [205, 60], [285, 105], [300, 165], [375, 180], [400, 218], [468, 258], [505, 305], [562, 318], [562, 540], [505, 572], [425, 622], [340, 655], [250, 668], [240, 725], [160, 790], [150, 1200], [-600, 1200], [-600, -400]) }, { p: PX([700, 14], [648, 78], [590, 185], [563, 290], [555, 393], [562, 520], [590, 622], [640, 708], [700, 738], [760, 708], [812, 622], [838, 520], [845, 393], [838, 290], [812, 185], [752, 78]) }, { p: PX([838, 318], [842, 215], [880, 172], [945, 150], [1050, 122], [1130, 92], [1240, 62], [1240, -400], [2000, -400], [2000, 1200], [1385, 1200], [1385, 738], [1290, 722], [1245, 676], [1130, 640], [1040, 604], [960, 584], [905, 556], [842, 540]) }],
    fels: [{ p: PX([672, 130], [732, 130], [740, 205], [828, 262], [822, 312], [796, 312], [680, 248]), n: 'Hier liegt der Mast' }, { e: [451, 182, 16, 16], n: 'Hier steht ein Fass' }, { e: [437, 342, 16, 16], n: 'Hier steht ein Fass' }, { e: [461, 380, 27, 20], n: 'Hier steht die Schatzkiste' }, { e: [543, 362, 24, 26], n: 'Hier liegt der Anker' }, { e: [940, 430, 54, 34], n: 'Hier liegt der Piratenschatz' }], spots: { nuss: [482, 212], trommel: [186, 286], boeller: [778, 214], eis: [330, 214], fang: [96, 440] } },
  wasserfall: { name: 'Wasserfall', stufe: 'Schwer', bild: 1, info: 'Kurzer Weg um den See. Hier muss jeder Platz sitzen.',
    pts: [[0, 170], [255, 170], [255, 425], [770, 425], [770, 560]],
    wasser: [{ e: [560, 205, 218, 132] }, { e: [560, 78, 92, 52] }, { l: [[560, 270], [548, 420], [566, 660]], w: 92 }],
    fels: [{ e: [560, 4, 178, 52] }, { e: [905, 214, 46, 34] }, { e: [96, 476, 44, 32] }],
    spots: { nuss: [172, 256], trommel: [338, 338], boeller: [660, 508], eis: [440, 508], fang: [850, 470] } },
  vulkan: { name: 'Vulkanhang', stufe: 'Schwer', bild: 1, info: 'Der Vulkan versperrt die Sicht. Lavaströme teilen den Platz auf.', sagt: { mauer: 'Hier ist der Vulkan', sicht: 'Durch den Vulkan' },
    pts: [[0, 250], [205, 250], [205, 420], [800, 420], [800, 250], [1000, 250]],
    mauer: [{ e: [500, 112, 152, 92] }],
    lava: [{ l: [[456, 150], [428, 250], [398, 330], [388, 430], [356, 660]], w: 50 }, { l: [[556, 150], [604, 262], [622, 350], [628, 430], [668, 660]], w: 42 }],
    hind: [{ id: 1, e: [512, 318, 44, 32], c: 600, n: 'Lavafels', art: 'glutstein' }, { id: 2, e: [84, 122, 52, 38], c: 250, n: 'Felsen', art: 'glutstein' }, { id: 3, e: [916, 122, 52, 38], c: 250, n: 'Felsen', art: 'glutstein' }],
    spots: { nuss: [136, 336], trommel: [306, 322], boeller: [704, 322], eis: [510, 492], fang: [870, 340] } },
  sumpf: { name: 'Nebelsumpf', stufe: 'Schwer', bild: 1, info: 'Im Nebel sind alle Gelees getarnt. Nebelblumen kannst du wegräumen.',
    pts: [[0, 400], [300, 400], [300, 150], [690, 150], [690, 560]],
    wasser: [{ e: [530, 336, 92, 88] }, { e: [884, 354, 132, 152] }, { e: [104, 178, 124, 98] }],
    nebel: [{ id: 1, e: [304, 246, 124, 112] }, { id: 2, e: [676, 238, 118, 122] }],
    hind: [{ id: 1, e: [394, 344, 30, 24], c: 850, n: 'Nebelblume', art: 'nebelblume', nebel: 1 }, { id: 2, e: [800, 140, 32, 24], c: 850, n: 'Nebelblume', art: 'nebelblume', nebel: 2 }, { id: 3, e: [176, 496, 58, 28], c: 300, n: 'Baumstamm', art: 'stamm' }],
    spots: { nuss: [226, 332], trommel: [372, 224], boeller: [618, 482], eis: [560, 222], fang: [764, 528] } },
  maulwurf: { name: 'Maulwurfshügel', stufe: 'Schwer', info: 'Dreimal verschwindet der Weg unter der Erde. Dort unten trifft kein Affe.', bild: 1, gap: 60, loch: LOCH.maulwurf, tipp: 'Unter der Erde sind Gelees nicht zu treffen. Über den Tunneln darfst du aber bauen.',
    pts: WEGE.maulwurf[0], fels: [[325, 178], [655, 291], [1060, 357], [313, 474], [684, 516], [1005, 652]].map(([x, y]) => ({ r: [(x - 82) / 1.4, (y - 122) / 1.407, (x + 84) / 1.4, (y - 6) / 1.407], n: 'Hier ist ein Tunnel' })), spots: { nuss: [362, 306], trommel: [608, 150], boeller: [826, 320], eis: [146, 236], fang: [604, 306] } },
  gletscher: { name: 'Gletschergipfel', stufe: 'Schwer', info: 'Ein langer Weg den Berg hinab. Auf drei Stücken Eis rutschen die Gelees viel schneller.', bild: 1, gap: 60, tempo: 1.3, eis: [[486, 117, 872, 117], [742, 315, 437, 315], [567, 505, 900, 505]].map(([a, b, c, d]) => PX([a, b], [c, d])), tipp: 'Auf dem blauen Eis rutschen Gelees fast doppelt so schnell. Fang sie auf dem Schnee ab.',
    pts: WEGE.gletscher[0], fels: [{ e: [887, 422, 94, 104], n: 'Hier ist ein zugefrorener See' }], spots: { nuss: [500, 152], trommel: [560, 292], boeller: [520, 422], eis: [330, 292], fang: [330, 422] } },
  hoehle: { name: 'Kristallhöhle', stufe: 'Experte', bild: 1, info: 'Gelees kommen von beiden Seiten. Ein großer Kristall versperrt die Sicht.', sagt: { mauer: 'Hier steht ein Kristall', sicht: 'Durch große Kristalle' },
    pts: [[0, 140], [620, 140], [620, 560]], kreuz: [380, 140], pts2: [[1000, 420], [380, 420], [380, 0]],
    wasser: [{ e: [868, 168, 156, 126] }],
    mauer: [{ e: [172, 292, 54, 30] }, { e: [262, 480, 36, 24] }, { e: [806, 506, 46, 22] }],
    hind: [{ id: 1, e: [500, 280, 40, 32], c: 1200, n: 'Großer Kristall', art: 'kristall', mauer: 1 }, { id: 2, e: [104, 52, 46, 26], c: 250, n: 'Geröll', art: 'geroell' }, { id: 3, e: [486, 510, 42, 26], c: 450, n: 'Geröll', art: 'geroell' }],
    spots: { nuss: [300, 212], trommel: [448, 208], boeller: [552, 352], eis: [300, 356], fang: [692, 352] } },
  winde: { name: 'Vier Winde', stufe: 'Experte', info: 'Gelees kommen aus allen vier Richtungen. In der Mitte zieht der Strudel sie davon.', bild: 1, gap: 60, mitte: 1, tempo: .48, strudel: PX([715, 415])[0], tipp: 'Die Gelees kommen reihum von allen vier Seiten. Nur rund um den Strudel triffst du sie alle.',
    pts: WEGE.winde[0], pts2: WEGE.winde[1], mehr: [WEGE.winde[2], WEGE.winde[3]], fels: [{ r: PX([548, 170], [662, 392]).flat(), n: 'Hier steht das Windrad' }, { e: [...PX([715, 415])[0], 62, 54], n: 'Hier ist der Strudel' }], spots: { nuss: [606, 236], trommel: [596, 414], boeller: [410, 374], eis: [374, 290], fang: [300, 260] } },
  wipfel: { name: 'Wipfelbrücken', stufe: 'Experte', info: 'Zwei Hängebrücken kreuzen sich hoch in den Bäumen. Bauen geht nur auf den Plattformen.', sagt: { lava: ['Hier geht es tief hinunter', 'Zu nah an der Kante'] }, bild: 1, gap: 60, abgrund: 1, flach: 1, tempo: .66, tipp: 'Bauen kannst du nur auf den Holzplattformen in den Baumkronen. Wähle sie gut aus.',
    pts: WEGE.wipfel[0], pts2: WEGE.wipfel[1], ueber: PX([713, 386])[0], land: [[45, 42, 107, 88], [515, 62, 98, 94], [735, 102, 108, 94], [1040, 54, 108, 100], [153, 384, 113, 102], [1250, 399, 116, 104], [338, 732, 112, 106], [655, 677, 114, 102], [889, 725, 105, 105], [1355, 735, 115, 108]].map(([x, y, a, b]) => ({ e: [x / 1.4, y / 1.407, (a + 22) / 1.4, (b + 22) / 1.407] })), spots: { nuss: [525, 86], trommel: [468, 470], boeller: [150, 262], eis: [860, 272], fang: [250, 500] } },
  fabrik: { name: 'Gelee-Fabrik', stufe: 'Experte', info: 'Aus zwei Rohren rollen Gelees aufs Förderband. Immer wieder schaltet es in den Eilgang.', bild: 1, gap: 60, takt: [12, 4], tempo: .8, kurve: 32, rohr: PX([166, 170], [166, 618]), tipp: 'Leuchten die Lampen rot, läuft das Förderband im Eilgang. Dann sind alle Gelees schneller.',
    pts: WEGE.fabrik[0], pts2: WEGE.fabrik[1], fels: [...[393, 630, 865].map((x, i) => ({ e: [x / 1.4, 390 / 1.407, 76, 78], n: 'Hier brodelt ein Geleekessel' })), { r: PX([268, 226], [985, 262]).flat(), n: 'Hier verläuft ein Rohr' }, { r: PX([-9, 78], [172, 260]).flat(), n: 'Hier kommt ein Rohr heraus' }, { r: PX([-9, 520], [172, 702]).flat(), n: 'Hier kommt ein Rohr heraus' }], spots: { nuss: [604, 130], trommel: [820, 210], boeller: [600, 420], eis: [820, 350], fang: [180, 340] } },
};
export const wegeVon = M => [M.pts, M.pts2, ...(M.mehr || [])].filter(Boolean);
export const MAP_IDS = Object.keys(MAPS);
export const LAND = 18, SEE = 20;                // so weit müssen Landaffen von Ufer und Lava weg bzw. Boote im Wasser sein

export function buildPath(pts, cut = 48, n = pts.length > 20 ? 4 : 16, loch) {
  const P = [pts[0]], M = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1], la = Math.hypot(ax - bx, ay - by), lc = Math.hypot(cx - bx, cy - by), ca = Math.min(cut, la / 2), cc = Math.min(cut, lc / 2);
    const p = [bx + (ax - bx) / la * ca, by + (ay - by) / la * ca], q = [bx + (cx - bx) / lc * cc, by + (cy - by) / lc * cc]; M.push(P.length + n / 2);
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; P.push([u * u * p[0] + 2 * u * t * bx + t * t * q[0], u * u * p[1] + 2 * u * t * by + t * t * q[1]]); }
  }
  P.push(pts[pts.length - 1]);
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = L[L.length - 1], step = 2, N = Math.ceil(len / step) + 1, X = new Float64Array(N), Y = new Float64Array(N);
  for (let i = 0, k = 0; i < N; i++) { const s = Math.min(len, i * step); while (k < L.length - 2 && L[k + 1] < s) k++; const f = (s - L[k]) / (L[k + 1] - L[k] || 1); X[i] = P[k][0] + (P[k + 1][0] - P[k][0]) * f; Y[i] = P[k][1] + (P[k + 1][1] - P[k][1]) * f; }
  const at = (s, o) => { const u = Math.max(0, Math.min(len, s)) / step, i = Math.min(N - 2, u | 0), f = i === N - 2 ? (Math.min(len, Math.max(0, s)) - i * step) / (len - i * step || 1) : u - i; o.x = X[i] + (X[i + 1] - X[i]) * f; o.y = Y[i] + (Y[i + 1] - Y[i]) * f; return o; };
  const tun = (loch || []).map(([a, b]) => [L[M[a - 1]], L[M[b - 1]]]), unter = s => { for (const [a, b] of tun) if (s > a && s < b) return true; return false; };   // Tunnelstücke zählen nicht als Weg
  // Abstand zum Weg; near liefert zusätzlich die Stelle s auf dem Weg
  const near = (x, y) => { let d = 1e9, s = 0; for (let i = 1; i < P.length; i++) { if (tun.length && unter((L[i - 1] + L[i]) / 2)) continue; const [ax, ay] = P[i - 1], [bx, by] = P[i], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))), e = Math.hypot(x - ax - vx * t, y - ay - vy * t); if (e < d) { d = e; s = L[i - 1] + (L[i] - L[i - 1]) * t; } } return [d, s]; };
  return { pts: P, len, at, near, tun, unter, dist: (x, y) => near(x, y)[0], bogen: M.map(i => L[i]) };   // bogen = Mitte jeder Biegung als Wegstrecke
}
const umriss = p => (x, y) => { let d = 1e18, c = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j], [bx, by] = p[i], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))), e = (x - ax - vx * t) ** 2 + (y - ay - vy * t) ** 2; if (e < d) d = e; if (ay > y !== by > y && x < vx * (y - ay) / vy + ax) c = !c; } return c ? -Math.sqrt(d) : Math.sqrt(d); };
// Abstand zu einer Menge von Formen: negativ = innen. Benachbarte Formen gehen weich ineinander über.
export function feld(L, k = 26) {
  if (!L?.length) return () => 1e3;
  const F = L.map(o => { if (o.p) return umriss(o.p); if (o.l) { const p = buildPath(o.l, 90, 14); o.path = p; return (x, y) => p.dist(x, y) - o.w / 2; } if (o.r) { const [x0, y0, x1, y1] = o.r; return (x, y) => { const dx = Math.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2, dy = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0); }; } const [cx, cy, rx, ry] = o.e; return (x, y) => { const dx = (x - cx) / rx, dy = (y - cy) / ry, a = Math.hypot(dx, dy), b = Math.hypot(dx / rx, dy / ry); return b ? a * (a - 1) / b : -Math.min(rx, ry); }; });
  const f = (x, y) => { let d = F[0](x, y); for (let i = 1; i < F.length; i++) { const e = F[i](x, y), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k / 4; } return d; }; f.wer = (x, y) => L[F.reduce((b, g, i) => g(x, y) < F[b](x, y) ? i : b, 0)]; return f;   // wer = welche Form ist hier die nächste?
}
// Mehrere Wege teilen sich eine Zahlenlinie: Weg w liegt bei w × BAHN. Alle enden bei „+ len“, der kürzere fängt entsprechend später an.
// So bleibt „wer ist am weitesten?“ ein einfacher Vergleich (vor), und Fallen, Netze oder Rollnüsse gehören von selbst nur zu ihrem Weg.
export const BAHN = 4096, vor = g => g.s % BAHN;
function bahn(L, loch, kurve, rohr) {
  const T = L.map(p => buildPath(p, kurve, undefined, loch)); for (const q of rohr || []) for (const p of T) { const [d, s] = p.near(...q); if (d < 3) p.tun.push(s < p.len / 2 ? [-1, s] : [s, p.len + 1]); } if (rohr) loch = 1; const len = Math.max(...T.map(p => p.len)), ab = T.map((p, w) => w * BAHN + len - p.len), n = T.length;
  const schritte = (a, b, d) => { const o = []; for (let w = 0; w < n; w++) for (let s = ab[w] + a; s < w * BAHN + len - b; s += d) if (!loch || !T[w].unter(s - ab[w])) o.push(s); return o; };   // Stellen auf allen Wegen
  if (n === 1) return Object.assign(T[0], { n, ab, teile: T, schritte, von: () => 0, bis: () => len, kan: s => s, auf: s => s, aus: ab });
  const at = (s, o) => { const w = Math.min(n - 1, s / BAHN | 0); return T[w].at(s - ab[w], o); }, near = (x, y) => { let b = [1e9, 0]; T.forEach((p, w) => { const [d, s] = p.near(x, y); if (d < b[0]) b = [d, s + ab[w]]; }); return b; };
  // Gemeinsame Stücke: je Paar, wie weit zwei Wege vom Anfang an und bis zum Ende gleich verlaufen. kan = Stelle auf dem ersten Weg, der hier entlangführt, auf = Stelle a, gemessen auf dem Weg von b (weit weg, wenn der dort nicht läuft)
  const gl = (v, w) => { const p = {}, q = {}, D = f => { let u = 0; for (; u < Math.min(T[v].len, T[w].len); u += 4) { T[v].at(f ? T[v].len - u : u, p); T[w].at(f ? T[w].len - u : u, q); if (Math.hypot(p.x - q.x, p.y - q.y) > 1.5) break; } return Math.max(0, u - 4); }; return [D(0), D(1)]; }, G = T.map((_, v) => T.map((_, w) => v === w ? null : gl(Math.min(v, w), Math.max(v, w)))), gem = G.some(L => L.some(g => g && g[0] + g[1] > 0));
  const nach = (s, v, w) => { if (v === w) return s; const [a, e] = G[v][w], u = s - ab[v]; return u <= a ? ab[w] + u : s % BAHN >= len - e ? w * BAHN + s % BAHN : -1e6; };
  const kan = gem ? s => { const v = s / BAHN | 0; for (let w = 0; w < v; w++) { const z = nach(s, v, w); if (z >= 0) return z; } return s; } : s => s, auf = gem ? (a, b) => nach(a, a / BAHN | 0, b / BAHN | 0) : (a, b) => a, aus = ab.filter((a, w) => kan(w * BAHN + len) === w * BAHN + len);
  return { n, ab, teile: T, schritte, unter: loch ? s => { const w = s / BAHN | 0; return T[w].unter(s - ab[w]); } : () => false, tun: T.flatMap((p, w) => p.tun.map(([a, b]) => [a + ab[w], b + ab[w]])), gem, kan, auf, aus, pts: T[0].pts, len, at, near, dist: (x, y) => near(x, y)[0], bogen: T.flatMap((p, w) => p.bogen.map(s => s + ab[w])), von: s => ab[s / BAHN | 0], bis: s => (s / BAHN | 0) * BAHN + len };
}
const weg = M => { const P = bahn(wegeVon(M), M.loch, M.kurve, M.rohr); if (M.eis) { P.eis = M.eis.map(([a, b]) => [P.near(...a)[1], P.near(...b)[1]].sort((a, b) => a - b)); P.glatt = s => P.eis.some(([a, b]) => s > a && s < b); } if (M.ueber) M.bruecke = [[P.teile[0].near(...M.ueber)[1] + P.ab[0], 118]]; if (M.strudel) P.wirbel = M.rueck ? -1 : 1; return P; };
for (const id of MAP_IDS) { const M = MAPS[id]; for (const h of M.hind || []) h.f = feld([h]); const ufer = M.land && feld(M.land, 1), see = M.abgrund ? feld() : ufer ? (x, y) => -ufer(x, y) : feld(M.wasser); Object.assign(M, { id, w: KW, h: KH, nass: !!(M.wasser || (M.land && !M.abgrund)), path: weg(M), see, glut: M.abgrund ? (x, y) => -ufer(x, y) : feld(M.lava), tief: ufer ? (x, y) => -ufer(x, y) : feld([...(M.wasser || []), ...(M.lava || [])]), stein: feld(M.fels), wand: feld(M.mauer, 1) }); }
const RUECK = {};
// rueck = die Gelees laufen andersherum
export const mapOf = (id, rueck) => { const M = MAPS[id] || MAPS.lichtung; if (!rueck) return M; return RUECK[M.id] ||= (() => { const R = { ...M, rueck: 1, ...(M.loch ? { loch: M.loch.map(([a, b]) => [M.pts.length - 1 - b, M.pts.length - 1 - a]).reverse() } : {}), pts: [...M.pts].reverse(), ...(M.pts2 ? { pts2: [...M.pts2].reverse() } : {}), ...(M.mehr ? { mehr: M.mehr.map(p => [...p].reverse()) } : {}), ...(M.ueber ? { ueber: [...M.ueber] } : {}) }; R.path = weg(R); if (M.bruecke && !M.ueber) R.bruecke = M.bruecke.map(([s, w]) => [R.path.len - s, w]); return R; })(); };
