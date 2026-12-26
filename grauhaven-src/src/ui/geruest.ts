/**
 * Gerüst der Oberfläche: hängt HUD, Ebenen (Bildschirme, Handy), Untertitel und Toast in die Wurzel, misst die Bildfläche
 * und verwaltet die Ebenen über den Stapel. Die Tabelle der Bildschirme wird hereingereicht, damit das Gerüst
 * ohne die Bildschirme prüfbar bleibt (src/ui/index.ts reicht die echte Tabelle durch).
 */
import './base.css';
import type { CameraChoice, GameEvent, GameState, IconId, PhoneApp } from '../domain/types';
import type { DialogLine, Marker, ScreenId, UiApi, UiHost } from '../app/contracts';
import type { ScreenCtx, ScreenTable, ScreenView } from './screens/types';
import { h } from './dom';
import { Stapel } from './stapel';
import { createHud, type Hud } from './hud';
import { createDialog, type Dialog } from './dialog';
import { createPhone, type Phone } from './phone/index';
import { type AppId, NPC_NAME, appVon } from './phone/modell';

/* ------------------------------ Bildfläche ------------------------------ */

export interface MassEingabe { standalone: boolean; innerW: number; innerH: number; vvH: number | null; vvScale: number; screenW: number; screenH: number; quer: boolean }

/**
 * Echte Bildfläche in CSS-Pixeln (Muster appSize aus docs/TECHNIK-LEHREN.md): als Web-App vom Home-Bildschirm gelten
 * die Bildschirmmaße nach Ausrichtung, im Browser die sichtbare Höhe (visualViewport, sonst innerHeight).
 */
export function appMass(e: MassEingabe): { w: number; h: number } {
  let w = e.innerW; let hh = e.vvH !== null && e.vvH > 0 && Math.abs(e.vvScale - 1) < 0.01 ? e.vvH : e.innerH;
  if (e.standalone && e.screenW > 0 && e.screenH > 0) {
    const a = Math.max(e.screenW, e.screenH); const b = Math.min(e.screenW, e.screenH);
    w = e.quer ? a : b; hh = e.quer ? b : a;
  }
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(hh)) };
}

function misst(): { w: number; h: number } {
  const nav = navigator as Navigator & { standalone?: boolean };
  const standalone = nav.standalone === true || window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  const o = (window as Window & { orientation?: number }).orientation;
  const quer = typeof o === 'number' ? Math.abs(o) === 90 : window.matchMedia('(orientation: landscape)').matches;
  const vv = window.visualViewport;
  return appMass({ standalone, innerW: window.innerWidth, innerH: window.innerHeight, vvH: vv ? vv.height : null, vvScale: vv ? vv.scale : 1,
    screenW: screen.width, screenH: screen.height, quer });
}

/** Vorsilbe im Ereignis `save`, wenn das Schreiben gescheitert ist (siehe session.ts). */
const SAVE_FEHLER = 'fehler:';
const NACHMESSEN_MS = [0, 100, 350, 800, 1500];

/** Baut die Oberfläche mit der gegebenen Bildschirm-Tabelle. */
export function baueUi(screens: Partial<ScreenTable>): UiApi {
  const stapel = new Stapel();
  let host: UiHost | null = null;
  let wurzel: HTMLElement | null = null;
  let hud: Hud; let dialog: Dialog; let phone: Phone;
  let ebenenEl: HTMLElement;
  let letzter: GameState | null = null;
  let zaehler = 0;
  const offen = new Map<string, ScreenView>();
  const laufend = new Map<ScreenId, Promise<unknown>>();

  /* Aufrufe vor mount() dürfen nicht abstürzen: sie werden gemerkt und beim Einhängen nachgeholt. */
  const vorab: Array<() => void> = [];
  const wenn = (fn: () => void): void => { if (host) fn(); else vorab.push(fn); };

  const zustand = (): GameState | null => {
    try { const s = host?.session().state; if (s) return s; } catch { /* noch keine Sitzung (Startbildschirm) */ }
    return letzter;
  };
  const ton = (n: Parameters<UiHost['sound']>[0]): void => { try { host?.sound(n); } catch { /* Ton ist nie Pflicht */ } };

  const ordne = (): void => {
    const verdeckt = stapel.hudVerdeckt || dialog.kino;
    hud.verdecke(verdeckt);
    dialog.setzeHud(!verdeckt);
    dialog.el.classList.toggle('ueber-ebene', stapel.hudVerdeckt && !dialog.kino);
  };

  const messen = (): void => {
    const m = misst();
    const st = document.documentElement.style;
    st.setProperty('--app-h', m.h + 'px'); st.setProperty('--app-w', m.w + 'px');
    hud.messen();
  };
  let messZeiten: number[] = [];
  const nachmessen = (): void => {
    for (const z of messZeiten) window.clearTimeout(z);
    try { window.scrollTo(0, 0); } catch { /* egal */ }
    messZeiten = NACHMESSEN_MS.map(ms => window.setTimeout(messen, ms));
    messen();
  };

  const toast = (text: string, art?: 'info' | 'warn' | 'gut'): void => wenn(() => hud.toast(text, art));

  function open(screen: ScreenId, arg?: string): Promise<unknown> {
    if (!host) return new Promise(res => vorab.push(() => { void open(screen, arg).then(res); }));
    const schon = laufend.get(screen);
    if (schon) return schon;
    const fn = screens[screen];
    if (!fn) { toast('Dieser Bildschirm ist noch nicht eingebaut.', 'warn'); return Promise.resolve(undefined); }
    const h0 = host;
    const p = new Promise<unknown>(res => {
      const id = `screen:${screen}#${++zaehler}`;
      let ergebnis: unknown; let fertig = false; let eingehaengt = false;
      const ctx: ScreenCtx = {
        host: h0,
        state: () => h0.session().state,
        close(r) { if (fertig) return; ergebnis = r; if (eingehaengt) stapel.entferne(id); else { fertig = true; res(r); } },
        toast, say: (line, sek) => api.say(line, sek), openPhone: app => api.openPhone(app), open,
      };
      let view: ScreenView;
      try { view = fn(ctx, arg); } catch (err) {
        console.error(err);
        if (!fertig) { fertig = true; toast('Dieser Bildschirm lässt sich gerade nicht öffnen.', 'warn'); res(undefined); }
        return;
      }
      if (fertig) { try { view.dispose?.(); } catch { /* egal */ } return; }
      const huelle = h('div', { class: 'ebene', 'data-screen': screen }, view.el);
      ebenenEl.append(huelle);
      offen.set(id, view);
      eingehaengt = true;
      stapel.oeffne({
        id, art: 'fokus', hudBleibt: !!view.keepHud,
        zurueck: () => { try { return view.onBack?.() ?? false; } catch { return false; } },
        schliessbar: () => view.closable !== false,
        setzeZ: z => { huelle.style.zIndex = String(z); },
        schliesse: () => {
          fertig = true; offen.delete(id);
          try { view.dispose?.(); } catch (err) { console.error(err); }
          huelle.remove(); res(ergebnis);
        },
      });
      const s = zustand(); if (s) { try { view.refresh?.(s); } catch (err) { console.error(err); } }
    });
    laufend.set(screen, p);
    void p.finally(() => { if (laufend.get(screen) === p) laufend.delete(screen); });
    return p;
  }

  function oeffneHandy(app?: AppId | PhoneApp): void {
    const s = zustand();
    if (!host || !s || !s.phone.freigeschaltet) return;
    phone.zeige(s, app ? appVon(app as PhoneApp) : undefined);
    stapel.oeffne({
      id: 'handy', art: 'handy',
      zurueck: () => phone.zurueck(),
      setzeZ: z => { phone.el.style.zIndex = String(z); },
      schliesse: () => phone.abbau(),
    });
  }

  const api: UiApi = {
    mount(root, hst) {
      if (host) return;
      wurzel = root; host = hst;
      hud = createHud({
        sound: n => ton(n),
        beiMarke: () => { void open('pause'); },
        beiGeld: () => oeffneHandy('bericht'),
        beiRucksack: () => oeffneHandy('rucksack'),
      });
      dialog = createDialog({
        portrait: id => hst.portrait(id),
        untertitel: () => zustand()?.settings.untertitel ?? true,
        wenigerBewegung: () => zustand()?.settings.wenigerBewegung ?? false,
        sound: n => ton(n),
      }, () => ordne());
      phone = createPhone({
        host: hst, toast: (t, a) => hud.toast(t, a), sound: n => ton(n),
        schliesse: () => { stapel.entferne('handy'); },
        einstellungen: () => { void open('einstellungen'); },
      });
      ebenenEl = h('div', { class: 'ebenen' }, phone.el);
      root.append(hud.el, ebenenEl, dialog.el, hud.toastEl);
      stapel.beiAenderung(ordne);
      ordne();

      window.addEventListener('resize', nachmessen);
      window.addEventListener('orientationchange', nachmessen);
      window.addEventListener('pageshow', nachmessen);
      window.visualViewport?.addEventListener('resize', nachmessen);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') nachmessen(); });
      nachmessen();
      for (const fn of vorab.splice(0)) fn();
    },

    refresh(s) {
      letzter = s;
      if (!host) return;
      wurzel?.classList.toggle('ruhig', s.settings.wenigerBewegung);
      hud.refresh(s);
      if (phone.offen) phone.refresh(s);
      for (const v of offen.values()) { try { v.refresh?.(s); } catch (err) { console.error(err); } }
    },

    on(e: GameEvent) {
      if (!host) return;
      const s = zustand();
      switch (e.t) {
        case 'money': hud.geldBlitz(e.delta >= 0); break;
        case 'message': {
          const m = s?.messages.find(x => x.id === e.msg);
          const sichtbar = phone.offen && phone.lage === 'kontakte:' + e.kontakt;
          if ((!m || m.von !== 'du') && !sichtbar) hud.toast(`Neue Nachricht von ${NPC_NAME[e.kontakt]}`, 'info');
          break;
        }
        case 'contact': hud.toast(`Neuer Kontakt: ${NPC_NAME[e.npc]}`, 'gut'); break;
        case 'phone': if (e.app === 'freigeschaltet') hud.toast('Dein Kiezphone ist bereit.', 'gut'); break;
        case 'photo': dialog.blitz(); break;
        case 'hint': hud.toast(e.text, 'info'); break;
        case 'save': if (e.grund.startsWith(SAVE_FEHLER)) hud.toast('Speichern hat nicht geklappt. Dein letzter Stand bleibt sicher.', 'warn'); break;
        default: break;
      }
      phone.on(e);
      for (const v of offen.values()) { try { v.on?.(e); } catch (err) { console.error(err); } }
    },

    hud: {
      setVisible: (v: boolean) => wenn(() => { hud.setVisible(v); ordne(); }),
      setWaypoint: (w: { text: string; dist: number } | null) => { if (host) hud.setWaypoint(w); },
      setAction: (a: { label: string; icon: IconId } | null) => { if (host) hud.setAction(a); },
      setMarkers: (m: Marker[]) => { if (host) hud.setMarkers(m); },
      setCamera: (c: CameraChoice) => wenn(() => hud.setCamera(c)),
      toast,
      perf: (text: string | null) => { if (host) hud.perf(text); },
      onAction: (fn: () => void) => wenn(() => hud.onAction(fn)),
      setExtra: (l: ReadonlyArray<{ id: string; label: string; icon: IconId }>) => { if (host) hud.setExtra(l); },
      onExtra: (fn: (id: string) => void) => wenn(() => hud.onExtra(fn)),
      onCamera: (fn: () => void) => wenn(() => hud.onCamera(fn)),
      onPhone: (fn: () => void) => wenn(() => hud.onPhone(fn)),
    },

    say(line: DialogLine, sek?: number) { return host ? dialog.say(line, sek) : Promise.resolve(); },
    banner(titel, unterzeile, sek) { return host ? dialog.banner(titel, unterzeile, sek) : Promise.resolve(); },
    cinema(an, onSkip) { if (host) dialog.cinema(an, onSkip); },
    open,
    openPhone(app) { oeffneHandy(app); },
    back() {
      if (!host || !stapel.modal) return false;
      const vorher = stapel.ids().join();
      const r = stapel.zurueck();
      if (r && stapel.ids().join() !== vorher) ton('zurueck');
      return r;
    },
    get modal() { return stapel.modal; },
    closeAll() { if (!host) return; stapel.alleZu(); dialog.ende(); },
  };
  return api;
}
