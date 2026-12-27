/** Prüfung geladener Spielstände: jeder Zwischenstand eines Durchlaufs wird angenommen, kaputte Stände werden abgelehnt. */
import { describe, expect, it } from 'vitest';
import type { GameState } from '../src/domain/types';
import { SCHEMA_VERSION } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { spieleBis, tiefeKopie } from './hilfen/weltdouble';

type Roh = Record<string, any>;   // eslint-disable-line @typescript-eslint/no-explicit-any
const kaputt = (s: GameState, aendern: (r: Roh) => void): string => {
  const r = tiefeKopie(s) as unknown as Roh;
  aendern(r);
  const v = SIM.validate(r);
  expect(v.ok, 'kaputter Stand wurde angenommen').toBe(false);
  return v.ok ? '' : v.fehler;
};

describe('validate', () => {
  it('nimmt jeden Zwischenstand eines kompletten Durchlaufs an (JSON hin und zurück)', () => {
    for (const lauf of [{ hofWeg: 'laden' as const, vorkauf: true, origin: 'kiezkind' as const }, { hofWeg: 'gasse' as const, kamera: 'schulter' as const, origin: 'unternehmer' as const }]) {
      let n = 0; const schritte = new Set<string>();
      spieleBis('m07.mira', {
        ...lauf,
        nach: (s) => {
          const text = JSON.stringify(s);
          const v = SIM.validate(JSON.parse(text));
          if (!v.ok) throw new Error(`Schritt ${s.mission.step}: ${v.fehler}`);
          expect(v.state).toEqual(JSON.parse(text));
          expect(JSON.stringify(v.state).length).toBe(text.length);
          n++; schritte.add(s.mission.step + '|' + String(s.flags.szene));
        },
      });
      expect(n).toBeGreaterThan(40);
      expect(schritte.size).toBeGreaterThanOrEqual(19);   // alle 16 Schritte plus die offenen Szenen
    }
  });

  it('liefert eine saubere Kopie ohne fremde Felder und lässt das Original in Ruhe', () => {
    const { s } = spieleBis('m06.hof');
    const roh = tiefeKopie(s) as unknown as Roh;
    roh.geheim = 'x'; roh.player.extra = 1; roh.pots[0].bonus = 5;
    const vorher = JSON.stringify(roh);
    const v = SIM.validate(roh);
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    expect(v.state).toEqual(s);
    expect(v.state).not.toBe(roh);
    expect(v.state.player.pos).not.toBe(roh.player.pos);
    expect(JSON.stringify(roh)).toBe(vorher);
    expect('geheim' in v.state).toBe(false);
  });

  it('lehnt eine falsche Version ab und nennt beide Versionen', () => {
    const { s } = spieleBis('m02.spiegel');
    const f = kaputt(s, r => { r.schemaVersion = SCHEMA_VERSION + 6; });
    expect(f).toContain(String(SCHEMA_VERSION + 6));
    expect(f).toMatch(new RegExp(`Version ${SCHEMA_VERSION}\\b`));
    expect(kaputt(s, r => { delete r.schemaVersion; })).toMatch(/Version/);
  });

  it('lehnt negatives Geld, unbekannte Schritte und unpassende Quittungen ab', () => {
    const { s } = spieleBis('m07.mira', { vorkauf: true });
    expect(kaputt(s, r => { r.cent = -1; })).toMatch(/cent/);
    expect(kaputt(s, r => { r.cent = 85.5; })).toMatch(/cent/);
    expect(kaputt(s, r => { r.mission.step = 'm99.mond'; })).toMatch(/mission\.step/);
    expect(kaputt(s, r => { r.cent = 999999; })).toMatch(/Quittungen/);
    expect(kaputt(s, r => { r.receipts.pop(); })).toMatch(/Quittungen|Buchung/);
    expect(kaputt(s, r => { r.receipts[0].cent = 80000; r.cent += 72000; r.today.start += 72000; })).toMatch(/falschen Betrag/);
    expect(kaputt(s, r => { r.receipts.push({ id: 'rcpt:geschenk', cent: 500, text: 'x', day: 1, minute: 0 }); r.cent += 500; r.today.einnahmen += 500; })).toMatch(/unbekannte Buchung/);
    expect(kaputt(s, r => { r.receipts.push({ ...r.receipts[0] }); r.cent += 8000; })).toMatch(/doppelt/);
    expect(kaputt(s, r => { r.today.einnahmen = 0; })).toMatch(/Tagesbericht/);
  });

  it('lehnt Stände ab, deren Missionen nicht zum Schritt passen', () => {
    const { s } = spieleBis('m05.tisch');
    expect(kaputt(s, r => { r.mission.done = ['M01']; })).toMatch(/passen nicht zum Schritt/);
    expect(kaputt(s, r => { r.mission.done.push('M06'); })).toMatch(/passen nicht zum Schritt/);
    expect(kaputt(s, r => { r.mission.current = 'M02'; })).toMatch(/Aktuelle Mission/);
    expect(kaputt(s, r => { r.mission.step = 'frei'; r.mission.current = null; r.mission.done = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06']; })).toMatch(/Bennos Auftrag/);
    expect(kaputt(s, r => { r.mission.step = 'm01.haustuer'; r.mission.current = 'M01'; r.mission.done = []; })).toMatch(/Umschlag|Handy/);
    expect(kaputt(s, r => { r.phone.freigeschaltet = false; })).toMatch(/Handy/);
  });

  it('prüft Typen, Wertebereiche und bekannte IDs', () => {
    const { s } = spieleBis('m06.auftrag');
    for (const roh of [null, undefined, 7, 'text', [], {}]) expect(SIM.validate(roh).ok).toBe(false);
    const faelle: Array<(r: Roh) => void> = [
      r => { r.worldId = 'anderswo'; },
      r => { r.mode = 'mehrspieler'; },
      r => { r.revision = -1; },
      r => { r.seed = 1.5; },
      r => { r.clock.minute = 1440; },
      r => { r.clock.day = 0; },
      r => { r.weather = 'schnee'; },
      r => { r.player.pos.x = null; },
      r => { r.player.pos = { x: 1e9, y: 0, z: 0 }; },
      r => { r.player.zone = 'mond'; },
      r => { r.player.look.haarfarbe = 99; },
      r => { r.player.look.name = '<b>'; },
      r => { r.player.origin = 'pirat'; },
      r => { r.camera = 'vogel'; },
      r => { r.inventory.gold = 3; },
      r => { r.inventory.muster001 = -1; },
      r => { r.pots.pop(); },
      r => { r.pots[1].id = 'topf9'; },
      r => { r.pots[0].stage = 4; },
      r => { r.pots[0].untersucht = 'ja'; },
      r => { r.mission.hofWeg = 'dach'; },
      r => { r.flags.szene = 's99'; },
      r => { r.flags.kaputt = { a: 1 }; },
      r => { r.contacts[0].id = 'niemand'; },
      r => { r.contacts.push({ ...r.contacts[0] }); },
      r => { r.messages[0].von = 'unbekannt'; },
      r => { r.messages[0].minute = -5; },
      r => { r.messages.push({ ...r.messages[0] }); },
      r => { r.orders[0].status = 'verloren'; },
      r => { r.orders[0].preisCent = 12.5; },
      r => { r.orders[0].ort = 'nirgendwo'; },
      r => { r.seenCommands = new Array(301).fill('x'); },
      r => { r.seenCommands = [5]; },
      r => { r.album[0].art = 'video'; },
      r => { r.phone.apps.push('casino'); },
      r => { r.stats.schritte = -3; },
      r => { r.settings.musik = 2; },
      r => { r.settings.untertitel = 'ja'; },
      r => { delete r.settings; },
      r => { r.receipts = 'viele'; },
    ];
    faelle.forEach((f, i) => {
      const r = tiefeKopie(s) as unknown as Roh; f(r);
      const v = SIM.validate(r);
      expect(v.ok, `Fall ${i} wurde angenommen`).toBe(false);
      if (!v.ok) expect(v.fehler.length).toBeGreaterThan(8);
    });
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});
