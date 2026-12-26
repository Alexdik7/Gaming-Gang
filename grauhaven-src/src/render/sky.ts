/**
 * Licht und Himmel nach Spielminute und Wetter.
 * Teil 1 (rein, ohne DOM/WebGL, in tests/stage.test.ts geprüft): ambience() mischt die vier Situationen der Baubuch-Tabelle
 * (Tag, Abend, Nacht, Regen; Morgen 05–09 abgeleitet) und rechnet die Aufhellung so aus, dass ein besonnter Gehweg
 * (#B8AB98) im Bild die Soll-Farbe „Straße“ trifft.
 * Teil 2: createSky() baut die Himmelskuppel (Verlauf, Wolken, Sonne, Mond, warmer Horizont) und die Sterne.
 */
import * as THREE from 'three';
import type { Weather } from '../domain/types';
import { canvasTex, mat, rng } from './kit';

/* ================================ Teil 1: reine Lichtrechnung ================================ */

export interface Ambience {
  /** Tabellenwerte (0xRRGGBB): Himmel, Umgebung (= Farbe des gerichteten Lichts), Schatten (= Bodenfarbe der Aufhellung),
   *  Straße (= Soll-Farbe des besonnten Gehwegs), Fenster (= Leuchtfarbe) */
  sky: number; ambient: number; shadow: number; street: number; window: number;
  /** Richtung ZUM gerichteten Licht (Sonne oder Mond), Länge 1. Im Regen steil von oben: Licht einer Wolkendecke,
   *  sonst blendet die tiefe Abendsonne als weißer Fleck auf nassem Boden. */
  sunDir: { x: number; y: number; z: number };
  /** Richtung zur Scheibe am Himmel (Sonne/Mond) – unabhängig vom Wetter */
  disc: { x: number; y: number; z: number };
  /** Stärken in three.js-Einheiten (physikalische Lichter): gerichtetes Licht und Halbkugel-Licht */
  sunI: number; hemiI: number;
  fog: { color: number; near: number; far: number };
  /** Lampen/Fenster 0…1 und Soll-Nässe 0…1 (= Regen-Gewicht; die Bühne lässt sie langsam trocknen) */
  glow: number; wet: number;
  /* ---- Zusätze für Kuppel und Bühne ---- */
  /** Himmelsfarbe der Aufhellung (auf hellsten Kanal 1 normiert; Stärke = hemiI) */
  fill: number;
  zenith: number; horizon: number;
  cloudLit: number; cloudDark: number;
  /** Wolkendecke 0…1, Sterne 0…1, Schattenstärke 0…1 */
  cloud: number; stars: number; shadowI: number;
  /** Scheibe am Himmel: Sonne bzw. Mond sichtbar 0…1 */
  sunK: number; moonK: number;
  /** warmer Horizont: Richtung (waagerecht, Länge 1) und Stärke 0…1 – abends Westen (Hafen), morgens Osten */
  warm: { x: number; z: number; k: number };
}

interface Satz { sky: number; ambient: number; shadow: number; street: number; window: number }
/** Baubuch Kapitel 2, Tabelle „Licht“. */
export const LICHT: { tag: Satz; abend: Satz; nacht: Satz; regen: Satz } = {
  tag:   { sky: 0x87bce0, ambient: 0xfff0d5, shadow: 0x607581, street: 0xa89c89, window: 0xffe3aa },
  abend: { sky: 0xec9671, ambient: 0xffb46b, shadow: 0x634d58, street: 0x986d50, window: 0xffb34f },
  nacht: { sky: 0x101f39, ambient: 0x45658a, shadow: 0x101b29, street: 0x283544, window: 0xffaa42 },
  regen: { sky: 0x647d91, ambient: 0xa4b6c5, shadow: 0x354958, street: 0x455361, window: 0xffd18a },
};
/** Abgeleitete Töne der Kuppel und der Wolken je Situation (Mitte der Kuppel = Tabellenwert „Himmel“). */
const KUPPEL = {
  tag:   { zenith: 0x5a99d2, horizon: 0xcfe2ec, lit: 0xfff8ec, dark: 0xa9bfd2 },
  abend: { zenith: 0x8c80a8, horizon: 0xf7b77e, lit: 0xffc08a, dark: 0x9c7186 },
  nacht: { zenith: 0x091427, horizon: 0x1c2f50, lit: 0x22344f, dark: 0x0d182b },
  regen: { zenith: 0x586e81, horizon: 0x8798a6, lit: 0x8b9cab, dark: 0x5f7385 },
};
/** Morgenrot (abgeleitet, kein Baubuch-Wert): Töne, zu denen der Morgen hin gefärbt wird. */
const ROT = { sky: 0xe6a892, ambient: 0xffc79a, horizon: 0xf6c4a0 };

type V3 = [number, number, number];
const norm = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
/** Richtungen zur Lichtquelle laut STIL-BLOCK Kapitel 4 (Osten +X, oben +Y, Süden +Z). */
export const RICHTUNG = {
  tag: norm(-0.55, 0.6, 0.58), abend: norm(-0.95, 0.21, 0.22), mond: norm(0.4, 0.7, 0.6), morgen: norm(0.9, 0.25, 0.35),
};
/** Stärke des gerichteten Lichts je Situation (three.js-Einheiten). */
const SONNE_I = { tag: 2.25, abend: 2.8, nacht: 1.1 };
/** Grenzen in Spielminuten: Morgen 05–09, Tag 09–17, Abend 17–21, Nacht 21–05; Übergänge 30 Minuten um die Grenze. */
const M5 = 300, M9 = 540, M17 = 1020, M21 = 1260, HALB = 15;
/** Gehwegplatten (STIL-BLOCK Farbtabelle): daran wird die Soll-Farbe „Straße“ geeicht. */
export const GEHWEG = 0xb8ab98;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sm = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const srgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const rgb = (h: number): V3 => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const hex = (c: V3) => (Math.round(Math.min(255, Math.max(0, c[0]))) << 16) | (Math.round(Math.min(255, Math.max(0, c[1]))) << 8) | Math.round(Math.min(255, Math.max(0, c[2])));
const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const toLin = (c: V3): V3 => [lin(c[0] / 255), lin(c[1] / 255), lin(c[2] / 255)];
const lum = (c: V3) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
function slerp(a: V3, b: V3, t: number): V3 {
  const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])); const w = Math.acos(d);
  if (w < 1e-4) return [a[0], a[1], a[2]];
  const s = Math.sin(w), ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s;
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
}

/** Gewichte der Situationen zu einer Spielminute (Summe 1) und Morgenrot 0…1. */
export function phasen(minute: number): { tag: number; abend: number; nacht: number; rot: number } {
  const m = ((minute % 1440) + 1440) % 1440;
  const zuAbend = sm(M17 - HALB, M17 + HALB, m);
  const abend = zuAbend * (1 - sm(M21 - HALB, M21 + HALB, m));
  // Morgen: Nacht → Tag gemischt, die Farben sind um 08:30 beim Tag, die Sonne wandert bis 09:00 weiter
  const tag = sm(M5, M9 - 30, m) * (1 - zuAbend);
  const nacht = Math.max(0, 1 - tag - abend);
  const rot = sm(M5 - HALB, M5 + 75, m) * (1 - sm(M5 + 105, M9 - HALB, m));
  return { tag, abend, nacht, rot };
}

interface Roh {
  c: Record<'sky' | 'ambient' | 'shadow' | 'street' | 'window' | 'zenith' | 'horizon' | 'lit' | 'dark', V3>;
  dir: V3; disc: V3; sunI: number; fillLin: V3; fogNear: number; fogFar: number; glow: number; cloud: number; stars: number;
  shadowI: number; sunK: number; moonK: number; warmK: number;
}
const FELDER = ['sky', 'ambient', 'shadow', 'street', 'window'] as const;

/** Lichtquelle zur Minute: Mond 21:00–05:15, sonst Sonne. k fällt am Wechsel auf 0, damit nichts springt. */
function quelle(m: number): { dir: V3; k: number; mond: boolean } {
  const wechselMorgen = M5 + HALB;
  const mond = m >= M21 || m < wechselMorgen;
  let dir: V3;
  if (mond) dir = RICHTUNG.mond;
  else if (m < M9) dir = slerp(RICHTUNG.morgen, RICHTUNG.tag, sm(M5 + 90, M9, m));
  else dir = slerp(RICHTUNG.tag, RICHTUNG.abend, sm(M17 - HALB, M17 + HALB, m));
  const dM = Math.abs(m - wechselMorgen), dA = Math.abs(m - M21);
  const k = sm(0, 1, Math.min(1, dM / HALB, dA / HALB));
  return { dir, k, mond };
}

function roh(m: number, regen: boolean): Roh {
  const p = phasen(m); const q = quelle(m);
  const c = {} as Roh['c'];
  // Tageslicht-Anteil für den Regensatz: nachts bleibt Regen dunkel
  const hell = clamp01(p.tag + p.abend + 0.2 * p.nacht);
  for (const f of FELDER) {
    let v: V3 = [0, 0, 0];
    const t = rgb(LICHT.tag[f]), a = rgb(LICHT.abend[f]), n = rgb(LICHT.nacht[f]);
    v = [t[0] * p.tag + a[0] * p.abend + n[0] * p.nacht, t[1] * p.tag + a[1] * p.abend + n[1] * p.nacht, t[2] * p.tag + a[2] * p.abend + n[2] * p.nacht];
    if (regen) v = mix3(n, rgb(LICHT.regen[f]), hell);
    c[f] = v;
  }
  for (const f of ['zenith', 'horizon', 'lit', 'dark'] as const) {
    const t = rgb(KUPPEL.tag[f]), a = rgb(KUPPEL.abend[f]), n = rgb(KUPPEL.nacht[f]);
    let v: V3 = [t[0] * p.tag + a[0] * p.abend + n[0] * p.nacht, t[1] * p.tag + a[1] * p.abend + n[1] * p.nacht, t[2] * p.tag + a[2] * p.abend + n[2] * p.nacht];
    if (regen) v = mix3(n, rgb(KUPPEL.regen[f]), hell);
    c[f] = v;
  }
  if (!regen && p.rot > 0) {
    c.sky = mix3(c.sky, rgb(ROT.sky), 0.5 * p.rot); c.ambient = mix3(c.ambient, rgb(ROT.ambient), 0.55 * p.rot);
    c.horizon = mix3(c.horizon, rgb(ROT.horizon), 0.6 * p.rot); c.lit = mix3(c.lit, rgb(ROT.ambient), 0.5 * p.rot);
    c.street = mix3(c.street, rgb(LICHT.abend.street), 0.3 * p.rot); c.window = mix3(c.window, rgb(LICHT.abend.window), 0.5 * p.rot);
    c.shadow = mix3(c.shadow, rgb(LICHT.abend.shadow), 0.3 * p.rot);
  }
  let sunI = (p.tag * SONNE_I.tag + p.abend * SONNE_I.abend + p.nacht * SONNE_I.nacht) * q.k;
  if (regen) sunI *= 0.35;
  // Aufhellung so, dass der besonnte Gehweg die Soll-Farbe „Straße“ zeigt: Boden = Albedo × (Sonne·n·l + Aufhellung) / π
  const alb = toLin(rgb(GEHWEG)), str = toLin(c.street), amb = toLin(c.ambient);
  let ziel: V3;
  if (!regen) ziel = [Math.PI * str[0] / alb[0], Math.PI * str[1] / alb[1], Math.PI * str[2] / alb[2]];
  else {
    // Regen: die Straßenfarbe entsteht durch Nässe (dunkler, spiegelnd), nicht durch blaues Licht – sonst würden Backstein
    // und Putz grau. Darum nur die HELLIGKEIT der Soll-Farbe treffen (nasser Gehweg = 75 % Albedo), Lichtton = Umgebung/Himmel.
    const ton = mix3(amb, toLin(c.sky), 0.5); const k = Math.PI * lum(str) / (lum(alb) * 0.75) / lum(ton);
    ziel = [ton[0] * k, ton[1] * k, ton[2] * k];
  }
  // Regen: das Licht kommt aus der Wolkendecke, also steiler von oben (mind. ~44° hoch) – sonst blendet die tiefe Sonne als
  // weißer Glanzfleck auf nassem Boden. Nicht senkrecht, damit die Fassaden noch gerichtetes Licht abbekommen.
  const dir: V3 = regen ? norm(q.dir[0] * 0.7, Math.max(q.dir[1], 0.2) + 0.45, q.dir[2] * 0.7) : q.dir;
  const s = sunI * dir[1];
  const fillLin: V3 = [Math.max(ziel[0] * 0.08, ziel[0] - s * amb[0]), Math.max(ziel[1] * 0.08, ziel[1] - s * amb[1]), Math.max(ziel[2] * 0.08, ziel[2] - s * amb[2])];
  const glowKlar = p.abend * (0.5 + 0.4 * clamp01((m - M17) / 240)) + p.nacht;
  return {
    c, dir, disc: q.dir, sunI, fillLin,
    fogNear: regen ? 6 : 40, fogFar: regen ? 95 : 180,
    glow: regen ? Math.max(glowKlar, 0.75) : glowKlar,
    cloud: regen ? 1 : 0.42 - 0.1 * p.nacht,
    stars: regen ? 0 : sm(0.55, 1, p.nacht),
    shadowI: (p.tag + 0.95 * p.abend + 0.55 * p.nacht) * (regen ? 0.2 : 1),
    sunK: q.mond ? 0 : q.k * (regen ? 0 : 1), moonK: q.mond ? q.k * (regen ? 0.08 : 1) : 0,
    warmK: clamp01(p.abend + p.rot) * (regen ? 0.12 : 1),
  };
}

function leer(): Ambience {
  return {
    sky: 0, ambient: 0, shadow: 0, street: 0, window: 0, sunDir: { x: 0, y: 1, z: 0 }, disc: { x: 0, y: 1, z: 0 }, sunI: 0, hemiI: 0,
    fog: { color: 0, near: 40, far: 180 }, glow: 0, wet: 0, fill: 0xffffff, zenith: 0, horizon: 0, cloudLit: 0, cloudDark: 0,
    cloud: 0, stars: 0, shadowI: 1, sunK: 0, moonK: 0, warm: { x: -1, z: 0, k: 0 },
  };
}

/**
 * Licht, Himmel und Nebel zur Spielminute (0…1439, läuft über Mitternacht um) und zum Wetter.
 * weather darf auch ein Regen-Gewicht 0…1 sein (die Bühne blendet damit weich zwischen klar und Regen).
 * out = wiederverwendetes Ergebnisobjekt (keine Zuteilung je Bild).
 */
export function ambience(minute: number, weather: Weather | number, out: Ambience = leer()): Ambience {
  const m = ((minute % 1440) + 1440) % 1440;
  const r = typeof weather === 'number' ? clamp01(weather) : weather === 'regen' ? 1 : 0;
  const a = roh(m, false);
  let x = a;
  if (r > 0) {
    const b = roh(m, true);
    if (r >= 1) x = b;
    else {
      const c = {} as Roh['c'];
      for (const k of Object.keys(a.c) as Array<keyof Roh['c']>) c[k] = mix3(a.c[k], b.c[k], r);
      const l = (u: number, v: number) => u + (v - u) * r;
      x = {
        c, dir: slerp(a.dir, b.dir, r), disc: a.disc, sunI: l(a.sunI, b.sunI), fillLin: mix3(a.fillLin, b.fillLin, r), fogNear: l(a.fogNear, b.fogNear), fogFar: l(a.fogFar, b.fogFar),
        glow: l(a.glow, b.glow), cloud: l(a.cloud, b.cloud), stars: l(a.stars, b.stars), shadowI: l(a.shadowI, b.shadowI),
        sunK: l(a.sunK, b.sunK), moonK: l(a.moonK, b.moonK), warmK: l(a.warmK, b.warmK),
      };
    }
  }
  out.sky = hex(x.c.sky); out.ambient = hex(x.c.ambient); out.shadow = hex(x.c.shadow); out.street = hex(x.c.street); out.window = hex(x.c.window);
  out.zenith = hex(x.c.zenith); out.horizon = hex(x.c.horizon); out.cloudLit = hex(x.c.lit); out.cloudDark = hex(x.c.dark);
  out.sunDir.x = x.dir[0]; out.sunDir.y = x.dir[1]; out.sunDir.z = x.dir[2];
  out.disc.x = x.disc[0]; out.disc.y = x.disc[1]; out.disc.z = x.disc[2];
  out.sunI = x.sunI;
  const hi = Math.max(x.fillLin[0], x.fillLin[1], x.fillLin[2], 1e-4);
  out.hemiI = hi;
  out.fill = hex([srgb(x.fillLin[0] / hi) * 255, srgb(x.fillLin[1] / hi) * 255, srgb(x.fillLin[2] / hi) * 255]);
  out.fog.color = out.horizon; out.fog.near = x.fogNear; out.fog.far = x.fogFar;
  out.glow = clamp01(x.glow); out.wet = r;
  out.cloud = x.cloud; out.stars = x.stars; out.shadowI = x.shadowI; out.sunK = x.sunK; out.moonK = x.moonK;
  // warmer Horizont: vormittags im Osten, sonst im Westen (dort liegt der Hafen)
  out.warm.x = m < 720 ? 1 : -1; out.warm.z = 0; out.warm.k = x.warmK;
  return out;
}

/**
 * Vorhersage: Farbe einer besonnten, waagerechten, matten Fläche mit dieser Albedo unter diesem Licht (0xRRGGBB).
 * Prüfwert gegen die Spalte „Straße“ (bei klarem Wetter trifft der Gehweg sie genau).
 */
export function bodenfarbe(a: Ambience, albedo: number = GEHWEG, besonnt = true): number {
  const alb = toLin(rgb(albedo)), amb = toLin(rgb(a.ambient)), fil = toLin(rgb(a.fill));
  const s = besonnt ? a.sunI * Math.max(0, a.sunDir.y) : 0;
  const o: V3 = [0, 0, 0];
  for (let i = 0; i < 3; i++) o[i] = srgb(Math.min(1, alb[i] * (s * amb[i] + a.hemiI * fil[i]) / Math.PI)) * 255;
  return hex(o);
}

/* ================================ Teil 2: Himmelskuppel ================================ */

export interface SkyApi {
  readonly root: THREE.Group;
  /** Farben und Gestirne nach dem Licht; zeit = reale Sekunden (Wolkenzug, Funkeln), px = Pixelverhältnis */
  update(a: Ambience, zeit: number, px: number): void;
}

/** Kachelbares Wolkenrauschen (4 Oktaven) als Graustufen-Textur. */
function wolkenTex(): THREE.CanvasTexture {
  return canvasTex('himmel.wolken', 256, 256, (c, w, h) => {
    const img = c.createImageData(w, h); const r = rng(2417);
    const gitter: Float32Array[] = []; const groessen = [4, 8, 16, 32];
    for (const g of groessen) { const f = new Float32Array(g * g); for (let i = 0; i < f.length; i++) f[i] = r(); gitter.push(f); }
    const wert = (o: number, x: number, y: number) => {
      const g = groessen[o]!, f = gitter[o]!; const fx = (x / w) * g, fy = (y / h) * g; const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = fx - x0, ty = fy - y0; const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = f[(y0 % g) * g + (x0 % g)]!, b = f[(y0 % g) * g + ((x0 + 1) % g)]!, d = f[((y0 + 1) % g) * g + (x0 % g)]!, e = f[((y0 + 1) % g) * g + ((x0 + 1) % g)]!;
      return a + (b - a) * sx + (d - a) * sy + (a - b - d + e) * sx * sy;
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = wert(0, x, y) * 0.5 + wert(1, x, y) * 0.27 + wert(2, x, y) * 0.15 + wert(3, x, y) * 0.08;
      const i = (y * w + x) * 4; const g = Math.round(clamp01((v - 0.2) / 0.6) * 255);
      img.data[i] = g; img.data[i + 1] = g; img.data[i + 2] = g; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }, { srgb: false, aniso: 1 });
}

const KUPPEL_VS = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = position;
  // nur die Drehung der Kamera: die Kuppel steht immer um das Auge; Tiefe = fernste Ebene (wird von allem verdeckt)
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = p.xyww;
}`;
const KUPPEL_FS = /* glsl */`
precision highp float;
varying vec3 vDir;
uniform vec3 uZen, uMid, uHor, uLit, uDark, uSunCol, uWarmCol;
uniform vec3 uSunDir, uMoonDir, uWarmDir;
uniform float uSunK, uMoonK, uWarmK, uCloud, uZeit;
uniform sampler2D uWolken;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.28, h));
  c = mix(c, uZen, smoothstep(0.22, 0.95, h));
  // warmer Horizont (abends Westen, morgens Osten): flach über dem Horizont, zur Seite hin auslaufend
  vec2 dz = normalize(d.xz + vec2(1e-5));
  float az = max(0.0, dot(dz, uWarmDir.xz) * 0.5 + 0.5);
  float band = exp(-max(h, 0.0) * 6.0);
  c = mix(c, uWarmCol, uWarmK * band * (0.25 + 0.75 * az * az * az));
  // Wolken: ebene Schicht, zum Horizont hin dichter und blasser
  float hh = max(h, 0.0);
  vec2 uv = d.xz / (hh + 0.16) * 0.11 + vec2(uZeit * 0.0016, uZeit * 0.0007);
  float n = texture2D(uWolken, uv).r;
  float n2 = texture2D(uWolken, uv * 2.3 + vec2(0.37, 0.11) - vec2(uZeit * 0.001, 0.0)).r;
  float w = n * 0.72 + n2 * 0.28;
  float rand = 1.0 - uCloud;
  float decke = smoothstep(rand - 0.16, rand + 0.2, w) * smoothstep(-0.02, 0.2, h);
  float licht = clamp(0.5 + (w - texture2D(uWolken, uv + uSunDir.xz * 0.035).r) * 2.2, 0.0, 1.0);
  vec3 wc = mix(uDark, uLit, licht * (0.55 + 0.45 * smoothstep(rand, rand + 0.5, w)));
  wc = mix(wc, uHor, (1.0 - smoothstep(0.0, 0.3, h)) * 0.7);
  c = mix(c, wc, decke * (0.55 + 0.45 * uCloud));
  // Sonne: Scheibe mit weichem Hof (hinter Wolken gedämpft)
  float frei = 1.0 - decke * 0.75;
  float sd = max(0.0, dot(d, uSunDir));
  c += uSunCol * uSunK * frei * (smoothstep(0.9990, 0.9996, sd) * 1.4 + pow(sd, 90.0) * 0.45 + pow(sd, 8.0) * 0.10);
  // Mond: helle Scheibe, kühler Hof
  float md = max(0.0, dot(d, uMoonDir));
  c += vec3(0.86, 0.90, 1.0) * uMoonK * frei * (smoothstep(0.99950, 0.99965, md) * 0.9 + pow(md, 500.0) * 0.25 + pow(md, 30.0) * 0.05);
  // unter dem Horizont: Nebelfarbe (dort liegt die Welt davor)
  c = mix(c, uHor, smoothstep(0.0, -0.06, h));
  // feines Rauschen gegen Farbstufen im Verlauf
  float z = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(c + (z - 0.5) / 255.0, 1.0);
  #include <colorspace_fragment>
}`;
const STERN_VS = /* glsl */`
attribute float aGr;
attribute float aPh;
uniform float uPx, uZeit, uK;
varying float vA;
void main() {
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = p.xyww;
  gl_PointSize = (1.2 + aGr * 1.8) * uPx;
  // funkeln; zum Horizont hin verblassen
  vA = uK * (0.45 + 0.55 * aGr) * (0.78 + 0.22 * sin(uZeit * (1.3 + aPh * 2.1) + aPh * 40.0)) * smoothstep(0.03, 0.3, position.y);
}`;
const STERN_FS = /* glsl */`
precision mediump float;
varying float vA;
void main() {
  vec2 u = gl_PointCoord - 0.5;
  float a = vA * smoothstep(0.5, 0.12, length(u));
  gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * a, 1.0);
  #include <colorspace_fragment>
}`;

/** Himmelskuppel + Sterne. Zwei Zeichenaufrufe (Sterne nur nachts), 960 Dreiecke. */
export function createSky(): SkyApi {
  const root = new THREE.Group(); root.name = 'himmel';
  const col = () => ({ value: new THREE.Color() }); const vec = () => ({ value: new THREE.Vector3(0, 1, 0) });
  const kuppelMat = mat('himmel.kuppel', () => new THREE.ShaderMaterial({
    uniforms: {
      uZen: col(), uMid: col(), uHor: col(), uLit: col(), uDark: col(), uSunCol: col(), uWarmCol: col(),
      uSunDir: vec(), uMoonDir: { value: new THREE.Vector3(...RICHTUNG.mond) }, uWarmDir: { value: new THREE.Vector3(-1, 0, 0) },
      uSunK: { value: 0 }, uMoonK: { value: 0 }, uWarmK: { value: 0 }, uCloud: { value: 0.4 }, uZeit: { value: 0 },
      uWolken: { value: wolkenTex() },
    },
    vertexShader: KUPPEL_VS, fragmentShader: KUPPEL_FS, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: false,
  }));
  const kuppel = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 15), kuppelMat);
  kuppel.name = 'himmel.kuppel'; kuppel.frustumCulled = false; kuppel.renderOrder = 1000; kuppel.userData.keep = true;
  kuppel.castShadow = false; kuppel.receiveShadow = false; kuppel.matrixAutoUpdate = false;
  root.add(kuppel);

  // Sterne: feste Punkte auf der oberen Halbkugel
  const N = 420; const r = rng(9001);
  const pos = new Float32Array(N * 3), gr = new Float32Array(N), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const y = 0.04 + 0.96 * r(), a = r() * Math.PI * 2, k = Math.sqrt(1 - y * y);
    pos[i * 3] = Math.cos(a) * k; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * k;
    const g = r(); gr[i] = g * g * g; ph[i] = r();
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aGr', new THREE.BufferAttribute(gr, 1)); sg.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const sternMat = mat('himmel.sterne', () => new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 1 }, uZeit: { value: 0 }, uK: { value: 0 } },
    vertexShader: STERN_VS, fragmentShader: STERN_FS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false, toneMapped: false,
  }));
  const sterne = new THREE.Points(sg, sternMat);
  sterne.name = 'himmel.sterne'; sterne.frustumCulled = false; sterne.renderOrder = -1000; sterne.userData.keep = true; sterne.visible = false; sterne.matrixAutoUpdate = false;
  root.add(sterne);

  const u = kuppelMat.uniforms as Record<string, { value: any }>;
  const su = sternMat.uniforms as Record<string, { value: any }>;
  const weiss = new THREE.Color(1, 1, 1);
  return {
    root,
    update(a, zeit, px) {
      u.uZen!.value.setHex(a.zenith); u.uMid!.value.setHex(a.sky); u.uHor!.value.setHex(a.horizon);
      u.uLit!.value.setHex(a.cloudLit); u.uDark!.value.setHex(a.cloudDark);
      (u.uSunCol!.value as THREE.Color).setHex(a.ambient).lerp(weiss, 0.35);
      (u.uWarmCol!.value as THREE.Color).setHex(a.horizon).lerp((u.uSunCol!.value as THREE.Color), 0.55);
      u.uSunDir!.value.set(a.disc.x, a.disc.y, a.disc.z);
      u.uWarmDir!.value.set(a.warm.x, 0, a.warm.z);
      u.uSunK!.value = a.sunK; u.uMoonK!.value = a.moonK; u.uWarmK!.value = a.warm.k; u.uCloud!.value = a.cloud; u.uZeit!.value = zeit;
      sterne.visible = a.stars > 0.01;
      su.uK!.value = a.stars; su.uZeit!.value = zeit; su.uPx!.value = px;
    },
  };
}
