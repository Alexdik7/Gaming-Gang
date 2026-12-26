// Update und Offline-Prüfung: Brücke zwischen Seite und Service Worker (tools/sw-vorlage.js).
// Grundsatz: Die Seite entscheidet, wann eine neue Version übernommen wird – erst sichern, dann apply().
// Ohne Service Worker (alter Browser, Entwicklungsmodus, kein sicherer Ursprung) bleibt alles still und das Spiel läuft.

export interface Updater {
  /** meldet den Service Worker an; ohne Unterstützung oder im Entwicklungsmodus passiert nichts */
  register(): Promise<void>;
  /** wahr, sobald eine neue Version fertig geladen wartet */
  ready(): boolean;
  /** ruft fn, sobald eine neue Version wartet (auch sofort, wenn sie schon wartet) */
  onReady(fn: () => void): void;
  /** übernimmt die wartende Version: Befehl an den Worker, Wechsel abwarten, genau einmal neu laden */
  apply(): Promise<void>;
  /** fragt den Server nach einer neuen Version – beim Zurückkehren in den Vordergrund aufrufen */
  check(): Promise<void>;
  /** wahr nur, wenn das komplette Spielpaket geprüft im Cache liegt */
  offlineBereit(): Promise<boolean>;
}

/** Antwort des Workers auf { type: 'pruefen' } */
export interface PruefAntwort { type: 'pruefung'; version: string; vorhanden: number; erwartet: number }

/** Nur was wir vom Worker brauchen – so lässt er sich in Tests nachbauen. */
export interface WorkerWie {
  state: string;
  postMessage(msg: unknown, transfer?: Transferable[]): void;
  addEventListener(typ: 'statechange', fn: () => void): void;
}
export interface RegWie {
  installing: WorkerWie | null;
  waiting: WorkerWie | null;
  active: WorkerWie | null;
  update(): Promise<unknown>;
  addEventListener(typ: 'updatefound', fn: () => void): void;
}
export interface ContainerWie {
  controller: WorkerWie | null;
  register(url: string, opts: { scope: string; updateViaCache: 'none' }): Promise<RegWie>;
  addEventListener(typ: 'controllerchange', fn: () => void): void;
}
/** Leitung für die Antwort auf 'pruefen' (im Browser ein MessageChannel). */
export interface KanalWie {
  port1: { onmessage: ((e: { data: unknown }) => void) | null; close?(): void };
  port2: unknown;
}

export interface UpdateDeps {
  /** navigator.serviceWorker; null = nicht vorhanden */
  container?: ContainerWie | null;
  /** Vite-Entwicklungsmodus: dort nie anmelden (der Worker würde den Entwicklungsserver verdecken) */
  dev?: boolean;
  reload?: () => void;
  kanal?: () => KanalWie;
  /** so lange wartet apply() auf den Wechsel bzw. offlineBereit() auf die Antwort */
  wechselMs?: number;
  pruefMs?: number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (h: unknown) => void;
}

/** Liest die Antwort des Workers streng: alles Unklare gilt als „nicht bereit“. */
export function paketKomplett(antwort: unknown): boolean {
  if (!antwort || typeof antwort !== 'object') return false;
  const a = antwort as Partial<PruefAntwort>;
  return a.type === 'pruefung' && typeof a.erwartet === 'number' && typeof a.vorhanden === 'number'
    && a.erwartet > 0 && a.vorhanden === a.erwartet;
}

function standardContainer(): ContainerWie | null {
  try {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker) return null;
    return navigator.serviceWorker as unknown as ContainerWie;
  } catch { return null; }
}

function imEntwicklungsmodus(): boolean {
  try { return import.meta.env?.DEV === true; } catch { return false; }
}

export function createUpdaterMit(deps: UpdateDeps = {}): Updater {
  const container = deps.container !== undefined ? deps.container : standardContainer();
  const dev = deps.dev !== undefined ? deps.dev : imEntwicklungsmodus();
  const reload = deps.reload ?? (() => { location.reload(); });
  const kanal = deps.kanal ?? (() => new MessageChannel() as unknown as KanalWie);
  const setTimer = deps.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearTimer = deps.clearTimer ?? ((h: unknown) => clearTimeout(h as ReturnType<typeof setTimeout>));
  const wechselMs = deps.wechselMs ?? 8000;
  const pruefMs = deps.pruefMs ?? 30000;

  let reg: RegWie | null = null;
  let anmeldung: Promise<void> | null = null;
  /** ein anderer Reiter hat die neue Version schon aktiviert – diese Seite läuft noch mit altem Code */
  let veraltet = false;
  let neuGeladen = false;
  let wendetAn: Promise<void> | null = null;
  let gemeldet = false;
  const hoerer: Array<() => void> = [];
  const wechselHoerer = new Set<() => void>();

  const wartet = (): boolean => veraltet || !!(reg && reg.waiting && reg.active);

  function melden(): void {
    if (!wartet() || gemeldet) return;
    gemeldet = true;
    for (const fn of hoerer.slice()) { try { fn(); } catch { /* ein Hörer darf die anderen nicht stören */ } }
  }

  function einmalLaden(): void {
    if (neuGeladen) return;
    neuGeladen = true;
    reload();
  }

  function beobachte(w: WorkerWie | null): void {
    if (!w) return;
    w.addEventListener('statechange', () => { if (w.state === 'installed') melden(); });
  }

  return {
    register(): Promise<void> {
      if (anmeldung) return anmeldung;
      if (!container || dev) return (anmeldung = Promise.resolve());
      const hatteKontrolle = !!container.controller;
      anmeldung = (async () => {
        try {
          // Relativ zur Seite: der Worker liegt im Projektordner und gilt nur für ihn.
          const r = await container.register('./sw.js', { scope: './', updateViaCache: 'none' });
          reg = r;
          container.addEventListener('controllerchange', () => {
            if (wechselHoerer.size) { for (const fn of [...wechselHoerer]) fn(); return; }
            // Wechsel ohne unser Zutun: Erstinstallation (nichts tun) oder ein anderer Reiter hat aktualisiert.
            if (hatteKontrolle && !neuGeladen) { veraltet = true; melden(); }
          });
          r.addEventListener('updatefound', () => { gemeldet = false; beobachte(r.installing); });
          beobachte(r.installing);
          melden();
        } catch {
          reg = null; // kein sicherer Ursprung, sw.js fehlt, Speicher gesperrt: ohne Worker weiterspielen
        }
      })();
      return anmeldung;
    },

    ready: wartet,

    onReady(fn): void {
      hoerer.push(fn);
      if (wartet()) { try { fn(); } catch { /* siehe melden */ } }
    },

    apply(): Promise<void> {
      if (neuGeladen) return Promise.resolve();
      if (wendetAn) return wendetAn;
      if (veraltet) { einmalLaden(); return Promise.resolve(); }
      const w = reg?.waiting;
      if (!container || !w || !reg?.active) return Promise.resolve();
      wendetAn = new Promise<void>((fertig) => {
        let zeit: unknown = null;
        const ende = (laden: boolean): void => {
          wechselHoerer.delete(beiWechsel);
          if (zeit !== null) clearTimer(zeit);
          if (laden) einmalLaden(); else wendetAn = null; // ohne Wechsel später noch einmal versuchbar
          fertig();
        };
        const beiWechsel = (): void => ende(true);
        wechselHoerer.add(beiWechsel);
        zeit = setTimer(() => ende(false), wechselMs);
        try { w.postMessage({ type: 'apply' }); } catch { ende(false); }
      });
      return wendetAn;
    },

    async check(): Promise<void> {
      if (!reg) return;
      try { await reg.update(); } catch { /* offline oder Server nicht erreichbar: später wieder */ }
      melden();
    },

    offlineBereit(): Promise<boolean> {
      // Gefragt wird der Worker, der diese Seite bedient – sein Cache ist unser Spielpaket.
      const w = container?.controller ?? reg?.active ?? null;
      if (!w) return Promise.resolve(false);
      return new Promise<boolean>((fertig) => {
        let offen = true;
        let zeit: unknown = null;
        let k: KanalWie;
        const ende = (v: boolean): void => {
          if (!offen) return;
          offen = false;
          if (zeit !== null) clearTimer(zeit);
          try { k.port1.onmessage = null; k.port1.close?.(); } catch { /* egal */ }
          fertig(v);
        };
        try {
          k = kanal();
          k.port1.onmessage = (e) => ende(paketKomplett(e.data));
          zeit = setTimer(() => ende(false), pruefMs);
          w.postMessage({ type: 'pruefen' }, [k.port2 as Transferable]);
        } catch { ende(false); }
      });
    },
  };
}

export function createUpdater(): Updater {
  return createUpdaterMit();
}
