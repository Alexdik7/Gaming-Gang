/** Oberfläche Teil 1: Ebenen-Stapel, HUD-Rechnungen, Untertitel-Takt, Symbole, Kiezphone-Ableitungen, Karte. */
import { describe, expect, it } from 'vitest';
import { Stapel, Z, type Ebene } from '../src/ui/stapel';
import { klemme, meter, waehleMarker, zaehlstand, AKTION_SYMBOL, KAMERA_WORT, TOAST_MS } from '../src/ui/hud';
import { lesezeit, sichtbareZeichen, HALTEN_MS } from '../src/ui/dialog';
import { ICON_NAMES, iconSvg } from '../src/ui/icons';
import { appMass } from '../src/ui/geruest';
import {
  albumSicht, appFrei, auftragsKarten, berichtSicht, gespraeche, kacheln, neuesteNachricht, rucksack, rucksackHinweis,
  ungelesen, verlauf, zielSicht, zonenName,
} from '../src/ui/phone/modell';
import { einstieg } from '../src/ui/phone/index';
import { zuLesen } from '../src/ui/phone/apps';
import { AUSSCHNITT, karteSvg, kartenPunkt, routenLaenge } from '../src/ui/phone/karte';
import { topfFotoSvg } from '../src/ui/phone/bilder';
import { beispielZustand } from '../src/ui/phone/beispiel';
import type { Marker } from '../src/app/contracts';

const ebene = (id: string, log: string[], mehr: Partial<Ebene> = {}): Ebene => ({ id, art: 'fokus', schliesse: () => { log.push('zu:' + id); }, ...mehr });
const marker = (id: string, dist: number, mehr: Partial<Marker> = {}): Marker => ({ id, x: 100, y: 300, dist, ziel: false, sichtbar: true, label: id, hinten: false, ...mehr });

describe('Ebenen-Stapel', () => {
  it('ist leer nicht modal und Zurück meldet false', () => {
    const s = new Stapel();
    expect(s.modal).toBe(false);
    expect(s.zurueck()).toBe(false);
    expect(s.oben()).toBeNull();
  });

  it('Zurück schließt genau die oberste Ebene', () => {
    const log: string[] = []; const s = new Stapel();
    s.oeffne(ebene('fensterbank', log)); s.oeffne(ebene('handy', log, { art: 'handy' })); s.oeffne(ebene('einstellungen', log));
    expect(s.modal).toBe(true);
    expect(s.zurueck()).toBe(true);
    expect(log).toEqual(['zu:einstellungen']);
    expect(s.ids()).toEqual(['fensterbank', 'handy']);
    expect(s.zurueck()).toBe(true); expect(s.zurueck()).toBe(true);
    expect(log).toEqual(['zu:einstellungen', 'zu:handy', 'zu:fensterbank']);
    expect(s.modal).toBe(false);
    expect(s.zurueck()).toBe(false);
  });

  it('behandelt Zurück zuerst innerhalb der Ebene (App → Startbildschirm)', () => {
    const log: string[] = []; const s = new Stapel(); let tiefe = 2;
    s.oeffne(ebene('handy', log, { art: 'handy', zurueck: () => { if (tiefe > 0) { tiefe--; return true; } return false; } }));
    expect(s.zurueck()).toBe(true); expect(s.zurueck()).toBe(true);
    expect(s.hat('handy')).toBe(true); expect(log).toEqual([]);
    expect(s.zurueck()).toBe(true);
    expect(s.hat('handy')).toBe(false); expect(log).toEqual(['zu:handy']);
  });

  it('lässt nicht schließbare Ebenen offen, meldet aber „etwas offen“', () => {
    const log: string[] = []; const s = new Stapel();
    s.oeffne(ebene('editor', log, { schliessbar: () => false }));
    expect(s.zurueck()).toBe(true);
    expect(s.hat('editor')).toBe(true); expect(log).toEqual([]);
    expect(s.entferne('editor')).toBe(true);
    expect(log).toEqual(['zu:editor']);
    expect(s.entferne('editor')).toBe(false);
  });

  it('vergibt steigende Höhen, schließt alles von oben nach unten und meldet Änderungen', () => {
    const log: string[] = []; const s = new Stapel(); const z: Record<string, number> = {}; let n = 0;
    s.beiAenderung(() => { n++; });
    s.oeffne(ebene('a', log, { setzeZ: v => { z.a = v; } })); s.oeffne(ebene('b', log, { setzeZ: v => { z.b = v; } }));
    expect(z.a).toBe(Z.ebenen); expect(z.b).toBe(Z.ebenen + 1);
    expect(Z.hud).toBeLessThan(Z.ebenen); expect(Z.ebenen + 30).toBeLessThan(Z.dialog); expect(Z.dialog).toBeLessThan(Z.toast);
    s.alleZu();
    expect(log).toEqual(['zu:b', 'zu:a']); expect(s.modal).toBe(false); expect(n).toBe(3);
  });

  it('öffnet eine Ebene mit gleicher Kennung neu statt doppelt und kennt hudBleibt', () => {
    const log: string[] = []; const s = new Stapel();
    s.oeffne(ebene('handy', log)); s.oeffne(ebene('x', log, { hudBleibt: true })); s.oeffne(ebene('handy', log));
    expect(s.ids()).toEqual(['x', 'handy']); expect(log).toEqual(['zu:handy']);
    expect(s.hudVerdeckt).toBe(true);
    s.entferne('handy');
    expect(s.modal).toBe(true); expect(s.hudVerdeckt).toBe(false);
  });
});

describe('HUD-Rechnungen', () => {
  it('zeigt Entfernungen in ganzen Metern', () => {
    expect(meter(6.4)).toBe('6 m'); expect(meter(6.5)).toBe('7 m'); expect(meter(-2)).toBe('0 m'); expect(meter(NaN)).toBe('0 m');
  });

  it('zählt das Geld von 80 € auf 93 € hoch, ohne über das Ziel zu laufen', () => {
    expect(zaehlstand(8000, 9300, 0)).toBe(8000); expect(zaehlstand(8000, 9300, 1)).toBe(9300);
    let vorher = 8000;
    for (let t = 0.05; t < 1; t += 0.05) { const v = zaehlstand(8000, 9300, t); expect(v).toBeGreaterThanOrEqual(vorher); expect(v).toBeLessThanOrEqual(9300); expect(v % 100).toBe(0); vorher = v; }
    expect(zaehlstand(8500, 7700, 0.5)).toBeLessThan(8500); expect(zaehlstand(8500, 7700, 0.5)).toBeGreaterThanOrEqual(7700);
    expect(zaehlstand(8000, 8050, 1)).toBe(8050);
  });

  it('zeigt höchstens drei Markierungen, das Missionsziel immer', () => {
    const alle = [marker('a', 3), marker('b', 9), marker('c', 5), marker('d', 1), marker('ziel', 40, { ziel: true, hinten: true, sichtbar: false })];
    const w = waehleMarker(alle, 3);
    expect(w.map(m => m.id)).toEqual(['ziel', 'd', 'a']);
    expect(waehleMarker([marker('h', 2, { hinten: true }), marker('u', 2, { sichtbar: false })], 3)).toEqual([]);
  });

  it('klemmt Markierungen außerhalb und hinter der Kamera an den Rand', () => {
    const f = { l: 30, o: 150, r: 360, u: 700 };
    expect(klemme(200, 400, false, f)).toMatchObject({ x: 200, y: 400, rand: false });
    const rechts = klemme(900, 425, false, f);
    expect(rechts.rand).toBe(true); expect(rechts.x).toBeCloseTo(360); expect(rechts.y).toBeCloseTo(425); expect(Math.cos(rechts.winkel)).toBeCloseTo(1);
    const oben = klemme(195, -500, false, f);
    expect(oben.y).toBeCloseTo(150); expect(Math.sin(oben.winkel)).toBeCloseTo(-1);
    // hinter der Kamera: der Punkt ist gespiegelt, die Markierung sitzt auf der Gegenseite am Rand
    const hinten = klemme(300, 425, true, f);
    expect(hinten.rand).toBe(true); expect(hinten.x).toBeCloseTo(30);
    const mitte = klemme(195, 425, true, f);
    expect(mitte.rand).toBe(true); expect(mitte.y).toBeCloseTo(700);
  });

  it('kennt für jedes Ziel-Symbol der Simulation eine Zeichnung und beide Kamera-Wörter', () => {
    for (const name of Object.values(AKTION_SYMBOL)) expect(ICON_NAMES).toContain(name);
    expect(KAMERA_WORT).toEqual({ ich: 'Ich', schulter: 'Schulter' });
    expect(TOAST_MS).toBe(2600);
  });
});

describe('Untertitel und Szenentaste', () => {
  it('Lesezeit: mindestens 1,6 s, sonst 0,055 s je Zeichen', () => {
    expect(lesezeit('Achtzig Euro.')).toBe(1.6);
    const lang = 'Du bringst das Brot, ich die Pizza. Wer hat die Möwe eingeladen?';
    expect(lesezeit(lang)).toBeCloseTo(lang.length * 0.055, 5);
    expect(lesezeit(lang)).toBeGreaterThan(3);
  });
  it('blendet Zeichen schnell und nie über das Ende hinaus ein; Überspringen braucht 0,6 s', () => {
    expect(sichtbareZeichen(0, 40)).toBe(0); expect(sichtbareZeichen(100, 40)).toBe(9); expect(sichtbareZeichen(5000, 40)).toBe(40);
    expect(HALTEN_MS).toBe(600);
  });
});

describe('Symbole', () => {
  it('zeichnet alle 47 Namen im 24er-Raster mit Strich 2,5 und ohne Fremdzeichen', () => {
    expect(ICON_NAMES.length).toBe(47);
    for (const n of ICON_NAMES) {
      const svg = iconSvg(n);
      expect(svg).toContain('viewBox="0 0 24 24"'); expect(svg).toContain('stroke-width="2.5"');
      expect(svg.length).toBeGreaterThan(150);
      expect(/<text|<image|href=|[\u{1F000}-\u{1FFFF}]/u.test(svg)).toBe(false);
    }
    expect(new Set(ICON_NAMES.map(n => iconSvg(n))).size).toBe(47);
  });
  it('hält alle Koordinaten der Strichsymbole im Raster', () => {
    for (const n of ICON_NAMES) {
      if (n === 'kalle') continue;
      const d = [...iconSvg(n).matchAll(/ d="([^"]+)"/g)].map(m => m[1]).join(' ');
      const erste = [...d.matchAll(/M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/g)];
      for (const m of erste) { expect(Number(m[1])).toBeGreaterThanOrEqual(1.5); expect(Number(m[1])).toBeLessThanOrEqual(22.5); expect(Number(m[2])).toBeGreaterThanOrEqual(1.5); expect(Number(m[2])).toBeLessThanOrEqual(22.5); }
    }
  });
});

describe('Bildfläche', () => {
  const basis = { standalone: false, innerW: 390, innerH: 844, vvH: null, vvScale: 1, screenW: 390, screenH: 844, quer: false };
  it('nimmt im Browser die sichtbare Höhe', () => {
    expect(appMass(basis)).toEqual({ w: 390, h: 844 });
    expect(appMass({ ...basis, innerH: 800, vvH: 664.4 })).toEqual({ w: 390, h: 664 });
    // vergrößerte Ansicht: visualViewport taugt nicht, innerHeight gilt
    expect(appMass({ ...basis, vvH: 400, vvScale: 2 })).toEqual({ w: 390, h: 844 });
  });
  it('nimmt als Web-App die Bildschirmmaße nach Ausrichtung, auch wenn innerHeight zu klein gemeldet wird', () => {
    expect(appMass({ ...basis, standalone: true, innerH: 797 })).toEqual({ w: 390, h: 844 });
    expect(appMass({ ...basis, standalone: true, quer: true, innerW: 390, innerH: 797 })).toEqual({ w: 844, h: 390 });
  });
});

describe('Kiezphone', () => {
  it('zeigt früh genau vier Kacheln und spät alle acht in fester Reihenfolge', () => {
    const frueh = beispielZustand('frueh'); const spaet = beispielZustand('spaet');
    expect(kacheln(frueh).map(k => k.id)).toEqual(['ziele', 'rucksack', 'bericht', 'einstellungen']);
    expect(kacheln(spaet).map(k => k.id)).toEqual(['auftraege', 'ziele', 'rucksack', 'kontakte', 'album', 'bericht', 'karte', 'einstellungen']);
    expect(appFrei(beispielZustand('ankunft'), 'bericht')).toBe(false);
  });

  it('setzt Punkte: ungelesene Nachricht, offene Anfrage, frisch freigeschaltete App', () => {
    const s = beispielZustand('spaet');
    const k = kacheln(s, new Set(['album'] as const));
    const punkt = (id: string): boolean => k.find(x => x.id === id)!.punkt;
    expect(punkt('kontakte')).toBe(true); expect(punkt('auftraege')).toBe(true); expect(punkt('album')).toBe(true); expect(punkt('ziele')).toBe(false);
    const f = kacheln(beispielZustand('fertig'));
    expect(f.some(x => x.punkt)).toBe(false);
  });

  it('ordnet Gespräche nach der neuesten Nachricht und zählt Ungelesenes', () => {
    const s = beispielZustand('spaet');
    const g = gespraeche(s);
    expect(g.map(x => x.id)).toEqual(['benno', 'mo', 'paula']);
    expect(g[0]).toMatchObject({ name: 'Benno', letzte: 'Bin hinten im Hof. Komm durch!', zeit: '19:40', ungelesen: 1 });
    expect(g[2].ungelesen).toBe(0);
    expect(ungelesen(s).map(m => m.id)).toEqual(['msg:benno:1']);
    expect(neuesteNachricht(s)?.id).toBe('msg:benno:1');
    expect(verlauf(s, 'paula').map(m => m.von)).toEqual(['du', 'paula']);
    // eigene Nachrichten zählen nie als ungelesen
    s.messages.push({ id: 'msg:du:x', von: 'du', kontakt: 'mo', text: 'Danke!', day: 1, minute: 1190, gelesen: false });
    expect(ungelesen(s, 'mo')).toEqual([]);
    expect(gespraeche(s)[0]).toMatchObject({ id: 'mo', letzte: 'Du: Danke!' });
  });

  it('meldet beim Öffnen nur die Nachrichten der offenen Ansicht als gelesen', () => {
    const s = beispielZustand('spaet');
    expect(zuLesen({ app: 'start' }, s)).toEqual([]);
    expect(zuLesen({ app: 'kontakte' }, s)).toEqual([]);
    expect(zuLesen({ app: 'kontakte', kontakt: 'mo' }, s)).toEqual([]);
    expect(zuLesen({ app: 'kontakte', kontakt: 'benno' }, s)).toEqual(['msg:benno:1']);
    expect(zuLesen({ app: 'auftraege' }, s)).toEqual(['msg:benno:1']);
  });

  it('baut Bennos Anfrage als Karte mit festem Preis und nach der Übergabe mit Quittung', () => {
    const k = auftragsKarten(beispielZustand('spaet'))[0];
    expect(k).toMatchObject({ wer: 'Benno', was: '1 × Muster 001', wo: 'Innenhof', preis: 1300, statusWort: 'Offen', annehmbar: true, quittung: null });
    expect(k.nachricht?.id).toBe('msg:benno:1');
    const e = auftragsKarten(beispielZustand('fertig'))[0];
    expect(e).toMatchObject({ statusWort: 'Erledigt', annehmbar: false });
    expect(e.quittung).toMatchObject({ id: 'rcpt:order:benno-001', cent: 1300 });
    expect(zonenName('hof')).toBe('Innenhof'); expect(zonenName('unbekannt')).toBe('unbekannt');
  });

  it('hakt die Schritte der aktuellen Mission ab und zählt erledigte Missionen', () => {
    const f = zielSicht(beispielZustand('frueh'));
    expect(f.zaehler).toBe('00 VON 10');
    expect(f.aktuell?.titel).toBe('Ankunft');
    expect(f.aktuell?.schritte.map(x => [x.id, x.erledigt, x.aktiv])).toEqual([
      ['m01.bahn', true, false], ['m01.haustuer', true, false], ['m01.brief', true, false], ['m01.dach', false, true]]);
    const s = zielSicht(beispielZustand('spaet'));
    expect(s.zaehler).toBe('05 VON 10'); expect(s.aktuell?.id).toBe('M06'); expect(s.erledigt[0]).toEqual({ id: 'M05', titel: 'Das erste Glöckchen' });
    const m4 = beispielZustand('spaet'); m4.mission.step = 'm04.toepfe'; m4.pots[2].fotografiert = false;
    expect(zielSicht(m4).aktuell?.schritte[0]).toMatchObject({ aktiv: true, zusatz: '2/3' });
    const e = zielSicht(beispielZustand('fertig'));
    expect(e.frei).toBe(true); expect(e.aktuell).toBeNull(); expect(e.erledigt.length).toBe(6);
  });

  it('zeigt Rucksack, Kurzanzeige, Bericht und Album aus dem Zustand', () => {
    const s = beispielZustand('spaet');
    expect(rucksack(s).map(x => [x.id, x.anzahl])).toEqual([['muster001', 1], ['schluessel', 1], ['brief', 1]]);
    expect(rucksackHinweis(s)).toMatchObject({ id: 'muster001', anzahl: 1 });
    expect(rucksackHinweis(beispielZustand('fertig'))).toBeNull();
    expect(rucksackHinweis(beispielZustand('frueh'))?.id).toBe('schluessel');
    const b = berichtSicht(beispielZustand('fertig'));
    expect(b).toMatchObject({ start: 8000, einnahmen: 1300, ausgaben: 0, stand: 9300 });
    expect(b.quittungen.map(q => q.id)).toEqual(['rcpt:order:benno-001', 'rcpt:m01:umschlag']);
    expect(b.start + b.einnahmen - b.ausgaben).toBe(b.stand);
    const a = albumSicht(s);
    expect(a.fotos.map(f => f.zeichen)).toEqual([3, 1, 2]); expect(a.flora.map(f => f.titel)).toEqual(['Kiez Kush']);
    expect((topfFotoSvg(3).match(/height="30"/g) ?? []).length).toBe(3);
  });

  it('springt nur in freigeschaltete Apps, sonst auf den Startbildschirm', () => {
    const frueh = beispielZustand('frueh'); const spaet = beispielZustand('spaet');
    expect(einstieg(frueh)).toEqual([{ app: 'start' }]);
    expect(einstieg(frueh, 'auftraege')).toEqual([{ app: 'start' }]);
    expect(einstieg(spaet, 'auftraege')).toEqual([{ app: 'start' }, { app: 'auftraege' }]);
    expect(einstieg(spaet, 'chat')).toEqual([{ app: 'start' }, { app: 'kontakte' }]);
    expect(einstieg(spaet, 'einstellungen')).toEqual([{ app: 'start' }]);
    expect(einstieg(frueh, 'bericht')).toEqual([{ app: 'start' }, { app: 'bericht' }]);
  });
});

describe('Karte', () => {
  const du = { x: 4, y: 0, z: 2.5 }; const ziel = { x: 4.5, y: 0, z: -16 };
  const route = [{ x: -1.5, y: 0, z: 2 }, { x: -1.5, y: 0, z: -13.5 }, ziel];
  it('beschriftet den Block und zeichnet Standort, Ziel und gestrichelte Route', () => {
    const svg = karteSvg({ du, ziel, route });
    for (const wort of ['Kiezstraße', 'Eck 24', 'Seitengasse', 'Innenhof', 'Werkstatt']) expect(svg).toContain('>' + wort + '<');
    expect(svg).toContain('class="k-route"'); expect(svg).toContain('class="k-ziel"'); expect(svg).toContain('class="k-du"');
    const ohne = karteSvg({ du, ziel: null, route: [] });
    expect(ohne).not.toContain('class="k-route"'); expect(ohne).not.toContain('class="k-ziel"'); expect(ohne).toContain('class="k-du"');
  });
  it('rechnet Weltpunkte in den Ausschnitt um und misst die Route', () => {
    const ecke = kartenPunkt({ x: AUSSCHNITT.x0, y: 0, z: AUSSCHNITT.z0 });
    expect(ecke.x).toBeCloseTo(6); expect(ecke.y).toBeCloseTo(6);
    const weit = kartenPunkt({ x: 500, y: 0, z: 500 });
    expect(weit.x).toBeCloseTo((AUSSCHNITT.x1 - AUSSCHNITT.x0) * 10 - 6); expect(weit.y).toBeCloseTo((AUSSCHNITT.z1 - AUSSCHNITT.z0) * 10 - 6);
    expect(routenLaenge(du, route)).toBeCloseTo(Math.hypot(5.5, 0.5) + 15.5 + Math.hypot(6, 2.5), 5);
    expect(routenLaenge(du, [])).toBe(0);
  });
});
