// Prüft die echte Service-Worker-Vorlage in einer Nachbau-Umgebung (tests/sw-attrappe.ts).
import { describe, expect, it } from 'vitest';
import { CacheNachbau, ROOT, URSPRUNG, VORLAGE, starte } from './sw-attrappe';

const DATEIEN = ['index.html', 'assets/index-abc123.js', 'assets/index-def456.css', 'icons/icon-192.png', 'manifest.webmanifest'];
const fremd = (): CacheNachbau => { const c = new CacheNachbau(async () => new Response('x')); c.inhalt.set('https://beispiel.test/anderes/spiel.js', new Response('fremd')); return c; };

describe('Service Worker: Installation', () => {
  it('legt alle Dateien im eigenen Versions-Cache ab und umgeht dabei den HTTP-Cache', async () => {
    const u = starte('v1', DATEIEN);
    await u.install();
    const c = u.speicher.get('grauhaven-v1');
    expect(c).toBeDefined();
    expect([...(c as CacheNachbau).inhalt.keys()].sort()).toEqual(DATEIEN.map((f) => ROOT + f).sort());
    expect(u.abrufe).toHaveLength(DATEIEN.length);
    expect(u.abrufe.every((a) => a.cache === 'reload')).toBe(true);
    expect(await u.text(await (c as CacheNachbau).match(ROOT + 'index.html'))).toBe('inhalt:index.html:v1');
  });

  it('übernimmt nie von selbst: kein skipWaiting bei Installation und Aktivierung', async () => {
    const u = starte('v1', DATEIEN);
    await u.install();
    await u.activate();
    expect(u.skipWaiting).toBe(0);
    expect(u.claim).toBe(1);
  });

  it('scheitert ganz, wenn eine Datei fehlt – nichts Halbes im Cache', async () => {
    const u = starte('v1', DATEIEN);
    u.server.delete(ROOT + 'assets/index-def456.css');
    await expect(u.install()).rejects.toThrow();
    expect(u.speicher.get('grauhaven-v1')?.inhalt.size ?? 0).toBe(0);
  });

  it('die Vorlage enthält skipWaiting nur im Nachrichten-Zweig', () => {
    expect(VORLAGE.match(/skipWaiting\(\)/g)).toHaveLength(1);
    expect(VORLAGE).toMatch(/art === 'apply'\) \{ self\.skipWaiting\(\)/);
  });
});

describe('Service Worker: Aktivierung', () => {
  it('löscht nur eigene alte Caches und lässt fremde Spiele stehen', async () => {
    const speicher = new Map<string, CacheNachbau>([
      ['grauhaven-alt', fremd()], ['grauhaven-', fremd()], ['krautkiez-v59', fremd()], ['mythara-v182', fremd()], ['beastforge-v61', fremd()], ['grauhafen-x', fremd()],
    ]);
    const u = starte('v2', DATEIEN, { speicher });
    await u.install();
    await u.activate();
    expect([...speicher.keys()].sort()).toEqual(['beastforge-v61', 'grauhafen-x', 'grauhaven-v2', 'krautkiez-v59', 'mythara-v182']);
    expect(speicher.get('krautkiez-v59')?.inhalt.size).toBe(1);
    expect(speicher.get('grauhaven-v2')?.inhalt.size).toBe(DATEIEN.length);
  });

  it('behält den alten eigenen Cache, solange die neue Version nur wartet', async () => {
    const alt = starte('v1', DATEIEN);
    await alt.install();
    await alt.activate();
    const neu = starte('v2', DATEIEN, { speicher: alt.speicher });
    await neu.install(); // wartet – noch nicht aktiviert
    expect([...alt.speicher.keys()].sort()).toEqual(['grauhaven-v1', 'grauhaven-v2']);
    expect(await alt.text(await alt.hole(ROOT + 'index.html', { mode: 'navigate' }))).toBe('inhalt:index.html:v1');
    await neu.activate();
    expect([...alt.speicher.keys()]).toEqual(['grauhaven-v2']);
  });
});

describe('Service Worker: Abrufe', () => {
  const bereit = async () => { const u = starte('v1', DATEIEN); await u.install(); await u.activate(); u.abrufe.length = 0; return u; };

  it('bedient aus dem Cache, ohne das Netz zu fragen – auch mit Abfrageteil', async () => {
    const u = await bereit();
    u.offline = true;
    expect(await u.text(await u.hole(ROOT + 'assets/index-abc123.js'))).toBe('inhalt:assets/index-abc123.js:v1');
    expect(await u.text(await u.hole(ROOT + 'icons/icon-192.png?v=3'))).toBe('inhalt:icons/icon-192.png:v1');
    expect(u.abrufe).toHaveLength(0);
  });

  it('Navigation ohne Netz liefert index.html aus dem Cache – für jede Adresse im Geltungsbereich', async () => {
    const u = await bereit();
    u.offline = true;
    for (const ziel of [ROOT, ROOT + 'index.html', ROOT + '?quelle=homescreen', ROOT + 'unbekannt/seite']) {
      expect(await u.text(await u.hole(ziel, { mode: 'navigate' }))).toBe('inhalt:index.html:v1');
    }
    expect(u.abrufe).toHaveLength(0);
  });

  it('geleerter Cache: holt aus dem Netz und legt wieder ab', async () => {
    const u = await bereit();
    u.speicher.delete('grauhaven-v1'); // so räumt ein fremder Service Worker auf demselben Ursprung auf
    const a = await u.hole(ROOT + 'assets/index-abc123.js');
    expect(await u.text(a)).toBe('inhalt:assets/index-abc123.js:v1');
    expect(u.abrufe.map((x) => x.url)).toEqual([ROOT + 'assets/index-abc123.js']);
    u.offline = true;
    expect(await u.text(await u.hole(ROOT + 'assets/index-abc123.js'))).toBe('inhalt:assets/index-abc123.js:v1');
    expect(u.abrufe).toHaveLength(1);
  });

  it('geleerter Cache: Navigation holt index.html frisch und legt sie unter index.html ab', async () => {
    const u = await bereit();
    u.speicher.delete('grauhaven-v1');
    expect(await u.text(await u.hole(ROOT + '?quelle=homescreen', { mode: 'navigate' }))).toBe('inhalt:index.html:v1');
    expect(u.abrufe).toEqual([{ url: ROOT + 'index.html', cache: 'reload' }]);
    expect([...(u.speicher.get('grauhaven-v1') as CacheNachbau).inhalt.keys()]).toEqual([ROOT + 'index.html']);
    u.offline = true;
    expect(await u.text(await u.hole(ROOT, { mode: 'navigate' }))).toBe('inhalt:index.html:v1');
  });

  it('geleerter Cache ohne Netz: der Abruf scheitert ehrlich', async () => {
    const u = await bereit();
    u.speicher.delete('grauhaven-v1');
    u.offline = true;
    await expect(u.hole(ROOT, { mode: 'navigate' })).rejects.toThrow();
  });

  it('lässt alles außerhalb des eigenen Bereichs in Ruhe', async () => {
    const u = await bereit();
    expect(await u.hole(URSPRUNG + '/Gaming-Gang/krautkiez/index.html', { mode: 'navigate' })).toBeNull();
    expect(await u.hole(URSPRUNG + '/Gaming-Gang/grauhaven-alt/x.js')).toBeNull();
    expect(await u.hole(URSPRUNG + '/Gaming-Gang/')).toBeNull();
    expect(await u.hole('https://anderswo.test/Gaming-Gang/grauhaven/index.html')).toBeNull();
    expect(await u.hole(ROOT + 'index.html', { method: 'POST' })).toBeNull();
    expect(u.abrufe).toHaveLength(0);
  });

  it('sw.js und version.json kommen immer aus dem Netz', async () => {
    const u = await bereit();
    expect(await u.hole(ROOT + 'sw.js')).toBeNull();
    expect(await u.hole(ROOT + 'version.json?t=123')).toBeNull();
  });

  it('legt nur Dateien des Spielpakets ab – nichts Unbekanntes', async () => {
    const u = await bereit();
    u.server.set(ROOT + 'fremd.json', '{"a":1}');
    expect(await u.text(await u.hole(ROOT + 'fremd.json'))).toBe('{"a":1}');
    expect((await u.hole(ROOT + 'gibt-es-nicht.png'))?.status).toBe(404);
    expect((u.speicher.get('grauhaven-v1') as CacheNachbau).inhalt.size).toBe(DATEIEN.length);
  });
});

describe('Service Worker: Nachrichten', () => {
  it('apply löst skipWaiting aus – genau einmal je Nachricht, als Objekt oder Wort', async () => {
    const u = starte('v1', DATEIEN);
    await u.install();
    await u.nachricht({ type: 'etwas-anderes' });
    await u.nachricht(null);
    expect(u.skipWaiting).toBe(0);
    await u.nachricht({ type: 'apply' });
    expect(u.skipWaiting).toBe(1);
    await u.nachricht('apply');
    expect(u.skipWaiting).toBe(2);
  });

  it('pruefen meldet vorhandene und erwartete Dateien', async () => {
    const u = starte('v1', DATEIEN);
    await u.install();
    expect(await u.nachricht({ type: 'pruefen' })).toEqual([{ type: 'pruefung', version: 'v1', vorhanden: DATEIEN.length, erwartet: DATEIEN.length }]);
  });

  it('pruefen ohne Netz meldet die Lücke ehrlich', async () => {
    const u = starte('v1', DATEIEN);
    await u.install();
    const c = u.speicher.get('grauhaven-v1') as CacheNachbau;
    c.inhalt.delete(ROOT + 'icons/icon-192.png');
    c.inhalt.delete(ROOT + 'index.html');
    u.offline = true;
    expect(await u.nachricht({ type: 'pruefen' })).toEqual([{ type: 'pruefung', version: 'v1', vorhanden: DATEIEN.length - 2, erwartet: DATEIEN.length }]);
  });

  it('pruefen mit Netz lädt Fehlendes nach und meldet dann vollständig', async () => {
    const u = starte('v1', DATEIEN);
    await u.install();
    u.speicher.delete('grauhaven-v1');
    u.abrufe.length = 0;
    expect(await u.nachricht({ type: 'pruefen' })).toEqual([{ type: 'pruefung', version: 'v1', vorhanden: DATEIEN.length, erwartet: DATEIEN.length }]);
    expect(u.abrufe).toHaveLength(DATEIEN.length);
    expect(u.speicher.get('grauhaven-v1')?.inhalt.size).toBe(DATEIEN.length);
  });
});
