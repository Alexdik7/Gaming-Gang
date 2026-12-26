import { describe, expect, it } from 'vitest';
import {
  MOTIVE, midiHz, moewenRufe, motivDauer, notenplan, reglerKurve, schrittProfil, streuung, umgebungsZiel, variation,
} from '../src/audio/noten';
import { braun, huelle, vorrat, weiss, zufallsfolge } from '../src/audio/rauschen';

describe('Tonhöhen und Regler', () => {
  it('rechnet MIDI in Hertz', () => {
    expect(midiHz(69)).toBeCloseTo(440, 6);
    expect(midiHz(81)).toBeCloseTo(880, 6);
    expect(midiHz(62)).toBeCloseTo(293.66, 1);
  });
  it('Regler-Kurve: 0 ist still, 1 ist voll, dazwischen steigend und unter der Geraden', () => {
    expect(reglerKurve(0)).toBe(0);
    expect(reglerKurve(1)).toBe(1);
    expect(reglerKurve(0.5)).toBeCloseTo(0.25, 6);
    let vor = -1;
    for (let v = 0; v <= 1.0001; v += 0.1) { const g = reglerKurve(v); expect(g).toBeGreaterThan(vor); vor = g; }
  });
  it('Regler-Kurve begrenzt unsinnige Werte', () => {
    expect(reglerKurve(-3)).toBe(0);
    expect(reglerKurve(7)).toBe(1);
    expect(reglerKurve(Number.NaN)).toBe(0);
  });
});

describe('Variation aus dem Zähler', () => {
  it('ist wiederholbar und bleibt in der Spanne', () => {
    for (let n = 0; n < 200; n++) {
      const v = variation(n, 0.06);
      expect(v).toBe(variation(n, 0.06));
      expect(v).toBeGreaterThanOrEqual(0.94);
      expect(v).toBeLessThanOrEqual(1.06);
    }
  });
  it('aufeinanderfolgende Zähler klingen verschieden und decken die Spanne ab', () => {
    const werte = Array.from({ length: 40 }, (_, n) => streuung(n));
    for (let i = 1; i < werte.length; i++) expect(Math.abs((werte[i] ?? 0) - (werte[i - 1] ?? 0))).toBeGreaterThan(0.2);
    expect(Math.min(...werte)).toBeLessThan(0.1);
    expect(Math.max(...werte)).toBeGreaterThan(0.9);
  });
});

describe('Motive', () => {
  it('Wilhelm: ruhiges Motiv mit sechs bis acht Melodietönen über einem Bass', () => {
    const melodie = MOTIVE.wilhelm.noten.filter((n) => n.n >= 60);
    expect(melodie.length).toBeGreaterThanOrEqual(6);
    expect(melodie.length).toBeLessThanOrEqual(8);
    expect(MOTIVE.wilhelm.bpm).toBeLessThanOrEqual(72);
    // Melodie ist einstimmig: kein Ton beginnt, bevor der vorige endet
    const m = [...melodie].sort((a, b) => a.t - b.t);
    for (let i = 1; i < m.length; i++) expect((m[i]?.t ?? 0)).toBeGreaterThanOrEqual((m[i - 1]?.t ?? 0) + (m[i - 1]?.d ?? 0) - 1e-9);
    // beginnt und endet auf dem Grundton D
    expect((m[0]?.n ?? 0) % 12).toBe(2);
    expect((m[m.length - 1]?.n ?? 0) % 12).toBe(2);
    expect(MOTIVE.wilhelm.noten.every((n) => n.stimme === 'balg')).toBe(true);
    expect(motivDauer('wilhelm')).toBeGreaterThan(5);
    expect(motivDauer('wilhelm')).toBeLessThan(10);
  });
  it('Hafen: kurzes Titelmotiv, das mit einer Hornquinte beginnt', () => {
    const hoerner = MOTIVE.hafen.noten.filter((n) => n.stimme === 'horn' && n.t === 0).sort((a, b) => a.n - b.n);
    expect(hoerner.length).toBe(2);
    expect((hoerner[1]?.n ?? 0) - (hoerner[0]?.n ?? 0)).toBe(7);
    expect(motivDauer('hafen')).toBeLessThan(6);
    expect(MOTIVE.hafen.noten.some((n) => n.stimme === 'balg')).toBe(true);
  });
  it('Notenplan: Sekunden aus Schlägen, sortiert, hörbare Lautstärken', () => {
    for (const id of ['wilhelm', 'hafen'] as const) {
      const plan = notenplan(id);
      expect(plan.length).toBe(MOTIVE[id].noten.length);
      for (let i = 1; i < plan.length; i++) expect(plan[i]?.start ?? 0).toBeGreaterThanOrEqual(plan[i - 1]?.start ?? 0);
      for (const e of plan) { expect(e.vol).toBeGreaterThan(0); expect(e.vol).toBeLessThanOrEqual(0.6); expect(e.dauer).toBeGreaterThan(0.1); expect(e.hz).toBeGreaterThan(60); }
    }
    const ersterWilhelm = MOTIVE.wilhelm.noten.find((n) => n.t === 1);
    expect(notenplan('wilhelm').find((e) => Math.abs(e.hz - midiHz(ersterWilhelm?.n ?? 0)) < 0.01)?.start).toBeCloseTo(60 / 66, 6);
  });
});

describe('Möwe', () => {
  it('ruft zwei oder drei Mal, nie gleich wie zuvor, jeder Ruf steigt und fällt', () => {
    const anzahlen = new Set<number>();
    let vorher = '';
    for (let n = 1; n <= 30; n++) {
      const rufe = moewenRufe(n);
      anzahlen.add(rufe.length);
      expect(rufe.length === 2 || rufe.length === 3).toBe(true);
      const bild = JSON.stringify(rufe);
      expect(bild).not.toBe(vorher);
      vorher = bild;
      let ende = -1;
      for (const r of rufe) {
        expect(r.start).toBeGreaterThan(ende);
        ende = r.start + r.dauer;
        const gipfel = Math.max(...r.hz);
        expect(gipfel).toBeGreaterThan(r.hz[0] ?? 0);
        expect(gipfel).toBeGreaterThan(r.hz[r.hz.length - 1] ?? 0);
        expect(r.vol).toBeLessThanOrEqual(0.22);
      }
      expect(ende).toBeLessThan(1.4);
    }
    expect(anzahlen).toEqual(new Set([2, 3]));
  });
});

describe('Schritte', () => {
  it('jede Bodenart hat ihren Klang: Holz hohl, Fliese hart, Pflaster und Gehweg körnig', () => {
    const holz = schrittProfil('holz', false, false), fliese = schrittProfil('fliese', false, false);
    const pflaster = schrittProfil('pflaster', false, false), gehweg = schrittProfil('gehweg', false, false);
    expect(holz.koerperHz).toBeLessThan(fliese.koerperHz);
    expect(holz.koerperVol).toBeGreaterThan(fliese.koerperVol);
    expect(holz.rauschHz).toBeLessThan(400);
    expect(fliese.filter).toBe('highpass');
    expect(fliese.rauschDauer).toBeLessThan(holz.rauschDauer);
    expect(pflaster.korn && gehweg.korn).toBe(true);
    expect(holz.korn || fliese.korn).toBe(false);
    expect(pflaster.rauschHz).not.toBe(gehweg.rauschHz);
  });
  it('Sprint ist lauter und kürzer, nass spritzt nur draußen auf Stein', () => {
    const ruhig = schrittProfil('gehweg', false, false), schnell = schrittProfil('gehweg', true, false);
    expect(schnell.rauschVol).toBeGreaterThan(ruhig.rauschVol);
    expect(schnell.rauschDauer).toBeLessThan(ruhig.rauschDauer);
    expect(schrittProfil('gehweg', false, true).nass).toBe(true);
    expect(schrittProfil('pflaster_nass', false, false).nass).toBe(true);
    expect(schrittProfil('holz', false, true).nass).toBe(false);
    expect(ruhig.nass).toBe(false);
  });
  it('unbekanntes Material klingt wie Gehweg', () => {
    expect(schrittProfil('teppich', false, false).boden).toBe('gehweg');
    expect(schrittProfil('', false, false).boden).toBe('gehweg');
  });
});

describe('Dauergeräusche', () => {
  const lage = (weather: 'regen' | 'klar', innen: boolean, zone: string, nacht = false) => umgebungsZiel({ weather, innen, zone, nacht });
  it('Regen: draußen hell und laut, drinnen dumpf und leiser, ohne Regen still', () => {
    const aussen = lage('regen', false, 'strasse'), innen = lage('regen', true, 'wohnung');
    expect(aussen.regen).toBeGreaterThan(innen.regen);
    expect(innen.regen).toBeGreaterThan(0);
    expect(innen.regenHz).toBeLessThan(1000);
    expect(aussen.regenHz).toBeGreaterThan(4000);
    expect(lage('klar', false, 'strasse').regen).toBe(0);
    expect(lage('klar', true, 'wohnung').regen).toBe(0);
  });
  it('Hafenwind und Wasser: Straße > Gasse > Hof, drinnen kein Wasser, dafür Raumton', () => {
    const s = lage('klar', false, 'strasse'), g = lage('klar', false, 'gasse'), h = lage('klar', false, 'hof'), l = lage('klar', true, 'laden');
    expect(s.wind).toBeGreaterThan(g.wind); expect(g.wind).toBeGreaterThan(h.wind);
    expect(s.wasser).toBeGreaterThan(g.wasser); expect(g.wasser).toBeGreaterThan(h.wasser);
    expect(l.wasser).toBe(0);
    expect(l.raum).toBeGreaterThan(0);
    expect(s.raum).toBe(0);
    expect(h.hall).toBeGreaterThan(s.hall);
    expect(lage('klar', true, 'treppenhaus').hall).toBeGreaterThan(l.hall);
  });
  it('nachts ist alles ruhiger, nie lauter', () => {
    for (const zone of ['strasse', 'gasse', 'hof', 'laden', 'wohnung', 'treppenhaus']) {
      for (const innen of [false, true]) {
        const tag = lage('regen', innen, zone, false), nacht = lage('regen', innen, zone, true);
        for (const k of ['regen', 'wind', 'wasser', 'raum'] as const) expect(nacht[k]).toBeLessThanOrEqual(tag[k]);
        expect(nacht.wind).toBeLessThan(tag.wind);
        // zusammen bleibt die Umgebung leise
        expect(tag.regen + tag.wind + tag.wasser + tag.raum).toBeLessThan(0.45);
      }
    }
  });
});

describe('Rausch-Vorräte', () => {
  it('gleicher Startwert → gleiche Folge, Werte zwischen 0 und 1', () => {
    const a = zufallsfolge(5), b = zufallsfolge(5), c = zufallsfolge(6);
    const fa = Array.from({ length: 50 }, a), fb = Array.from({ length: 50 }, b), fc = Array.from({ length: 50 }, c);
    expect(fa).toEqual(fb);
    expect(fa).not.toEqual(fc);
    expect(fa.every((x) => x >= 0 && x < 1)).toBe(true);
  });
  it('weißes Rauschen ist ausgeglichen, braunes ist normiert und tief', () => {
    const w = weiss(8000);
    const mittel = w.reduce((s, x) => s + x, 0) / w.length;
    expect(Math.abs(mittel)).toBeLessThan(0.05);
    const b = braun(8000, 3);
    expect(Math.max(...Array.from(b, Math.abs))).toBeCloseTo(1, 5);
    const sprung = (d: Float32Array) => { let s = 0; for (let i = 1; i < d.length; i++) s += Math.abs((d[i] ?? 0) - (d[i - 1] ?? 0)); return s / d.length; };
    expect(sprung(b)).toBeLessThan(sprung(w) * 0.2);
  });
  it('Hüllkurven schließen sich zur Schleife und bleiben zwischen 0 und 1', () => {
    for (const art of ['wind', 'wasser'] as const) {
      expect(huelle(art, 0)).toBeCloseTo(huelle(art, 1), 6);
      let min = 1, max = 0;
      for (let i = 0; i <= 1000; i++) { const v = huelle(art, i / 1000); min = Math.min(min, v); max = Math.max(max, v); }
      expect(min).toBeGreaterThanOrEqual(0);
      expect(max).toBeLessThanOrEqual(1);
      expect(max - min).toBeGreaterThan(0.4);
    }
    const v = vorrat('wasser', 4000);
    expect(v.length).toBe(4000);
    expect(Math.max(...Array.from(v, Math.abs))).toBeLessThanOrEqual(1);
  });
});
