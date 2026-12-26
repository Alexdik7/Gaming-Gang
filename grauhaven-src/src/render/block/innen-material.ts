/**
 * Block innen · Materialien, Bildatlas und Bau-Helfer.
 * Idee: fast alles Einfarbige teilt sich EIN Material („innen:atlas“) – die Farbe kommt über die UV aus einer
 * Palette im Atlas, Schilder und Bilder liegen im selben Atlas. So bleibt jeder Raum bei wenigen Zeichenaufrufen.
 * Gekachelte Flächen (Dielen, Putz, Fliesen) haben eigene Materialien mit Welt-UV (userData.wuv, siehe kit.bake).
 */
import * as THREE from 'three';
import { canvasTex, mat, std, rng } from '../kit';

/* ------------------------------ Palette ------------------------------ */

export const FARBEN = {
  weiss: '#FFFFFF', gruen: '#1F4338', gruenHell: '#2B5647', gruenTief: '#163A31', oel: '#2E4A3C', oelHell: '#3B5D4C',
  creme: '#EFE2C6', cremeDunkel: '#D9C9A8', leiste: '#C9B48E', balken: '#3E2A1C', balkenHell: '#5C4130',
  eiche: '#A8713F', regal: '#9B6B3A', regalDunkel: '#6F4A28', rohholz: '#C49A62', rohholzDunkel: '#A27A48',
  diele: '#6E4F3A', dieleHell: '#83634A', dieleDunkel: '#4A3324', messing: '#C9A24A', messingAlt: '#A87A2C',
  eisen: '#1E2A26', handlauf: '#5A3E2D', ton: '#B5653F', tonDunkel: '#8E4A2C', blech: '#8C8A84', blechHell: '#B4B2AA',
  zink: '#9AA3A3', rahmenWeiss: '#F1E9D8', papier: '#E6D7B8', karton: '#B98A56', kartonDunkel: '#94683C', band: '#D8C39A',
  tuerGruen: '#3F5546', tuerBlank: '#7A6248', kueche: '#D8CBB0', kuecheAb: '#8A7A66', heizung: '#D6C294',
  decke: '#6E6A68', matratze: '#B9A58A', kissen: '#DDD2BD', bettHolz: '#6B4A36', korb: '#A67C45', korbDunkel: '#7C5A30',
  lampeGruen: '#1B4A3C', lampeDunkel: '#2A2D2C', schwarz: '#15181A', tafel: '#22302B', sockelAlt: '#8C7860',
  putzAlt: '#CDBBA0', matte: '#6B5A44', kaese: '#E3BD52', glasFlasche: '#3E5A3A', fugeDunkel: '#2A2019',
  schirmWarm: '#FFC77A', lichtWarm: '#FFE2A8', lichtHell: '#FFF4DA', lichtKugel: '#FFD9A0', dunkelInnen: '#1A1410',
} as const;
export type Farbe = keyof typeof FARBEN;
const NAMEN = Object.keys(FARBEN) as Farbe[];

/* ------------------------------- Atlas ------------------------------- */

const AW = 2048, AH = 1024, ZELLE = 32;
const FELDER = {
  palette: [1024, 64], ware: [2048, 460],
  tafel: [256, 352], schild: [608, 192], zu: [400, 260], zettel: [320, 232], preis: [192, 120], tuerAlt: [128, 256], tuete: [112, 160],
  laeufer: [448, 128], karo: [256, 128], kachel: [512, 120], hafen1: [160, 128], hafen2: [160, 128], hafen3: [160, 128],
  spiegel: [64, 128], namen: [192, 128],
} as const;
export type Feld = keyof typeof FELDER;
interface Platz { x: number; y: number; w: number; h: number }
const PLATZ = {} as Record<Feld, Platz>;
{
  let x = 0, y = 0, rh = 0;
  for (const k of Object.keys(FELDER) as Feld[]) {
    const [w, h] = FELDER[k];
    if (x + w > AW) { x = 0; y += rh + 4; rh = 0; }
    PLATZ[k] = { x, y, w, h }; x += w + 4; rh = Math.max(rh, h);
  }
}
/** UV-Rechteck eines Atlasfeldes [u0, v0, u1, v1] (v0 = unten). teil = Ausschnitt 0…1 innerhalb des Feldes (x0,y0,x1,y1 von oben links). */
export function feldUV(f: Feld, teil?: [number, number, number, number]): [number, number, number, number] {
  const p = PLATZ[f]; const t = teil ?? [0, 0, 1, 1]; const e = 0.75;
  return [(p.x + p.w * t[0] + e) / AW, 1 - (p.y + p.h * t[3] - e) / AH, (p.x + p.w * t[2] - e) / AW, 1 - (p.y + p.h * t[1] + e) / AH];
}
function farbUV(f: Farbe): [number, number] {
  const i = NAMEN.indexOf(f); const p = PLATZ.palette;
  return [(p.x + (i % 32) * ZELLE + ZELLE / 2) / AW, 1 - (p.y + Math.floor(i / 32) * ZELLE + ZELLE / 2) / AH];
}

/** Böden des Wandregals Ost (Unterkanten, Meter über dem Fußboden) – Bild und Geometrie nutzen dieselben Zahlen. */
export const REGAL_BOEDEN = [0.02, 0.5, 0.98, 1.46, 1.94];
export const REGAL_BRETT = 0.035;

const SERIF = 'Georgia, "Times New Roman", serif';

function malWare(c: CanvasRenderingContext2D, w: number, h: number): void {
  const r = rng(2401); const px = w / 10, py = h / 2.4;
  c.fillStyle = '#2a1e15'; c.fillRect(0, 0, w, h);
  const farben = ['#7a2f26', '#a3312a', '#c98a2b', '#d6a13a', '#5b6f3a', '#8a5a2c', '#d9c7a0', '#3b4f42', '#b55a2e', '#6d7f8a'];
  for (let i = 0; i < REGAL_BOEDEN.length; i++) {
    const y0 = REGAL_BOEDEN[i] + REGAL_BRETT; const y1 = i + 1 < REGAL_BOEDEN.length ? REGAL_BOEDEN[i + 1] : 2.38;
    const frei = y1 - y0; let x = 0.06;
    while (x < 9.9) {
      const art = (i + Math.floor(r() * 3)) % 5; const f = farben[Math.floor(r() * farben.length)];
      let bw = 0.09, bh = 0.14;
      if (art === 0) { bw = 0.07; bh = Math.min(frei - 0.04, 0.27 + r() * 0.05); }
      else if (art === 1) { bw = 0.085 + r() * 0.02; bh = 0.12 + r() * 0.05; }
      else if (art === 2) { bw = 0.13 + r() * 0.03; bh = Math.min(frei - 0.05, 0.2 + r() * 0.08); }
      else if (art === 3) { bw = 0.1; bh = 0.1 + r() * 0.03; }
      else { bw = 0.26 + r() * 0.1; bh = 0.14 + r() * 0.06; }
      const X = x * px, Y = h - y0 * py, W = bw * px, H = bh * py;
      if (art === 0) {            // Flasche
        c.fillStyle = r() < 0.5 ? '#2f4a33' : '#4a2c18'; c.fillRect(X, Y - H * 0.72, W, H * 0.72);
        c.fillRect(X + W * 0.32, Y - H, W * 0.36, H * 0.3);
        c.fillStyle = '#e4d6b4'; c.fillRect(X + 1, Y - H * 0.5, W - 2, H * 0.28);
        c.fillStyle = f; c.fillRect(X + 1, Y - H * 0.42, W - 2, H * 0.08);
      } else if (art === 1 || art === 3) {   // Glas, Dose
        c.fillStyle = f; c.fillRect(X, Y - H, W, H);
        c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(X + W * 0.15, Y - H, W * 0.16, H);
        c.fillStyle = '#e9dcc0'; c.fillRect(X, Y - H * 0.62, W, H * 0.34);
        c.fillStyle = art === 1 ? '#c9a24a' : '#8c8a84'; c.fillRect(X, Y - H - 3, W, 5);
      } else if (art === 2) {     // Papiertüte
        c.fillStyle = '#c9a877'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + W, Y); c.lineTo(X + W * 0.92, Y - H); c.lineTo(X + W * 0.08, Y - H); c.fill();
        c.fillStyle = '#163a31'; c.fillRect(X + W * 0.25, Y - H * 0.62, W * 0.5, H * 0.2);
        c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(X + W * 0.08, Y - H, W * 0.84, 4);
      } else {                    // Holzkiste
        c.fillStyle = '#b98f58'; c.fillRect(X, Y - H, W, H);
        c.fillStyle = 'rgba(60,35,15,0.55)'; c.fillRect(X, Y - H * 0.52, W, 3); c.fillRect(X + 4, Y - H, 3, H); c.fillRect(X + W - 7, Y - H, 3, H);
        c.fillStyle = f; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(X + W * (0.16 + k * 0.23), Y - H, W * 0.1, Math.PI, 0); c.fill(); }
      }
      x += bw + 0.015 + r() * 0.035;
    }
    // Schatten unter dem Brett darüber, Brettkante
    const g = c.createLinearGradient(0, h - y1 * py, 0, h - y1 * py + frei * py * 0.6);
    g.addColorStop(0, 'rgba(10,6,3,0.75)'); g.addColorStop(1, 'rgba(10,6,3,0)');
    c.fillStyle = g; c.fillRect(0, h - y1 * py, w, frei * py * 0.6);
    c.fillStyle = '#5a3c20'; c.fillRect(0, h - y0 * py, w, REGAL_BRETT * py + 1);
  }
}

function text(c: CanvasRenderingContext2D, t: string, x: number, y: number, font: string, farbe: string, ausr: CanvasTextAlign = 'center'): void {
  c.font = font; c.fillStyle = farbe; c.textAlign = ausr; c.textBaseline = 'middle'; c.fillText(t, x, y);
}

function malHafen(c: CanvasRenderingContext2D, w: number, h: number, art: number): void {
  c.fillStyle = '#e9dfc8'; c.fillRect(0, 0, w, h);
  const x0 = 14, y0 = 12, bw = w - 28, bh = h - 24;
  const g = c.createLinearGradient(0, y0, 0, y0 + bh); g.addColorStop(0, '#cdb894'); g.addColorStop(0.62, '#e2d2ae'); g.addColorStop(0.63, '#8f7f63'); g.addColorStop(1, '#6f6049');
  c.fillStyle = g; c.fillRect(x0, y0, bw, bh);
  c.strokeStyle = '#4a3a28'; c.fillStyle = '#4a3a28'; c.lineWidth = 2;
  const hz = y0 + bh * 0.62;
  if (art === 0) {         // zwei Kräne
    for (const kx of [x0 + bw * 0.3, x0 + bw * 0.68]) {
      c.beginPath(); c.moveTo(kx - 8, hz); c.lineTo(kx - 3, hz - 34); c.lineTo(kx + 3, hz - 34); c.lineTo(kx + 8, hz); c.stroke();
      c.fillRect(kx - 6, hz - 44, 12, 10); c.beginPath(); c.moveTo(kx, hz - 44); c.lineTo(kx + 30, hz - 62); c.lineTo(kx - 12, hz - 40); c.stroke();
    }
  } else if (art === 1) {  // Dampfer
    c.beginPath(); c.moveTo(x0 + 22, hz + 2); c.lineTo(x0 + bw - 20, hz + 2); c.lineTo(x0 + bw - 30, hz + 14); c.lineTo(x0 + 30, hz + 14); c.fill();
    c.fillRect(x0 + 48, hz - 12, 46, 14); c.fillRect(x0 + 60, hz - 30, 9, 18); c.fillRect(x0 + 78, hz - 30, 9, 18);
    c.globalAlpha = 0.35; c.beginPath(); c.arc(x0 + 58, hz - 38, 9, 0, 7); c.arc(x0 + 44, hz - 46, 12, 0, 7); c.fill(); c.globalAlpha = 1;
  } else {                 // Leuchtturm und Möwe
    c.fillRect(x0 + 30, hz - 46, 12, 46); c.fillRect(x0 + 26, hz - 52, 20, 7); c.fillRect(x0 + 16, hz - 2, 44, 6);
    c.beginPath(); c.moveTo(x0 + 78, hz - 40); c.quadraticCurveTo(x0 + 86, hz - 50, x0 + 92, hz - 40); c.quadraticCurveTo(x0 + 98, hz - 50, x0 + 106, hz - 40); c.stroke();
  }
  c.strokeStyle = 'rgba(60,45,30,0.5)'; c.lineWidth = 1; c.strokeRect(x0 + 0.5, y0 + 0.5, bw - 1, bh - 1);
}

function malAtlas(c: CanvasRenderingContext2D): void {
  c.fillStyle = '#777'; c.fillRect(0, 0, AW, AH);
  const in_ = (f: Feld, fn: (w: number, h: number) => void) => {
    const p = PLATZ[f]; c.save(); c.translate(p.x, p.y); c.beginPath(); c.rect(0, 0, p.w, p.h); c.clip(); fn(p.w, p.h); c.restore();
  };
  in_('palette', () => { NAMEN.forEach((n, i) => { c.fillStyle = FARBEN[n]; c.fillRect((i % 32) * ZELLE, Math.floor(i / 32) * ZELLE, ZELLE, ZELLE); }); });
  in_('ware', (w, h) => malWare(c, w, h));
  in_('tafel', (w, h) => {
    c.fillStyle = '#22302b'; c.fillRect(0, 0, w, h);
    const r = rng(7); c.fillStyle = 'rgba(255,255,255,0.035)';
    for (let i = 0; i < 26; i++) c.fillRect(r() * w, r() * h, 30 + r() * 90, 6 + r() * 14);
    const f = `italic 40px ${SERIF}`; const k = '#efe9d8';
    text(c, 'Regional', w / 2, 62, f, k); text(c, 'Feinkost', w / 2, 122, f, k);
    text(c, 'Obst & Gemüse', w / 2, 182, `italic 34px ${SERIF}`, k); text(c, 'Kaffee', w / 2, 242, f, k);
    c.strokeStyle = k; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, 304, 17, 0.25, Math.PI * 2 - 0.25); c.stroke();
    c.beginPath(); c.moveTo(w / 2, 287); c.quadraticCurveTo(w / 2 + 4, 276, w / 2 + 12, 274); c.stroke();
  });
  in_('schild', (w, h) => {
    c.fillStyle = '#14382e'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9a441'; c.lineWidth = 5; c.strokeRect(12, 12, w - 24, h - 24);
    text(c, 'ECK 24', w / 2, h / 2 + 6, `700 112px ${SERIF}`, '#e8c36a');
    c.lineWidth = 3;   // zwei Zweige statt eines Ankers (der Anker kommt in der Geschichte erst später)
    for (const s of [-1, 1]) {
      const bx = w / 2 + s * 236;
      c.beginPath(); c.moveTo(bx, h / 2 + 44); c.quadraticCurveTo(bx + s * 22, h / 2, bx + s * 4, h / 2 - 44); c.stroke();
      for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(bx + s * (12 + i * 1.5), h / 2 + 28 - i * 20, 11, 5, s * 0.7, 0, 7); c.fillStyle = '#d9a441'; c.fill(); }
    }
  });
  in_('zu', (w, h) => {
    c.fillStyle = '#f1e2c2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#163a31'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20);
    text(c, 'Geschlossen', w / 2, 78, `700 60px ${SERIF}`, '#163a31');
    c.fillStyle = '#d9a441'; c.fillRect(70, 118, w - 140, 4);
    text(c, '06:00–02:00', w / 2, 160, `600 46px ${SERIF}`, '#163a31');
    text(c, 'Hof über die Gasse', w / 2, 216, `italic 36px ${SERIF}`, '#3b3327');
  });
  in_('zettel', (w, h) => {
    c.fillStyle = '#f4ecd4'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(120,90,40,0.10)'; c.fillRect(0, h - 26, w, 26); c.fillRect(0, 0, 14, h);
    const f = `italic 600 37px ${SERIF}`; const k = '#22304c';
    text(c, 'Bin im Hof.', 22, 40, f, k, 'left'); text(c, 'Geld bitte', 22, 92, f, k, 'left');
    text(c, 'in die Dose.', 22, 140, f, k, 'left'); text(c, '– Benno', w - 24, 196, f, k, 'right');
  });
  in_('preis', (w, h) => {
    c.fillStyle = '#22302b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a3a'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    text(c, 'Tontopf', w / 2, 38, `italic 34px ${SERIF}`, '#efe9d8'); text(c, '8 €', w / 2, 84, `700 42px ${SERIF}`, '#f2d27a');
  });
  in_('tuerAlt', (w, h) => {
    const r = rng(99); c.fillStyle = '#3f5546'; c.fillRect(0, 0, w, h);
    for (const [px, py, pw, ph] of [[16, 16, 42, 92], [70, 16, 42, 92], [16, 124, 42, 116], [70, 124, 42, 116]]) {
      c.fillStyle = '#364a3d'; c.fillRect(px, py, pw, ph); c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(px, py, pw, 3); c.fillRect(px, py, 3, ph);
      c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(px, py + ph - 2, pw, 2); c.fillRect(px + pw - 2, py, 2, ph);
    }
    for (let i = 0; i < 22; i++) {     // abgeblätterte Stellen: blankes Holz
      const x = r() < 0.5 ? (r() < 0.5 ? r() * 14 : w - r() * 14) : r() * w, y = r() < 0.6 ? h * (0.6 + r() * 0.4) : r() * h, s = 1.5 + r() * 4.5;
      c.fillStyle = r() < 0.7 ? '#6f6a52' : '#7a6248'; c.beginPath(); c.ellipse(x, y, s, s * (0.8 + r() * 1.8), (r() - 0.5) * 0.5, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 30; i++) c.fillRect(r() * w, r() * h, 1, 8 + r() * 30);
  });
  in_('tuete', (w, h) => {
    c.fillStyle = '#d2b98e'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, w, 10);
    text(c, 'ECK 24', w / 2, h * 0.5, `700 26px ${SERIF}`, '#163a31');
    c.strokeStyle = '#163a31'; c.lineWidth = 2; c.strokeRect(14, h * 0.5 - 24, w - 28, 48);
  });
  in_('laeufer', (w, h) => {
    const r = rng(5); c.fillStyle = '#b59a7c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(90,70,45,0.16)' : 'rgba(255,240,210,0.12)'; c.fillRect(r() * w, r() * h, 3, 2); }
    c.strokeStyle = '#2e4a3c'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18); c.lineWidth = 2; c.strokeRect(21, 21, w - 42, h - 42);
    c.fillStyle = '#8f7859'; c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h);
  });
  in_('karo', (w, h) => {
    c.fillStyle = '#b9a58a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(110,90,70,0.42)';
    for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 13, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 13);
    c.fillStyle = 'rgba(245,235,215,0.25)'; for (let x = 20; x < w; x += 32) c.fillRect(x, 0, 2, h); for (let y = 20; y < h; y += 32) c.fillRect(0, y, w, 2);
  });
  in_('kachel', (w, h) => {
    const r = rng(15); const s = h / 4; c.fillStyle = '#9c8b70'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x * s < w; x++) {
      const v = r(); c.fillStyle = v < 0.08 ? '#b9a783' : v < 0.2 ? '#cdbd9a' : '#d9c9a8'; c.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
      c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(x * s + 3, y * s + 3, s - 6, 3);
      if (v > 0.93) { c.strokeStyle = 'rgba(70,55,35,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x * s + 4, y * s + s * r()); c.lineTo(x * s + s - 4, y * s + s * r()); c.stroke(); }
    }
    const g = c.createLinearGradient(0, h * 0.6, 0, h); g.addColorStop(0, 'rgba(90,70,40,0)'); g.addColorStop(1, 'rgba(90,70,40,0.28)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  in_('hafen1', (w, h) => malHafen(c, w, h, 0)); in_('hafen2', (w, h) => malHafen(c, w, h, 1)); in_('hafen3', (w, h) => malHafen(c, w, h, 2));
  in_('spiegel', (w, h) => {
    const g = c.createLinearGradient(0, h, w, 0); g.addColorStop(0, '#1c2428'); g.addColorStop(0.45, '#3a474b'); g.addColorStop(0.62, '#a9b8b6'); g.addColorStop(0.7, '#4a585b'); g.addColorStop(1, '#232c30');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(30,25,20,0.35)'; c.beginPath(); c.ellipse(8, h - 10, 14, 9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w - 6, 12, 9, 12, 0, 0, 7); c.fill();
  });
  in_('namen', (w, h) => {
    const z = h / 3; ['Dachgeschoss', 'Petersen', 'Yildiz'].forEach((n, i) => {
      c.fillStyle = '#efe6cc'; c.fillRect(0, i * z, w, z - 2); c.strokeStyle = '#6a5530'; c.lineWidth = 2; c.strokeRect(2, i * z + 2, w - 4, z - 6);
      text(c, n, w / 2, i * z + z / 2 - 1, `600 ${n.length > 9 ? 25 : 28}px ${SERIF}`, '#2a241a');
    });
  });
}
export const NAMEN_ZEILE = (i: number): [number, number, number, number] => [0, i / 3, 1, (i + 0.96) / 3];

export const atlas = (): THREE.CanvasTexture => canvasTex('innen:atlas', AW, AH, c => malAtlas(c), { repeat: false, aniso: 8 });

/* ----------------------------- Materialien ----------------------------- */

/** Palette + Schilder, matt. Trägt fast alles Einfarbige. */
export const mPal = (): THREE.MeshStandardMaterial => std('innen:atlas', { map: atlas(), rough: 0.72 });
/** Selbstleuchtend (Lampeninneres, Birnen) – innen immer an. */
export const mLeucht = (): THREE.MeshBasicMaterial => mat('innen:leucht', () => new THREE.MeshBasicMaterial({ map: atlas() }));
/** Tageslicht hinter Milchglas und Oberlichtern; Farbe wird in innen.ts nach Uhrzeit gesetzt. */
export const mTag = (): THREE.MeshBasicMaterial => mat('innen:tageslicht', () => new THREE.MeshBasicMaterial({ color: 0xfff0d5 }));
export const mMessing = (): THREE.MeshStandardMaterial => std('innen:messing', { color: 0xc9a24a, metal: 0.55, rough: 0.34 });
export const mGlas = (): THREE.MeshStandardMaterial => {
  const m = std('innen:glas', { color: 0xcfe0de, transparent: true, opacity: 0.16, rough: 0.08, metal: 0.1 });
  m.depthWrite = false; return m;
};
export const mSpiegel = (): THREE.MeshStandardMaterial => std('innen:spiegel', { map: atlas(), rough: 0.22, metal: 0.45 });

function dielen(key: string, bretter: number, laengs: 'x' | 'z', grund: string, hell: string, dunkel: string, saat: number): THREE.CanvasTexture {
  return canvasTex(key, 512, 512, (c, w, h) => {
    const r = rng(saat); const bw = w / bretter;
    const quer = laengs === 'x';
    if (quer) { c.translate(w, 0); c.rotate(Math.PI / 2); }
    for (let i = 0; i < bretter; i++) {
      const v = r(); c.fillStyle = v < 0.25 ? dunkel : v > 0.78 ? hell : grund; c.fillRect(i * bw, 0, bw, h);
      c.globalAlpha = 0.5; c.fillStyle = v < 0.5 ? hell : dunkel; c.globalAlpha = 0.10 + r() * 0.1; c.fillRect(i * bw, 0, bw, h); c.globalAlpha = 1;
      for (let k = 0; k < 9; k++) {   // Maserung
        c.fillStyle = r() < 0.6 ? 'rgba(30,18,10,0.16)' : 'rgba(255,225,190,0.08)';
        const gx = i * bw + 3 + r() * (bw - 6); c.fillRect(gx, 0, 1 + r() * 1.5, h);
      }
      const st = r() * h; c.fillStyle = 'rgba(20,12,6,0.6)'; c.fillRect(i * bw, st, bw, 2.5);   // Stoß
      c.fillStyle = 'rgba(20,12,6,0.4)'; c.beginPath(); c.arc(i * bw + bw * 0.25, st + 9, 1.6, 0, 7); c.arc(i * bw + bw * 0.75, st + 9, 1.6, 0, 7); c.fill();
      c.fillStyle = 'rgba(16,9,4,0.7)'; c.fillRect(i * bw, 0, 2, h);      // Fuge
      c.fillStyle = 'rgba(255,230,200,0.07)'; c.fillRect(i * bw + 2, 0, 2, h);
    }
  });
}
/** Dielen Laden und Treppenhaus: Bretter 0,14 m, längs Z. */
export const mDielenLaden = (): THREE.MeshStandardMaterial => std('innen:dielen_laden', { map: dielen('innen:dielen_laden', 8, 'z', '#6e4f3a', '#83634a', '#5a3e2d', 11), rough: 0.62 });
export const WUV_DIELEN_LADEN = 1.12;
/** Dielen Dachwohnung: Bretter 0,16 m, längs X (zum Fenster hin), mit heller Laufspur. */
export const mDielenDach = (): THREE.MeshStandardMaterial => std('innen:dielen_dach', { map: dielen('innen:dielen_dach', 8, 'x', '#6b4a36', '#8f6f58', '#553a2a', 23), rough: 0.75 });
export const WUV_DIELEN_DACH = 1.28;

/** Weicher Farbfleck ohne Rand (für wolkigen Putz). rgb = 'r,g,b'. */
function weich(c: CanvasRenderingContext2D, x: number, y: number, s: number, rgb: string, alpha: number): void {
  const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2);
}
/** Heller Putz (Laden, Treppenhaus oben, Decken): fast glatt, leicht wolkig. */
export const mPutz = (): THREE.MeshStandardMaterial => std('innen:putz', {
  map: canvasTex('innen:putz', 256, 256, (c, w, h) => {
    const r = rng(3); c.fillStyle = '#efe2c6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = r() * h, s = 30 + r() * 60; const f = r() < 0.5 ? '160,130,90' : '255,250,235';
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) weich(c, x + dx, y + dy, s, f, 0.07);
    }
  }), rough: 0.9,
});
export const WUV_PUTZ = 3;

/** Alter Putz der Dachwohnung: Flecken, abgeplatzte Stellen, Schmutzfahnen (kachelbar, 4 m). */
export const mPutzAlt = (): THREE.MeshStandardMaterial => std('innen:putz_alt', {
  map: canvasTex('innen:putz_alt', 1024, 1024, (c, w, h) => {
    const r = rng(41); c.fillStyle = '#cdbba0'; c.fillRect(0, 0, w, h);
    const rund = (fn: (dx: number, dy: number) => void) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(dx, dy); };
    for (let i = 0; i < 90; i++) {      // Wolken
      const x = r() * w, y = r() * h, s = 60 + r() * 150; const f = r() < 0.55 ? '140,110,75' : '240,228,205';
      rund((dx, dy) => weich(c, x + dx, y + dy, s, f, 0.11));
    }
    for (let i = 0; i < 11; i++) {      // Wasserflecken mit Rand
      const x = r() * w, y = r() * h, s = 35 + r() * 80, e = 0.5 + r() * 0.8;
      rund((dx, dy) => {
        const g = c.createRadialGradient(x + dx, y + dy, s * 0.2, x + dx, y + dy, s);
        g.addColorStop(0, 'rgba(169,147,120,0.2)'); g.addColorStop(0.7, 'rgba(160,135,105,0.15)'); g.addColorStop(0.9, 'rgba(140,116,88,0.15)'); g.addColorStop(1, 'rgba(120,98,70,0)');
        c.fillStyle = g; c.save(); c.translate(x + dx, y + dy); c.scale(1, e); c.translate(-x - dx, -y - dy); c.beginPath(); c.arc(x + dx, y + dy, s, 0, 7); c.fill(); c.restore();
      });
    }
    for (let i = 0; i < 9; i++) {      // abgeplatzter Putz: heller Grund, dunkle Kante
      const x = r() * w, y = r() * h, n = 7 + Math.floor(r() * 5), s = 9 + r() * 22; const pts: number[][] = [];
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, d = s * (0.55 + r() * 0.6); pts.push([Math.cos(a) * d, Math.sin(a) * d * 0.8]); }
      rund((dx, dy) => {
        c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(x + dx + p[0], y + dy + p[1]) : c.moveTo(x + dx + p[0], y + dy + p[1])); c.closePath();
        c.fillStyle = '#ddd0b8'; c.fill(); c.strokeStyle = 'rgba(110,88,62,0.5)'; c.lineWidth = 1.5; c.stroke();
      });
    }
    for (let i = 0; i < 26; i++) {      // Schmutzfahnen, feine Risse
      const x = r() * w, y = r() * h, l = 60 + r() * 220;
      const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(140,120,96,0.3)'); g.addColorStop(1, 'rgba(140,120,96,0)');
      c.fillStyle = g; c.fillRect(x, y, 5 + r() * 16, l);
    }
    c.strokeStyle = 'rgba(80,62,44,0.45)'; c.lineWidth = 1;
    for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 60; y += 20 + r() * 40; c.lineTo(x, y); } c.stroke(); }
  }, { aniso: 8 }), rough: 0.95,
});
export const WUV_PUTZ_ALT = 4;

/** Schachbrett-Fliesen im Erdgeschoss des Treppenhauses, Fliese 0,2 m. */
export const mSchach = (): THREE.MeshStandardMaterial => std('innen:schach', {
  map: canvasTex('innen:schach', 128, 128, (c, w, h) => {
    c.fillStyle = '#c9b79a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b5248'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2);
    c.fillStyle = 'rgba(40,32,24,0.55)'; c.fillRect(0, 0, w, 2); c.fillRect(0, h / 2, w, 2); c.fillRect(0, 0, 2, h); c.fillRect(w / 2, 0, 2, h);
  }), rough: 0.5,
});
export const WUV_SCHACH = 0.4;

/* ------------------------------ Bau-Helfer ------------------------------ */

export interface Art { f?: Farbe; m?: THREE.Material; wuv?: number; feld?: Feld; teil?: [number, number, number, number]; leucht?: boolean }

/** Setzt alle UV auf die Palettenzelle der Farbe. */
export function tint<T extends THREE.BufferGeometry>(g: T, f: Farbe): T {
  const [u, v] = farbUV(f); const n = g.getAttribute('position').count; const a = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { a[i * 2] = u; a[i * 2 + 1] = v; }
  g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return g;
}
function fertig(p: THREE.Object3D, g: THREE.BufferGeometry, a: Art): THREE.Mesh {
  if (a.f) tint(g, a.f);
  const me = new THREE.Mesh(g, a.m ?? (a.leucht ? mLeucht() : mPal()));
  if (a.wuv) me.userData.wuv = a.wuv;
  me.userData.cast = false; p.add(me); return me;
}
const F = (f: Farbe): Art => ({ f });
export const art = { F, L: (f: Farbe): Art => ({ f, leucht: true }), M: (m: THREE.Material, wuv?: number): Art => ({ m, wuv }) };

/** Quader aus Grenzen. a = Farbe (Palette) oder Art. */
export function q(p: THREE.Object3D, a: Farbe | Art, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): THREE.Mesh {
  const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const me = fertig(p, g, typeof a === 'string' ? F(a) : a); me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return me;
}
/** Stehender Zylinder/Kegelstumpf, Unterkante bei y. */
export function zyl(p: THREE.Object3D, a: Farbe | Art, rOben: number, rUnten: number, h: number, x: number, y: number, z: number, seg = 10, offen = false): THREE.Mesh {
  const me = fertig(p, new THREE.CylinderGeometry(rOben, rUnten, h, seg, 1, offen), typeof a === 'string' ? F(a) : a);
  me.position.set(x, y + h / 2, z); return me;
}
const _n = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
/**
 * Viereck aus vier Eckpunkten (unten links, unten rechts, oben rechts, oben links – aus Sicht des Betrachters egal:
 * die Vorderseite wird nach `blick` (Richtung, in die die Fläche schaut) ausgerichtet).
 */
export function flaeche(p: THREE.Object3D, a: Farbe | Art, pts: number[][], blick: [number, number, number]): THREE.Mesh {
  const ar = typeof a === 'string' ? F(a) : a;
  _a.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]); _b.set(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1], pts[3][2] - pts[0][2]);
  _n.crossVectors(_a, _b).normalize();
  const dreh = _n.x * blick[0] + _n.y * blick[1] + _n.z * blick[2] < 0; if (dreh) _n.negate();
  const idx = dreh ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
  const pos = new Float32Array(18), nor = new Float32Array(18), uv = new Float32Array(12);
  const r = ar.feld ? feldUV(ar.feld, ar.teil) : [0, 0, 1, 1]; const uvs = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
  idx.forEach((k, i) => { pos.set(pts[k], i * 3); nor.set([_n.x, _n.y, _n.z], i * 3); uv.set(uvs[k], i * 2); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return fertig(p, g, ar);
}
/** Waagerechte Fläche (Boden: oben = true, Decke: oben = false). */
export function ebene(p: THREE.Object3D, a: Farbe | Art, x0: number, x1: number, z0: number, z1: number, y: number, oben = true): THREE.Mesh {
  return flaeche(p, a, [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], [0, oben ? 1 : -1, 0]);
}
/** Senkrechtes Bild/Schild: Mitte unten (x,y,z), Breite b, Höhe h, schaut in Richtung (nx, nz); neig = Neigung nach hinten (rad). */
export function bild(p: THREE.Object3D, a: Art, x: number, y: number, z: number, b: number, h: number, nx: number, nz: number, neig = 0): THREE.Mesh {
  const rx = nz, rz = -nx;   // „rechts“ aus Sicht des Betrachters (er schaut gegen die Flächennormale)
  const ox = -nx * Math.sin(neig) * h, oz = -nz * Math.sin(neig) * h, oy = Math.cos(neig) * h;
  return flaeche(p, a, [[x - rx * b / 2, y, z - rz * b / 2], [x + rx * b / 2, y, z + rz * b / 2], [x + rx * b / 2 + ox, y + oy, z + rz * b / 2 + oz], [x - rx * b / 2 + ox, y + oy, z - rz * b / 2 + oz]], [nx, 0, nz]);
}

export interface Loch { a0: number; a1: number; y0: number; y1: number }
/**
 * Wandscheibe mit rechteckigen Öffnungen. achse 'x': Wand verläuft entlang X bei z = k; achse 'z': entlang Z bei x = k.
 * Die Sichtfläche liegt bei k und schaut in Richtung `seite` (+1/−1 auf der anderen Achse); die Scheibe ist `dicke` stark nach hinten.
 */
export function wand(p: THREE.Object3D, a: Farbe | Art, achse: 'x' | 'z', k: number, seite: 1 | -1, a0: number, a1: number, y0: number, y1: number, loecher: Loch[] = [], dicke = 0.1): void {
  const cuts = [a0, a1]; for (const l of loecher) { if (l.a0 > a0 && l.a0 < a1) cuts.push(l.a0); if (l.a1 > a0 && l.a1 < a1) cuts.push(l.a1); }
  cuts.sort((m, n) => m - n);
  const k0 = Math.min(k, k - seite * dicke), k1 = Math.max(k, k - seite * dicke);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const s0 = cuts[i], s1 = cuts[i + 1]; if (s1 - s0 < 1e-4) continue;
    let frei: Array<[number, number]> = [[y0, y1]];
    for (const l of loecher) {
      if (l.a0 > s0 + 1e-4 || l.a1 < s1 - 1e-4) continue;
      const neu: Array<[number, number]> = [];
      for (const [u, o] of frei) { if (l.y0 > u + 1e-4) neu.push([u, Math.min(o, l.y0)]); if (l.y1 < o - 1e-4) neu.push([Math.max(u, l.y1), o]); if (l.y1 <= u || l.y0 >= o) { neu.length = neu.length - (l.y0 > u + 1e-4 ? 1 : 0) - (l.y1 < o - 1e-4 ? 1 : 0); neu.push([u, o]); } }
      frei = neu.filter(t => t[1] - t[0] > 1e-4);
    }
    for (const [u, o] of frei) { if (achse === 'x') q(p, a, s0, s1, u, o, k0, k1); else q(p, a, k0, k1, u, o, s0, s1); }
  }
}

/** Prisma: Vieleck in der (z,y)-Ebene (konvex), von x0 bis x1 gezogen. Für Wangen, Handläufe, Sparren, Laufplatten. */
export function prisma(p: THREE.Object3D, a: Farbe | Art, pts: Array<[number, number]>, x0: number, x1: number): THREE.Mesh {
  const pos: number[] = []; const n = pts.length; let cz = 0, cy = 0;
  for (const t of pts) { cz += t[0] / n; cy += t[1] / n; }
  const tri = (A: number[], B: number[], C: number[], aus: [number, number, number]) => {
    _a.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); _b.set(C[0] - A[0], C[1] - A[1], C[2] - A[2]); _n.crossVectors(_a, _b);
    if (_n.x * aus[0] + _n.y * aus[1] + _n.z * aus[2] < 0) pos.push(...A, ...C, ...B); else pos.push(...A, ...B, ...C);
  };
  for (let i = 1; i + 1 < n; i++) {
    tri([x0, pts[0][1], pts[0][0]], [x0, pts[i][1], pts[i][0]], [x0, pts[i + 1][1], pts[i + 1][0]], [-1, 0, 0]);
    tri([x1, pts[0][1], pts[0][0]], [x1, pts[i][1], pts[i][0]], [x1, pts[i + 1][1], pts[i + 1][0]], [1, 0, 0]);
  }
  for (let i = 0; i < n; i++) {
    const A = pts[i], B = pts[(i + 1) % n]; const aus: [number, number, number] = [0, (A[1] + B[1]) / 2 - cy, (A[0] + B[0]) / 2 - cz];
    tri([x0, A[1], A[0]], [x1, A[1], A[0]], [x1, B[1], B[0]], aus); tri([x0, A[1], A[0]], [x1, B[1], B[0]], [x0, B[1], B[0]], aus);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals();
  return fertig(p, g, typeof a === 'string' ? F(a) : a);
}

/** Sammelt Instanzen (Gläser, Obst, Geländerstäbe) und liefert ein InstancedMesh – ein Zeichenaufruf für alle. */
export class Menge {
  private readonly ms: THREE.Matrix4[] = []; private readonly cs: THREE.Color[] = []; private bunt = false;
  constructor(private readonly geo: THREE.BufferGeometry, private readonly m: THREE.Material) {}
  add(x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, farbe?: string, ry = 0): void {
    const o = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));
    this.ms.push(o); this.cs.push(new THREE.Color(farbe ?? '#ffffff')); if (farbe) this.bunt = true;
  }
  get anzahl(): number { return this.ms.length; }
  mesh(name: string): THREE.InstancedMesh {
    const im = new THREE.InstancedMesh(this.geo, this.m, Math.max(1, this.ms.length)); im.name = name; im.count = this.ms.length;
    this.ms.forEach((m, i) => { im.setMatrixAt(i, m); if (this.bunt) im.setColorAt(i, this.cs[i]); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = false; im.receiveShadow = true; im.matrixAutoUpdate = false; im.computeBoundingSphere(); return im;
  }
}
/** Geometrien für Instanzen: weiß in der Palette, damit die Instanzfarbe wirkt. */
export const geoKugel = (): THREE.BufferGeometry => tint(new THREE.SphereGeometry(1, 7, 5), 'weiss');
export const geoGlas = (): THREE.BufferGeometry => tint(new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0), 'weiss');
export const geoKiste = (): THREE.BufferGeometry => tint(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), 'weiss');
export const geoStab = (): THREE.BufferGeometry => tint(new THREE.BoxGeometry(0.02, 1, 0.02).translate(0, 0.5, 0), 'eisen');

/** Pendelleuchte: Kabel von der Decke, emaillierter Schirm, helles Inneres und Birne. (x, yUnten, z) = Unterkante Schirm. */
export function pendel(p: THREE.Object3D, x: number, y: number, z: number, decke: number, d: number, aussen: Farbe): void {
  const r = d / 2, h = d * 0.36;
  q(p, 'schwarz', x - 0.008, x + 0.008, y + h + 0.05, decke, z - 0.008, z + 0.008);
  zyl(p, aussen, 0.05, 0.05, 0.07, x, y + h, z, 10);
  zyl(p, aussen, 0.06, r, h, x, y, z, 16, true);
  const innen = zyl(p, art.L('lichtWarm'), 0.055, r - 0.012, h - 0.01, x, y, z, 16, true); innen.geometry.scale(-1, 1, 1);
  const b = fertig(p, new THREE.SphereGeometry(0.045, 8, 6), art.L('lichtHell')); b.position.set(x, y + h * 0.45, z);
  zyl(p, aussen, r + 0.008, r + 0.008, 0.012, x, y - 0.006, z, 16, true);
}

/** Türfutter (feste Zarge) um eine Öffnung in einer Wand entlang `achse`; liegt als flacher Rahmen auf der Sichtfläche bei k. */
export function zarge(p: THREE.Object3D, f: Farbe, achse: 'x' | 'z', k: number, seite: 1 | -1, a0: number, a1: number, y0: number, y1: number, br = 0.09, vor = 0.025): void {
  const k0 = Math.min(k, k + seite * vor), k1 = Math.max(k, k + seite * vor);
  const st = (s0: number, s1: number, u: number, o: number) => { if (achse === 'x') q(p, f, s0, s1, u, o, k0, k1); else q(p, f, k0, k1, u, o, s0, s1); };
  st(a0 - br, a0, y0, y1 + br); st(a1, a1 + br, y0, y1 + br); st(a0, a1, y1, y1 + br);
}
