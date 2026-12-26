/** Gemeinsame Bauteile der Bildschirme: Tasten mit Sperre, Zeilen, Hinweis, Fokus- und Vollbild-Gerüst, Rückfrage. */
import type { CmdResult, CommandBody } from '../../domain/types';
import type { IconName } from '../icon-names';
import { icon } from '../icons';
import { clear, h, tap } from '../dom';
import type { ScreenCtx } from './types';
import { fehlerText, grundText } from './logik';

export type Kind = Node | string | null | undefined | false;

export function sym(name: IconName, px = 24): HTMLElement { return icon(name, px); }

/**
 * Taste über tap(): kein Doppelauslösen, kein Durchtippen. Liefert fn ein Versprechen, bleibt die Taste gesperrt, bis es fertig ist.
 * Enter/Leertaste lösen ebenfalls aus (tap() schluckt den nativen Klick).
 */
export function taste(cls: string, inhalt: Kind[], fn: (b: HTMLButtonElement) => void | Promise<unknown>): HTMLButtonElement {
  const b = h('button', { class: cls, type: 'button' }, ...inhalt);
  let laeuft = false;
  const los = (): void => {
    if (laeuft || b.disabled || b.classList.contains('gesperrt')) return;
    let r: void | Promise<unknown>;
    try { r = fn(b); } catch (e) { console.error(e); return; }
    if (r && typeof (r as Promise<unknown>).then === 'function') {
      laeuft = true; b.classList.add('gs-laeuft'); b.setAttribute('aria-busy', 'true');
      const frei = (): void => { laeuft = false; b.classList.remove('gs-laeuft'); b.removeAttribute('aria-busy'); };
      (r as Promise<unknown>).then(frei, e => { frei(); console.error(e); });
    }
  };
  tap(b, los);
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); los(); } });
  return b;
}
export function haupt(text: string, fn: (b: HTMLButtonElement) => void | Promise<unknown>, extra = ''): HTMLButtonElement {
  return taste('haupt gs-haupt ' + extra, [h('span', { class: 'gs-tl' }, text)], fn);
}
export function neben(text: string, fn: (b: HTMLButtonElement) => void | Promise<unknown>, symbol?: IconName): HTMLButtonElement {
  return taste('neben gs-neben', [symbol ? sym(symbol, 20) : null, h('span', { class: 'gs-tl' }, text)], fn);
}
export function setzeText(b: HTMLElement, text: string): void { const t = b.querySelector('.gs-tl'); if (t) t.textContent = text; else b.textContent = text; }
export function sperre(b: HTMLButtonElement, an: boolean): void { b.disabled = an; b.classList.toggle('gesperrt', an); }

export interface ZeileOpt {
  titel: string; unter?: string; wert?: string; status?: string; winkel?: boolean; gesperrt?: boolean; gewaehlt?: boolean;
  symbol?: IconName; warn?: boolean; mehrzeilig?: boolean; id?: string; tipp?: () => void | Promise<unknown>;
}
/** Listen-Zeile nach STIL-UI: Titel + Unterzeile, rechts genau eines aus Wert, Status, Winkel oder Schloss. */
export function zeile(o: ZeileOpt): HTMLElement {
  const txt = h('span', { class: 'txt' }, h('span', { class: 'zt' }, o.titel), o.unter ? h('span', { class: 'zu' }, o.unter) : null);
  const rechts = o.gesperrt ? h('span', { class: 'gs-schloss' }, sym('schloss', 20))
    : o.wert ? h('span', { class: 'wert' }, o.wert)
      : o.status ? h('span', { class: 'status' + (o.warn ? ' gs-warn' : '') }, o.status)
        : o.winkel ? h('span', { class: 'winkel' }, sym('winkel', 20)) : null;
  const cls = 'zeile gs-zeile' + (o.gesperrt ? ' gesperrt' : '') + (o.gewaehlt ? ' gewaehlt' : '') + (o.mehrzeilig ? ' gs-mehr' : '');
  const kids: Kind[] = [o.symbol ? h('span', { class: 'gs-zsym' }, sym(o.symbol, 24)) : null, txt, rechts];
  const el = o.tipp && !o.gesperrt ? taste(cls, kids, o.tipp) : h('div', { class: cls }, ...kids);
  if (o.gesperrt) el.setAttribute('aria-disabled', 'true');
  if (o.gewaehlt) el.setAttribute('aria-pressed', 'true');
  if (o.id) el.dataset.id = o.id;
  return el;
}

export interface Hinweis { el: HTMLElement; setze(text: string | null, art?: 'warn' | 'gut' | 'info'): void }
/** Eine Zeile Klartext mit Symbol (Fehler, Erfolg, Hinweis). Leer = unsichtbar, nimmt keinen Platz. */
export function hinweis(): Hinweis {
  const el = h('div', { class: 'gs-hinweis aus', role: 'status', 'aria-live': 'polite' });
  return {
    el,
    setze(text, art = 'warn') {
      clear(el);
      if (!text) { el.className = 'gs-hinweis aus'; return; }
      el.className = 'gs-hinweis gs-' + art;
      el.append(sym(art === 'warn' ? 'fehler' : art === 'gut' ? 'ok' : 'ziel', 20), h('span', {}, text));
    },
  };
}

/** Schickt einen Befehl. Bei Ablehnung steht der Grund im Hinweis; ein Erfolg wird nie vorgetäuscht. */
export async function sende(ctx: ScreenCtx, body: CommandBody, melde: Hinweis | null): Promise<CmdResult | null> {
  melde?.setze(null);
  try {
    const res = await ctx.host.session().send(body);
    if (!res.ok) { melde?.setze(grundText(res), 'warn'); if (!melde) ctx.toast(grundText(res), 'warn'); ctx.host.sound('fehler'); }
    return res;
  } catch (e) {
    const t = 'Das hat nicht geklappt: ' + fehlerText(e);
    if (melde) melde.setze(t, 'warn'); else ctx.toast(t, 'warn');
    ctx.host.sound('fehler');
    return null;
  }
}

/** Unterschritte eines Bildschirms: Zurück schließt immer erst den obersten. */
export class Unter {
  private l: Array<() => void> = [];
  /** meldet einen offenen Unterschritt an; die Rückgabe meldet ihn wieder ab (wenn er sich selbst schließt) */
  auf(zu: () => void): () => void { this.l.push(zu); return () => { const i = this.l.indexOf(zu); if (i >= 0) this.l.splice(i, 1); }; }
  zurueck(): boolean { const z = this.l.pop(); if (!z) return false; z(); return true; }
  get offen(): boolean { return this.l.length > 0; }
  alleZu(): void { while (this.l.length) this.l.pop()!(); }
}

export interface Geruest {
  el: HTMLElement;
  /** Zurück-Taste oben links (im Fokus als Pille mit Wort) */
  zur: HTMLButtonElement;
  kopf: HTMLElement;
  /** scrollender Mittelteil */
  inhalt: HTMLElement;
  /** fester Fuß: Hinweis, Haupttaste */
  fuss: HTMLElement;
  /** frei bleibender oberer Teil über der Welt (nur Fokus) */
  oben: HTMLElement;
  setKopf(oberzeile: string, titel: string, unter?: string | null): void;
}
function kopfTeile(): { ober: HTMLElement; tit: HTMLElement; unt: HTMLElement; setKopf: Geruest['setKopf'] } {
  const ober = h('div', { class: 'oberzeile gs-ober' }); const tit = h('h1', { class: 'titel gs-titel' }); const unt = h('p', { class: 'unterzeile gs-unter' });
  return {
    ober, tit, unt,
    setKopf(o, t, u) {
      if (ober.textContent !== o) ober.textContent = o;
      if (tit.textContent !== t) tit.textContent = t;
      const uu = u ?? ''; if (unt.textContent !== uu) unt.textContent = uu;
      unt.classList.toggle('aus', !uu);
    },
  };
}
/** Fokus-Bildschirm: oben bleibt die 3D-Welt sichtbar, unten Text und Tasten. `zurueck` wird von der Pille gerufen. */
export function fokus(name: string, zurueck: () => void): Geruest {
  const k = kopfTeile();
  const zur = taste('zurueck pille taste gs-zur', [sym('zurueck', 24), h('span', {}, 'Zurück')], zurueck);
  zur.setAttribute('aria-label', 'Zurück');
  const oben = h('div', { class: 'gs-oben' });
  const kopf = h('div', { class: 'gs-kopf' }, k.ober, k.tit, k.unt);
  const inhalt = h('div', { class: 'gs-inhalt' });
  const fuss = h('div', { class: 'gs-fuss' });
  const el = h('div', { class: 'fokus gs gs-fokus gs-' + name, 'data-screen': name }, oben, zur, h('div', { class: 'unten gs-unten ein' }, kopf, inhalt, fuss));
  return { el, zur, kopf, inhalt, fuss, oben, setKopf: k.setKopf };
}
/** Vollbild-Blatt: Kopf (Zurück, Oberzeile, Titel) fest, Inhalt scrollt, Fuß fest. `zurueck` null = keine Zurück-Taste. */
export function blatt(name: string, zurueck: (() => void) | null): Geruest {
  const k = kopfTeile();
  const zur = taste('zurueck taste gs-zurk', [sym('zurueck', 24)], zurueck ?? (() => undefined));
  zur.setAttribute('aria-label', 'Zurück');
  if (!zurueck) zur.classList.add('aus');
  const kopf = h('div', { class: 'gs-bkopf' }, h('div', { class: 'kopf' }, zur, k.ober), k.tit, k.unt);
  const inhalt = h('div', { class: 'liste gs-inhalt gs-liste' });
  const fuss = h('div', { class: 'gs-fuss' });
  const oben = h('div', { class: 'aus' });
  const el = h('div', { class: 'blatt gs gs-blatt ein gs-' + name, 'data-screen': name }, kopf, inhalt, fuss);
  return { el, zur, kopf, inhalt, fuss, oben, setKopf: k.setKopf };
}

export interface Bogen { el: HTMLElement; blatt: HTMLElement; zu(): void }
/** Blatt von unten über einem Schleier. Tipp auf den Schleier schließt (wie Zurück). */
export function bogen(wurzel: HTMLElement, unter: Unter, inhalt: Kind[], beimSchliessen?: () => void): Bogen {
  const bl = h('div', { class: 'gs-bogen ein-unten', role: 'dialog', 'aria-modal': 'true' }, ...inhalt);
  const el = h('div', { class: 'gs-schleier' }, bl);
  let offen = true;
  const zu = (): void => { if (!offen) return; offen = false; ab(); el.remove(); beimSchliessen?.(); };
  const ab = unter.auf(zu);
  tap(el, e => { if (e.target === el) zu(); });
  wurzel.append(el);
  return { el, blatt: bl, zu };
}
/** Rückfrage mit Abbrechen und einer goldenen Bestätigung. Erfüllt sich mit true nur beim Bestätigen. */
export function frage(wurzel: HTMLElement, unter: Unter, o: { titel: string; text: string[]; ja: string; nein?: string }): Promise<boolean> {
  return new Promise(fertig => {
    let antwort = false;
    const b = bogen(wurzel, unter, [
      h('h2', { class: 'abschnitt' }, o.titel),
      ...o.text.map(t => h('p', { class: 'gs-absatz' }, t)),
      h('div', { class: 'gs-paar' },
        neben(o.nein ?? 'Abbrechen', () => b.zu()),
        haupt(o.ja, () => { antwort = true; b.zu(); })),
    ], () => fertig(antwort));
    b.el.classList.add('gs-frage');
  });
}

/** Zahl hochlaufen lassen (Geld 450 ms). `ruhig` = sofort setzen (Weniger Bewegung). Rückgabe bricht ab. */
export function zaehle(el: HTMLElement, von: number, bis: number, ms: number, fmt: (n: number) => string, ruhig = false): () => void {
  if (ruhig || von === bis || ms <= 0) { el.textContent = fmt(bis); return () => undefined; }
  const t0 = performance.now(); let id = 0; let aus = false;
  const schritt = (t: number): void => {
    if (aus) return;
    const k = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(von + (bis - von) * e));
    if (k < 1) id = requestAnimationFrame(schritt);
  };
  el.textContent = fmt(von);
  id = requestAnimationFrame(schritt);
  // Sicherheitsnetz: steht der Bildlauf (Hintergrund), stimmt die Zahl trotzdem.
  const netz = window.setTimeout(() => { if (!aus) el.textContent = fmt(bis); }, ms + 120);
  return () => { aus = true; cancelAnimationFrame(id); window.clearTimeout(netz); el.textContent = fmt(bis); };
}

/** Auswahl aus wenigen Werten als Reihe gleich breiter Tasten (genau eine gewählt). */
export function wahl<T extends string | number>(werte: Array<{ id: T; titel: string }>, aktuell: () => T | null, setze: (v: T) => void | Promise<unknown>, label: string): { el: HTMLElement; zeige(): void } {
  const el = h('div', { class: 'gs-wahl', role: 'group', 'aria-label': label });
  const tasten = werte.map(w => {
    const b = taste('gs-wahlt', [h('span', { class: 'gs-tl' }, w.titel)], () => setze(w.id));
    b.dataset.id = String(w.id); el.append(b); return { b, id: w.id };
  });
  const zeige = (): void => { const a = aktuell(); for (const t of tasten) { const an = t.id === a; t.b.classList.toggle('an', an); t.b.setAttribute('aria-pressed', an ? 'true' : 'false'); } };
  zeige();
  return { el, zeige };
}

/** Schalter (an/aus) als Zeile mit Wort – der Zustand steht immer auch als Text da. */
export function schalter(titel: string, unter: string, wert: () => boolean, setze: (v: boolean) => void | Promise<unknown>): { el: HTMLElement; zeige(): void } {
  const knopf = h('span', { class: 'gs-schalter' }, h('span', { class: 'gs-knopf' }));
  const wort = h('span', { class: 'gs-swort' });
  const el = taste('zeile gs-zeile gs-szeile', [h('span', { class: 'txt' }, h('span', { class: 'zt' }, titel), h('span', { class: 'zu' }, unter)), wort, knopf], () => setze(!wert()));
  el.setAttribute('role', 'switch');
  const zeige = (): void => { const an = wert(); el.classList.toggle('an', an); el.setAttribute('aria-checked', an ? 'true' : 'false'); wort.textContent = an ? 'An' : 'Aus'; };
  zeige();
  return { el, zeige };
}

/** Zustand lesen, ohne zu stolpern, wenn noch kein Spiel läuft (Titelbild). */
export function lies(ctx: ScreenCtx): import('../../domain/types').GameState | null {
  try { return ctx.state() ?? null; } catch { return null; }
}
