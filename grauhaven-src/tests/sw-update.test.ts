// Prüft src/app/update.ts mit nachgebautem navigator.serviceWorker.
import { describe, expect, it } from 'vitest';
import { createUpdaterMit, paketKomplett, type ContainerWie, type KanalWie, type RegWie, type WorkerWie } from '../src/app/update';

class WorkerNachbau implements WorkerWie {
  post: unknown[] = [];
  private hoerer: Array<() => void> = [];
  /** was der Worker auf 'pruefen' antwortet; undefined = er schweigt */
  antwort: unknown = undefined;
  constructor(public state: string) {}
  postMessage(msg: unknown, transfer?: Transferable[]): void {
    this.post.push(msg);
    const port = transfer?.[0] as unknown as { senden?: (d: unknown) => void } | undefined;
    if ((msg as { type?: string }).type === 'pruefen' && this.antwort !== undefined) port?.senden?.(this.antwort);
  }
  addEventListener(_typ: 'statechange', fn: () => void): void { this.hoerer.push(fn); }
  setze(state: string): void { this.state = state; this.hoerer.forEach((f) => f()); }
}

function welt(o: { controller?: WorkerNachbau | null; active?: WorkerNachbau | null; waiting?: WorkerNachbau | null; scheitert?: boolean } = {}) {
  const hoerer = { updatefound: [] as Array<() => void>, controllerchange: [] as Array<() => void> };
  const reg = {
    installing: null as WorkerNachbau | null, waiting: o.waiting ?? null, active: o.active ?? null, updates: 0, updateScheitert: false,
    update(): Promise<unknown> { reg.updates++; return reg.updateScheitert ? Promise.reject(new Error('offline')) : Promise.resolve(); },
    addEventListener(_t: 'updatefound', fn: () => void): void { hoerer.updatefound.push(fn); },
  };
  const anmeldungen: Array<{ url: string; opts: { scope: string; updateViaCache: string } }> = [];
  const container = {
    controller: o.controller ?? null as WorkerNachbau | null,
    register(url: string, opts: { scope: string; updateViaCache: 'none' }): Promise<RegWie> {
      anmeldungen.push({ url, opts });
      return o.scheitert ? Promise.reject(new Error('SecurityError')) : Promise.resolve(reg as RegWie);
    },
    addEventListener(_t: 'controllerchange', fn: () => void): void { hoerer.controllerchange.push(fn); },
  };
  const timer: Array<{ fn: () => void; ms: number; aus: boolean }> = [];
  const w = {
    reg, container, anmeldungen, neuGeladen: 0, timer,
    /** eine neue Version wird gefunden und fertig geladen */
    neueVersion(): WorkerNachbau {
      const n = new WorkerNachbau('installing');
      reg.installing = n; hoerer.updatefound.forEach((f) => f());
      reg.installing = null; reg.waiting = n; n.setze('installed');
      return n;
    },
    /** der wartende Worker übernimmt */
    wechsel(): void {
      if (reg.waiting) { reg.active = reg.waiting; reg.waiting = null; container.controller = reg.active; }
      hoerer.controllerchange.forEach((f) => f());
    },
    zeitAbgelaufen(): void { for (const t of timer.splice(0)) if (!t.aus) t.fn(); },
    deps: {
      container: container as ContainerWie, dev: false,
      reload: () => { w.neuGeladen++; },
      kanal: (): KanalWie => { const k: KanalWie = { port1: { onmessage: null }, port2: { senden: (d: unknown) => k.port1.onmessage?.({ data: d }) } }; return k; },
      setTimer: (fn: () => void, ms: number) => { const t = { fn, ms, aus: false }; timer.push(t); return t; },
      clearTimer: (h: unknown) => { (h as { aus: boolean }).aus = true; },
    },
  };
  return w;
}
const komplett = { type: 'pruefung', version: 'v1', vorhanden: 7, erwartet: 7 };

describe('Updater: Anmeldung', () => {
  it('meldet relativ an, mit eigenem Bereich und ohne HTTP-Cache für sw.js', async () => {
    const w = welt();
    const up = createUpdaterMit(w.deps);
    await up.register();
    await up.register();
    expect(w.anmeldungen).toEqual([{ url: './sw.js', opts: { scope: './', updateViaCache: 'none' } }]);
    expect(up.ready()).toBe(false);
  });

  it('bleibt still ohne Service Worker und im Entwicklungsmodus', async () => {
    const ohne = createUpdaterMit({ container: null, dev: false });
    await ohne.register(); await ohne.check(); await ohne.apply();
    expect(ohne.ready()).toBe(false);
    expect(await ohne.offlineBereit()).toBe(false);
    const w = welt();
    const dev = createUpdaterMit({ ...w.deps, dev: true });
    await dev.register();
    expect(w.anmeldungen).toHaveLength(0);
  });

  it('schluckt eine gescheiterte Anmeldung – das Spiel läuft ohne Worker weiter', async () => {
    const w = welt({ scheitert: true });
    const up = createUpdaterMit(w.deps);
    await expect(up.register()).resolves.toBeUndefined();
    expect(up.ready()).toBe(false);
    await expect(up.check()).resolves.toBeUndefined();
  });
});

describe('Updater: neue Version', () => {
  it('Erstinstallation ist kein Update und lädt nie neu', async () => {
    const w = welt();
    const up = createUpdaterMit(w.deps);
    let rufe = 0; up.onReady(() => { rufe++; });
    await up.register();
    w.neueVersion(); // erster Worker: es gibt noch keinen aktiven
    expect(up.ready()).toBe(false);
    w.wechsel(); // clients.claim() nach der ersten Aktivierung
    expect(up.ready()).toBe(false);
    expect(rufe).toBe(0);
    expect(w.neuGeladen).toBe(0);
  });

  it('erkennt einen schon wartenden Worker beim Anmelden', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt, waiting: new WorkerNachbau('installed') });
    const up = createUpdaterMit(w.deps);
    let rufe = 0; up.onReady(() => { rufe++; });
    await up.register();
    expect(up.ready()).toBe(true);
    expect(rufe).toBe(1);
    let spaet = 0; up.onReady(() => { spaet++; });
    expect(spaet).toBe(1);
  });

  it('meldet eine später gefundene Version genau einmal und übernimmt sie nicht von selbst', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    let rufe = 0; up.onReady(() => { rufe++; });
    await up.register();
    expect(up.ready()).toBe(false);
    const neu = w.neueVersion();
    await up.check();
    expect(up.ready()).toBe(true);
    expect(rufe).toBe(1);
    expect(neu.post).toEqual([]);
    expect(w.neuGeladen).toBe(0);
  });

  it('apply schickt den Befehl, wartet auf den Wechsel und lädt genau einmal neu', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    await up.register();
    const neu = w.neueVersion();
    let fertig = false;
    const p = up.apply().then(() => { fertig = true; });
    const p2 = up.apply(); // doppelter Tipp
    await Promise.resolve();
    expect(neu.post).toEqual([{ type: 'apply' }]);
    expect(fertig).toBe(false);
    expect(w.neuGeladen).toBe(0);
    w.wechsel();
    await p; await p2;
    expect(w.neuGeladen).toBe(1);
    w.wechsel(); // weiteres Ereignis
    await up.apply();
    w.zeitAbgelaufen();
    expect(w.neuGeladen).toBe(1);
    expect(neu.post).toHaveLength(1);
  });

  it('apply ohne wartende Version tut nichts', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    await up.register();
    await up.apply();
    expect(alt.post).toEqual([]);
    expect(w.neuGeladen).toBe(0);
  });

  it('bleibt der Wechsel aus, wird nicht neu geladen und ein zweiter Versuch ist möglich', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit({ ...w.deps, wechselMs: 5000 });
    await up.register();
    const neu = w.neueVersion();
    const p = up.apply();
    expect(w.timer[0]?.ms).toBe(5000);
    w.zeitAbgelaufen();
    await p;
    expect(w.neuGeladen).toBe(0);
    const q = up.apply();
    w.wechsel();
    await q;
    expect(neu.post).toHaveLength(2);
    expect(w.neuGeladen).toBe(1);
  });

  it('hat ein anderer Reiter aktualisiert, gilt die Seite als veraltet und apply lädt einmal neu', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    let rufe = 0; up.onReady(() => { rufe++; });
    await up.register();
    w.neueVersion();
    w.wechsel(); // nicht von dieser Seite ausgelöst
    expect(w.neuGeladen).toBe(0);
    expect(up.ready()).toBe(true);
    expect(rufe).toBe(1);
    await up.apply(); await up.apply();
    expect(w.neuGeladen).toBe(1);
  });

  it('check fragt den Server und verträgt fehlendes Netz', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    await up.check(); // vor der Anmeldung: nichts
    expect(w.reg.updates).toBe(0);
    await up.register();
    await up.check();
    w.reg.updateScheitert = true;
    await expect(up.check()).resolves.toBeUndefined();
    expect(w.reg.updates).toBe(2);
  });
});

describe('Updater: Offline-Prüfung', () => {
  it('liest die Antwort streng', () => {
    expect(paketKomplett(komplett)).toBe(true);
    expect(paketKomplett({ ...komplett, vorhanden: 6 })).toBe(false);
    expect(paketKomplett({ ...komplett, vorhanden: 0, erwartet: 0 })).toBe(false);
    expect(paketKomplett({ vorhanden: 7, erwartet: 7 })).toBe(false);
    expect(paketKomplett({ type: 'pruefung', vorhanden: '7', erwartet: '7' })).toBe(false);
    expect(paketKomplett(null)).toBe(false);
    expect(paketKomplett('ok')).toBe(false);
  });

  it('meldet bereit nur bei vollständigem Paket', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    await up.register();
    alt.antwort = komplett;
    expect(await up.offlineBereit()).toBe(true);
    alt.antwort = { ...komplett, vorhanden: 3 };
    expect(await up.offlineBereit()).toBe(false);
    expect(alt.post).toEqual([{ type: 'pruefen' }, { type: 'pruefen' }]);
  });

  it('fragt den Worker, der die Seite bedient – nicht den wartenden', async () => {
    const alt = new WorkerNachbau('activated');
    const w = welt({ controller: alt, active: alt });
    const up = createUpdaterMit(w.deps);
    await up.register();
    const neu = w.neueVersion();
    neu.antwort = komplett;
    alt.antwort = { ...komplett, vorhanden: 1 };
    expect(await up.offlineBereit()).toBe(false);
    expect(neu.post).toEqual([]);
  });

  it('ohne aktiven Worker und ohne Antwort: nicht bereit', async () => {
    const w = welt();
    const up = createUpdaterMit(w.deps);
    await up.register();
    expect(await up.offlineBereit()).toBe(false);
    const alt = new WorkerNachbau('activated');
    const w2 = welt({ controller: alt, active: alt });
    const up2 = createUpdaterMit(w2.deps);
    await up2.register();
    const p = up2.offlineBereit(); // der Worker schweigt
    w2.zeitAbgelaufen();
    expect(await p).toBe(false);
  });
});
