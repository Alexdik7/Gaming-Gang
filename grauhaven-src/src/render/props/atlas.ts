/**
 * Farb- und Motivbogen der Requisiten: EIN Bild (512²) für alle Gegenstände, die Flora und Kalle.
 * Links liegen Farbstreifen (dunkel → hell), rechts gezeichnete Felder (Bodenzeichen, Schachtel, Pizza …).
 * So teilen sich alle Requisiten ein Material und lassen sich mit bake() zu wenigen Zeichenaufrufen zusammenfassen.
 */
import * as THREE from 'three';
import { canvasTex, mat } from '../kit';

const N = 512;
const ZH = 16;      // Höhe eines Farbstreifens
const ZB = 192;     // Breite eines Farbstreifens

/** [dunkel, hell, Rauheit, Metall, Leuchten dunkel, Leuchten hell] */
type Streifen = readonly [string, string, number, number, string?, string?];
const STREIFEN = {
  ton: ['#8a4526', '#cf7d52', 0.92, 0],
  erde: ['#241912', '#49352a', 1, 0],
  blatt: ['#234a1c', '#8fb646', 0.55, 0],
  spross: ['#4d7f27', '#c3de6e', 0.55, 0],
  stiel: ['#3a6327', '#86ab43', 0.6, 0],
  glocke: ['#3443b6', '#b4cbff', 0.38, 0, '#0c1450', '#3a56c4'],
  staub: ['#ffd9a0', '#fff8e4', 0.5, 0, '#c08a40', '#ffe9c0'],
  creme: ['#e2d2ae', '#fff5dc', 0.9, 0],
  tanne: ['#022f1c', '#0f5c3b', 0.8, 0],
  papier: ['#d3c39f', '#f7edd4', 0.92, 0],
  leder: ['#573726', '#93664a', 0.6, 0],
  lederD: ['#2a1a12', '#4c3122', 0.65, 0],
  messing: ['#8a6526', '#e2bd62', 0.36, 0.3],
  kruste: ['#9a6230', '#dba665', 0.9, 0],
  krume: ['#e3cc9c', '#f8ecce', 0.95, 0],
  karton: ['#8f6a42', '#c8a070', 0.92, 0],
  geraet: ['#0f1215', '#30373d', 0.32, 0.25],
  weiss: ['#d2c7c3', '#faf6f0', 0.8, 0],
  grau: ['#64676e', '#a4a7ad', 0.8, 0],
  schwarz: ['#131214', '#2e2c30', 0.8, 0],
  schnabel: ['#c4831d', '#f0bb40', 0.45, 0],
  rot: ['#a2311c', '#d6563a', 0.5, 0],
  fuss: ['#a9633f', '#dc9a6c', 0.6, 0],
  auge: ['#140b06', '#3a2414', 0.12, 0],
  glanz: ['#ffffff', '#ffffff', 0.1, 0, '#8a8a8a', '#cfcfcf'],
  belag: ['#b33a22', '#e2663a', 0.7, 0],
  schein: ['#3c6a46', '#8fc79a', 0.8, 0],
} as const satisfies Record<string, Streifen>;
export type Farbe = keyof typeof STREIFEN;
const NAMEN = Object.keys(STREIFEN) as Farbe[];

/** Gezeichnete Felder in Pixeln: [x, y, b, h] */
const FELDER = {
  z1: [208, 0, 96, 96], z2: [304, 0, 96, 96], z3: [400, 0, 96, 96],
  topfwand: [208, 100, 296, 60],
  schachtel: [208, 164, 96, 96], schachtelSeite: [308, 164, 60, 96], schachtelDeckel: [372, 164, 96, 60],
  pizza: [208, 264, 112, 112], umschlag: [324, 264, 120, 84], handy: [448, 264, 56, 112],
  brief: [324, 352, 92, 124], koffer: [208, 380, 112, 112],
  fluegel: [0, 448, 200, 30], fluegelUnten: [0, 480, 200, 30], pizzakarton: [420, 380, 88, 88],
} as const satisfies Record<string, readonly [number, number, number, number]>;
export type Feld = keyof typeof FELDER;

function verlauf(c: CanvasRenderingContext2D, x: number, y: number, b: number, h: number, a: string, z: string): void {
  const g = c.createLinearGradient(x, 0, x + b, 0); g.addColorStop(0, a); g.addColorStop(1, z);
  c.fillStyle = g; c.fillRect(x, y, b, h);
}
const ormFarbe = (rauh: number, metall: number) => `rgb(0,${Math.round(rauh * 255)},${Math.round(metall * 255)})`;

/** kleine Möwe im Flug (zwei Bögen) als Prägung oder Marke */
function moewe(c: CanvasRenderingContext2D, x: number, y: number, s: number, farbe: string, dick: number): void {
  c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x - s, y - s * 0.1); c.quadraticCurveTo(x - s * 0.5, y - s * 0.62, x, y);
  c.quadraticCurveTo(x + s * 0.5, y - s * 0.62, x + s, y - s * 0.1); c.stroke();
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.08, y + s * 0.16); c.stroke();
}

function sprenkel(c: CanvasRenderingContext2D, x: number, y: number, b: number, h: number, n: number, farben: string[], gr: number, seed: number): void {
  let a = seed;
  const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  for (let i = 0; i < n; i++) {
    c.fillStyle = farben[Math.floor(r() * farben.length)]!; c.globalAlpha = 0.25 + r() * 0.45;
    const s = gr * (0.4 + r());
    c.fillRect(x + r() * (b - s), y + r() * (h - s), s, s);
  }
  c.globalAlpha = 1;
}

function bodenzeichen(c: CanvasRenderingContext2D, f: readonly [number, number, number, number], n: number): void {
  const [x, y, b, h] = f; const mx = x + b / 2, my = y + h / 2;
  c.fillStyle = '#b56a45'; c.fillRect(x, y, b, h);
  sprenkel(c, x, y, b, h, 260, ['#8a4526', '#cf8a62', '#e0b596', '#6f3a20'], 3, 11 + n);
  // gedrehte Riefen der Töpferscheibe
  c.strokeStyle = 'rgba(90,40,20,0.28)'; c.lineWidth = 1.2;
  for (const r of [14, 26, 37]) { c.beginPath(); c.arc(mx, my, r, 0, Math.PI * 2); c.stroke(); }
  // eingeritzte römische Zahl: dunkle Kerbe, helle Kante darunter
  const ritze = (dx: number, dy: number, farbe: string, dick: number) => {
    c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = 'butt';
    const w = 12, hh = 19, x0 = mx - ((n - 1) * w) / 2;
    c.beginPath(); c.moveTo(x0 - 9 + dx, my - hh + dy); c.lineTo(x0 + (n - 1) * w + 9 + dx, my - hh + dy);
    c.moveTo(x0 - 9 + dx, my + hh + dy); c.lineTo(x0 + (n - 1) * w + 9 + dx, my + hh + dy);
    for (let i = 0; i < n; i++) { c.moveTo(x0 + i * w + dx, my - hh + dy); c.lineTo(x0 + i * w + dx, my + hh + dy); }
    c.stroke();
  };
  ritze(0.9, 1.3, 'rgba(238,190,150,0.75)', 5.5);
  ritze(0, 0, '#4a2412', 5);
  ritze(-0.4, -0.5, '#34180b', 2.2);
}

function zeichne(c: CanvasRenderingContext2D, art: 'farbe' | 'glow' | 'orm'): void {
  c.fillStyle = art === 'farbe' ? '#808080' : art === 'glow' ? '#000' : ormFarbe(0.85, 0);
  c.fillRect(0, 0, N, N);
  NAMEN.forEach((name, i) => {
    const s: Streifen = STREIFEN[name]; const y = i * ZH;
    if (art === 'farbe') verlauf(c, 0, y, ZB, ZH, s[0], s[1]);
    else if (art === 'orm') { c.fillStyle = ormFarbe(s[2], s[3]); c.fillRect(0, y, ZB, ZH); }
    else if (s[4] && s[5]) verlauf(c, 0, y, ZB, ZH, s[4], s[5]);
  });
  const F = FELDER;
  if (art === 'orm') {
    const voll = (f: readonly [number, number, number, number], r: number, m = 0) => { c.fillStyle = ormFarbe(r, m); c.fillRect(f[0], f[1], f[2], f[3]); };
    voll(F.z1, 0.95); voll(F.z2, 0.95); voll(F.z3, 0.95); voll(F.topfwand, 0.92); voll(F.handy, 0.18, 0.1);
    voll(F.koffer, 0.6); voll(F.pizza, 0.75); voll(F.fluegel, 0.75); voll(F.fluegelUnten, 0.8);
    return;
  }
  if (art === 'glow') {
    // nur der Bildschirm des Handys leuchtet aus den Feldern
    handyBild(c, F.handy, true);
    return;
  }
  bodenzeichen(c, F.z1, 1); bodenzeichen(c, F.z2, 2); bodenzeichen(c, F.z3, 3);
  { // Topfwand: Terrakotta mit Kalkrand und etwas Moos am Fuß (u = Umfang, v = Höhe, oben = Rand)
    const [x, y, b, h] = F.topfwand;
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#c9764c'); g.addColorStop(0.24, '#c06c44'); g.addColorStop(0.27, '#a85a36'); g.addColorStop(0.34, '#bd6a43'); g.addColorStop(1, '#a55a38');
    c.fillStyle = g; c.fillRect(x, y, b, h);
    sprenkel(c, x, y, b, h, 380, ['#a05534', '#cf8a62', '#d9a585', '#aa5d3a'], 2.6, 5);
    sprenkel(c, x, y + h * 0.55, b, h * 0.45, 46, ['#dcc1a4', '#d2b294'], 3, 9);
    sprenkel(c, x, y + h * 0.84, b, h * 0.16, 60, ['#6f7d45', '#56683a', '#8a9558'], 3, 3);
  }
  { // Schachtel vorn: Creme, tannengrüner Streifen, Möwe als Blindprägung, Sortenname
    const [x, y, b, h] = F.schachtel;
    c.fillStyle = '#f6e9cb'; c.fillRect(x, y, b, h);
    sprenkel(c, x, y, b, h, 120, ['#eadbb8', '#fff7e2'], 3, 21);
    c.fillStyle = '#0a4a2f'; c.fillRect(x, y + h * 0.60, b, h * 0.22);
    c.fillStyle = '#d9b25a'; c.fillRect(x, y + h * 0.60, b, 1.5); c.fillRect(x, y + h * 0.82 - 1.5, b, 1.5);
    moewe(c, x + b / 2 + 0.8, y + h * 0.30 + 1.2, 20, 'rgba(255,255,255,0.9)', 4.5);
    moewe(c, x + b / 2, y + h * 0.30, 20, '#cdbb92', 4);
    c.fillStyle = '#f6e9cb'; c.font = '600 12px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Kiez Kush', x + b / 2, y + h * 0.715);
    c.fillStyle = '#0a4a2f'; c.font = '600 9px Georgia, serif'; c.fillText('Nr. 001', x + b / 2, y + h * 0.92);
    c.strokeStyle = '#c9b98f'; c.lineWidth = 1; c.strokeRect(x + 4.5, y + 4.5, b - 9, h - 9);
  }
  { // Schachtel-Seite und Deckel (Streifen läuft um)
    const [x, y, b, h] = F.schachtelSeite;
    c.fillStyle = '#efe0be'; c.fillRect(x, y, b, h);
    c.fillStyle = '#0a4a2f'; c.fillRect(x, y + h * 0.60, b, h * 0.22);
    c.fillStyle = '#d9b25a'; c.fillRect(x, y + h * 0.60, b, 1.5); c.fillRect(x, y + h * 0.82 - 1.5, b, 1.5);
    const d = F.schachtelDeckel;
    c.fillStyle = '#f8ecd0'; c.fillRect(d[0], d[1], d[2], d[3]);
    c.strokeStyle = '#d8c79c'; c.lineWidth = 1.2;   // Faltlasche
    c.beginPath(); c.moveTo(d[0] + 6, d[1] + d[3] * 0.5); c.lineTo(d[0] + d[2] - 6, d[1] + d[3] * 0.5); c.stroke();
    moewe(c, d[0] + d[2] / 2, d[1] + d[3] * 0.34, 9, '#0a4a2f', 2);
  }
  { // Pizza von oben: Rand, Soße, Käse, Basilikum
    const [x, y, b, h] = F.pizza; const mx = x + b / 2, my = y + h / 2;
    c.fillStyle = '#b58a5e'; c.fillRect(x, y, b, h);
    c.fillStyle = '#d7a05a'; c.beginPath(); c.arc(mx, my, 52, 0, 7); c.fill();
    c.fillStyle = '#c8472b'; c.beginPath(); c.arc(mx, my, 45, 0, 7); c.fill();
    let a = 77; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    for (let i = 0; i < 26; i++) {
      const w = r() * 6.3, d = Math.sqrt(r()) * 38;
      c.fillStyle = i % 3 ? '#f2dfae' : '#f7ecc8'; c.beginPath(); c.ellipse(mx + Math.cos(w) * d, my + Math.sin(w) * d, 7 + r() * 5, 5 + r() * 4, r() * 3, 0, 7); c.fill();
    }
    for (let i = 0; i < 7; i++) {
      const w = r() * 6.3, d = Math.sqrt(r()) * 34;
      c.fillStyle = '#3f7a34'; c.beginPath(); c.ellipse(mx + Math.cos(w) * d, my + Math.sin(w) * d, 6, 3.2, r() * 3, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(120,60,20,0.35)'; c.lineWidth = 1.5;   // geschnitten
    for (let i = 0; i < 4; i++) { const w = i * Math.PI / 4 + 0.2; c.beginPath(); c.moveTo(mx + Math.cos(w) * 50, my + Math.sin(w) * 50); c.lineTo(mx - Math.cos(w) * 50, my - Math.sin(w) * 50); c.stroke(); }
  }
  { // Pizzakarton außen
    const [x, y, b, h] = F.pizzakarton;
    c.fillStyle = '#b58a5e'; c.fillRect(x, y, b, h);
    sprenkel(c, x, y, b, h, 140, ['#a67c52', '#c59b70'], 4, 41);
    c.strokeStyle = '#8c2f1c'; c.lineWidth = 2; c.beginPath(); c.arc(x + b / 2, y + h / 2, 24, 0, 7); c.stroke();
    c.fillStyle = '#8c2f1c'; c.font = '700 11px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('PIZZA', x + b / 2, y + h / 2 - 3); c.font = '600 7px Georgia, serif'; c.fillText('vom Kiez', x + b / 2, y + h / 2 + 9);
  }
  { // Umschlag: Klappe, Handschrift
    const [x, y, b, h] = F.umschlag;
    c.fillStyle = '#f1e4c4'; c.fillRect(x, y, b, h);
    sprenkel(c, x, y, b, h, 90, ['#e2d2ae', '#fbf2dc'], 3, 61);
    c.strokeStyle = '#cdbb92'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x + 1, y + 1); c.lineTo(x + b / 2, y + h * 0.56); c.lineTo(x + b - 1, y + 1); c.stroke();
    c.strokeStyle = '#2b3b52'; c.lineWidth = 1.6; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 3; i++) { const yy = y + h * 0.66 + i * 8; c.moveTo(x + 30, yy); c.bezierCurveTo(x + 46, yy - 4, x + 60, yy + 4, x + 90 - i * 12, yy - 1); }
    c.stroke();
    c.fillStyle = '#a2311c'; c.beginPath(); c.arc(x + b / 2, y + h * 0.56, 6, 0, 7); c.fill();   // Siegel
  }
  handyBild(c, F.handy, false);
  { // Brief: Papier mit Schriftzeilen
    const [x, y, b, h] = F.brief;
    c.fillStyle = '#f3dfb9'; c.fillRect(x, y, b, h);
    sprenkel(c, x, y, b, h, 80, ['#e6d0a6', '#fbedcd'], 3, 71);
    c.strokeStyle = '#102c30'; c.lineWidth = 1.1; c.lineCap = 'round';
    let a = 5; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    for (let i = 0; i < 11; i++) {
      const yy = y + 16 + i * 9.4; const ende = x + b - 10 - (i === 10 ? 40 : r() * 16);
      c.beginPath(); c.moveTo(x + 10, yy);
      for (let xx = x + 10; xx < ende; xx += 5) c.lineTo(xx + 5, yy + (r() - 0.5) * 2.2);
      c.stroke();
    }
    c.strokeStyle = 'rgba(150,120,70,0.4)'; c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + b, y + h / 2); c.stroke();   // Falz
  }
  { // Koffer-Breitseite: Leder, zwei Riemen, Ecken, Nähte
    const [x, y, b, h] = F.koffer;
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#77523c'); g.addColorStop(1, '#5c3e2c');
    c.fillStyle = g; c.fillRect(x, y, b, h);
    sprenkel(c, x, y, b, h, 220, ['#4a2f20', '#8a6248', '#6b4a36'], 4, 81);
    c.fillStyle = '#3c2619';
    for (const fx of [0.24, 0.76]) c.fillRect(x + b * fx - 6, y, 12, h);
    c.fillStyle = '#c9a24a';
    for (const fx of [0.24, 0.76]) { c.fillRect(x + b * fx - 7, y + h * 0.26, 14, 9); c.fillStyle = '#8a6526'; c.fillRect(x + b * fx - 3, y + h * 0.26 + 2, 6, 5); c.fillStyle = '#c9a24a'; }
    c.strokeStyle = 'rgba(230,200,160,0.5)'; c.setLineDash([3, 3]); c.lineWidth = 1; c.strokeRect(x + 5, y + 5, b - 10, h - 10); c.setLineDash([]);
    c.fillStyle = '#3c2619';
    for (const [ex, ey] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) { c.beginPath(); c.arc(x + ex * b, y + ey * h, 15, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(30,18,10,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + h * 0.2); c.lineTo(x + b, y + h * 0.2); c.stroke();   // Deckelfuge
  }
  { // Flügel von oben (u = Wurzel → Spitze, v = Vorderkante → Hinterkante) und von unten
    for (const [f, oben] of [[F.fluegel, true], [F.fluegelUnten, false]] as const) {
      const [x, y, b, h] = f;
      const g = c.createLinearGradient(x, 0, x + b, 0);
      if (oben) { g.addColorStop(0, '#8c8e94'); g.addColorStop(0.62, '#83858c'); g.addColorStop(0.76, '#3a393d'); g.addColorStop(0.84, '#1e1c1e'); g.addColorStop(1, '#1e1c1e'); }
      else { g.addColorStop(0, '#f4efe9'); g.addColorStop(0.66, '#e4dedb'); g.addColorStop(0.82, '#5a585c'); g.addColorStop(1, '#232124'); }
      c.fillStyle = g; c.fillRect(x, y, b, h);
      if (oben) {
        c.fillStyle = '#f1ece6'; c.fillRect(x, y + h - 4, b * 0.72, 4);                // weißer Hinterrand
        c.fillStyle = 'rgba(60,62,68,0.35)';                                           // Federreihen
        for (let i = 1; i < 12; i++) c.fillRect(x + i * b * 0.06, y + h * 0.45, 1.2, h * 0.42);
        c.fillStyle = '#f6f2ec';                                                      // zwei weiße Spiegelflecken
        c.beginPath(); c.ellipse(x + b * 0.905, y + h * 0.42, 5, 3.4, 0, 0, 7); c.fill();
        c.beginPath(); c.ellipse(x + b * 0.975, y + h * 0.5, 3.6, 2.6, 0, 0, 7); c.fill();
      }
    }
  }
}

function handyBild(c: CanvasRenderingContext2D, f: readonly [number, number, number, number], glow: boolean): void {
  const [x, y, b, h] = f;
  const g = c.createLinearGradient(0, y, 0, y + h);
  if (glow) { g.addColorStop(0, '#16463f'); g.addColorStop(1, '#0c2a30'); } else { g.addColorStop(0, '#1c5a50'); g.addColorStop(1, '#0f343b'); }
  c.fillStyle = g; c.fillRect(x, y, b, h);
  c.fillStyle = glow ? '#b9a98a' : '#fff3d6'; c.fillRect(x + 8, y + 14, 26, 5); c.fillStyle = glow ? '#5f9a78' : '#94e8b4'; c.fillRect(x + 8, y + 24, 16, 3);
  for (let i = 0; i < 3; i++) { c.fillStyle = glow ? '#1d5148' : '#1f5f55'; c.fillRect(x + 6, y + 36 + i * 17, b - 12, 13); c.fillStyle = glow ? '#9b8f76' : '#e8dcc0'; c.fillRect(x + 10, y + 40 + i * 17, 20 + i * 5, 3); }
  c.fillStyle = glow ? '#a8873a' : '#efc14e'; c.fillRect(x + 6, y + h - 22, b - 12, 12);
}

/** Texturkoordinate eines Farbstreifens: schatt 0 = dunkel, 1 = hell */
export function farbUV(name: Farbe, schatt: number, out: { u: number; v: number }): void {
  const i = NAMEN.indexOf(name);
  out.u = (3 + Math.min(1, Math.max(0, schatt)) * (ZB - 6)) / N;
  out.v = 1 - (i * ZH + ZH / 2) / N;
}
/** Rechteck eines Feldes in Texturkoordinaten (v nach oben) */
export function feldUV(name: Feld): { u0: number; v0: number; u1: number; v1: number } {
  const [x, y, b, h] = FELDER[name]; const e = 0.75;
  return { u0: (x + e) / N, u1: (x + b - e) / N, v0: 1 - (y + h - e) / N, v1: 1 - (y + e) / N };
}

function bogen(art: 'farbe' | 'glow' | 'orm'): THREE.CanvasTexture {
  const t = canvasTex(`props:bogen:${art}`, N, N, c => zeichne(c, art), { repeat: false, srgb: art !== 'orm', aniso: 4 });
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}
function mache(key: string, glow: number): THREE.MeshStandardMaterial {
  return mat(key, () => new THREE.MeshStandardMaterial({
    map: bogen('farbe'), emissiveMap: bogen('glow'), emissive: 0xffffff, emissiveIntensity: glow,
    roughnessMap: bogen('orm'), metalnessMap: bogen('orm'), roughness: 1, metalness: 1, side: THREE.DoubleSide,
  }));
}
/** Das eine Material aller Requisiten. */
export const propMat = (): THREE.MeshStandardMaterial => mache('props:bogen', 1);
/** Eigenes Material der Glocken (gleiche Bilder), damit ihr Schimmer für sich pulsieren kann. */
export const glockenMat = (): THREE.MeshStandardMaterial => mache('props:glocke', 1);
