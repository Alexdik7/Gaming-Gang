/** Die Simulation gegen die echte Welt (Kollision, Sicht, Zonen): Der Durchlauf M01 bis M06 muss auch dort gelingen. */
import { describe, expect, it } from 'vitest';
import { STEP } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { createWorld } from '../src/world/world';
import { AUFTRAG_BENNO } from '../src/content/shop';
import { befehl, spieleBis, standplatz, stelle } from './hilfen/weltdouble';

describe('Simulation in der echten Welt', () => {
  it.each([['laden'], ['gasse']] as const)('kompletter Durchlauf über %s mit Topfkauf endet bei 85 Euro im Innenhof', (hofWeg) => {
    const { s } = spieleBis('m07.mira', { hofWeg, vorkauf: true, kamera: 'schulter' }, createWorld());
    expect(s.cent).toBe(8500);
    expect(s.player.zone).toBe('hof');
    expect(s.mission.hofWeg).toBe(hofWeg);
    expect(s.camera).toBe('schulter');
    expect(SIM.validate(JSON.parse(JSON.stringify(s))).ok).toBe(true);
  });

  it('jedes Missionsziel ist vom Standplatz aus in Reichweite', () => {
    const w = createWorld();
    for (const step of ['m01.brief', 'm01.dach', 'm02.spiegel', 'm03.fenster', 'm03.blick', 'm05.tisch'] as const) {
      const { s } = spieleBis(step, {}, w);
      const z = SIM.targets(s, w).find(t => t.ziel);
      expect(z, step).toBeDefined();
      const p = SIM.waypoint(s, w);
      expect(p, step).not.toBeNull();
    }
  });

  it('läuft mit Kollision vom Start durch die Haustür ins Treppenhaus', () => {
    const w = createWorld();
    const { s } = spieleBis('m01.haustuer', {}, w);
    let schritt = false;
    // erst nach Osten vor die Haustür, dann nach Norden hinein
    for (let i = 0; i < 400 && s.player.pos.x < 10; i++) SIM.tick(s, w, STEP, { x: 1, z: 0, sprint: false }, 0, false);
    for (let i = 0; i < 400 && !schritt; i++) schritt = SIM.tick(s, w, STEP, { x: 0, z: 1, sprint: false }, 0, false).some(e => e.t === 'step');
    expect(s.player.zone).toBe('treppenhaus');
    expect(s.mission.step).toBe('m01.brief');
  });

  it('Benno hinter der Hauswand: keine Übergabe ohne Sicht', () => {
    const w = createWorld();
    const { s } = spieleBis('m06.benno', {}, w);
    stelle(s, w, standplatz('n:benno'));
    expect(w.lineOfSight({ x: s.player.pos.x, y: 1.6, z: s.player.pos.z }, { x: 5, y: 1.5, z: -16 })).toBe(true);
    // im Laden an der Rückwand: nah an der Luftlinie vorbei, aber die Wand steht dazwischen
    s.player.pos = { x: 5, y: 0, z: -11.2 };
    const r = befehl(s, w, { t: 'DeliverSample', order: AUFTRAG_BENNO.id });
    expect(r.ok).toBe(false);
    expect(['zu_weit', 'keine_sicht']).toContain(r.reason);
    expect(s.cent).toBe(8000);
  });
});
