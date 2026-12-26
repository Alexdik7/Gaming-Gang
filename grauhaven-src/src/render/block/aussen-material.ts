/**
 * Materialien und gezeichnete Texturen für den Block außen (Straße, Fassaden, Hof, Hafen, Bahn).
 * Alles läuft über kit.ts (std/mat/canvasTex), damit gleiche Flächen dasselbe Material teilen.
 * Farben aus docs/STIL-BLOCK.md Kapitel 1. Nässe und Leuchtstärke werden hier zentral nachgeführt (ohne Allokation).
 */
import * as THREE from 'three';
import { canvasTex, mat, rng, std } from '../kit';
import type { FrameCtx } from '../../app/contracts';

type C2 = CanvasRenderingContext2D;
const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function sprenkel(c: C2, w: number, h: number, n: number, farben: readonly string[], a: number, r: () => number, gr = 2): void {
  for (let i = 0; i < n; i++) {
    c.globalAlpha = a * (0.4 + r() * 0.6); c.fillStyle = pick(r, farben);
    const s = 1 + r() * gr; c.fillRect(r() * w, r() * h, s, s);
  }
  c.globalAlpha = 1;
}

/** Mauerwerk im Läuferverband: 16 Schichten und 5 Steine je Kachel (1,2 m). */
function ziegel(key: string, steine: readonly string[], fuge: string, saat: number): THREE.CanvasTexture {
  return canvasTex(key, 256, 256, (c, w, h) => {
    const r = rng(saat); c.fillStyle = fuge; c.fillRect(0, 0, w, h);
    const rows = 16, bh = h / rows, bw = w / 5;
    for (let j = 0; j < rows; j++) {
      const farbe: string[] = []; const hell: number[] = [];
      for (let i = 0; i < 5; i++) { farbe.push(r() < 0.62 ? steine[0]! : pick(r, steine)); hell.push(r()); }
      for (let i = -1; i < 5; i++) {
        const k = ((i % 5) + 5) % 5; const x = i * bw + (j % 2 ? bw / 2 : 0);
        c.fillStyle = farbe[k]!; c.fillRect(x + 1.2, j * bh + 1.4, bw - 2.4, bh - 2.8);
        c.fillStyle = hell[k]! > 0.5 ? 'rgba(255,225,190,0.07)' : 'rgba(40,10,0,0.09)'; c.fillRect(x + 1.2, j * bh + 1.4, bw - 2.4, bh - 2.8);
      }
    }
    sprenkel(c, w, h, 500, ['#000', '#fff2dc'], 0.06, r);
  });
}

function putz(key: string, grund: string, fleck: readonly string[], saat: number): THREE.CanvasTexture {
  return canvasTex(key, 256, 256, (c, w, h) => {
    const r = rng(saat); c.fillStyle = grund; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      c.globalAlpha = 0.05 + r() * 0.06; c.fillStyle = pick(r, fleck);
      c.beginPath(); c.ellipse(r() * w, r() * h, 14 + r() * 40, 10 + r() * 30, r() * 3, 0, 7); c.fill();
    }
    for (let i = 0; i < 7; i++) {   // Schmutzfahnen laufen senkrecht
      const x = r() * w, y = r() * h, l = 40 + r() * 80; const g = c.createLinearGradient(0, y, 0, y + l);
      g.addColorStop(0, 'rgba(90,70,50,0.10)'); g.addColorStop(1, 'rgba(90,70,50,0)'); c.fillStyle = g; c.globalAlpha = 1; c.fillRect(x, y, 5 + r() * 8, l);
    }
    sprenkel(c, w, h, 900, ['#fff', '#6b5a45'], 0.05, r);
  });
}

function rund(c: C2, x: number, y: number, w: number, h: number, rad: number): void {
  c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + w, y, x + w, y + h, rad); c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad); c.arcTo(x, y, x + w, y, rad); c.closePath();
}

/** Pflaster aus versetzten Steinen: cols × rows je Kachel. */
function pflaster(key: string, cols: number, rows: number, steine: readonly string[], fuge: string, saat: number, moos?: string): THREE.CanvasTexture {
  return canvasTex(key, 256, 256, (c, w, h) => {
    const r = rng(saat); c.fillStyle = fuge; c.fillRect(0, 0, w, h);
    const sw = w / cols, sh = h / rows;
    for (let j = 0; j < rows; j++) {
      const f: string[] = []; for (let i = 0; i < cols; i++) f.push(pick(r, steine));
      for (let i = -1; i < cols; i++) {
        const x = i * sw + (j % 2 ? sw / 2 : 0); c.fillStyle = f[((i % cols) + cols) % cols]!;
        rund(c, x + 1.5, j * sh + 1.5, sw - 3, sh - 3, 3.5); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(x + 3, j * sh + 3, sw - 8, 2);
      }
    }
    if (moos) for (let i = 0; i < 28; i++) { c.globalAlpha = 0.35; c.fillStyle = moos; c.fillRect(Math.floor(r() * cols) * sw - 1, r() * h, 3, 5 + r() * 10); }
    c.globalAlpha = 1; sprenkel(c, w, h, 700, ['#000', '#fff'], 0.05, r);
  });
}

/** Lage eines Schilds im Schilder-Atlas (Pixel in 1024²). */
export const SCHILD = {
  eck: [0, 0, 1024, 144], werkstatt: [0, 144, 512, 192], lochwand: [512, 144, 512, 192], kalle: [0, 336, 192, 288],
  weg: [192, 336, 432, 144], mira: [192, 480, 288, 144], klingel: [480, 480, 96, 144], halt: [624, 336, 160, 160],
  ziel: [624, 496, 384, 96], bau: [0, 624, 320, 224], bake: [320, 624, 64, 256], nummer: [784, 336, 96, 96],
  linie: [384, 624, 256, 128],
  // Nordmarkt
  linieNord: [384, 752, 256, 128], halle: [640, 624, 384, 128], baecker: [640, 752, 384, 128], cafe: [0, 880, 640, 144], fotowand: [640, 880, 384, 144],
} as const;
export type SchildId = keyof typeof SCHILD;

function zeichneAtlas(c: C2, w: number, h: number): void {
  const F = (px: number, wt = 700) => `${wt} ${px}px "Barlow Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
  const sp = (v: string) => { (c as unknown as { letterSpacing: string }).letterSpacing = v; };
  c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round';
  // Ladenschild
  c.fillStyle = '#14382E'; c.fillRect(0, 0, 1024, 144); c.strokeStyle = '#D9A441'; c.lineWidth = 6; c.strokeRect(14, 14, 996, 116);
  c.fillStyle = '#E8C36A'; c.font = F(118); sp('10px'); c.fillText('ECK 24', 517, 78); sp('0px');
  // Werkstatt-Schild im Bogen
  c.fillStyle = '#1D4A3E'; c.fillRect(0, 144, 512, 192); c.strokeStyle = '#EAD9A8'; c.fillStyle = '#EAD9A8'; c.lineWidth = 5;
  c.beginPath(); c.arc(214, 224, 26, 0, 7); c.moveTo(324, 224); c.arc(298, 224, 26, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(214, 224); c.lineTo(240, 190); c.lineTo(282, 190); c.lineTo(298, 224); c.moveTo(240, 190); c.lineTo(258, 224); c.lineTo(282, 190);
  c.moveTo(234, 182); c.lineTo(248, 182); c.moveTo(282, 190); c.lineTo(278, 178); c.lineTo(290, 176); c.stroke();
  c.font = F(52, 600); sp('2px'); c.fillText('Fahrradwerkstatt', 256, 292); sp('0px');
  // Lochwand mit Werkzeug-Umrissen
  const r = rng(41); c.fillStyle = '#b3936a'; c.fillRect(512, 144, 512, 192);
  c.fillStyle = 'rgba(60,40,20,0.35)'; for (let y = 152; y < 336; y += 12) for (let x = 520; x < 1024; x += 12) c.fillRect(x, y, 2, 2);
  c.strokeStyle = '#3a3027'; c.fillStyle = '#3a3027'; c.lineWidth = 7;
  for (let i = 0; i < 6; i++) { const x = 548 + i * 50, l = 60 + r() * 50; c.beginPath(); c.moveTo(x, 170); c.lineTo(x, 170 + l); c.stroke(); c.beginPath(); c.arc(x, 166, 9, 0, 7); c.stroke(); }
  c.lineWidth = 5; c.beginPath(); c.arc(900, 236, 62, 0, 7); c.stroke(); c.beginPath(); c.arc(900, 236, 52, 0, 7); c.stroke();
  c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(900, 236); c.lineTo(900 + Math.cos(a) * 52, 236 + Math.sin(a) * 52); c.stroke(); }
  c.fillRect(980, 170, 26, 12); c.fillRect(990, 182, 7, 70);
  // Kalle-Tafel
  c.fillStyle = '#174C40'; c.fillRect(0, 336, 192, 288); c.strokeStyle = '#D9A441'; c.lineWidth = 3; c.strokeRect(8, 344, 176, 272);
  c.strokeStyle = '#f4efe2'; c.lineWidth = 5; c.beginPath();
  c.moveTo(52, 470); c.quadraticCurveTo(70, 418, 112, 420); c.quadraticCurveTo(136, 420, 140, 440); c.lineTo(160, 446); c.lineTo(140, 452);
  c.quadraticCurveTo(138, 498, 96, 504); c.quadraticCurveTo(62, 506, 36, 486); c.lineTo(52, 470);
  c.moveTo(74, 468); c.quadraticCurveTo(96, 452, 118, 476); c.moveTo(88, 504); c.lineTo(86, 530); c.moveTo(102, 504); c.lineTo(104, 530); c.stroke();
  c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(124, 436, 3.5, 0, 7); c.fill(); c.font = F(34, 600); sp('3px'); c.fillText('KALLE', 96, 572); sp('0px');
  // Wegschild zur Gasse
  c.fillStyle = '#14382E'; c.fillRect(192, 336, 432, 144); c.strokeStyle = '#D9A441'; c.lineWidth = 4; c.strokeRect(200, 344, 416, 128);
  c.fillStyle = '#E8C36A'; c.font = F(50); sp('1px'); c.fillText('HOF', 408, 380); c.font = F(42, 600); c.fillText('FAHRRADWERKSTATT', 408, 434); sp('0px');
  c.beginPath(); c.moveTo(226, 380); c.lineTo(258, 362); c.lineTo(258, 398); c.closePath(); c.fill(); c.beginPath(); c.moveTo(590, 380); c.lineTo(558, 362); c.lineTo(558, 398); c.closePath(); c.fill();
  // Zettel an der Kette
  c.fillStyle = '#efe4c8'; c.fillRect(192, 480, 288, 144); c.strokeStyle = '#8a6a44'; c.lineWidth = 5; c.strokeRect(196, 484, 280, 136);
  c.fillStyle = '#2c3a33'; c.font = F(46, 600); c.fillText('Mira ist morgen', 336, 530); c.fillText('wieder da', 336, 582);
  // Klingelschild
  c.fillStyle = '#B8862F'; c.fillRect(480, 480, 96, 144); c.fillStyle = '#d9b865'; c.fillRect(486, 486, 84, 132);
  for (let i = 0; i < 3; i++) { c.fillStyle = '#f3ead2'; c.fillRect(494, 498 + i * 40, 46, 22); c.fillStyle = '#5b4520'; c.beginPath(); c.arc(556, 509 + i * 40, 8, 0, 7); c.fill(); }
  // Haltestelle
  c.fillStyle = '#f2c230'; c.beginPath(); c.arc(704, 416, 78, 0, 7); c.fill(); c.strokeStyle = '#1e5a3a'; c.lineWidth = 12; c.beginPath(); c.arc(704, 416, 64, 0, 7); c.stroke();
  c.fillStyle = '#1e5a3a'; c.font = F(104); c.fillText('H', 704, 422);
  // Zielanzeige der Bahn
  c.fillStyle = '#16181a'; c.fillRect(624, 496, 384, 96); c.fillStyle = '#ffc45c'; c.fillRect(638, 508, 72, 72); c.fillStyle = '#16181a'; c.font = F(70); c.fillText('1', 674, 548);
  c.fillStyle = '#ffc45c'; c.font = F(60, 600); sp('2px'); c.fillText('Kiezbahn', 866, 548); sp('0px');
  // Baustellenschild
  c.fillStyle = '#f4f0e6'; c.fillRect(0, 624, 320, 224); c.strokeStyle = '#c0392b'; c.lineWidth = 12; c.strokeRect(8, 632, 304, 208);
  c.fillStyle = '#22262a'; c.font = F(60); sp('2px'); c.fillText('BAUSTELLE', 160, 690); sp('0px'); c.font = F(34, 600); c.fillText('Kiezstraße wird erneuert', 160, 752); c.fillText('Kein Durchgang', 160, 798);
  // Bake rot-weiß
  c.fillStyle = '#f2efe8'; c.fillRect(320, 624, 64, 256); c.fillStyle = '#c8362a'; c.save(); c.beginPath(); c.rect(320, 624, 64, 256); c.clip();
  for (let y = 600; y < 900; y += 64) { c.beginPath(); c.moveTo(320, y + 48); c.lineTo(384, y); c.lineTo(384, y + 32); c.lineTo(320, y + 80); c.closePath(); c.fill(); }
  c.restore();
  // Hausnummer
  c.fillStyle = '#f1e9d8'; c.fillRect(784, 336, 96, 96); c.strokeStyle = '#174C40'; c.lineWidth = 5; c.strokeRect(790, 342, 84, 84); c.fillStyle = '#174C40'; c.font = F(64); c.fillText('24', 832, 388);
  // Linientafel unter dem Haltestellenschild
  c.fillStyle = '#f1e9d8'; c.fillRect(384, 624, 256, 128); c.fillStyle = '#1e5a3a'; c.fillRect(384, 624, 256, 44); c.fillStyle = '#f1e9d8'; c.font = F(34, 600); c.fillText('Kiezstraße', 512, 648);
  c.fillStyle = '#22262a'; c.font = F(44); c.fillText('1   Kiezbahn', 512, 712);
  // Nordmarkt: Linientafel, Markthalle, Bäckerei, Café, Fotowand
  c.fillStyle = '#f1e9d8'; c.fillRect(384, 752, 256, 128); c.fillStyle = '#1e5a3a'; c.fillRect(384, 752, 256, 44); c.fillStyle = '#f1e9d8'; c.font = F(34, 600); c.fillText('Nordmarkt', 512, 776);
  c.fillStyle = '#22262a'; c.font = F(44); c.fillText('1   Kiezbahn', 512, 840);
  c.fillStyle = '#2b4a3d'; c.fillRect(640, 624, 384, 128); c.strokeStyle = '#E8C36A'; c.lineWidth = 5; c.strokeRect(650, 634, 364, 108);
  c.fillStyle = '#E8C36A'; c.font = F(66); sp('5px'); c.fillText('MARKTHALLE', 834, 692); sp('0px');
  c.fillStyle = '#f4ead4'; c.fillRect(640, 752, 384, 128); c.strokeStyle = '#8a5a2b'; c.lineWidth = 5; c.strokeRect(650, 762, 364, 108);
  c.fillStyle = '#6e4420'; c.font = F(52, 600); sp('1px'); c.fillText('Bäckerei am Markt', 832, 820); sp('0px');
  c.fillStyle = '#7b2f2a'; c.fillRect(0, 880, 640, 144); c.strokeStyle = '#f3e3c2'; c.lineWidth = 5; c.strokeRect(12, 892, 616, 120);
  c.fillStyle = '#f3e3c2'; c.font = F(84, 600); sp('3px'); c.fillText('Café Milchschaum', 320, 956); sp('0px');
  // Fotowand: Korkbrett mit vielen kleinen Rahmen, in der Mitte ein freier Platz
  c.fillStyle = '#b08a5a'; c.fillRect(640, 880, 384, 144); c.strokeStyle = '#5d4126'; c.lineWidth = 8; c.strokeRect(644, 884, 376, 136);
  const fr = rng(57); const ton = ['#d9c7a2', '#c4b08a', '#e6d9bd', '#b9c4c9', '#cbb79a'];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
    if (j === 1 && (i === 3 || i === 4)) continue;
    const x = 660 + i * 44 + fr() * 6, y = 894 + j * 42 + fr() * 5, w = 30 + fr() * 8, h2 = 28 + fr() * 6;
    c.fillStyle = '#3d2c1c'; c.fillRect(x - 3, y - 3, w + 6, h2 + 6); c.fillStyle = ton[Math.floor(fr() * 5)]!; c.fillRect(x, y, w, h2);
    c.fillStyle = 'rgba(60,45,30,0.5)'; c.fillRect(x + w * 0.2, y + h2 * 0.45, w * 0.22, h2 * 0.5); c.fillRect(x + w * 0.55, y + h2 * 0.35, w * 0.22, h2 * 0.6);
  }
}

/** Vier Fenster-Varianten nebeneinander (Rahmen, Kämpfer, Flügel, Vorhänge); leucht = Maske für das Fensterlicht. */
function zeichneFenster(c: C2, leucht: boolean): void {
  const r = rng(9); const vorhang = ['#d9cdb4', '#b98f83', '#8fa08a', '#cfc6b8'];
  for (let k = 0; k < 4; k++) {
    const x0 = k * 128; c.fillStyle = leucht ? '#000' : '#F1E9D8'; c.fillRect(x0, 0, 128, 192);
    const scheibe = (x: number, y: number, w: number, h: number) => {
      if (leucht) {
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, k === 3 ? '#b98a4e' : '#e2b673'); g.addColorStop(1, k === 1 ? '#ffe0a8' : '#f6cf8d');
        c.fillStyle = g; c.fillRect(x, y, w, h);
      } else {
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5a6f78'); g.addColorStop(0.55, '#2B3A40'); g.addColorStop(1, '#232f34');
        c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x, y, w, 4); c.fillRect(x, y, 3, h);
      }
    };
    scheibe(x0 + 9, 9, 51, 46); scheibe(x0 + 68, 9, 51, 46); scheibe(x0 + 9, 64, 51, 119); scheibe(x0 + 68, 64, 51, 119);
    // Vorhänge seitlich bzw. Rollo
    c.fillStyle = leucht ? 'rgba(120,70,30,0.45)' : vorhang[k]!; c.globalAlpha = leucht ? 1 : 0.92;
    if (k === 3) { c.fillRect(x0 + 9, 64, 51, 46 + r() * 20); c.fillRect(x0 + 68, 64, 51, 40); }
    else { c.fillRect(x0 + 9, 64, 15 + k * 4, 119); c.fillRect(x0 + 119 - 15 - k * 4, 64, 15 + k * 4, 119); c.fillRect(x0 + 9, 9, 110, 8); }
    c.globalAlpha = 1;
    if (!leucht) { c.fillStyle = '#F1E9D8'; c.fillRect(x0 + 60, 0, 8, 192); c.fillRect(x0, 55, 128, 9); }
    else { c.fillStyle = '#000'; c.fillRect(x0 + 60, 0, 8, 192); c.fillRect(x0, 55, 128, 9); }
  }
}

export interface AussenMats {
  ziegel: THREE.MeshStandardMaterial; ziegelHof: THREE.MeshStandardMaterial; rollschicht: THREE.MeshStandardMaterial;
  putzHell: THREE.MeshStandardMaterial; putzGelb: THREE.MeshStandardMaterial; brandwand: THREE.MeshStandardMaterial; sockel: THREE.MeshStandardMaterial;
  sandstein: THREE.MeshStandardMaterial; rahmen: THREE.MeshStandardMaterial; rahmenGruen: THREE.MeshStandardMaterial;
  glas: [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial, THREE.MeshStandardMaterial]; glasAus: THREE.MeshStandardMaterial;
  schiefer: THREE.MeshStandardMaterial; holzwerk: THREE.MeshStandardMaterial; kassette: THREE.MeshStandardMaterial;
  schaufenster: THREE.MeshStandardMaterial; oberlicht: THREE.MeshStandardMaterial; markise: THREE.MeshStandardMaterial;
  schild: THREE.MeshStandardMaterial; gehweg: THREE.MeshStandardMaterial; klein: THREE.MeshStandardMaterial; kopf: THREE.MeshStandardMaterial;
  granit: THREE.MeshStandardMaterial; asphalt: THREE.MeshStandardMaterial; grund: THREE.MeshStandardMaterial; rasen: THREE.MeshStandardMaterial;
  stahl: THREE.MeshStandardMaterial; rille: THREE.MeshStandardMaterial; eisen: THREE.MeshStandardMaterial; lampe: THREE.MeshStandardMaterial;
  laub: [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial, THREE.MeshStandardMaterial]; stamm: THREE.MeshStandardMaterial;
  kiste: THREE.MeshStandardMaterial; rohholz: THREE.MeshStandardMaterial; holz: THREE.MeshStandardMaterial;
  rot: THREE.MeshStandardMaterial; gelb: THREE.MeshStandardMaterial; orange: THREE.MeshStandardMaterial; blau: THREE.MeshStandardMaterial;
  messing: THREE.MeshStandardMaterial; tonne: THREE.MeshStandardMaterial; sattel: THREE.MeshStandardMaterial; beton: THREE.MeshStandardMaterial;
  zaun: THREE.MeshStandardMaterial; efeu: THREE.MeshStandardMaterial; werkBoden: THREE.MeshStandardMaterial;
  kegel: THREE.MeshBasicMaterial; schein: THREE.MeshBasicMaterial; streif: THREE.MeshBasicMaterial; schatten: THREE.MeshBasicMaterial;
}

let M: AussenMats | null = null;
const NASS: Array<{ m: THREE.MeshStandardMaterial; rau: number; basis: THREE.Color }> = [];
let letzteNaesse = -1, letztesGlow = -1, letzteSonne = -1;
let schattenTex: THREE.CanvasTexture | null = null;

function weich(key: string): THREE.CanvasTexture {
  return canvasTex(key, 128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, { repeat: false });
}

/** Alle Außen-Materialien (einmal gebaut). Erst im Browser aufrufen – braucht ein Canvas. */
export function am(): AussenMats {
  if (M) return M;
  const zg = ziegel('aussen:tex:ziegel', ['#B95339', '#A44A33', '#C96A4C', '#b0503a'], '#CDB79A', 11);
  const zh = ziegel('aussen:tex:ziegelhof', ['#B86F58', '#a9624d', '#c58068', '#b2705c'], '#D2C2AC', 23);
  const gehwegTex = canvasTex('aussen:tex:gehweg', 512, 512, (c, w, h) => {
    const r = rng(5); c.fillStyle = '#7F7568'; c.fillRect(0, 0, w, h);
    const muster = [[256, 128, 128], [192, 192, 128], [128, 256, 128], [192, 128, 192]];
    for (let j = 0; j < 4; j++) {
      let x = -Math.floor(r() * 4) * 32; const row = muster[j]!;
      for (let i = 0; x < w; i++) {
        const l = row[i % 3]!; c.fillStyle = pick(r, ['#B8AB98', '#B8AB98', '#A89C89', '#C4B6A2', '#b3a591']);
        c.fillRect(x + 1.5, j * 128 + 1.5, l - 3, 125);
        if (x + l > w) c.fillRect(x - w + 1.5, j * 128 + 1.5, l - 3, 125);
        x += l;
      }
    }
    sprenkel(c, w, h, 2600, ['#fff', '#5d554b', '#8b7f70'], 0.07, r, 3);
  });
  const fenster = canvasTex('aussen:tex:fenster', 512, 192, c => zeichneFenster(c, false), { repeat: false });
  const fensterLicht = canvasTex('aussen:tex:fensterlicht', 512, 192, c => zeichneFenster(c, true), { repeat: false });
  const atlas = canvasTex('aussen:tex:schilder', 1024, 1024, zeichneAtlas, { repeat: false, aniso: 8 });
  // Schrift nachladen und Schilder neu zeichnen, sobald Barlow Condensed da ist
  if (typeof document !== 'undefined' && document.fonts) {
    Promise.all([document.fonts.load('700 64px "Barlow Condensed"'), document.fonts.load('600 64px "Barlow Condensed"')]).then(() => {
      const cv = atlas.image as HTMLCanvasElement; zeichneAtlas(cv.getContext('2d')!, cv.width, cv.height); atlas.needsUpdate = true;
    }).catch(() => { /* Ersatzschrift bleibt stehen */ });
  }
  const markise = canvasTex('aussen:tex:markise', 64, 8, (c, w, h) => { c.fillStyle = '#F1E2C2'; c.fillRect(0, 0, w, h); c.fillStyle = '#174C40'; c.fillRect(0, 0, w / 2, h); });
  const kiste = canvasTex('aussen:tex:kiste', 64, 64, (c, w, h) => {
    c.fillStyle = '#2F5A45'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d3d2f';
    for (let y = 12; y < 56; y += 12) c.fillRect(8, y, w - 16, 5); c.fillStyle = '#3d6f57'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 4, w, 4); c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h);
  }, { repeat: false });
  const rohholz = canvasTex('aussen:tex:rohholz', 64, 64, (c, w, h) => {
    const r = rng(3); c.fillStyle = '#C49A62'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { c.fillStyle = pick(r, ['#b98c55', '#cfa770', '#c29560']); c.fillRect(0, y + 1, w, 14); c.fillStyle = 'rgba(70,40,10,0.35)'; c.fillRect(0, y, w, 1.5); }
  });
  const zaun = canvasTex('aussen:tex:zaun', 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#8f979b'; c.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16, h); c.stroke(); }
    for (let i = 0; i <= 2; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); }
  });
  const efeu = canvasTex('aussen:tex:efeu', 256, 256, (c, w, h) => {
    const r = rng(77); c.clearRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      const x = r() * w, y = r() * h; const d = Math.hypot(x - w / 2, (y - h / 2) * 0.8) / (w / 2); if (d > 0.72 + r() * 0.3) continue;
      c.fillStyle = pick(r, ['#3E6B3A', '#4E7A34', '#35592f', '#5c8a3e']); c.beginPath(); c.ellipse(x, y, 5 + r() * 5, 4 + r() * 3, r() * 3, 0, 7); c.fill();
    }
  }, { repeat: false });
  schattenTex = canvasTex('aussen:tex:laubschatten', 256, 256, (c, w, h) => {
    const r = rng(19); c.clearRect(0, 0, w, h); c.fillStyle = '#fff';
    for (let i = 0; i < 150; i++) {
      const x = r() * w, y = r() * h, a = 9 + r() * 16, b = 6 + r() * 10, ro = r() * 3; c.globalAlpha = 0.5 + r() * 0.5;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.beginPath(); c.ellipse(x + dx, y + dy, a, b, ro, 0, 7); c.fill(); }
    }
  });
  const streif = canvasTex('aussen:tex:streif', 32, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.12, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in';
    const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h);
  }, { repeat: false });
  const add = (key: string, map: THREE.Texture, farbe: number) => mat(key, () => new THREE.MeshBasicMaterial({
    map, color: farbe, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false,
  }));
  const boden = (key: string, map: THREE.Texture | null, farbe: number, rau: number) => { const m = std(key, { map, color: farbe, rough: rau }); NASS.push({ m, rau, basis: new THREE.Color(farbe) }); return m; };
  const glasLicht = (key: string) => { const m = std(key, { map: fenster, rough: 0.25, emissive: 0xffb866, emissiveIntensity: 0 }); m.emissiveMap = fensterLicht; return m; };
  const schild = std('aussen:schilder', { map: atlas, rough: 0.55, emissive: 0xffffff, emissiveIntensity: 0.12 }); schild.emissiveMap = atlas; schild.alphaTest = 0.5;
  const zaunM = std('aussen:zaun', { map: zaun, rough: 0.5, metal: 0.4, side: THREE.DoubleSide }); zaunM.alphaTest = 0.4;
  const efeuM = std('aussen:efeu', { map: efeu, rough: 0.9, side: THREE.DoubleSide }); efeuM.alphaTest = 0.5;
  const schatten = mat('aussen:laubschatten', () => new THREE.MeshBasicMaterial({
    map: schattenTex, color: 0x1c2733, transparent: true, opacity: 0, depthWrite: false, vertexColors: true, toneMapped: false,
  }));
  const schauf = std('aussen:schaufenster', { color: 0xcfe6e4, rough: 0.06, metal: 0.1, transparent: true, opacity: 0.17 }); schauf.depthWrite = false;
  M = {
    ziegel: std('aussen:ziegel', { map: zg, rough: 0.9 }), ziegelHof: std('aussen:ziegelhof', { map: zh, rough: 0.9 }),
    rollschicht: std('aussen:rollschicht', { map: zh, color: 0xd8a590, rough: 0.9 }),
    putzHell: std('aussen:putzhell', { map: putz('aussen:tex:putzhell', '#F3DFB9', ['#D9C4A0', '#fff3da'], 31), rough: 0.85 }),
    putzGelb: std('aussen:putzgelb', { map: putz('aussen:tex:putzgelb', '#E6C98F', ['#D9C4A0', '#c9a86a'], 37), rough: 0.85 }),
    brandwand: std('aussen:brandwand', { map: putz('aussen:tex:brandwand', '#C9BBA2', ['#a99a82', '#ddd0b8'], 43), rough: 0.9 }),
    sockel: std('aussen:sockel', { color: 0x8f857a, rough: 0.85 }), sandstein: std('aussen:sandstein', { color: 0xe4d2b4, rough: 0.8 }),
    rahmen: std('aussen:rahmen', { color: 0xf1e9d8, rough: 0.6 }), rahmenGruen: std('aussen:rahmengruen', { color: 0x3f5546, rough: 0.7 }),
    glas: [glasLicht('aussen:glas-a'), glasLicht('aussen:glas-b'), glasLicht('aussen:glas-c')], glasAus: std('aussen:glas-aus', { map: fenster, rough: 0.25 }),
    schiefer: std('aussen:schiefer', { map: pflaster('aussen:tex:schiefer', 6, 8, ['#3B4450', '#353d48', '#434d5a', '#3f4854'], '#2a3038', 61), rough: 0.6 }),
    holzwerk: std('aussen:holzwerk', { color: 0x163a31, rough: 0.65 }), kassette: std('aussen:kassette', { color: 0x1f4a3e, rough: 0.65 }),
    schaufenster: schauf, oberlicht: std('aussen:oberlicht', { color: 0x4a3a22, rough: 0.2, emissive: 0xffc36b, emissiveIntensity: 0.55 }),
    markise: std('aussen:markise', { map: markise, rough: 0.85, side: THREE.DoubleSide }), schild,
    gehweg: boden('aussen:gehweg', gehwegTex, 0xffffff, 0.85),
    klein: boden('aussen:kleinpflaster', pflaster('aussen:tex:klein', 10, 10, ['#8E8782', '#7A7370', '#A0968E', '#8a827c'], '#5E5855', 71), 0xffffff, 0.85),
    kopf: boden('aussen:kopfstein', pflaster('aussen:tex:kopf', 5, 7, ['#A39A94', '#8E8580', '#B8ADA2', '#9d948d'], '#6A625C', 83, '#7C8460'), 0xffffff, 0.9),
    granit: boden('aussen:granit', null, 0x9c9a96, 0.8), asphalt: boden('aussen:asphalt', null, 0x4a4e52, 0.85),
    grund: std('aussen:grund', { color: 0x5d5a50, rough: 0.95 }), rasen: std('aussen:rasen', { color: 0x61743a, rough: 0.95 }),
    stahl: std('aussen:stahl', { color: 0xb9bec2, rough: 0.35, metal: 0.8 }), rille: std('aussen:rille', { color: 0x2a2d30, rough: 0.6 }),
    eisen: std('aussen:eisen', { color: 0x1e2a26, rough: 0.5, metal: 0.3 }),
    lampe: std('aussen:lampe', { color: 0xffe9c0, rough: 0.4, emissive: 0xff9b42, emissiveIntensity: 0.1 }),
    laub: [std('aussen:laub-hell', { color: 0x9ca63a, rough: 0.9 }), std('aussen:laub-mittel', { color: 0x6f8a2e, rough: 0.9 }), std('aussen:laub-dunkel', { color: 0x3f5a24, rough: 0.9 })],
    stamm: std('aussen:stamm', { color: 0x4a3a2c, rough: 0.9 }),
    kiste: std('aussen:kiste', { map: kiste, rough: 0.6 }), rohholz: std('aussen:rohholz', { map: rohholz, rough: 0.65 }), holz: std('aussen:holz', { color: 0x9b6b3a, rough: 0.65 }),
    rot: std('aussen:rot', { color: 0xc63b2e, rough: 0.7 }), gelb: std('aussen:gelb', { color: 0xe0b83c, rough: 0.7 }),
    orange: std('aussen:orange', { color: 0xf07a2a, rough: 0.8 }), blau: std('aussen:blau', { color: 0x8a9ade, rough: 0.9 }),
    messing: std('aussen:messing', { color: 0xc9a24a, rough: 0.32, metal: 1 }), tonne: std('aussen:tonne', { color: 0x3b4a44, rough: 0.6 }),
    sattel: std('aussen:sattel', { color: 0x6b4a36, rough: 0.7 }), beton: std('aussen:beton', { color: 0x9a968c, rough: 0.9 }),
    zaun: zaunM, efeu: efeuM, werkBoden: std('aussen:werkboden', { color: 0x8a8580, rough: 0.85 }),
    kegel: add('aussen:lichtkegel', weich('aussen:tex:weich'), 0xff9b42), schein: add('aussen:ladenschein', weich('aussen:tex:weich'), 0xffc777),
    streif: add('aussen:streif', streif, 0xffffff), schatten,
  };
  return M;
}

/** Sonnenstärke 0…1 aus der Spielminute (für Blätterschatten). */
export function sonne(minute: number): number {
  const m = ((minute % 1440) + 1440) % 1440;
  if (m < 330 || m > 1230) return 0;
  if (m < 450) return (m - 330) / 120;
  if (m > 1110) return (1230 - m) / 120;
  return 1;
}

/** Pro Bild: Nässe, Fensterlicht, Laternen, Lichtflächen. Ändert nur Zahlen an vorhandenen Materialien. */
export function updateMats(f: FrameCtx): void {
  const m = am(); const wet = f.wet < 0 ? 0 : f.wet > 1 ? 1 : f.wet; const glow = f.glow < 0 ? 0 : f.glow > 1 ? 1 : f.glow;
  if (Math.abs(wet - letzteNaesse) > 0.004) {
    letzteNaesse = wet;
    for (const n of NASS) { n.m.roughness = n.rau + (0.35 - n.rau) * wet; n.m.color.copy(n.basis).multiplyScalar(1 - 0.25 * wet); }
  }
  if (Math.abs(glow - letztesGlow) > 0.004) {
    letztesGlow = glow;
    for (let i = 0; i < 3; i++) { const t = (glow - 0.12 - i * 0.24) / 0.22; m.glas[i]!.emissiveIntensity = (t < 0 ? 0 : t > 1 ? 1 : t) * 0.95; }
    m.lampe.emissiveIntensity = 0.1 + 1.9 * glow; m.kegel.opacity = 0.34 * glow; m.schein.opacity = 0.07 + 0.2 * glow;
    m.oberlicht.emissiveIntensity = 0.45 + 0.6 * glow; m.schild.emissiveIntensity = 0.1 + 0.3 * glow;
  }
  m.streif.opacity = wet * (0.18 + 0.36 * glow);
  const s = sonne(f.minute) * (1 - wet) * (f.weather === 'regen' ? 0.25 : 1);
  if (Math.abs(s - letzteSonne) > 0.004) { letzteSonne = s; m.schatten.opacity = 0.42 * s; }
  if (schattenTex) { schattenTex.offset.x = Math.sin(f.time * 0.35) * 0.012; schattenTex.offset.y = Math.cos(f.time * 0.27) * 0.009; }
}
