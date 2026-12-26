import { beforeEach, describe, expect, it } from 'vitest';
import type { SoundId } from '../src/app/contracts';
import { createAudio, createAudioMit } from '../src/audio/index';
import { KLAENGE } from '../src/audio/klaenge';
import { BUS_PEGEL, UEBERGANG } from '../src/audio/noten';
import { Attrappe, Begrenzer, Oszillator, PufferQuelle, Schwenk, Verstaerker, type Knoten } from './audio-attrappe';

const ALLE: SoundId[] = [
  'tipp', 'zurueck', 'bestaetigt', 'fehler', 'geld', 'nachricht', 'kamera', 'papier', 'tuer', 'tuerglocke', 'schluessel', 'fenster',
  'schritt', 'bahn_kommt', 'bahn_bremse', 'hafenhorn', 'moewe', 'fluegel', 'klingel', 'falten', 'abschluss', 'pflanze', 'kasse',
];

function werk(variante: (n: number) => number = () => 1) {
  let ctx: Attrappe | null = null;
  const audio = createAudioMit({ neuerContext: () => (ctx = new Attrappe()) as unknown as AudioContext, variante });
  return { audio, ctx: () => ctx as Attrappe };
}

/** Summen in der Reihenfolge des Aufbaus: musik, stimmen, umgebung (alle hängen am Gesamtregler vor dem Begrenzer). */
function summen(c: Attrappe): { musik: Verstaerker; stimmen: Verstaerker; umgebung: Verstaerker; gesamt: Verstaerker } {
  const grenze = c.von(Begrenzer)[0] as Begrenzer;
  const gesamt = c.von(Verstaerker).find((g) => g.ziele.includes(grenze)) as Verstaerker;
  const [musik, stimmen, umgebung] = c.von(Verstaerker).filter((g) => g.ziele.includes(gesamt)) as [Verstaerker, Verstaerker, Verstaerker];
  return { musik, stimmen, umgebung, gesamt };
}

beforeEach(() => { Attrappe.gebaut = 0; });

describe('Freischalten', () => {
  it('vor der ersten Geste gibt es keinen AudioContext und keinen Ton', () => {
    const w = werk();
    w.audio.play('tipp');
    w.audio.step('holz', false);
    w.audio.motif('hafen');
    w.audio.ambience({ weather: 'regen', innen: false, zone: 'strasse', nacht: false });
    w.audio.setVolume('musik', 0.3);
    w.audio.suspend(true);
    w.audio.suspend(false);
    expect(Attrappe.gebaut).toBe(0);
  });
  it('unlock legt genau einen Context an, weckt ihn und spielt den stummen Puffer für iOS', () => {
    const w = werk();
    w.audio.unlock();
    w.audio.unlock();
    expect(Attrappe.gebaut).toBe(1);
    const c = w.ctx();
    expect(c.state).toBe('running');
    const stumm = c.von(PufferQuelle).filter((q) => q.buffer?.length === 1);
    expect(stumm.length).toBe(1);
    expect(stumm[0]?.startT).toBe(0);
    expect(c.klingende().length).toBe(0);
  });
  it('weckt einen unterbrochenen Context bei der nächsten Geste wieder (Anruf, Siri)', () => {
    const w = werk();
    w.audio.unlock();
    w.ctx().state = 'interrupted';
    w.ctx().aufrufe.length = 0;
    w.audio.unlock();
    expect(w.ctx().aufrufe).toEqual(['resume']);
  });
  it('ohne WebAudio bleibt alles still und fehlerfrei', () => {
    let versuche = 0;
    const audio = createAudioMit({ neuerContext: () => { versuche++; return null; } });
    expect(() => {
      audio.unlock(); audio.unlock();
      for (const id of ALLE) audio.play(id);
      audio.step('fliese', true); audio.motif('wilhelm');
      audio.ambience({ weather: 'klar', innen: true, zone: 'laden', nacht: true });
      audio.setVolume('umgebung', 0.5); audio.suspend(true); audio.suspend(false);
    }).not.toThrow();
    expect(versuche).toBe(1);
    // auch der echte Einstieg wirft in Node (kein AudioContext vorhanden) nicht
    const echt = createAudio();
    expect(() => { echt.unlock(); echt.play('geld'); echt.step('holz', false); echt.suspend(true); }).not.toThrow();
  });
  it('ein Context, der beim Anlegen scheitert, hält das Spiel nicht an', () => {
    const audio = createAudioMit({ neuerContext: () => { throw new Error('gesperrt'); } });
    expect(() => { audio.unlock(); audio.play('tipp'); }).not.toThrow();
  });
});

describe('Aufbau der Summen', () => {
  it('drei Summen laufen über den Begrenzer zum Ausgang', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx();
    const s = summen(c);
    const grenze = c.von(Begrenzer)[0] as Begrenzer;
    expect(grenze.ziele).toContain(c.destination);
    expect(grenze.threshold.value).toBeLessThan(0);
    for (const b of ['musik', 'stimmen', 'umgebung'] as const) {
      expect(s[b].gain.value).toBeCloseTo(BUS_PEGEL[b], 6);
      expect(s[b].erreicht(grenze)).toBe(true);
    }
  });
  it('setVolume wirkt auf die richtige Summe, auch wenn es vor der ersten Geste gesetzt wurde', () => {
    const w = werk();
    w.audio.setVolume('musik', 0.5);
    w.audio.unlock();
    const s = summen(w.ctx());
    expect(s.musik.gain.value).toBeCloseTo(0.25 * BUS_PEGEL.musik, 6);
    w.audio.setVolume('umgebung', 0);
    expect(s.umgebung.gain.ziel()).toBe(0);
    expect(s.stimmen.gain.plan.length).toBe(0);
    w.audio.setVolume('stimmen', 5);
    expect(s.stimmen.gain.ziel()).toBeCloseTo(BUS_PEGEL.stimmen, 6);
  });
});

describe('Klänge', () => {
  it('es gibt für jede SoundId ein Rezept', () => {
    for (const id of ALLE) if (id !== 'schritt') expect(typeof KLAENGE[id]).toBe('function');
    expect(Object.keys(KLAENGE).length).toBe(ALLE.length - 1);
  });
  it('jede SoundId klingt: kurz, leise, mit sauberem Ende', () => {
    const bilder = new Map<string, SoundId>();
    for (const id of ALLE) {
      const w = werk();
      w.audio.unlock();
      const c = w.ctx();
      const s = summen(c);
      const vorher = c.knoten.length;
      w.audio.play(id);
      const neu = c.knoten.slice(vorher);
      const quellen = c.klingende();
      expect(quellen.length, id).toBeGreaterThan(0);
      let ende = 0;
      for (const q of quellen) {
        expect(q.stopT, id).not.toBeNull();
        expect(q.erreicht(c.destination), id).toBe(true);
        ende = Math.max(ende, q.stopT ?? 0);
      }
      expect(ende, id).toBeLessThan(3.2);
      // Hüllkurven: beginnen und enden praktisch bei null, Spitze bleibt leise
      const huellen = neu.filter((k): k is Verstaerker => k instanceof Verstaerker);
      expect(huellen.length, id).toBeGreaterThan(0);
      for (const g of huellen) {
        expect(g.gain.plan[0]?.wert, id).toBeLessThan(0.001);
        expect(g.gain.ziel(), id).toBeLessThan(0.001);
        expect(g.gain.spitze(), id).toBeLessThanOrEqual(0.26);
        expect(g.gain.spitze(), id).toBeGreaterThan(0.005);
      }
      // jeder Klang landet in genau einer der drei Summen
      const ziele = (['musik', 'stimmen', 'umgebung'] as const).filter((b) => neu.some((k: Knoten) => k.ziele.includes(s[b])));
      expect(ziele.length, id).toBe(1);
      const bild = JSON.stringify(neu.map((k) => [k.art, k instanceof Oszillator ? [k.type, k.frequency.plan] : 0, k instanceof Verstaerker ? k.gain.plan : 0]));
      if (id !== 'schritt') { expect(bilder.has(bild), `${id} klingt wie ${bilder.get(bild)}`).toBe(false); bilder.set(bild, id); }
    }
  });
  it('Möwe geht über Stimmen, Abschluss über Musik, der Rest über Umgebung', () => {
    const ziel = (id: SoundId): string => {
      const w = werk();
      w.audio.unlock();
      const c = w.ctx(), s = summen(c), vorher = c.knoten.length;
      w.audio.play(id);
      const neu = c.knoten.slice(vorher);
      return (['musik', 'stimmen', 'umgebung'] as const).filter((b) => neu.some((k) => k.ziele.includes(s[b]))).join('+');
    };
    expect(ziel('moewe')).toBe('stimmen');
    expect(ziel('abschluss')).toBe('musik');
    expect(ziel('tipp')).toBe('umgebung');
    expect(ziel('hafenhorn')).toBe('umgebung');
  });
  it('Abschluss ist eine aufsteigende Figur, Geld ein helles Doppel', () => {
    const w = werk();
    w.audio.unlock();
    w.audio.play('abschluss');
    const dreiecke = w.ctx().von(Oszillator).filter((o) => o.type === 'triangle').sort((a, b) => (a.startT ?? 0) - (b.startT ?? 0));
    const hz = dreiecke.map((o) => o.frequency.plan[0]?.wert ?? 0);
    expect(hz.length).toBe(4);
    for (let i = 1; i < hz.length; i++) { expect(hz[i] ?? 0).toBeGreaterThan(hz[i - 1] ?? 0); expect(dreiecke[i]?.startT ?? 0).toBeGreaterThan(dreiecke[i - 1]?.startT ?? 0); }

    const g = werk();
    g.audio.unlock();
    g.audio.play('geld');
    const toene = g.ctx().von(Oszillator);
    const zeiten = [...new Set(toene.map((o) => Math.round((o.startT ?? 0) * 1000)))].sort((a, b) => a - b);
    expect(zeiten.length).toBe(2);
    expect((zeiten[1] ?? 0) - (zeiten[0] ?? 0)).toBeLessThan(150);
    expect(Math.min(...toene.map((o) => o.frequency.plan[0]?.wert ?? 0))).toBeGreaterThan(1500);
  });
  it('Tonhöhe schwankt mit dem Zähler: gleicher Klang zweimal ist nie identisch, Optionen wirken', () => {
    const w = werk((n) => 1 + n * 0.01);
    w.audio.unlock();
    const c = w.ctx();
    w.audio.play('zurueck');
    w.audio.play('zurueck');
    w.audio.play('zurueck', { pitch: 2, vol: 0.5, pan: -1 });
    const [a, b, d] = c.von(Oszillator);
    expect(a?.frequency.plan[0]?.wert).toBeCloseTo(520 * 1.01, 4);
    expect(b?.frequency.plan[0]?.wert).toBeCloseTo(520 * 1.02, 4);
    expect(d?.frequency.plan[0]?.wert).toBeCloseTo(520 * 2 * 1.03, 4);
    const huellen = c.von(Verstaerker).filter((g) => g.gain.plan.some((p) => p.art === 'exp'));
    expect(huellen[2]?.gain.spitze()).toBeCloseTo((huellen[0]?.gain.spitze() ?? 0) * 0.5, 6);
    expect(c.von(Schwenk).map((s) => s.pan.value)).toEqual([-1]);
    // Standard ohne eingesetzte Variante: ±5 %, wiederholbar
    const std = createAudioMit({ neuerContext: () => c as unknown as AudioContext });
    std.unlock();
    const n0 = c.von(Oszillator).length;
    std.play('zurueck'); std.play('zurueck');
    const [e, f] = c.von(Oszillator).slice(n0);
    const fe = e?.frequency.plan[0]?.wert ?? 0, ff = f?.frequency.plan[0]?.wert ?? 0;
    expect(fe).not.toBe(ff);
    for (const x of [fe, ff]) { expect(x).toBeGreaterThanOrEqual(520 * 0.95); expect(x).toBeLessThanOrEqual(520 * 1.05); }
  });
});

describe('Schritte', () => {
  const tiefste = (c: Attrappe, ab: number) => Math.min(...c.knoten.slice(ab).filter((k): k is Oszillator => k instanceof Oszillator).map((o) => o.frequency.plan[0]?.wert ?? 0));
  it('Holz klingt tiefer als Fliese, Füße wechseln die Seite', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx();
    let ab = c.knoten.length;
    w.audio.step('holz', false);
    const holz = tiefste(c, ab);
    ab = c.knoten.length;
    w.audio.step('fliese', false);
    expect(holz).toBeLessThan(tiefste(c, ab));
    const seiten = c.von(Schwenk).map((s) => Math.sign(s.pan.value));
    expect(new Set(seiten)).toEqual(new Set([1, -1]));
  });
  it('bei Regen spritzt es draußen, drinnen nicht', () => {
    const zaehle = (innen: boolean): number => {
      const w = werk();
      w.audio.unlock();
      w.audio.ambience({ weather: 'regen', innen, zone: innen ? 'laden' : 'strasse', nacht: false });
      const c = w.ctx(), ab = c.knoten.length;
      w.audio.step('gehweg', false);
      return c.knoten.slice(ab).filter((k) => k instanceof PufferQuelle).length;
    };
    expect(zaehle(false)).toBeGreaterThan(zaehle(true));
  });
  it("play('schritt') ist ein Schritt auf dem Gehweg", () => {
    const w = werk();
    w.audio.unlock();
    w.audio.play('schritt');
    expect(w.ctx().klingende().length).toBeGreaterThan(1);
  });
});

describe('Dauergeräusche', () => {
  it('höchstens vier Dauerquellen, egal wie oft die Lage wechselt', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx();
    expect(c.dauerquellen().length).toBe(0);
    const lagen = [
      { weather: 'regen', innen: false, zone: 'strasse', nacht: false }, { weather: 'regen', innen: true, zone: 'treppenhaus', nacht: false },
      { weather: 'klar', innen: true, zone: 'wohnung', nacht: true }, { weather: 'klar', innen: false, zone: 'hof', nacht: true },
    ] as const;
    for (let i = 0; i < 40; i++) w.audio.ambience(lagen[i % lagen.length] as (typeof lagen)[number]);
    expect(c.dauerquellen().length).toBe(4);
    expect(c.dauerquellen().every((q) => q.erreicht(summen(c).umgebung))).toBe(true);
  });
  it('wechselt weich in 0,8 s zum neuen Ziel; innen wird der Regen dumpf', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx();
    w.audio.ambience({ weather: 'regen', innen: false, zone: 'strasse', nacht: false });
    const [regen] = c.dauerquellen() as [PufferQuelle];
    const filter = regen.ziele[0] as unknown as { frequency: { ziel(): number; plan: { art: string; t: number }[] }; ziele: Verstaerker[] };
    const pegel = filter.ziele[0] as Verstaerker;
    expect(pegel.gain.value).toBe(0);
    expect(pegel.gain.ziel()).toBeGreaterThan(0.1);
    const rampe = pegel.gain.plan.find((p) => p.art === 'lin');
    expect(rampe?.t).toBeCloseTo(UEBERGANG, 6);
    expect(filter.frequency.ziel()).toBeGreaterThan(4000);
    c.currentTime = 5;
    w.audio.ambience({ weather: 'regen', innen: true, zone: 'wohnung', nacht: false });
    expect(filter.frequency.ziel()).toBeLessThan(1000);
    expect(pegel.gain.plan[pegel.gain.plan.length - 1]?.t).toBeCloseTo(5 + UEBERGANG, 6);
    w.audio.ambience({ weather: 'klar', innen: true, zone: 'wohnung', nacht: false });
    expect(pegel.gain.ziel()).toBe(0);
  });
  it('gleiche Lage noch einmal plant nichts neu; eine Lage vor der Geste gilt nach dem Freischalten', () => {
    const w = werk();
    const lage = { weather: 'klar', innen: false, zone: 'strasse', nacht: false } as const;
    w.audio.ambience(lage);
    w.audio.unlock();
    const c = w.ctx();
    expect(c.dauerquellen().length).toBe(4);
    const plaene = () => c.von(Verstaerker).reduce((s, g) => s + g.gain.plan.length, 0);
    const vorher = plaene();
    w.audio.ambience({ ...lage });
    expect(plaene()).toBe(vorher);
  });
});

describe('Motive und Hintergrund', () => {
  it('Wilhelm: Akkordeon aus zwei gegeneinander verstimmten Sägezähnen mit Filter, über die Musik-Summe', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx(), s = summen(c), ab = c.knoten.length;
    w.audio.motif('wilhelm');
    const neu = c.knoten.slice(ab);
    const saegen = neu.filter((k): k is Oszillator => k instanceof Oszillator && k.type === 'sawtooth');
    expect(saegen.length).toBe(20);
    expect(new Set(saegen.map((o) => Math.sign(o.detune.value)))).toEqual(new Set([1, -1]));
    expect(saegen.every((o) => o.ziele[0]?.art === 'filter')).toBe(true);
    expect(neu.filter((k) => k.ziele.includes(s.musik)).length).toBeGreaterThan(0);
    expect(neu.some((k) => k.ziele.includes(s.umgebung) || k.ziele.includes(s.stimmen))).toBe(false);
  });
  it('ein laufendes Motiv wird nicht doppelt gestartet', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx();
    w.audio.motif('hafen');
    const n = c.knoten.length;
    w.audio.motif('hafen');
    w.audio.motif('wilhelm');
    expect(c.knoten.length).toBe(n);
    c.currentTime = 30;
    w.audio.motif('wilhelm');
    expect(c.knoten.length).toBeGreaterThan(n);
  });
  it('im Hintergrund ruht der Ton: Context angehalten, kein neuer Klang, eine Geste weckt ihn nicht heimlich', () => {
    const w = werk();
    w.audio.unlock();
    const c = w.ctx();
    w.audio.suspend(true);
    expect(c.state).toBe('suspended');
    const n = c.knoten.length;
    w.audio.play('geld'); w.audio.step('holz', false); w.audio.motif('hafen');
    w.audio.unlock();
    expect(c.knoten.length).toBe(n);
    expect(c.state).toBe('suspended');
    w.audio.suspend(false);
    expect(c.state).toBe('running');
    w.audio.play('geld');
    expect(c.knoten.length).toBeGreaterThan(n);
  });
});
