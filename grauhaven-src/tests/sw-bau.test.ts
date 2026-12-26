// Prüft das Bauwerkzeug tools/sw-bau.mjs an einem kleinen Ausgabeordner auf der Platte.
import { afterEach, describe, expect, it } from 'vitest';
import { alsAdresse, baue, fuelleVorlage, gehoertDazu, listeDateien } from '../tools/sw-bau.mjs';
import { entferne, lies, probeOrdner, raeume, schreibe } from '../tools/sw-probe.mjs';

const ordner: string[] = [];
function probe(extra: Record<string, string> = {}): string {
  const d = probeOrdner({
    'index.html': '<!doctype html><title>Probe</title>',
    'assets/index-abc.js': 'console.log(1)',
    'assets/index-abc.js.map': '{}',
    'assets/figuren/kalle.bin': 'bin',
    'icons/icon-192.png': 'png',
    '.nojekyll': '',
    ...extra,
  });
  ordner.push(d);
  return d;
}
afterEach(() => { for (const d of ordner.splice(0)) raeume(d); });

describe('sw-bau: Dateiliste', () => {
  it('nimmt alles außer sw.js, version.json, Karten und Punktdateien', () => {
    expect(gehoertDazu('sw.js')).toBe(false);
    expect(gehoertDazu('version.json')).toBe(false);
    expect(gehoertDazu('assets/a.js.map')).toBe(false);
    expect(gehoertDazu('.nojekyll')).toBe(false);
    expect(gehoertDazu('assets/sw.js')).toBe(true);
    expect(listeDateien(probe())).toEqual(['assets/figuren/kalle.bin', 'assets/index-abc.js', 'icons/icon-192.png', 'index.html']);
  });

  it('schreibt Namen als Adressen', () => {
    expect(alsAdresse('assets/Möwe Kalle.png')).toBe('assets/M%C3%B6we%20Kalle.png');
  });
});

describe('sw-bau: Kennung und Ausgabe', () => {
  it('schreibt sw.js mit Cache-Name und Dateiliste, ohne Platzhalter', () => {
    const d = probe();
    const r = baue(d);
    expect(r.kennung).toMatch(/^[0-9a-f]{12}$/);
    const sw = lies(d, 'sw.js');
    expect(sw).toContain(`const VERSION = "${r.kennung}";`);
    expect(sw).toContain('const FILES = ["assets/figuren/kalle.bin","assets/index-abc.js","icons/icon-192.png","index.html"];');
    expect(sw).not.toContain('__VERSION__');
    expect(sw).not.toContain('__FILES__');
    expect(() => new Function('self', 'caches', 'fetch', sw)).not.toThrow();
    const v = JSON.parse(lies(d, 'version.json')) as { kennung: string; cache: string; dateien: number };
    expect(v).toMatchObject({ kennung: r.kennung, cache: 'grauhaven-' + r.kennung, dateien: 4 });
  });

  it('bleibt gleich beim zweiten Lauf – sw.js und version.json zählen nicht mit', () => {
    const d = probe();
    const a = baue(d);
    const b = baue(d);
    expect(b.kennung).toBe(a.kennung);
    expect(b.dateien).toEqual(a.dateien);
  });

  it('ändert sich mit Inhalt, Namen und neuer Datei', () => {
    const basis = baue(probe()).kennung;
    expect(baue(probe()).kennung).toBe(basis);
    expect(baue(probe({ 'assets/index-abc.js': 'console.log(2)' })).kennung).not.toBe(basis);
    expect(baue(probe({ 'assets/neu.css': 'a{}' })).kennung).not.toBe(basis);
    const umbenannt = probe();
    entferne(umbenannt, 'icons/icon-192.png');
    schreibe(umbenannt, 'icons/icon-193.png', 'png');
    expect(baue(umbenannt).kennung).not.toBe(basis);
  });

  it('bricht ab, wenn index.html oder der Ordner fehlt', () => {
    const d = probe();
    entferne(d, 'index.html');
    expect(() => baue(d)).toThrow(/index\.html/);
    expect(() => baue(d + '/gibt-es-nicht')).toThrow(/Ausgabeordner/);
  });

  it('setzt Dateinamen mit Sonderzeichen wörtlich ein', () => {
    const sw = fuelleVorlage("const VERSION = '__VERSION__';\nconst FILES = __FILES__;", 'k1', ["a$&b.js", "c$'d.js"]);
    expect(sw).toBe('const VERSION = "k1";\nconst FILES = ["a%24%26b.js","c%24\'d.js"];');
    expect(() => fuelleVorlage('ohne Platzhalter', 'k1', [])).toThrow();
  });
});
