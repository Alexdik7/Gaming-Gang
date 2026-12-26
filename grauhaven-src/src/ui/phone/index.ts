/**
 * Kiezphone: Geräterahmen, Statuszeile, Verlauf der Ansichten (Start → App → Gespräch) und das billige Auffrischen.
 * Der Rahmen fährt von unten ein; im Querformat steht das Gerät hochkant rechts. Das Handy deckt die Welt ganz ab,
 * darum fängt die ganze Fläche Eingaben ab (kein Durchtippen).
 */
import '../phone.css';
import type { CmdResult, CommandBody, GameEvent, GameState, NpcId, PhoneApp } from '../../domain/types';
import type { SoundId, UiHost } from '../../app/contracts';
import { h } from '../dom';
import { type AppId, NPC_NAME, appFrei, appVon, tagText, zeit } from './modell';
import { type AppCtx, type Sicht, ansicht, sichtSchluessel, zuLesen } from './apps';

export interface PhoneDeps {
  host: UiHost;
  toast(text: string, art?: 'info' | 'warn' | 'gut'): void;
  /** das Gerüst nimmt die Handy-Ebene vom Stapel */
  schliesse(): void;
  /** Bildschirm „Einstellungen“ über dem Handy öffnen */
  einstellungen(): void;
  sound(name: SoundId): void;
}

export interface Phone {
  el: HTMLElement;
  /** Handy aufbauen und zeigen. app = gleich in diese App springen (nur wenn freigeschaltet). */
  zeige(s: GameState, app?: AppId): void;
  /** Zurück: Gespräch → App → Startbildschirm. false = schon auf dem Startbildschirm (Handy darf zugehen). */
  zurueck(): boolean;
  refresh(s: GameState): void;
  on(e: GameEvent): void;
  /** vom Stapel gerufen: Handy fährt weg */
  abbau(): void;
  readonly offen: boolean;
  /** aktuelle Lage, z. B. 'start', 'kontakte:mo' */
  readonly lage: string;
}

/** Einstiegspfad für eine gewünschte App: gesperrte oder unbekannte Apps führen zum Startbildschirm. */
export function einstieg(s: GameState, app?: AppId | PhoneApp): Sicht[] {
  const pfad: Sicht[] = [{ app: 'start' }];
  if (!app) return pfad;
  const id = appVon(app as PhoneApp);
  if (id === 'einstellungen' || !appFrei(s, id)) return pfad;
  pfad.push({ app: id });
  return pfad;
}

export function createPhone(deps: PhoneDeps): Phone {
  const statZeit = h('span', { class: 'h-stat-zeit' });
  const statTag = h('span', { class: 'h-stat-tag' });
  const status = h('div', { class: 'handy-status' }, statZeit, h('span', { class: 'h-stat-hoerer' }), statTag);
  const inhalt = h('div', { class: 'handy-inhalt' });
  const geraet = h('div', { class: 'handy-geraet', role: 'dialog', 'aria-label': 'Kiezphone' }, status, inhalt, h('div', { class: 'handy-griff' }));
  const el = h('div', { class: 'handy aus' }, geraet);

  let offen = false; let zustand: GameState | null = null;
  let pfad: Sicht[] = [{ app: 'start' }];
  let sig = ''; let gezeigt = ''; let zeitText = ''; let tagWort = '';
  const neu = new Set<AppId>();
  const rollen = new Map<string, number>();
  const unterwegs = new Set<string>();
  const bilder = new Map<string, Promise<string>>();
  let wegZeit = 0;

  /* Antippen des Schleiers neben dem Gerät schließt das Handy (nur wenn der Finger dort auch aufgesetzt hat). */
  let schleierId = -1;
  el.addEventListener('pointerdown', e => { e.stopPropagation(); schleierId = e.target === el ? e.pointerId : -1; });
  el.addEventListener('pointerup', e => {
    e.stopPropagation();
    if (e.target === el && e.pointerId === schleierId) { deps.sound('zurueck'); deps.schliesse(); }
    schleierId = -1;
  });
  el.addEventListener('click', e => e.stopPropagation());

  const oben = (): Sicht => pfad[pfad.length - 1];
  const merkeRollen = (): void => {
    const l = inhalt.querySelector('.liste');
    if (l && gezeigt) rollen.set(gezeigt, l.scrollTop);
  };

  const portraet = (id: NpcId | 'du', px: number): HTMLElement => {
    const name = NPC_NAME[id];
    const p = h('span', { class: 'h-portraet', style: `width:${px}px;height:${px}px;font-size:${Math.round(px * 0.42)}px`, 'aria-hidden': 'true' }, name.charAt(0));
    let v = bilder.get(id);
    if (!v) { try { v = deps.host.portrait(id); } catch { v = Promise.resolve(''); } bilder.set(id, v); }
    v.then(url => { if (url) p.replaceChildren(h('img', { src: url, alt: '' })); }).catch(() => { /* Anfangsbuchstabe bleibt */ });
    return p;
  };

  const sende = async (body: CommandBody, taste?: HTMLElement): Promise<CmdResult | null> => {
    if (taste) { if (taste.hasAttribute('disabled')) return null; taste.setAttribute('disabled', ''); taste.classList.add('gesperrt'); }
    try {
      const r = await deps.host.session().send(body);
      if (!r.ok) { deps.sound('fehler'); deps.toast(r.hint || 'Das geht gerade nicht.', 'warn'); }
      return r;
    } catch {
      deps.sound('fehler'); deps.toast('Das hat nicht geklappt. Versuch es gleich noch einmal.', 'warn');
      return null;
    } finally {
      if (taste && taste.isConnected) { taste.removeAttribute('disabled'); taste.classList.remove('gesperrt'); }
      if (zustand && offen) zeichne(false);
    }
  };

  /** Ungelesene Nachrichten der offenen Ansicht als gelesen melden – jede höchstens einmal zugleich. */
  const melde = (s: GameState): void => {
    for (const id of zuLesen(oben(), s)) {
      if (unterwegs.has(id)) continue;
      unterwegs.add(id);
      let p: Promise<CmdResult>;
      try { p = deps.host.session().send({ t: 'ReadMessage', msg: id }); } catch { unterwegs.delete(id); continue; }
      p.then(r => { if (!r.ok && !r.repeated && r.reason !== 'schon_erledigt' && r.hint) deps.toast(r.hint, 'warn'); })
        .catch(() => { /* beim nächsten Öffnen erneut */ })
        .finally(() => { window.setTimeout(() => unterwegs.delete(id), 1500); });
    }
  };

  const ctx: AppCtx = {
    host: deps.host, neu,
    gehe(s) { deps.sound('tipp'); merkeRollen(); pfad.push(s); zeichne(true); },
    zurueck() { deps.sound('zurueck'); if (!api.zurueck()) deps.schliesse(); },
    schliesse() { deps.sound('tipp'); deps.schliesse(); },
    oeffneApp(id) {
      neu.delete(id);
      if (id === 'einstellungen') { deps.sound('tipp'); deps.einstellungen(); return; }
      this.gehe({ app: id });
    },
    sende, portraet,
  };

  function statuszeile(s: GameState): void {
    const z = zeit(s.clock.minute); const t = tagText(s.clock.day);
    if (z !== zeitText) { zeitText = z; statZeit.textContent = z; }
    if (t !== tagWort) { tagWort = t; statTag.textContent = t; }
  }

  /** frisch = Ansicht gewechselt (mit Einblenden), sonst nur bei geänderter Signatur neu bauen. */
  function zeichne(frisch: boolean): void {
    const s = zustand; if (!s) return;
    // Eine Ansicht, deren App nicht (mehr) frei ist, fällt auf den Startbildschirm zurück
    while (pfad.length > 1) { const o = oben(); if (o.app !== 'start' && !appFrei(s, o.app)) pfad.pop(); else break; }
    const sicht = oben(); const key = sichtSchluessel(sicht);
    const a = ansicht(sicht, s, ctx);
    const neueSig = key + '|' + a.sig;
    statuszeile(s);
    if (!frisch && neueSig === sig) return;
    const gleich = key === gezeigt;
    const alt = inhalt.querySelector('.liste');
    const warUnten = !!alt && alt.scrollTop + alt.clientHeight >= alt.scrollHeight - 24;
    const altRollen = gleich && alt ? alt.scrollTop : (rollen.get(key) ?? 0);
    sig = neueSig; gezeigt = key;
    const seite = a.baue();
    if (!gleich || frisch) seite.classList.add('ein');
    inhalt.replaceChildren(seite);
    const l = inhalt.querySelector('.liste');
    if (l) l.scrollTop = a.ansEnde && (!gleich || warUnten) ? l.scrollHeight : altRollen;
    melde(s);
  }

  const api: Phone = {
    el,
    zeige(s, app) {
      window.clearTimeout(wegZeit);
      zustand = s; offen = true; pfad = einstieg(s, app); sig = ''; gezeigt = ''; rollen.clear();
      if (pfad.length > 1) neu.delete(oben().app as AppId);
      el.classList.remove('aus', 'zu');
      geraet.classList.remove('ein-unten'); void geraet.offsetWidth; geraet.classList.add('ein-unten');
      zeichne(true);
    },
    zurueck() {
      if (pfad.length <= 1) return false;
      merkeRollen(); pfad.pop(); zeichne(true);
      return true;
    },
    refresh(s) { zustand = s; if (offen) zeichne(false); },
    on(e) {
      // neue App: Punkt an der Kachel, bis sie einmal geöffnet wurde
      if (e.t === 'phone' && e.app !== 'freigeschaltet') { const id = appVon(e.app); if (!(offen && oben().app === id)) neu.add(id); }
      if (e.t === 'album' && !(offen && oben().app === 'album')) neu.add('album');
    },
    abbau() {
      if (!offen) return;
      offen = false; el.classList.add('zu');
      window.clearTimeout(wegZeit);
      wegZeit = window.setTimeout(() => { el.classList.add('aus'); el.classList.remove('zu'); inhalt.replaceChildren(); sig = ''; gezeigt = ''; }, 200);
    },
    get offen() { return offen; },
    get lage() { return sichtSchluessel(oben()); },
  };
  return api;
}
