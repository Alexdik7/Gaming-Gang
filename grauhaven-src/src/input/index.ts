/**
 * EINGABE: Berührung, Maus und Tastatur → Absichten. Ein gemeinsamer Controller für alle drei Wege.
 *
 * Festlegungen (gelten für alle Bauteile):
 * - MoveInput.x = rechts (+1), MoveInput.z = vorwärts (+1 = von der Kamera weg / auf dem Bildschirm nach oben). Länge ≤ 1.
 * - takeLook(): Grad seit dem letzten Aufruf. dx > 0 = nach rechts schauen, dy > 0 = nach UNTEN schauen (Finger nach unten).
 *   Passt direkt zu CameraRigApi.addLook(dx, dy). Das gelieferte Objekt wird wiederverwendet – nicht aufbewahren.
 * - takeZoom(): gewünschte Änderung des Kameraabstands in Metern (+ = weiter weg). Passt zu CameraRigApi.addZoom.
 * - 'tap' / 'hold' liefern CSS-Pixel relativ zur linken oberen Ecke der Spielfläche.
 *
 * Bildschirm-Zonen (Berührung): linke Bildhälfte unten (Hochformat unterhalb 40 %, Querformat unterhalb 25 % der Höhe)
 * = Stick, er erscheint am Aufsetzpunkt. Überall sonst: Ziehen = Blick, kurzer Tipp = 'tap', Halten = 'hold',
 * zwei Finger = Zoom. Ein kurzer Tipp in der Stick-Zone zählt ebenfalls als 'tap' (Ziele dort bleiben antippbar).
 * Gehört wird NUR auf der Spielfläche: Bedienelemente der Oberfläche liegen darüber und bedienen nie zusätzlich die Welt.
 * Jede Berührung wird über ihre pointerId geführt und gefangen; Abbruch, Fensterwechsel und Drehen lassen alles los.
 */
import './input.css';
import type { InputApi, TapInfo } from '../app/contracts';
import type { MoveInput } from '../domain/types';
import {
  EIN, gradJePixel, inStickZone, istTipp, normiere, ringMitte, sprintSchritt, stick, tasteZuAbsicht, tastenRichtung,
  zoomAusRad, zoomAusSpreizen, kreuzWert, type SprintZustand, type StickWert,
} from './math';
import { onPadArt, padArt } from './pad';

export { EIN } from './math';

/** Umgebung – im Spiel der Browser, im Test eine Attrappe. */
export interface InputEnv {
  win: Pick<Window, 'addEventListener' | 'removeEventListener'>;
  doc: Pick<Document, 'addEventListener' | 'removeEventListener'> & { createElement(tag: string): HTMLElement; hidden?: boolean };
  now(): number;
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
  /** Gerät mit Berührung? Dann ist das Ruhebild des Sticks von Anfang an sichtbar. */
  touch: boolean;
  /** nur im Test: Steuerkreuz statt Stick (im Spiel entscheidet input/pad.ts) */
  kreuz?: boolean;
}

function browserEnv(): InputEnv {
  return {
    win: window, doc: document,
    now: () => performance.now(),
    setTimeout: (fn, ms) => window.setTimeout(fn, ms),
    clearTimeout: id => window.clearTimeout(id),
    touch: (navigator.maxTouchPoints ?? 0) > 0 || 'ontouchstart' in window,
  };
}

type Art = 'stick' | 'blick';
interface Zeiger { aktiv: boolean; id: number; art: Art; x0: number; y0: number; x: number; y: number; t0: number; weg: number; tot: boolean; timer: number; nr: number }
type Hoerer = ((t: TapInfo) => void) | (() => void);
type Evt = 'tap' | 'hold' | 'action' | 'camera' | 'phone' | 'back' | 'manual';

const MAX_ZEIGER = 6;

export function createInput(surface: HTMLElement, ui: HTMLElement, envOpt?: InputEnv): InputApi {
  const env = envOpt ?? browserEnv();
  let enabled = true, weg = false;

  /* ---------- sichtbarer Stick ---------- */
  const ring = env.doc.createElement('div');
  ring.className = 'gh-stick';
  ring.setAttribute('aria-hidden', 'true');
  const knauf = env.doc.createElement('div');
  knauf.className = 'gh-stick-knauf';
  ring.appendChild(knauf);
  // Steuerkreuz: vier Pfeile im selben Element; es bleibt unten links stehen und springt nicht zum Finger.
  const pfeile: HTMLElement[] = [];
  for (const k of ['o', 'r', 'u', 'l']) { const p = env.doc.createElement('i'); p.className = 'gh-pfeil gh-pfeil-' + k; ring.appendChild(p); pfeile.push(p); }
  ui.appendChild(ring);
  if (env.touch) ring.classList.add('touch');
  let kreuz = envOpt ? envOpt.kreuz === true : padArt() === 'kreuz';
  ring.classList.toggle('kreuz', kreuz);
  let padX = 0, padY = 0, lookT = -1;
  const lenke = (dx: number, dy: number): void => { if (kreuz) kreuzWert(dx, dy, sw); else stick(dx, dy, sw); };
  const imKreuz = (cx: number, cy: number): boolean => Math.hypot(cx - padX, cy - padY) <= EIN.kreuz / 2 + EIN.kreuzRand;

  /* ---------- Zustand ---------- */
  const zeiger: Zeiger[] = [];
  for (let i = 0; i < MAX_ZEIGER; i++) zeiger.push({ aktiv: false, id: -1, art: 'blick', x0: 0, y0: 0, x: 0, y: 0, t0: 0, weg: 0, tot: false, timer: 0, nr: 0 });
  let laufNr = 0;
  let stickZ: Zeiger | null = null;
  let ringX = 0, ringY = 0;
  const sw: StickWert = { x: 0, z: 0, staerke: 0, ausschlag: 0, kx: 0, ky: 0 };
  const spr: SprintZustand = { seit: -1, an: false };
  let sprintBild = false;
  let lookDx = 0, lookDy = 0, zoom = 0, spreiz = -1;
  const look = { dx: 0, dy: 0 };
  const move: MoveInput = { x: 0, z: 0, sprint: false };
  const taste = { vor: false, zurueck: false, links: false, rechts: false, sprint: false };
  const tr = { x: 0, z: 0 };
  const tapInfo: TapInfo = { x: 0, y: 0 };
  const hoerer: Record<Evt, Hoerer[]> = { tap: [], hold: [], action: [], camera: [], phone: [], back: [], manual: [] };
  let quer: boolean | null = null;
  // Maße der Spielfläche (bei jedem Aufsetzen neu gelesen)
  let fl = 0, ft = 0, fw = 1, fh = 1, ul = 0, ut = 0;

  function melde(evt: Evt, x = 0, y = 0): void {
    const l = hoerer[evt];
    if (evt === 'tap' || evt === 'hold') {
      for (let i = 0; i < l.length; i++) { tapInfo.x = x; tapInfo.y = y; (l[i] as (t: TapInfo) => void)({ x: tapInfo.x, y: tapInfo.y }); }
    } else for (let i = 0; i < l.length; i++) (l[i] as () => void)();
  }

  function finde(id: number): Zeiger | null {
    for (let i = 0; i < MAX_ZEIGER; i++) if (zeiger[i].aktiv && zeiger[i].id === id) return zeiger[i];
    return null;
  }
  function frei(): Zeiger | null {
    for (let i = 0; i < MAX_ZEIGER; i++) if (!zeiger[i].aktiv) return zeiger[i];
    return null;
  }
  function blickZahl(): number { let n = 0; for (let i = 0; i < MAX_ZEIGER; i++) if (zeiger[i].aktiv && zeiger[i].art === 'blick') n++; return n; }
  /** Abstand der ersten beiden Blick-Finger oder −1. */
  function fingerAbstand(): number {
    let a: Zeiger | null = null;
    for (let i = 0; i < MAX_ZEIGER; i++) {
      const z = zeiger[i];
      if (!z.aktiv || z.art !== 'blick') continue;
      if (!a) a = z; else return Math.hypot(z.x - a.x, z.y - a.y);
    }
    return -1;
  }

  function messen(): void {
    const r = surface.getBoundingClientRect();
    fl = r.left; ft = r.top; fw = r.width || 1; fh = r.height || 1;
    const u = ui.getBoundingClientRect();
    ul = u.left; ut = u.top;
    if (kreuz) { const k = ring.getBoundingClientRect(); padX = k.left + k.width / 2; padY = k.top + k.height / 2; }
  }

  function stickBild(): void {
    if (kreuz) {
      const an = !!stickZ && sw.staerke > 0;
      ring.classList.toggle('aktiv-k', !!stickZ);
      pfeile[0].classList.toggle('an', an && sw.z > 0); pfeile[1].classList.toggle('an', an && sw.x > 0);
      pfeile[2].classList.toggle('an', an && sw.z < 0); pfeile[3].classList.toggle('an', an && sw.x < 0);
    } else if (stickZ) {
      ring.classList.add('aktiv');
      ring.style.transform = `translate3d(${Math.round(ringX - ul)}px, ${Math.round(ringY - ut)}px, 0)`;
      knauf.style.transform = `translate3d(${sw.kx.toFixed(1)}px, ${sw.ky.toFixed(1)}px, 0)`;
    } else {
      ring.classList.remove('aktiv');
      ring.style.transform = '';
      knauf.style.transform = '';
    }
    sprintBild = !!stickZ && spr.an;
    ring.classList.toggle('sprint', sprintBild);
  }

  function loese(z: Zeiger): void {
    if (z.timer) { env.clearTimeout(z.timer); z.timer = 0; }
    z.aktiv = false;
    try { surface.releasePointerCapture(z.id); } catch { /* schon frei */ }
    if (z === stickZ) {
      stickZ = null; sw.x = 0; sw.z = 0; sw.staerke = 0; sw.ausschlag = 0; sw.kx = 0; sw.ky = 0;
      spr.seit = -1; spr.an = false;
      stickBild();
    }
    spreiz = blickZahl() >= 2 ? fingerAbstand() : -1;
  }

  function releaseAll(): void {
    for (let i = 0; i < MAX_ZEIGER; i++) if (zeiger[i].aktiv) loese(zeiger[i]);
    taste.vor = taste.zurueck = taste.links = taste.rechts = taste.sprint = false;
    lookDx = 0; lookDy = 0; zoom = 0; spreiz = -1;
    move.x = 0; move.z = 0; move.sprint = false;
  }

  /* ---------- Zeiger ---------- */
  function runter(e: PointerEvent): void {
    if (!enabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (finde(e.pointerId)) return;
    const z = frei();
    if (!z) return;
    e.preventDefault();
    messen();
    const x = e.clientX - fl, y = e.clientY - ft;
    z.aktiv = true; z.id = e.pointerId; z.x0 = z.x = x; z.y0 = z.y = y; z.t0 = env.now(); z.weg = 0; z.tot = false; z.timer = 0; z.nr = ++laufNr;
    try { surface.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ }
    const finger = e.pointerType !== 'mouse';
    if (finger && !ring.classList.contains('touch')) ring.classList.add('touch');
    if (finger && !stickZ && (kreuz ? imKreuz(e.clientX, e.clientY) : inStickZone(x, y, fw, fh))) {
      z.art = 'stick'; stickZ = z;
      if (kreuz) { ringX = padX; ringY = padY; } else { ringX = ringMitte(x, fw) + fl; ringY = ringMitte(y, fh) + ft; }
      lenke(e.clientX - ringX, e.clientY - ringY);
      sprintSchritt(spr, sw.ausschlag, z.t0);
      stickBild();
      return;
    }
    z.art = 'blick';
    if (blickZahl() >= 2) {
      // zweiter Finger: Zoom-Geste, danach löst keiner der beiden mehr einen Tipp aus
      for (let i = 0; i < MAX_ZEIGER; i++) {
        const o = zeiger[i];
        if (o.aktiv && o.art === 'blick') { o.tot = true; if (o.timer) { env.clearTimeout(o.timer); o.timer = 0; } }
      }
      spreiz = fingerAbstand();
      return;
    }
    const nr = z.nr;
    z.timer = env.setTimeout(() => {
      z.timer = 0;
      if (!enabled || !z.aktiv || z.nr !== nr || z.tot || z.weg >= EIN.tippPx) return;
      z.tot = true;
      melde('hold', z.x, z.y);
    }, EIN.haltMs);
  }

  function bewegt(e: PointerEvent): void {
    const z = finde(e.pointerId);
    if (!z) return;
    const x = e.clientX - fl, y = e.clientY - ft;
    const dx = x - z.x, dy = y - z.y;
    z.x = x; z.y = y;
    const vorher = z.weg;
    const w = Math.hypot(x - z.x0, y - z.y0);
    if (w > z.weg) z.weg = w;
    if (z.art === 'stick') {
      lenke(e.clientX - ringX, e.clientY - ringY);
      sprintSchritt(spr, sw.ausschlag, env.now());
      stickBild();
      return;
    }
    if (z.weg >= EIN.tippPx && z.timer) { env.clearTimeout(z.timer); z.timer = 0; }
    if (blickZahl() >= 2) {
      const d = fingerAbstand();
      if (spreiz >= 0 && d >= 0) zoom += zoomAusSpreizen(spreiz, d);
      spreiz = d;
      return;
    }
    // erst drehen, wenn es sicher kein Tipp mehr ist (sonst wackelt das Bild bei jedem Antippen)
    if (vorher < EIN.tippPx && z.weg < EIN.tippPx) return;
    const g = gradJePixel(fw, fh);
    lookDx += dx * g; lookDy += dy * g;
  }

  function hoch(e: PointerEvent): void {
    const z = finde(e.pointerId);
    if (!z) return;
    const tipp = !z.tot && istTipp(env.now() - z.t0, z.weg);
    const x = z.x, y = z.y;
    loese(z);
    if (tipp && enabled) melde('tap', x, y);
  }

  function abbruch(e: PointerEvent): void {
    const z = finde(e.pointerId);
    if (z) loese(z);
  }

  function rad(e: WheelEvent): void {
    e.preventDefault();
    if (!enabled) return;
    zoom += zoomAusRad(e.deltaY);
  }

  const halt = (e: Event): void => { e.preventDefault(); };

  /* ---------- Tastatur ---------- */
  function imTextfeld(t: EventTarget | null): boolean {
    const el = t as (HTMLElement | null);
    if (!el || typeof el.tagName !== 'string') return false;
    const n = el.tagName;
    return n === 'INPUT' || n === 'TEXTAREA' || n === 'SELECT' || el.isContentEditable === true;
  }
  function tasteAb(e: KeyboardEvent): void {
    const a = tasteZuAbsicht(e.code);
    if (!a) return;
    if (a === 'back') { if (!e.repeat) melde('back'); return; }
    if (!enabled || e.ctrlKey || e.metaKey || e.altKey || imTextfeld(e.target)) return;
    switch (a) {
      case 'vor': taste.vor = true; break;
      case 'zurueck': taste.zurueck = true; break;
      case 'links': taste.links = true; break;
      case 'rechts': taste.rechts = true; break;
      case 'sprint': taste.sprint = true; return;
      default: {
        // Leertaste auf einem Knopf der Oberfläche drückt nur diesen Knopf
        const t = e.target as (HTMLElement | null);
        if (e.code === 'Space' && t && (t.tagName === 'BUTTON' || t.tagName === 'A')) return;
        e.preventDefault();
        if (!e.repeat) melde(a);
        return;
      }
    }
    e.preventDefault();
  }
  function tasteAuf(e: KeyboardEvent): void {
    switch (tasteZuAbsicht(e.code)) {
      case 'vor': taste.vor = false; break;
      case 'zurueck': taste.zurueck = false; break;
      case 'links': taste.links = false; break;
      case 'rechts': taste.rechts = false; break;
      case 'sprint': taste.sprint = false; break;
      default: break;
    }
  }

  /* ---------- Fenster ---------- */
  const lassLos = (): void => { releaseAll(); };
  const sichtbar = (): void => { if (env.doc.hidden !== false) releaseAll(); };
  const groesse = (): void => {
    const r = surface.getBoundingClientRect();
    const q = r.width > r.height;
    if (quer !== null && q !== quer) releaseAll();
    quer = q;
  };

  const passivAus: AddEventListenerOptions = { passive: false };
  const sf = surface as HTMLElement & { addEventListener(t: string, f: (e: never) => void, o?: AddEventListenerOptions): void; removeEventListener(t: string, f: (e: never) => void): void };
  const flaeche: Array<[string, (e: never) => void]> = [
    ['pointerdown', runter], ['pointermove', bewegt], ['pointerup', hoch], ['pointercancel', abbruch], ['lostpointercapture', abbruch],
    ['wheel', rad], ['contextmenu', halt], ['dblclick', halt], ['selectstart', halt], ['dragstart', halt],
    ['touchstart', halt], ['touchmove', halt], ['gesturestart', halt], ['gesturechange', halt],
  ];
  for (const [t, f] of flaeche) sf.addEventListener(t, f, passivAus);
  const st = surface.style as CSSStyleDeclaration | undefined;
  if (st && typeof st.setProperty === 'function') {
    st.setProperty('touch-action', 'none'); st.setProperty('user-select', 'none'); st.setProperty('-webkit-user-select', 'none');
    st.setProperty('-webkit-touch-callout', 'none'); st.setProperty('-webkit-tap-highlight-color', 'transparent');
  }
  const w = env.win as Window, d = env.doc as Document;
  w.addEventListener('keydown', tasteAb);
  w.addEventListener('keyup', tasteAuf);
  w.addEventListener('blur', lassLos);
  w.addEventListener('pagehide', lassLos);
  w.addEventListener('orientationchange', lassLos);
  w.addEventListener('resize', groesse);
  d.addEventListener('visibilitychange', sichtbar);
  groesse();

  const padAb = envOpt ? null : onPadArt(a => { releaseAll(); kreuz = a === 'kreuz'; ring.classList.toggle('kreuz', kreuz); ring.classList.remove('aktiv-k'); stickBild(); });

  const api: InputApi = {
    get move(): MoveInput {
      if (!enabled) { move.x = 0; move.z = 0; move.sprint = false; return move; }
      if (stickZ) {
        const s = sprintSchritt(spr, sw.ausschlag, env.now());
        if (s !== sprintBild) stickBild();
        // Steuerkreuz: links/rechts dreht die Sicht (siehe takeLook), gelaufen wird nur vor und zurück
        if (kreuz) { move.x = 0; move.z = sw.staerke > 0 ? sw.z : 0; move.sprint = s && move.z !== 0; return move; }
        if (sw.staerke > 0) { move.x = sw.x; move.z = sw.z; move.sprint = s; return normiere(move); }
      }
      tastenRichtung(taste.vor, taste.zurueck, taste.links, taste.rechts, tr);
      move.x = tr.x; move.z = tr.z; move.sprint = taste.sprint && (tr.x !== 0 || tr.z !== 0);
      return move;
    },
    takeLook(): { dx: number; dy: number } {
      const jetzt = env.now(); const dt = lookT < 0 ? 0 : Math.min(0.1, Math.max(0, (jetzt - lookT) / 1000)); lookT = jetzt;
      if (kreuz && enabled && stickZ && sw.staerke > 0 && sw.x !== 0) lookDx += sw.x * (sw.z !== 0 ? EIN.drehLauf : EIN.drehStand) * dt;
      look.dx = lookDx; look.dy = lookDy; lookDx = 0; lookDy = 0;
      return look;
    },
    takeZoom(): number { const z = zoom; zoom = 0; return z; },
    on(evt: Evt, fn: Hoerer): void { hoerer[evt].push(fn); },
    setEnabled(on: boolean): void {
      if (on === enabled) return;
      enabled = on;
      releaseAll();
      ring.classList.toggle('aus', !on);
    },
    releaseAll,
    dispose(): void {
      if (weg) return;
      weg = true;
      releaseAll(); padAb?.();
      for (const [t, f] of flaeche) sf.removeEventListener(t, f);
      w.removeEventListener('keydown', tasteAb);
      w.removeEventListener('keyup', tasteAuf);
      w.removeEventListener('blur', lassLos);
      w.removeEventListener('pagehide', lassLos);
      w.removeEventListener('orientationchange', lassLos);
      w.removeEventListener('resize', groesse);
      d.removeEventListener('visibilitychange', sichtbar);
      ring.remove();
      for (const k of Object.keys(hoerer) as Evt[]) hoerer[k].length = 0;
    },
  };
  return api;
}
