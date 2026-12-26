/**
 * Untertitel (say), Titelbanner (banner), Szenenbalken mit „Überspringen“ (cinema) und Foto-Blitz.
 * Alles reine Anzeige über der Welt: nur der Untertitelkasten und die Überspringen-Taste nehmen Eingaben an.
 */
import './dialog.css';
import type { DialogLine } from '../app/contracts';
import type { NpcId } from '../domain/types';
import { h, tap } from './dom';
import { icon } from './icons';

/** Lesezeit einer Zeile in Sekunden: mindestens 1,6 s, sonst 0,055 s je Zeichen. */
export function lesezeit(text: string): number {
  return Math.max(1.6, [...text].length * 0.055);
}
/** Wie viele Zeichen nach ms sichtbar sind (schnelles Einblenden, 90 Zeichen je Sekunde). */
export function sichtbareZeichen(ms: number, laenge: number): number {
  return Math.max(0, Math.min(laenge, Math.floor(ms * 0.09)));
}
/** Haltezeit der Überspringen-Taste in ms. */
export const HALTEN_MS = 600;

export interface DialogDeps {
  portrait(id: NpcId | 'du'): Promise<string>;
  untertitel(): boolean;
  wenigerBewegung(): boolean;
  sound(name: 'tipp' | 'zurueck' | 'abschluss'): void;
}

export interface Dialog {
  el: HTMLElement;
  say(line: DialogLine, sek?: number): Promise<void>;
  banner(titel: string, unterzeile: string, sek: number): Promise<void>;
  cinema(an: boolean, onSkip?: () => void): void;
  readonly kino: boolean;
  blitz(): void;
  /** laufende Zeile sofort beenden (closeAll) */
  ende(): void;
  /** HUD sichtbar? Bestimmt die Höhe des Untertitelkastens. */
  setzeHud(an: boolean): void;
}

export function createDialog(deps: DialogDeps, beiKino: (an: boolean) => void): Dialog {
  const balkenO = h('div', { class: 'kino-balken oben' });
  const balkenU = h('div', { class: 'kino-balken unten' });
  const faenger = h('div', { class: 'kino-faenger aus' });
  const ring = h('span', { class: 'kino-ring', html: '<svg viewBox="0 0 48 48"><circle class="spur" cx="24" cy="24" r="20"/><circle class="lauf" cx="24" cy="24" r="20"/></svg>' });
  const skip = h('button', { class: 'kino-skip aus', 'aria-label': 'Überspringen: gedrückt halten' }, h('span', { class: 'kino-skip-wort' }, 'Überspringen'), h('span', { class: 'kino-skip-kreis' }, ring, icon('weiter', 20)));
  const bild = h('img', { class: 'ut-bild aus', alt: '' });
  const name = h('div', { class: 'ut-name' });
  const text = h('div', { class: 'ut-text' });
  const kasten = h('button', { class: 'ut aus' }, bild, h('div', { class: 'ut-spalte' }, name, text), h('span', { class: 'ut-weiter' }, icon('winkel', 16)));
  const bTitel = h('div', { class: 'banner-titel' });
  const bLinie = h('div', { class: 'banner-linie' });
  const bUnter = h('div', { class: 'banner-unter' });
  const bannerEl = h('div', { class: 'banner aus', role: 'status' }, bTitel, bLinie, bUnter);
  const blitzEl = h('div', { class: 'blitz aus' });
  const el = h('div', { class: 'dlg' }, balkenO, balkenU, faenger, bannerEl, kasten, skip, blitzEl);

  let kino = false; let skipFn: (() => void) | null = null;
  let laeuft: { fertig(): void } | null = null;
  let warte: Promise<void> = Promise.resolve();

  /* ------------------------------ Untertitel ------------------------------ */
  const zeige = (line: DialogLine, sek?: number): Promise<void> => new Promise<void>(res => {
    const voll = deps.untertitel();
    const dauer = (sek ?? lesezeit(line.text)) * 1000;
    kasten.classList.toggle('nurname', !voll);
    name.textContent = line.name;
    text.textContent = '';
    bild.classList.add('aus'); bild.removeAttribute('src');
    kasten.setAttribute('aria-label', voll ? `${line.name}: ${line.text}` : line.name);
    kasten.classList.remove('aus', 'ein'); void kasten.offsetWidth; kasten.classList.add('ein');
    let aktiv = true; let roh = 0; let zeit = 0;
    if (voll) {
      deps.portrait(line.sprecher).then(url => { if (aktiv && url) { bild.src = url; bild.classList.remove('aus'); } }).catch(() => { /* ohne Bild */ });
    }
    const zeichen = [...line.text];
    let fertigGetippt = !voll || deps.wenigerBewegung() || zeichen.length === 0;
    if (voll && fertigGetippt) text.textContent = line.text;
    const t0 = performance.now(); let gezeigt = 0;
    const tippe = (jetzt: number): void => {
      if (!aktiv || fertigGetippt) return;
      const n = sichtbareZeichen(jetzt - t0, zeichen.length);
      if (n !== gezeigt) { gezeigt = n; text.textContent = zeichen.slice(0, n).join(''); }
      if (n >= zeichen.length) { fertigGetippt = true; return; }
      roh = requestAnimationFrame(tippe);
    };
    if (!fertigGetippt) {
      // Platz für den ganzen Text vorab belegen, damit der Kasten beim Tippen nicht wächst
      text.textContent = line.text; const hoehe = text.offsetHeight; text.style.minHeight = hoehe ? hoehe + 'px' : '';
      text.textContent = ''; roh = requestAnimationFrame(tippe);
    } else text.style.minHeight = '';
    const fertig = (): void => {
      if (!aktiv) return; aktiv = false;
      cancelAnimationFrame(roh); clearTimeout(zeit);
      kasten.classList.add('aus'); text.style.minHeight = '';
      if (laeuft === eintrag) laeuft = null;
      res();
    };
    const eintrag = { fertig, tipp(): void {
      // erstes Antippen zeigt den ganzen Text, das nächste blättert weiter
      if (!fertigGetippt) { fertigGetippt = true; cancelAnimationFrame(roh); text.textContent = line.text; return; }
      deps.sound('tipp'); fertig();
    } };
    laeuft = eintrag; tippFn = eintrag.tipp;
    zeit = window.setTimeout(fertig, voll ? dauer : Math.min(dauer, 1600));
  });
  let tippFn: () => void = () => {};
  tap(kasten, () => tippFn());

  /* ------------------------------- Szene ------------------------------- */
  let skipWeg = 0; let haltRoh = 0; let haltT0 = 0;
  const kreisLauf = ring.querySelector('.lauf') as SVGCircleElement | null;
  const UMFANG = 2 * Math.PI * 20;
  const setzeRing = (t: number): void => { if (kreisLauf) kreisLauf.style.strokeDashoffset = String(UMFANG * (1 - t)); };
  const zeigeSkip = (): void => {
    if (!skipFn) return;
    skip.classList.remove('aus');
    clearTimeout(skipWeg);
    skipWeg = window.setTimeout(() => { if (!haltT0) skip.classList.add('aus'); }, 3200);
  };
  faenger.addEventListener('pointerdown', e => { e.stopPropagation(); zeigeSkip(); });
  const haltEnde = (): void => { cancelAnimationFrame(haltRoh); haltT0 = 0; setzeRing(0); skip.classList.remove('haelt'); zeigeSkip(); };
  skip.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault();
    try { skip.setPointerCapture(e.pointerId); } catch { /* egal */ }
    haltT0 = performance.now(); skip.classList.add('haelt'); clearTimeout(skipWeg);
    const lauf = (jetzt: number): void => {
      if (!haltT0) return;
      const t = Math.min(1, (jetzt - haltT0) / HALTEN_MS);
      setzeRing(t);
      if (t >= 1) {
        const fn = skipFn; haltT0 = 0; skip.classList.remove('haelt'); skip.classList.add('aus'); setzeRing(0);
        skipFn = null; deps.sound('zurueck');
        if (laeuft) laeuft.fertig();
        fn?.();
        return;
      }
      haltRoh = requestAnimationFrame(lauf);
    };
    haltRoh = requestAnimationFrame(lauf);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave'] as const) skip.addEventListener(ev, e => { e.stopPropagation(); if (haltT0) haltEnde(); });
  skip.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
  setzeRing(0);

  return {
    el,
    say(line, sek) {
      // Zeilen laufen nacheinander, nie übereinander
      const p = warte.then(() => zeige(line, sek));
      warte = p.catch(() => { /* weiter */ });
      return p;
    },
    banner(titel, unterzeile, sek) {
      return new Promise<void>(res => {
        bTitel.textContent = titel; bUnter.textContent = unterzeile;
        bUnter.classList.toggle('aus', !unterzeile);
        bannerEl.classList.remove('aus', 'raus'); void bannerEl.offsetWidth; bannerEl.classList.add('rein');
        deps.sound('abschluss');
        window.setTimeout(() => {
          bannerEl.classList.remove('rein'); bannerEl.classList.add('raus');
          window.setTimeout(() => { bannerEl.classList.add('aus'); bannerEl.classList.remove('raus'); res(); }, 320);
        }, Math.max(0.3, sek) * 1000);
      });
    },
    cinema(an, onSkip) {
      kino = an; skipFn = an ? (onSkip ?? null) : null;
      el.classList.toggle('kino', an);
      faenger.classList.toggle('aus', !(an && skipFn));
      if (!an) { skip.classList.add('aus'); clearTimeout(skipWeg); haltT0 = 0; cancelAnimationFrame(haltRoh); setzeRing(0); }
      beiKino(an);
    },
    get kino() { return kino; },
    blitz() {
      blitzEl.classList.remove('aus', 'an'); void blitzEl.offsetWidth; blitzEl.classList.add('an');
      window.setTimeout(() => { blitzEl.classList.add('aus'); blitzEl.classList.remove('an'); }, 420);
    },
    ende() { if (laeuft) laeuft.fertig(); },
    setzeHud(an) { el.classList.toggle('ohne-hud', !an); },
  };
}
