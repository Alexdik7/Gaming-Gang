/**
 * BÜHNE: Renderer, Kamera, ein Richtungslicht mit Schatten, Halbkugel-Aufhellung, Himmel, Nebel, Regen,
 * Qualitätsstufen und Messwerte. Licht und Himmel folgen der Spielminute und dem Wetter (sky.ts, Baubuch-Tabelle).
 * Tonwert: bewusst KEINE Tonwertkurve (NoToneMapping) – an Aufnahmen gegen Neutral und ACES geprüft, nur so bleiben
 * Terrakotta #B95339 und Putz #F3DFB9 farbtreu und der Gehweg trifft die Soll-Farbe „Straße“. Kein Nachbearbeitungs-Durchlauf.
 */
import * as THREE from 'three';
import type { FrameCtx, StageApi, StageInfo } from '../app/contracts';
import type { Vec3, Weather } from '../domain/types';
import { ambience, type Ambience } from './sky';
import { createSky } from './sky';
import { createRain } from './regen';

export { ambience, bodenfarbe, phasen, LICHT, RICHTUNG, GEHWEG } from './sky';
export type { Ambience } from './sky';

/* ================================ Bildgröße ================================ */

/**
 * Echte Bildfläche in CSS-Pixeln. Als Web-App vom Home-Bildschirm meldet iOS innerWidth/innerHeight oft verspätet oder
 * zu klein – dort gelten die Bildschirmmaße nach Ausrichtung. Schreibt das Ergebnis als --appW/--appH an das Dokument.
 */
export function appSize(): [number, number] {
  let w = window.innerWidth, h = window.innerHeight;
  const nav = navigator as Navigator & { standalone?: boolean };
  const allein = nav.standalone === true || window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  if (allein && screen.width && screen.height) {
    const o = (window as Window & { orientation?: number }).orientation;
    const quer = typeof o === 'number' ? Math.abs(o) === 90 : window.matchMedia('(orientation: landscape)').matches;
    const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height);
    w = quer ? a : b; h = quer ? b : a;
  }
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
  const st = document.documentElement.style; st.setProperty('--appW', w + 'px'); st.setProperty('--appH', h + 'px');
  return [w, h];
}

/* ================================ Qualitätsregler (rein, getestet) ================================ */

export interface Stufe { pr: number; schatten: 0 | 512 | 1024 }
/** Leiter für „auto“: erst Pixelverhältnis 1,5 → 1,25 → 1,0, dann Schattenkarte 1024 → 512 → aus. */
export const LEITER: readonly Stufe[] = [
  { pr: 1.5, schatten: 1024 }, { pr: 1.25, schatten: 1024 }, { pr: 1.0, schatten: 1024 }, { pr: 1.0, schatten: 512 }, { pr: 1.0, schatten: 0 },
];
/** Feste Stufen für setQuality(2|1|0). */
export const FEST: Record<0 | 1 | 2, Stufe> = { 2: { pr: 1.5, schatten: 1024 }, 1: { pr: 1.25, schatten: 512 }, 0: { pr: 1.0, schatten: 0 } };

export function median(werte: ArrayLike<number>, n: number = werte.length, anteil = 0.5, puffer?: Float32Array): number {
  if (n <= 0) return 0;
  const a = puffer && puffer.length >= n ? puffer.subarray(0, n) : new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = werte[i]!;
  a.sort();
  return a[Math.min(n - 1, Math.floor(n * anteil))]!;
}

/**
 * Entscheidet aus den Bildzeiten, wann die Qualität sinkt oder (selten) wieder steigt.
 * - Aufwärmen überspringen, dann Median über 90 Bilder.
 * - Median über 21 ms (unter ~48 Bilder/s): eine Stufe tiefer.
 * - Bringt die ganze Leiter nichts (Bildrate von außen begrenzt, z. B. Stromsparmodus mit 30 Bildern/s): zurück auf voll und Ruhe.
 * - Anheben erst nach 14 guten Fenstern in Folge (~20 s), höchstens zweimal; misslingt ein Versuch, nie wieder.
 */
export class AutoRegler {
  static readonly FENSTER = 90; static readonly WARM = 45; static readonly LANGSAM = 21; static readonly GUT = 17.6; static readonly GEDULD = 14;
  stufe = 0;
  /** true = regelt nicht mehr (äußere Bremse erkannt) */
  ruht = false;
  private buf = new Float32Array(AutoRegler.FENSTER); private sort = new Float32Array(AutoRegler.FENSTER);
  private n = 0; private warm = AutoRegler.WARM; private gut = 0; private hebungen = 0; private probe = false; private startMed = 0;

  /** Nach Pausen (App im Hintergrund, Größe geändert) neu aufwärmen. */
  neu(): void { this.n = 0; this.warm = AutoRegler.WARM; }

  /** Eine Bildzeit in ms einreichen. Liefert die neue Stufe, wenn sie sich ändert, sonst −1. */
  push(ms: number): number {
    if (this.ruht) return -1;
    if (ms > 250) { this.neu(); return -1; }          // Aussetzer zählen nicht
    if (this.warm > 0) { this.warm--; return -1; }
    this.buf[this.n++] = ms;
    if (this.n < AutoRegler.FENSTER) return -1;
    const med = median(this.buf, this.n, 0.5, this.sort); this.n = 0;
    const unten = LEITER.length - 1;
    if (med > AutoRegler.LANGSAM) {
      this.gut = 0;
      if (this.probe) { this.probe = false; this.hebungen = 99; }      // Anheben war zu viel: zurück und nie wieder
      if (this.stufe === 0 || this.startMed === 0) this.startMed = med;
      if (this.stufe < unten) { this.stufe++; this.warm = AutoRegler.WARM; return this.stufe; }
      if (med > this.startMed * 0.9) { this.stufe = 0; this.ruht = true; return 0; }   // nichts hat geholfen
      return -1;
    }
    this.probe = false;
    if (med < AutoRegler.GUT && this.stufe > 0 && this.hebungen < 2) {
      if (++this.gut >= AutoRegler.GEDULD) { this.gut = 0; this.hebungen++; this.probe = true; this.stufe--; this.warm = AutoRegler.WARM; return this.stufe; }
    } else this.gut = 0;
    return -1;
  }
}

/* ================================ Bühne ================================ */

const SCHATTEN_KASTEN = 28;          // Kantenlänge des Schattenkastens in Metern
const SCHATTEN_ABSTAND = 60;         // Lampe steht so weit vom Fokus entfernt
const MESS = 240;                    // Bilder für Median und 95.-Perzentil
/** Grundhelligkeit in Räumen (linear, Stärke eingerechnet): warm von oben, etwas dunkler von unten. */
const INNEN_OBEN = new THREE.Color(1.30, 1.08, 0.80), INNEN_UNTEN = new THREE.Color(0.78, 0.63, 0.47);
/** Warmes Streulicht von unten in tiefer Nacht (linear). */
const NACHT_WARM = new THREE.Color(0.12, 0.07, 0.04);

export function createStage(canvas: HTMLCanvasElement): StageApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = false;       // sonst fehlen die Aufrufe des Schatten-Durchlaufs in der Zählung
  renderer.setClearColor(0x101f39, 1);

  const scene = new THREE.Scene(); scene.name = 'buehne';
  const camera = new THREE.PerspectiveCamera(55, 390 / 844, 0.15, 200);
  camera.position.set(4, 1.7, 5);
  scene.add(camera);
  const fog = new THREE.Fog(0x87bce0, 40, 180); scene.fog = fog;

  const sonne = new THREE.DirectionalLight(0xffffff, 1); sonne.name = 'licht.sonne';
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(1024, 1024);
  const sc = sonne.shadow.camera; const hk = SCHATTEN_KASTEN / 2;
  sc.left = -hk; sc.right = hk; sc.top = hk; sc.bottom = -hk; sc.near = 1; sc.far = SCHATTEN_ABSTAND + 50; sc.updateProjectionMatrix();
  sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.035;
  scene.add(sonne); scene.add(sonne.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x607581, 1); hemi.name = 'licht.aufhellung';
  scene.add(hemi);

  const sky = createSky(); scene.add(sky.root);
  const rain = createRain(); scene.add(rain.mesh);

  /* ---- Zustand ---- */
  const A: Ambience = ambience(12 * 60, 0);
  let erst = true, regenK = 0, innenK = 0, nass = 0, glow = 0, letzteMinute = 0, zeit = 0;
  const fokus = new THREE.Vector3(4, 0, 3), fokusRast = new THREE.Vector3(1e9, 0, 0), dirAlt = new THREE.Vector3();
  const vR = new THREE.Vector3(), vU = new THREE.Vector3(), vD = new THREE.Vector3(), vT = new THREE.Vector3();
  const OBEN = new THREE.Vector3(0, 1, 0);
  const cFill = new THREE.Color(), cBoden = new THREE.Color(), cRegen = new THREE.Color(), weiss = new THREE.Color(1, 1, 1);

  let wunsch: 0 | 1 | 2 | 'auto' = 'auto';
  const regler = new AutoRegler();
  let stufe: Stufe = LEITER[0]!;
  let breite = 0, hoehe = 0, pr = 0;
  const dpr = () => Math.max(1, window.devicePixelRatio || 1);

  const zeiten = new Float32Array(MESS), sortiert = new Float32Array(MESS);
  let zN = 0, zI = 0, letztesBild = 0, tris = 0, calls = 0;

  function groesse(erzwingen: boolean): void {
    const [w, h] = appSize(); const p = Math.min(dpr(), stufe.pr);
    if (!erzwingen && w === breite && h === hoehe && p === pr) return;
    breite = w; hoehe = h; pr = p;
    renderer.setPixelRatio(p); renderer.setSize(w, h, true);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    regler.neu();
  }

  function setzeStufe(s: Stufe): void {
    const alt = stufe; stufe = s;
    if (s.schatten === 0) { if (sonne.castShadow) sonne.castShadow = false; }
    else {
      if (!sonne.castShadow) sonne.castShadow = true;
      if (sonne.shadow.mapSize.x !== s.schatten) {
        sonne.shadow.mapSize.set(s.schatten, s.schatten);
        if (sonne.shadow.map) { sonne.shadow.map.dispose(); (sonne.shadow as { map: THREE.WebGLRenderTarget | null }).map = null; }
        fokusRast.x = 1e9;          // Texelraster neu ausrichten
      }
      sonne.shadow.needsUpdate = true;
    }
    if (alt.pr !== s.pr) groesse(false);
  }

  /** Schattenlampe am Fokus ausrichten: Fokus in 1-m-Schritten, dazu auf das Texelraster der Schattenkarte gerastet. */
  function richteSchatten(): void {
    const fx = Math.round(fokus.x), fy = Math.round(fokus.y), fz = Math.round(fokus.z);
    vD.set(A.sunDir.x, A.sunDir.y, A.sunDir.z);
    if (fx === fokusRast.x && fy === fokusRast.y && fz === fokusRast.z && vD.distanceToSquared(dirAlt) < 1e-10) return;
    fokusRast.set(fx, fy, fz); dirAlt.copy(vD);
    vR.crossVectors(OBEN, vD).normalize(); vU.crossVectors(vD, vR).normalize();
    const texel = SCHATTEN_KASTEN / Math.max(256, sonne.shadow.mapSize.x);
    const a = fokusRast.dot(vR), b = fokusRast.dot(vU);
    vT.copy(fokusRast).addScaledVector(vR, Math.round(a / texel) * texel - a).addScaledVector(vU, Math.round(b / texel) * texel - b);
    sonne.target.position.copy(vT); sonne.target.updateMatrixWorld();
    sonne.position.copy(vT).addScaledVector(vD, SCHATTEN_ABSTAND); sonne.updateMatrixWorld();
  }

  function wendeAn(): void {
    const drin = innenK;
    sonne.color.setHex(A.ambient);
    sonne.intensity = A.sunI * (1 - 0.88 * drin);
    // In Räumen kein Sonnenschatten: Stärke auf 0 und Karte nicht mehr neu rechnen (kein Umschalten der Shader)
    const sk = A.shadowI * (1 - drin);
    sonne.shadow.intensity = sk;
    const rechnen = sk > 0.01;
    if (rechnen && !sonne.shadow.autoUpdate) sonne.shadow.needsUpdate = true;
    sonne.shadow.autoUpdate = rechnen;
    // Aufhellung: draußen Himmel/Schatten nach Tabelle, drinnen warme Grundhelligkeit (nie schwarz)
    cFill.setHex(A.fill).multiplyScalar(A.hemiI); cBoden.setHex(A.shadow).multiplyScalar(A.hemiI);
    // Regen: das Licht kommt steil aus der Wolkendecke, Wände bekämen kaum etwas ab. Der nasse Boden wirft den Himmel zurück –
    // darum Licht von unten anheben (der Gehweg selbst zeigt nach oben und bleibt bei seiner Soll-Farbe).
    if (A.wet > 0) { const k = 0.6 * A.wet; cBoden.r += cFill.r * k; cBoden.g += cFill.g * k; cBoden.b += cFill.b * k; }
    // Tiefe Nacht: unter rein blauem Mondlicht wird Backstein fast schwarz. Ein Hauch warmes Licht von unten (Schaufenster,
    // Laternen auf dem Pflaster) gibt den Fassaden ihre Farbe zurück; der Gehweg bleibt bei der Soll-Farbe.
    const nk = Math.max(0, (A.glow - 0.7) / 0.3);
    if (nk > 0) { cBoden.r += NACHT_WARM.r * nk; cBoden.g += NACHT_WARM.g * nk; cBoden.b += NACHT_WARM.b * nk; }
    const tagLicht = 0.8 + 0.2 * (1 - A.glow);
    const ka = 1 - 0.75 * drin, kb = drin * tagLicht;
    hemi.color.setRGB(cFill.r * ka + INNEN_OBEN.r * kb, cFill.g * ka + INNEN_OBEN.g * kb, cFill.b * ka + INNEN_OBEN.b * kb);
    hemi.groundColor.setRGB(cBoden.r * ka + INNEN_UNTEN.r * kb, cBoden.g * ka + INNEN_UNTEN.g * kb, cBoden.b * ka + INNEN_UNTEN.b * kb);
    hemi.intensity = 1;
    fog.color.setHex(A.fog.color); fog.near = A.fog.near; fog.far = A.fog.far;
    renderer.setClearColor(fog.color, 1);
    sky.update(A, zeit, pr || 1);
    cRegen.setHex(A.horizon).lerp(weiss, 0.42);
  }

  const api: StageApi = {
    scene, camera, renderer,
    get glow() { return glow; },
    get wet() { return nass; },

    resize(): void { groesse(false); },

    setAmbience(minuteOfDay: number, weather: Weather, innen: boolean, dt: number): void {
      const zielR = weather === 'regen' ? 1 : 0, zielI = innen ? 1 : 0;
      const d = Math.min(Math.max(dt, 0), 0.25);
      if (erst) { erst = false; regenK = zielR; innenK = zielI; nass = zielR; letzteMinute = minuteOfDay; }
      else {
        // Regen setzt in ~4 s ein und klingt in ~6 s ab; Türhelligkeit gleicht sich in 0,4 s aus (Baubuch)
        regenK += Math.min(d / 4, Math.max(-d / 6, zielR - regenK));
        innenK += Math.min(d / 0.4, Math.max(-d / 0.4, zielI - innenK));
        // Nässe: steigt im Regen (auch bei stehender Uhr), trocknet danach über ~3 Spielstunden
        let dm = (((minuteOfDay - letzteMinute) % 1440) + 1440) % 1440; if (dm > 720) dm = 0;
        letzteMinute = minuteOfDay;
        if (regenK > 0.02) nass = Math.min(1, nass + regenK * (d / 20 + dm / 15));
        else nass = Math.max(0, nass - dm / 180);
      }
      ambience(minuteOfDay, regenK, A);
      glow = A.glow;
      wendeAn();
    },

    update(dt: number, f: FrameCtx): void {
      zeit = f.time;
      rain.update(camera.position, regenK, cRegen, zeit);
    },

    setFocus(p: Vec3): void { fokus.set(p.x, p.y, p.z); },

    render(_dt: number): void {
      const jetzt = performance.now();
      if (letztesBild > 0) {
        const ms = jetzt - letztesBild;
        if (ms < 1000) { zeiten[zI] = ms; zI = (zI + 1) % MESS; if (zN < MESS) zN++; }
        if (wunsch === 'auto') { const s = regler.push(ms); if (s >= 0) setzeStufe(LEITER[s]!); }
      }
      letztesBild = jetzt;
      if (breite === 0) groesse(true);
      richteSchatten();
      renderer.info.reset();
      renderer.render(scene, camera);
      tris = renderer.info.render.triangles; calls = renderer.info.render.calls;
    },

    info(): StageInfo {
      let sum = 0; for (let i = 0; i < zN; i++) sum += zeiten[i]!;
      const mittel = zN ? sum / zN : 0;
      const q: 0 | 1 | 2 = stufe.schatten === 0 ? 0 : stufe.pr >= 1.5 && stufe.schatten >= 1024 ? 2 : 1;
      return {
        fps: mittel > 0 ? Math.round(10000 / mittel) / 10 : 0,
        frameMs: Math.round(median(zeiten, zN, 0.5, sortiert) * 10) / 10,
        p95Ms: Math.round(median(zeiten, zN, 0.95, sortiert) * 10) / 10,
        tris, calls, pixelRatio: pr, quality: q,
      };
    },

    setQuality(q: 0 | 1 | 2 | 'auto'): void {
      wunsch = q;
      if (q === 'auto') { regler.stufe = 0; regler.ruht = false; regler.neu(); setzeStufe(LEITER[0]!); }
      else setzeStufe(FEST[q]);
    },
  };

  /* ---- Größe mehrfach nachmessen (iPhone meldet sie nach Drehen/Rückkehr verspätet) ---- */
  let warte: number[] = [];
  const nachmessen = () => {
    for (const t of warte) clearTimeout(t);
    groesse(false);
    warte = [100, 350, 800, 1500].map(ms => window.setTimeout(() => groesse(false), ms));
  };
  window.addEventListener('resize', nachmessen);
  window.addEventListener('orientationchange', nachmessen);
  window.addEventListener('pageshow', nachmessen);
  window.visualViewport?.addEventListener('resize', nachmessen);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { letztesBild = 0; regler.neu(); nachmessen(); } });
  // Kontextverlust: Standardverhalten unterbinden, damit der Browser den Kontext wiederherstellen darf
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false);
  canvas.addEventListener('webglcontextrestored', () => { sonne.shadow.needsUpdate = true; letztesBild = 0; regler.neu(); }, false);

  groesse(true);
  api.setAmbience(12 * 60, 'klar', false, 0); erst = true;
  richteSchatten();
  return api;
}
