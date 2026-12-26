/** Die 16 Abnahmefälle aus referenz/Daten/Abnahme.json: Kamera × Hofweg × Vorkauf × Zahl der Bestätigungen. */
import { describe, expect, it } from 'vitest';
import ABNAHME from '../referenz/Daten/Abnahme.json';
import type { CameraChoice, HofWeg } from '../src/domain/types';
import { ZONES } from '../src/world/layout';
import { AUFTRAG_BENNO, QUITTUNG } from '../src/content/shop';
import { befehl, spieleBis, standplatz, stelle, tiefeKopie } from './hilfen/weltdouble';

interface Fall {
  start: string; kamera: string; weg: string; ausgabenCent: number; bestaetigungen: number;
  erwartet: { cent: number; ort: string; kamera: string; restMuster: number; auszahlungen: number; abgeschlossen: string };
}
const FAELLE = ABNAHME as Fall[];
const KAMERA: Record<string, CameraChoice> = { Ich: 'ich', Schulter: 'schulter' };
const WEG: Record<string, HofWeg> = { 'Eck 24': 'laden', Seitengasse: 'gasse' };

describe('Abnahme M01 bis M06', () => {
  it('die Datei enthält 16 Fälle, alle ab M01', () => {
    expect(FAELLE).toHaveLength(16);
    expect(FAELLE.every(f => f.start === 'M01')).toBe(true);
  });

  it.each(FAELLE.map((f, i) => [i + 1, f.kamera, f.weg, f.ausgabenCent, f.bestaetigungen, f] as const))(
    'Fall %i: Kamera %s, Weg %s, Ausgaben %i Cent, %i Bestätigung(en)',
    (_nr, _k, _w, _a, _b, f) => {
      const kamera = KAMERA[f.kamera]; const hofWeg = WEG[f.weg];
      expect(kamera).toBeDefined(); expect(hofWeg).toBeDefined();
      expect([0, 800]).toContain(f.ausgabenCent);
      const { s, w } = spieleBis('m06.benno', { kamera, hofWeg, vorkauf: f.ausgabenCent === 800 });
      expect(s.mission.hofWeg).toBe(hofWeg);
      expect(s.cent).toBe(8000 - f.ausgabenCent);
      stelle(s, w, standplatz('n:benno'));

      const erste = befehl(s, w, { t: 'DeliverSample', order: AUFTRAG_BENNO.id });
      expect(erste.ok).toBe(true);
      expect(erste.repeated).toBeUndefined();
      expect(erste.events.filter(e => e.t === 'money')).toEqual([{ t: 'money', delta: 1300, total: f.erwartet.cent, receipt: QUITTUNG.benno.id }]);
      const danach = tiefeKopie(s);
      for (let i = 1; i < f.bestaetigungen; i++) {
        const r = befehl(s, w, { t: 'DeliverSample', order: AUFTRAG_BENNO.id });
        expect(r).toEqual({ ok: true, repeated: true, events: [] });
        expect(s).toEqual(danach);   // keine zweite Wirkung, nicht einmal ein Zähler
      }

      expect(s.cent).toBe(f.erwartet.cent);
      expect(ZONES.find(z => z.id === s.player.zone)?.name).toBe(f.erwartet.ort);
      expect(s.camera).toBe(KAMERA[f.erwartet.kamera]);
      expect(s.inventory.muster001 ?? 0).toBe(f.erwartet.restMuster);
      expect(s.receipts.filter(q => q.id === QUITTUNG.benno.id)).toHaveLength(f.erwartet.auszahlungen);
      expect(s.receipts.filter(q => q.cent > 0 && q.id !== QUITTUNG.umschlag.id)).toHaveLength(f.erwartet.auszahlungen);
      expect(s.mission.done).toContain(f.erwartet.abgeschlossen);
      expect(s.mission.step).toBe('m07.mira');
      expect(s.orders.find(o => o.id === AUFTRAG_BENNO.id)?.status).toBe('erledigt');
      expect(s.contacts.find(c => c.id === 'benno')).toEqual({ id: 'benno', bekannt: true, stamm: true });
      expect(s.receipts.reduce((a, q) => a + q.cent, 0)).toBe(s.cent);
      expect(s.inventory.topf ?? 0).toBe(f.ausgabenCent === 800 ? 1 : 0);
      // kein Sprung: die Figur steht weiter bei Benno
      expect(s.player.pos).toEqual(standplatz('n:benno'));
    },
  );
});
