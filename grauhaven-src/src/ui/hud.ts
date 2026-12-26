/**
 * Welt-HUD nach Bild 02-A / docs/STIL-UI.md: Marke, Geld, Uhr, Wegpunkt, Kamera, Handy, Aktion, Ziel-Markierungen, Toast.
 * Der Bewegungs-Stick gehört der Eingabe – die linke untere Bildschirmhälfte bleibt frei.
 * Alle Anzeigen lesen den GameState; ins DOM wird nur geschrieben, wenn sich ein Wert geändert hat.
 */
import './hud.css';
import type { CameraChoice, GameState, IconId } from '../domain/types';
import type { Marker } from '../app/contracts';
import { h, tap, euro, uhr } from './dom';
import { icon } from './icons';
import type { IconName } from './icon-names';
import { rucksackHinweis, ungelesen } from './phone/modell';

/* ------------------------- reine Helfer (prüfbar) ------------------------- */

/** Entfernung für die Anzeige: ganze Meter, nie negativ. */
export function meter(dist: number): string {
  const m = Number.isFinite(dist) ? Math.max(0, Math.round(dist)) : 0;
  return m + ' m';
}

/** Geld-Zähler: Stand zwischen von und nach bei Fortschritt t (0…1). Unterwegs nur ganze Euro, am Ende der genaue Betrag. */
export function zaehlstand(von: number, nach: number, t: number): number {
  if (t >= 1) return nach;
  if (t <= 0) return von;
  const k = 1 - Math.pow(1 - t, 3);
  const roh = von + (nach - von) * k;
  const ganz = Math.round(roh / 100) * 100;
  // nie über das Ziel hinaus
  return nach >= von ? Math.min(nach, Math.max(von, ganz)) : Math.max(nach, Math.min(von, ganz));
}

/** Höchstens `max` Markierungen: das Missionsziel immer, sonst nur sichtbare vor der Kamera, nach Entfernung. */
export function waehleMarker(alle: readonly Marker[], max = 3): Marker[] {
  const ziel = alle.filter(m => m.ziel).sort((a, b) => a.dist - b.dist).slice(0, 1);
  const rest = alle.filter(m => !ziel.includes(m) && m.sichtbar && !m.hinten).sort((a, b) => a.dist - b.dist);
  return [...ziel, ...rest].slice(0, max);
}

export interface Rahmen { l: number; o: number; r: number; u: number }
export interface Lage { x: number; y: number; rand: boolean; winkel: number }

/**
 * Bildschirmpunkt in den Rahmen klemmen. Liegt er außerhalb oder hinter der Kamera, sitzt er am Rand und
 * `winkel` (rad, 0 = nach rechts, π/2 = nach unten) zeigt zum Ziel.
 */
export function klemme(x: number, y: number, hinten: boolean, f: Rahmen): Lage {
  const innen = !hinten && x >= f.l && x <= f.r && y >= f.o && y <= f.u;
  if (innen) return { x, y, rand: false, winkel: Math.PI / 2 };
  const cx = (f.l + f.r) / 2; const cy = (f.o + f.u) / 2;
  let dx = x - cx; let dy = y - cy;
  if (hinten) { dx = -dx; dy = -dy; }
  if (Math.abs(dx) < 1e-3 && Math.abs(dy) < 1e-3) { dx = 0; dy = 1; }
  const hx = (f.r - f.l) / 2; const hy = (f.u - f.o) / 2;
  const k = Math.min(dx !== 0 ? hx / Math.abs(dx) : Infinity, dy !== 0 ? hy / Math.abs(dy) : Infinity);
  return { x: cx + dx * k, y: cy + dy * k, rand: true, winkel: Math.atan2(dy, dx) };
}

/** Symbol der Simulation (IconId) → gezeichnetes Symbol. */
export const AKTION_SYMBOL: Record<IconId, IconName> = {
  hand: 'hand', sprechen: 'sprechen', kamera: 'kamera', tuer: 'tuer', brief: 'brief', fenster: 'fenster', spiegel: 'spiegel',
  bett: 'bett', tisch: 'tisch', pflanze: 'pflanze', kasse: 'kasse', schluessel: 'schluessel', paket: 'paket',
  rad: 'rad', bahn: 'bahn', foto: 'foto',
};

export const KAMERA_WORT: Record<CameraChoice, string> = { ich: 'Ich', schulter: 'Schulter' };

export type ToastArt = 'info' | 'warn' | 'gut';
export const TOAST_MS = 2600;

/* --------------------------------- HUD --------------------------------- */

export interface HudDeps {
  sound(name: 'tipp' | 'zurueck'): void;
  /** Kalle-Marke angetippt (Pause) */
  beiMarke(): void;
  /** Geld- oder Uhr-Chip angetippt (Zwischenstand) */
  beiGeld(): void;
  /** Rucksack-Kurzanzeige angetippt */
  beiRucksack(): void;
}

export interface Hud {
  el: HTMLElement;
  toastEl: HTMLElement;
  setVisible(v: boolean): void;
  /** vom Gerüst: HUD zusätzlich verdecken (Ebene offen, Szene läuft) */
  verdecke(v: boolean): void;
  setWaypoint(w: { text: string; dist: number } | null): void;
  setAction(a: { label: string; icon: IconId } | null): void;
  setMarkers(m: Marker[]): void;
  setCamera(c: CameraChoice): void;
  toast(text: string, art?: ToastArt): void;
  perf(text: string | null): void;
  onAction(fn: () => void): void;
  setExtra(list: ReadonlyArray<{ id: string; label: string; icon: IconId }>): void;
  onExtra(fn: (id: string) => void): void;
  onCamera(fn: () => void): void;
  onPhone(fn: () => void): void;
  refresh(s: GameState): void;
  /** Geld-Chip kurz aufleuchten lassen */
  geldBlitz(gewinn: boolean): void;
  /** Maße neu lesen (Drehung, Größenwechsel) */
  messen(): void;
  /** Aktionstaste sperren, solange ein Befehl läuft */
  sperreAktion(an: boolean): void;
}

interface MarkerEl { el: HTMLElement; schild: HTMLElement; wort: HTMLElement; dist: HTMLElement; pfeil: HTMLElement; id: string; label: string; d: string; modus: string }

export function createHud(deps: HudDeps): Hud {
  let sichtbar = true; let verdeckt = false;
  let fnAktion: () => void = () => {}; let fnKamera: () => void = () => {}; let fnHandy: () => void = () => {};

  /* oben links */
  const marke = h('button', { class: 'taste hud-marke', 'aria-label': 'Pause' }, icon('kalle', 40));
  const geldZahl = h('span', { class: 'hud-zahl' }, euro(0));
  const geld = h('button', { class: 'chip hud-geld', 'aria-label': 'Geld' }, icon('geld', 20), geldZahl);
  const uhrZahl = h('span', { class: 'hud-zahl' }, '00:00');
  const uhrChip = h('button', { class: 'chip hud-uhr aus', 'aria-label': 'Uhrzeit' }, icon('uhr', 20), uhrZahl);
  const wegText = h('span', { class: 'hud-weg-text' });
  const wegMeter = h('span', { class: 'hud-weg-m' });
  const weg = h('div', { class: 'hud-weg aus', role: 'status' }, icon('ziel', 20), wegText, wegMeter);
  const ol = h('div', { class: 'hud-ol' }, h('div', { class: 'hud-chips' }, marke, geld, uhrChip), weg);

  /* oben rechts */
  const kamSym = h('span', { class: 'kreis hud-kreis hud-kam-kreis' });
  const kamWort = h('span', { class: 'hud-wort' });
  const kam = h('button', { class: 'taste hud-kam' }, kamSym, kamWort);
  const telPunkt = h('span', { class: 'hud-punkt aus' });
  const tel = h('button', { class: 'taste hud-tel aus', 'aria-label': 'Handy' }, h('span', { class: 'kreis hud-kreis hud-tel-kreis' }, icon('telefon', 26)), telPunkt);
  const or = h('div', { class: 'hud-or' }, kam, tel);

  /* unten rechts */
  const ruckSym = h('span', { class: 'hud-ruck-sym' });
  const ruckText = h('span', { class: 'hud-ruck-text' });
  const ruck = h('button', { class: 'taste hud-ruck aus' }, icon('rucksack', 20), ruckText, ruckSym);
  const aktWort = h('span', { class: 'hud-akt-wort' });
  const aktSym = h('span', { class: 'hud-akt-sym' });
  const akt = h('button', { class: 'taste hud-akt' }, aktSym);
  const aktZeile = h('div', { class: 'hud-akt-zeile aus' }, aktWort, akt);
  const extra = h('div', { class: 'hud-extra' }); let extraSig = ''; let fnExtra: (id: string) => void = () => {};
  const ur = h('div', { class: 'hud-ur' }, ruck, extra, aktZeile);

  /* Markierungen: fester Vorrat, per transform bewegt */
  const markerEbene = h('div', { class: 'hud-marker' });
  const vorrat: MarkerEl[] = [];
  for (let i = 0; i < 3; i++) {
    const wort = h('span', { class: 'hud-m-wort' });
    const dist = h('span', { class: 'hud-m-dist' });
    const schild = h('div', { class: 'hud-m-schild' }, icon('ziel', 16), wort, dist);
    const pfeil = h('div', { class: 'hud-m-pfeil' }, h('span', { class: 'hud-m-spitze' }));
    const el = h('div', { class: 'hud-m aus' }, schild, pfeil);
    markerEbene.append(el);
    vorrat.push({ el, schild, wort, dist, pfeil, id: '', label: '', d: '', modus: '' });
  }

  const perfEl = h('div', { class: 'hud-perf aus' });
  const el = h('div', { class: 'hud' }, markerEbene, ol, or, ur, perfEl);
  const toastEl = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });

  tap(marke, () => { deps.sound('tipp'); deps.beiMarke(); });
  tap(geld, () => { deps.sound('tipp'); deps.beiGeld(); });
  tap(uhrChip, () => { deps.sound('tipp'); deps.beiGeld(); });
  tap(kam, () => { deps.sound('tipp'); fnKamera(); });
  tap(tel, () => { deps.sound('tipp'); fnHandy(); });
  tap(ruck, () => { deps.sound('tipp'); deps.beiRucksack(); });
  tap(akt, () => { if (akt.classList.contains('gesperrt')) return; deps.sound('tipp'); fnAktion(); });

  /* ---- Zustand der Anzeige (nur zum Vergleichen, Quelle bleibt der GameState) ---- */
  let gezeigtCent = 0; let zielCent = 0; let ersteAnzeige = true; let lauf = 0; let geldText = '';
  let uhrText = ''; let uhrAn = false; let telAn = false; let punktAn = false; let chipsFrei = false;
  let kamera: CameraChoice | null = null; let ruckSig = ''; let wegSig = ''; let aktSig = '';
  let wenigerBewegung = false;
  let rahmen: Rahmen = { l: 28, o: 150, r: 362, u: 700 };

  const zeigeGeld = (cent: number): void => {
    gezeigtCent = cent; const t = euro(cent);
    if (t !== geldText) { geldText = t; geldZahl.textContent = t; }
  };
  const zaehle = (nach: number): void => {
    zielCent = nach;
    cancelAnimationFrame(lauf);
    if (ersteAnzeige || wenigerBewegung) { ersteAnzeige = false; zeigeGeld(nach); return; }
    const von = gezeigtCent; const t0 = performance.now();
    const schritt = (jetzt: number): void => {
      const t = Math.min(1, (jetzt - t0) / 400);
      zeigeGeld(zaehlstand(von, nach, t));
      if (t < 1) lauf = requestAnimationFrame(schritt);
    };
    lauf = requestAnimationFrame(schritt);
  };

  const anwenden = (): void => { el.classList.toggle('aus', !(sichtbar && !verdeckt)); };

  /* ------------------------------- Toast ------------------------------- */
  const schlange: Array<{ text: string; art: ToastArt }> = [];
  let aktiv: { text: string; el: HTMLElement; zeit: number } | null = null;
  const naechster = (): void => {
    if (aktiv || !schlange.length) return;
    // Liegt ein Bildschirm oder das Handy offen, warten Hinweise, bis er zu ist (sonst verdecken sie dessen Kopf).
    // Warnungen sind die Antwort auf einen Tipp im Bildschirm und kommen sofort.
    const i = verdeckt ? schlange.findIndex(t => t.art === 'warn') : 0; if (i < 0) return;
    const t = schlange.splice(i, 1)[0]!;
    const sym: IconName = t.art === 'warn' ? 'fehler' : t.art === 'gut' ? 'ok' : 'ziel';
    const e = h('button', { class: 'toast toast-' + t.art }, icon(sym, 20), h('span', { class: 'toast-text' }, t.text));
    const eintrag = { text: t.text, el: e, zeit: 0 };
    const zu = (): void => {
      if (aktiv !== eintrag) return;
      clearTimeout(eintrag.zeit); aktiv = null;
      e.classList.add('weg');
      setTimeout(() => e.remove(), 200);
      naechster();
    };
    tap(e, zu);
    toastEl.append(e);
    aktiv = eintrag;
    eintrag.zeit = window.setTimeout(zu, TOAST_MS);
  };

  return {
    el, toastEl,
    setVisible(v) { sichtbar = v; anwenden(); },
    verdecke(v) { verdeckt = v; anwenden(); if (!v) naechster(); },
    setWaypoint(w) {
      const sig = w ? w.text + '|' + meter(w.dist) : '';
      if (sig === wegSig) return; wegSig = sig;
      weg.classList.toggle('aus', !w);
      if (w) { wegText.textContent = w.text; wegMeter.textContent = meter(w.dist); }
    },
    setAction(a) {
      const sig = a ? a.icon + '|' + a.label : '';
      if (sig === aktSig) return; aktSig = sig;
      aktZeile.classList.toggle('aus', !a);
      if (a) {
        aktWort.textContent = a.label; akt.setAttribute('aria-label', a.label);
        aktSym.replaceChildren(icon(AKTION_SYMBOL[a.icon] ?? 'hand', 32));
      }
    },
    setMarkers(liste) {
      const wahl = waehleMarker(liste, vorrat.length);
      for (let i = 0; i < vorrat.length; i++) {
        const v = vorrat[i]; const m = wahl[i];
        if (!m) { if (v.modus !== 'aus') { v.modus = 'aus'; v.id = ''; v.el.classList.add('aus'); } continue; }
        const lage = klemme(m.x, m.y, m.hinten, rahmen);
        const modus = (lage.rand ? 'rand' : 'frei') + (m.ziel ? ' ziel' : '');
        if (v.modus !== modus) { v.modus = modus; v.el.className = 'hud-m ' + modus; }
        if (v.label !== m.label) { v.label = m.label; v.wort.textContent = m.label; }
        const d = meter(m.dist);
        if (v.d !== d) { v.d = d; v.dist.textContent = d; }
        v.id = m.id;
        v.el.style.transform = `translate3d(${lage.x.toFixed(1)}px,${lage.y.toFixed(1)}px,0)`;
        // Schild nicht über den Bildrand hinausragen lassen
        const schild = v.wort.parentElement as HTMLElement; let dx = 0;
        if (!lage.rand) { const halb = (m.label.length * 6.6 + d.length * 6.6 + 44) / 2; const W = el.clientWidth || 390; dx = Math.max(8 + halb - lage.x, Math.min(0, W - 8 - halb - lage.x)); }
        const tx = dx ? `translateX(calc(-50% + ${dx.toFixed(0)}px))` : '';
        if (schild.style.transform !== tx) schild.style.transform = tx;
        if (lage.rand) v.pfeil.style.transform = `rotate(${(lage.winkel * 180 / Math.PI).toFixed(0)}deg)`;
        else if (v.pfeil.style.transform) v.pfeil.style.transform = '';
      }
    },
    setCamera(c) {
      if (c === kamera) return; kamera = c;
      kamSym.replaceChildren(icon(c === 'ich' ? 'auge' : 'schulter', 24));
      kamWort.textContent = KAMERA_WORT[c];
      kam.setAttribute('aria-label', 'Kamera: ' + KAMERA_WORT[c] + '. Antippen wechselt die Ansicht.');
    },
    toast(text, art = 'info') {
      if (!text) return;
      // gleiche Meldung nicht doppelt zeigen
      if (aktiv?.text === text || schlange.some(t => t.text === text)) return;
      schlange.push({ text, art });
      naechster();
    },
    perf(text) {
      perfEl.classList.toggle('aus', !text);
      if (text && perfEl.textContent !== text) perfEl.textContent = text;
    },
    onAction(fn) { fnAktion = fn; },
    setExtra(list) {
      const sig = list.map(x => x.id + ':' + x.label).join('|');
      if (sig === extraSig) return; extraSig = sig;
      extra.replaceChildren();
      for (const x of list) {
        const b = h('button', { class: 'taste hud-ex', 'data-ex': x.id, 'aria-label': x.label }, icon(AKTION_SYMBOL[x.icon] ?? 'hand', 20), h('span', { class: 'hud-ex-wort' }, x.label));
        tap(b, () => { deps.sound('tipp'); fnExtra(x.id); });
        extra.append(b);
      }
    },
    onExtra(fn) { fnExtra = fn; },
    onCamera(fn) { fnKamera = fn; },
    onPhone(fn) { fnHandy = fn; },
    refresh(s) {
      wenigerBewegung = s.settings.wenigerBewegung;
      if (ersteAnzeige || s.cent !== zielCent) zaehle(s.cent);
      const an = !!s.flags.uhr;
      if (an !== uhrAn) { uhrAn = an; uhrChip.classList.toggle('aus', !an); }
      if (an) { const t = uhr(s.clock.minute); if (t !== uhrText) { uhrText = t; uhrZahl.textContent = t; } }
      const frei = s.phone.freigeschaltet;
      if (frei !== telAn) { telAn = frei; tel.classList.toggle('aus', !frei); }
      if (frei !== chipsFrei) { chipsFrei = frei; geld.classList.toggle('fest', !frei); uhrChip.classList.toggle('fest', !frei); ruck.classList.toggle('fest', !frei); }
      const n = frei ? ungelesen(s).length : 0;
      if ((n > 0) !== punktAn) {
        punktAn = n > 0; telPunkt.classList.toggle('aus', !punktAn);
        tel.setAttribute('aria-label', punktAn ? 'Handy, neue Nachricht' : 'Handy');
      }
      this.setCamera(s.camera);
      const r = rucksackHinweis(s);
      const sig = r ? r.id + '|' + r.anzahl : '';
      if (sig !== ruckSig) {
        ruckSig = sig; ruck.classList.toggle('aus', !r);
        if (r) { ruckText.textContent = r.name; ruckSym.textContent = r.anzahl + ' ×'; ruck.setAttribute('aria-label', `Im Rucksack: ${r.anzahl} × ${r.name}`); }
      }
    },
    geldBlitz(gewinn) {
      geld.classList.remove('geldplus', 'geldminus');
      void geld.offsetWidth;
      geld.classList.add(gewinn ? 'geldplus' : 'geldminus');
    },
    messen() {
      const b = el.getBoundingClientRect();
      const w = b.width || window.innerWidth; const hh = b.height || window.innerHeight;
      const cs = getComputedStyle(el);
      const so = parseFloat(cs.paddingTop) || 0; const su = parseFloat(cs.paddingBottom) || 0;
      const sl = parseFloat(cs.paddingLeft) || 0; const sr = parseFloat(cs.paddingRight) || 0;
      const quer = w > hh;
      rahmen = { l: sl + 30, r: w - sr - 30, o: so + (quer ? 84 : 150), u: hh - su - (quer ? 40 : 120) };
    },
    sperreAktion(an) { akt.classList.toggle('gesperrt', an); },
  };
}
