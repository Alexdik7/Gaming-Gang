/** Bühne: reine Lichtrechnung (ambience) und Qualitätsregler – ohne WebGL. */
import { describe, expect, it } from 'vitest';
import { ambience, bodenfarbe, phasen, AutoRegler, LEITER, LICHT, RICHTUNG, median } from '../src/render/stage';

const H = (h: number) => '#' + h.toString(16).padStart(6, '0').toUpperCase();
const kan = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const abstand = (a: number, b: number) => Math.max(...kan(a).map((v, i) => Math.abs(v - kan(b)[i]!)));
const FELDER = ['sky', 'ambient', 'shadow', 'street', 'window'] as const;

describe('ambience · Tabellenwerte des Baubuchs', () => {
  const faelle: Array<[string, number, 'klar' | 'regen', keyof typeof LICHT]> = [
    ['Tag 12:00', 720, 'klar', 'tag'], ['Tag 09:30', 570, 'klar', 'tag'], ['Tag 16:30', 990, 'klar', 'tag'],
    ['Abend 19:00', 1140, 'klar', 'abend'], ['Abend 17:20', 1040, 'klar', 'abend'], ['Abend 20:40', 1240, 'klar', 'abend'],
    ['Nacht 23:30', 1410, 'klar', 'nacht'], ['Nacht 00:00', 0, 'klar', 'nacht'], ['Nacht 04:30', 270, 'klar', 'nacht'], ['Nacht 21:20', 1280, 'klar', 'nacht'],
    ['Regen 12:00', 720, 'regen', 'regen'], ['Regen 17:20 (Spielstart)', 1040, 'regen', 'regen'],
  ];
  for (const [name, minute, wetter, satz] of faelle) {
    it(`${name} trifft Himmel, Umgebung, Schatten, Straße, Fenster`, () => {
      const a = ambience(minute, wetter);
      for (const f of FELDER) expect(H(a[f]), f).toBe(H(LICHT[satz][f]));
    });
  }
  it('Richtungen zur Lichtquelle: Tag Südwest 37°, Abend West flach, Nacht Mond Südost', () => {
    const t = ambience(720, 'klar').sunDir, a = ambience(1140, 'klar').sunDir, n = ambience(1410, 'klar').sunDir;
    expect(t.x).toBeCloseTo(RICHTUNG.tag[0], 6); expect(t.y).toBeCloseTo(RICHTUNG.tag[1], 6); expect(t.z).toBeCloseTo(RICHTUNG.tag[2], 6);
    expect(Math.asin(t.y) * 180 / Math.PI).toBeGreaterThan(35); expect(Math.asin(t.y) * 180 / Math.PI).toBeLessThan(39);
    expect(a.x).toBeLessThan(-0.9); expect(Math.asin(a.y) * 180 / Math.PI).toBeCloseTo(12, 0);
    expect(n.x).toBeGreaterThan(0); expect(n.z).toBeGreaterThan(0);
    for (const d of [t, a, n]) expect(Math.hypot(d.x, d.y, d.z)).toBeCloseTo(1, 6);
  });
  it('Regen: Sonne × 0,35, kaum Schatten, dichter Nebel, Lampen an, nass', () => {
    const k = ambience(720, 'klar'), r = ambience(720, 'regen');
    expect(r.sunI / k.sunI).toBeCloseTo(0.35, 5);
    expect(r.shadowI).toBeLessThan(0.3); expect(k.shadowI).toBe(1);
    expect(k.fog.far).toBe(180); expect(r.fog.far).toBeLessThan(120); expect(r.fog.near).toBeLessThan(k.fog.near);
    expect(r.glow).toBeGreaterThanOrEqual(0.7); expect(k.glow).toBe(0);
    expect(r.wet).toBe(1); expect(k.wet).toBe(0);
    expect(r.stars).toBe(0);
  });
  it('Regen: Licht kommt steil aus der Wolkendecke (kein Glanzfleck der tiefen Sonne), die Scheibe am Himmel bleibt, wo sie ist', () => {
    for (const m of [390, 720, 1040, 1140, 1410]) {
      const k = ambience(m, 'klar'), r = ambience(m, 'regen'), h = ambience(m, 0.5);
      expect(r.sunDir.y).toBeGreaterThan(0.68);
      expect(Math.hypot(r.sunDir.x, r.sunDir.y, r.sunDir.z)).toBeCloseTo(1, 6);
      expect(Math.hypot(h.sunDir.x, h.sunDir.y, h.sunDir.z)).toBeCloseTo(1, 6);
      expect(h.sunDir.y).toBeGreaterThan(k.sunDir.y); expect(h.sunDir.y).toBeLessThan(r.sunDir.y);
      expect(r.disc).toEqual(k.sunDir); expect(k.disc).toEqual(k.sunDir);
      expect(r.hemiI).toBeGreaterThan(0.2);
    }
  });
  it('Regen nachts bleibt dunkel (nicht der helle Tages-Regenhimmel)', () => {
    const r = ambience(1410, 'regen');
    expect(kan(r.sky)[2]!).toBeLessThan(90);
    expect(kan(r.sky)[2]!).toBeGreaterThan(kan(LICHT.nacht.sky)[2]!);
  });
  it('Regen-Gewicht als Zahl mischt stetig zwischen klar und Regen', () => {
    const a = ambience(720, 0), b = ambience(720, 1), h = ambience(720, 0.5);
    expect(H(a.sky)).toBe(H(ambience(720, 'klar').sky)); expect(H(b.sky)).toBe(H(ambience(720, 'regen').sky));
    for (const f of FELDER) for (let i = 0; i < 3; i++) expect(Math.abs(kan(h[f])[i]! - (kan(a[f])[i]! + kan(b[f])[i]!) / 2)).toBeLessThanOrEqual(1);
    expect(h.wet).toBe(0.5);
  });
});

describe('ambience · Eichung auf die Soll-Farbe „Straße“', () => {
  for (const [name, minute] of [['Tag', 720], ['Abend', 1140], ['Nacht', 1410], ['Morgen 06:30', 390], ['Übergang 17:00', 1020]] as const) {
    it(`${name}: besonnter Gehweg #B8AB98 zeigt die Straßenfarbe`, () => {
      const a = ambience(minute, 'klar');
      expect(abstand(bodenfarbe(a), a.street)).toBeLessThanOrEqual(2);
    });
  }
  it('Schatten am Boden ist dunkler als die Sonne, aber nie schwarz', () => {
    for (const minute of [720, 1140, 1410, 390]) {
      const a = ambience(minute, 'klar');
      const sonne = kan(bodenfarbe(a)), schatten = kan(bodenfarbe(a, undefined, false));
      const ls = sonne[0]! + sonne[1]! + sonne[2]!, lz = schatten[0]! + schatten[1]! + schatten[2]!;
      expect(lz).toBeLessThan(ls); expect(lz).toBeGreaterThan(ls * 0.45);
    }
  });
  it('Lichtstärken bleiben positiv und endlich', () => {
    for (let m = 0; m < 1440; m += 7) for (const w of [0, 0.4, 1]) {
      const a = ambience(m, w);
      expect(Number.isFinite(a.sunI) && a.sunI >= 0).toBe(true);
      expect(Number.isFinite(a.hemiI) && a.hemiI > 0).toBe(true);
      expect(a.sunDir.y).toBeGreaterThan(0.15);
    }
  });
});

describe('ambience · Übergänge', () => {
  it('30 Spielminuten um die Grenzen 17:00 und 21:00, davor und danach reine Tabellenwerte', () => {
    expect(phasen(1004)).toMatchObject({ tag: 1, abend: 0 });
    expect(phasen(1036).abend).toBe(1);
    expect(phasen(1020).tag).toBeCloseTo(0.5, 6); expect(phasen(1020).abend).toBeCloseTo(0.5, 6);
    expect(phasen(1244).abend).toBe(1); expect(phasen(1276).nacht).toBe(1); expect(phasen(1260).nacht).toBeCloseTo(0.5, 6);
    expect(phasen(299).nacht).toBe(1); expect(phasen(540).tag).toBe(1);
  });
  it('Gewichte summieren sich immer zu 1', () => {
    for (let m = 0; m < 1440; m += 0.5) { const p = phasen(m); expect(p.tag + p.abend + p.nacht).toBeCloseTo(1, 9); expect(Math.min(p.tag, p.abend, p.nacht, p.rot)).toBeGreaterThanOrEqual(0); }
  });
  it('stetig über den ganzen Tag (auch über Mitternacht): keine Sprünge in Farben, Stärken, Lichtwirkung', () => {
    const S = 0.25;                                   // Viertelminuten
    for (const w of [0, 1, 0.5]) {
      let v = ambience(1440 - S, w);
      for (let m = 0; m < 1440; m += S) {
        const a = ambience(m, w);
        for (const f of [...FELDER, 'zenith', 'horizon', 'fog'] as const) {
          const x = f === 'fog' ? a.fog.color : a[f], y = f === 'fog' ? v.fog.color : v[f];
          expect(abstand(x, y), `${f} bei ${m}`).toBeLessThanOrEqual(3);
        }
        expect(Math.abs(a.glow - v.glow), `glow bei ${m}`).toBeLessThan(0.02);
        expect(Math.abs(a.hemiI - v.hemiI), `hemiI bei ${m}`).toBeLessThan(0.05);
        expect(Math.abs(a.stars - v.stars)).toBeLessThan(0.05);
        // Wirkung des gerichteten Lichts (Stärke × Richtung) springt nie – am Wechsel Sonne/Mond ist die Stärke 0
        const dx = a.sunI * a.sunDir.x - v.sunI * v.sunDir.x, dy = a.sunI * a.sunDir.y - v.sunI * v.sunDir.y, dz = a.sunI * a.sunDir.z - v.sunI * v.sunDir.z;
        expect(Math.hypot(dx, dy, dz), `Licht bei ${m}`).toBeLessThan(0.12);
        expect(abstand(bodenfarbe(a), bodenfarbe(v)), `Boden bei ${m}`).toBeLessThanOrEqual(4);
        v = a;
      }
    }
  });
  it('Mitternacht-Umlauf: 1440 = 0, negative und große Minuten laufen um', () => {
    const a = ambience(0, 'klar');
    for (const m of [1440, 2880, -1440]) { const b = ambience(m, 'klar'); expect(b).toEqual(a); }
    expect(ambience(1439.99, 'klar').sky).toBe(a.sky);
    expect(ambience(-30, 'klar')).toEqual(ambience(1410, 'klar'));
  });
  it('Wechsel Sonne/Mond: Stärke fällt auf 0 (05:15 und 21:00)', () => {
    expect(ambience(315, 'klar').sunI).toBeLessThan(1e-6); expect(ambience(1260, 'klar').sunI).toBeLessThan(1e-6);
    expect(ambience(1410, 'klar').moonK).toBe(1); expect(ambience(720, 'klar').sunK).toBe(1); expect(ambience(720, 'klar').moonK).toBe(0);
  });
  it('Morgen 05–09 abgeleitet: Nacht → Tag, Sonne flach aus Osten, Lampen gehen aus', () => {
    const a = ambience(390, 'klar');                  // 06:30
    expect(a.sunDir.x).toBeGreaterThan(0.8); expect(a.sunDir.y).toBeLessThan(0.3);
    expect(kan(a.sky)[0]!).toBeGreaterThan(kan(LICHT.nacht.sky)[0]!); expect(kan(a.sky)[2]!).toBeLessThan(kan(LICHT.tag.sky)[2]!);
    expect(a.warm.x).toBe(1); expect(a.warm.k).toBeGreaterThan(0.5);
    expect(ambience(330, 'klar').glow).toBeGreaterThan(ambience(450, 'klar').glow);
    expect(ambience(535, 'klar').glow).toBe(0);
  });
  it('glow steigt in der Dämmerung: Tag 0 < Abend < Nacht 1; abends warmer Horizont im Westen', () => {
    const t = ambience(720, 'klar'), a1 = ambience(1050, 'klar'), a2 = ambience(1230, 'klar'), n = ambience(1410, 'klar');
    expect(t.glow).toBe(0); expect(a1.glow).toBeGreaterThan(0.4); expect(a2.glow).toBeGreaterThan(a1.glow); expect(n.glow).toBe(1);
    expect(a1.warm.x).toBe(-1); expect(a1.warm.k).toBe(1); expect(t.warm.k).toBe(0);
    expect(n.stars).toBe(1); expect(t.stars).toBe(0);
  });
  it('wiederverwendetes Ergebnisobjekt liefert dieselben Werte', () => {
    const out = ambience(100, 'klar'); const b = ambience(720, 'regen', out);
    expect(b).toBe(out); expect(b).toEqual(ambience(720, 'regen'));
  });
});

describe('Qualitätsregler (auto)', () => {
  const fuettere = (r: AutoRegler, ms: number, bilder: number) => { const aend: number[] = []; for (let i = 0; i < bilder; i++) { const s = r.push(ms); if (s >= 0) aend.push(s); } return aend; };
  it('Median und 95.-Perzentil', () => {
    expect(median([5, 1, 3, 2, 4])).toBe(3);
    const a = Array.from({ length: 100 }, (_, i) => i + 1); expect(median(a, 100, 0.95)).toBe(96);
    expect(median([], 0)).toBe(0);
  });
  it('Leiter: erst Pixelverhältnis 1,5 → 1,25 → 1,0, dann Schatten 1024 → 512 → aus', () => {
    expect(LEITER.map(s => s.pr)).toEqual([1.5, 1.25, 1, 1, 1]);
    expect(LEITER.map(s => s.schatten)).toEqual([1024, 1024, 1024, 512, 0]);
  });
  it('flüssig (16,7 ms): bleibt auf voller Qualität', () => {
    const r = new AutoRegler(); expect(fuettere(r, 16.7, 3000)).toEqual([]); expect(r.stufe).toBe(0);
  });
  it('zu langsam: senkt nach Aufwärmen + 90 Bildern genau eine Stufe, dann wieder Aufwärmen', () => {
    const r = new AutoRegler();
    expect(fuettere(r, 30, AutoRegler.WARM + AutoRegler.FENSTER - 1)).toEqual([]);
    expect(r.push(30)).toBe(1);
    expect(fuettere(r, 30, AutoRegler.WARM + AutoRegler.FENSTER - 1)).toEqual([]);
    expect(r.push(30)).toBe(2);
  });
  it('einzelne Ausreißer senken nichts (Median)', () => {
    const r = new AutoRegler(); const aend: number[] = [];
    for (let i = 0; i < 2000; i++) { const s = r.push(i % 5 === 0 ? 60 : 16.7); if (s >= 0) aend.push(s); }
    expect(aend).toEqual([]);
  });
  it('Stufen helfen: bleibt unten stehen, hebt erst nach langer Ruhe und höchstens zweimal an', () => {
    const r = new AutoRegler();
    fuettere(r, 30, 135); expect(r.stufe).toBe(1);
    const bisHebung = AutoRegler.WARM + AutoRegler.FENSTER * AutoRegler.GEDULD;
    expect(fuettere(r, 16.7, bisHebung - 1)).toEqual([]);          // ~20 s lang kein Anheben
    expect(r.push(16.7)).toBe(0);
    expect(fuettere(r, 16.7, 5000)).toEqual([]);
  });
  it('misslungenes Anheben: sofort zurück und nie wieder anheben', () => {
    const r = new AutoRegler();
    fuettere(r, 30, 135);
    fuettere(r, 16.7, AutoRegler.WARM + AutoRegler.FENSTER * AutoRegler.GEDULD); expect(r.stufe).toBe(0);
    expect(fuettere(r, 30, 135)).toEqual([1]);
    expect(fuettere(r, 16.7, 20000)).toEqual([]); expect(r.stufe).toBe(1);
  });
  it('von außen gebremst (30 Bilder/s, nichts hilft): zurück auf voll und Ruhe', () => {
    const r = new AutoRegler(); const aend = fuettere(r, 33.3, 3000);
    expect(aend).toEqual([1, 2, 3, 4, 0]); expect(r.ruht).toBe(true); expect(r.stufe).toBe(0);
    expect(fuettere(r, 33.3, 3000)).toEqual([]);
  });
  it('Aussetzer über 250 ms zählen nicht und wärmen neu auf', () => {
    const r = new AutoRegler(); fuettere(r, 30, 100); expect(r.push(900)).toBe(-1);
    expect(fuettere(r, 30, AutoRegler.WARM + AutoRegler.FENSTER - 1)).toEqual([]); expect(r.push(30)).toBe(1);
  });
});
