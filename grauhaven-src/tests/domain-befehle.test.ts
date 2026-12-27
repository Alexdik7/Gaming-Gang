/** Befehle der Simulation: Prüfungen, Ablehnungsgründe, Idempotenz, Geld. */
import { describe, expect, it } from 'vitest';
import type { CommandBody, GameState, StepId, Vec3 } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { SCHRITT_FOLGE, schrittIndex } from '../src/content/missionen';
import { standardLook } from '../src/content/editor';
import { AUFTRAG_BENNO, QUITTUNG } from '../src/content/shop';
import { befehl, knoten, muss, spieleBis, standplatz, stelle, tiefeKopie, weltDouble } from './hilfen/weltdouble';

const ORDER = AUFTRAG_BENNO.id;

/** Lehnt ab und ändert nichts. */
function abgelehnt(s: GameState, w: ReturnType<typeof weltDouble>, body: CommandBody, reason?: string) {
  const vorher = tiefeKopie(s);
  const r = befehl(s, w, body);
  expect(r.ok, `${body.t} müsste abgelehnt werden`).toBe(false);
  expect(r.events).toEqual([]);
  expect(typeof r.hint === 'string' && r.hint.length > 8, 'Hinweis fehlt').toBe(true);
  if (reason) expect(r.reason).toBe(reason);
  expect(s).toEqual(vorher);
  return r;
}

describe('Neues Spiel', () => {
  it('startet mit den Werten aus dem Baubuch', () => {
    const s = SIM.newGame(42, 'slot-a');
    expect(s.cent).toBe(0);
    expect(s.clock).toEqual({ day: 1, minute: 17 * 60 + 20, total: 0 });
    expect(s.weather).toBe('regen');
    expect(s.camera).toBe('ich');
    expect(s.mission).toEqual({ current: 'M01', step: 'm01.bahn', done: [], hofWeg: null });
    expect(s.player.pos).toEqual({ x: 4, y: 0, z: 4 });
    expect(s.player.yaw).toBe(0);
    expect(s.player.look).toBeNull();
    expect(s.pots.map(p => [p.id, p.stage, p.zeichen])).toEqual([['topf1', 1, 1], ['topf2', 2, 2], ['topf3', 3, 3]]);
    expect(s.phone.freigeschaltet).toBe(false);
    expect(s.receipts).toEqual([]);
    expect(s.seed).toBe(42);
    expect(s.slotId).toBe('slot-a');
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});

describe('Wilhelms Umschlag: 80 Euro genau einmal', () => {
  it('bucht einmal, egal wie oft und mit welcher Befehls-ID', () => {
    const { s, w } = spieleBis('m01.brief');
    stelle(s, w, standplatz('p:briefkasten'));
    const r1 = SIM.apply(s, { t: 'OpenEnvelope', id: 'umschlag-1' }, w);
    expect(r1.ok).toBe(true);
    expect(r1.events).toContainEqual({ t: 'money', delta: 8000, total: 8000, receipt: QUITTUNG.umschlag.id });
    expect(r1.events).toContainEqual({ t: 'letter' });
    expect(s.cent).toBe(8000);
    expect(s.inventory.schluessel).toBe(1);
    expect(s.inventory.brief).toBe(1);
    expect(s.mission.step).toBe('m01.dach');
    const danach = tiefeKopie(s);
    // gleiche ID
    expect(SIM.apply(s, { t: 'OpenEnvelope', id: 'umschlag-1' }, w)).toEqual({ ok: true, repeated: true, events: [] });
    // neue ID, doppelt
    expect(SIM.apply(s, { t: 'OpenEnvelope', id: 'umschlag-2' }, w)).toEqual({ ok: true, repeated: true, events: [] });
    expect(SIM.apply(s, { t: 'OpenEnvelope', id: 'umschlag-3' }, w)).toEqual({ ok: true, repeated: true, events: [] });
    expect(s).toEqual(danach);
    expect(s.receipts.filter(q => q.id === QUITTUNG.umschlag.id)).toHaveLength(1);
  });

  it('verlangt die Nähe zum Briefkasten', () => {
    const { s, w } = spieleBis('m01.brief');
    stelle(s, w, { x: 10, y: 0, z: -6 });
    abgelehnt(s, w, { t: 'OpenEnvelope' }, 'zu_weit');
    // ein Geschoss höher direkt darüber zählt nicht
    const p = standplatz('p:briefkasten');
    stelle(s, w, { x: p.x, y: 3, z: p.z });
    abgelehnt(s, w, { t: 'OpenEnvelope' }, 'zu_weit');
  });
});

describe('Befehle im falschen Schritt', () => {
  interface Zeile { name: string; body: CommandBody; ort: Vec3; erlaubt: (step: StepId) => boolean }
  const ab = (step: StepId) => (x: StepId) => schrittIndex(x) >= schrittIndex(step);
  const nur = (...steps: StepId[]) => (x: StepId) => steps.includes(x);
  const TABELLE: Zeile[] = [
    { name: 'OpenEnvelope', body: { t: 'OpenEnvelope' }, ort: standplatz('p:briefkasten'), erlaubt: nur('m01.brief') },
    { name: 'OpenAtticDoor', body: { t: 'OpenAtticDoor' }, ort: standplatz('p:dachtuer'), erlaubt: nur('m01.dach') },
    { name: 'ConfirmCharacter', body: { t: 'ConfirmCharacter', look: standardLook('C'), origin: 'neuanfang' }, ort: standplatz('p:spiegel'), erlaubt: x => x === 'm02.spiegel' || ab('m04.toepfe')(x) },
    { name: 'OpenWindow', body: { t: 'OpenWindow' }, ort: standplatz('p:fenster'), erlaubt: nur('m03.fenster') },
    { name: 'FollowGaze', body: { t: 'FollowGaze' }, ort: standplatz('p:fenster'), erlaubt: nur('m03.blick') },
    { name: 'OpenDoorForMo', body: { t: 'OpenDoorForMo' }, ort: knoten('k:wohnung_tuer'), erlaubt: nur('m03.tuer') },
    { name: 'ExaminePot', body: { t: 'ExaminePot', pot: 'topf1' }, ort: standplatz('p:topf1'), erlaubt: nur('m04.toepfe') },
    { name: 'PhotographPot', body: { t: 'PhotographPot', pot: 'topf1' }, ort: standplatz('p:topf1'), erlaubt: () => false },
    { name: 'ReadMessage', body: { t: 'ReadMessage', msg: 'msg:paula:2' }, ort: standplatz('p:topf1'), erlaubt: nur('m04.paula') },
    { name: 'PickBell', body: { t: 'PickBell', pot: 'topf3' }, ort: standplatz('p:topf3'), erlaubt: nur('m05.glocke') },
    { name: 'PackSample', body: { t: 'PackSample', box: 'original', aroma: 'ohne' }, ort: standplatz('p:tisch'), erlaubt: nur('m05.tisch') },
    { name: 'ReplaceSample', body: { t: 'ReplaceSample' }, ort: standplatz('p:tisch'), erlaubt: () => false },
    { name: 'AcceptOrder', body: { t: 'AcceptOrder', order: ORDER }, ort: standplatz('p:tisch'), erlaubt: nur('m06.auftrag') },
    { name: 'DeliverSample', body: { t: 'DeliverSample', order: ORDER }, ort: standplatz('n:benno'), erlaubt: nur('m06.hof', 'm06.benno') },
    { name: 'Sleep', body: { t: 'Sleep' }, ort: standplatz('p:bett'), erlaubt: ab('m04.toepfe') },
    { name: 'FinishScene s03_kalle', body: { t: 'FinishScene', scene: 's03_kalle' }, ort: standplatz('p:fenster'), erlaubt: () => false },
    { name: 'FinishScene s03_mo', body: { t: 'FinishScene', scene: 's03_mo' }, ort: standplatz('p:fenster'), erlaubt: () => false },
    { name: 'FinishScene s06_benno', body: { t: 'FinishScene', scene: 's06_benno' }, ort: standplatz('n:benno'), erlaubt: () => false },
  ];
  const ERSTER: Record<string, StepId> = {
    OpenEnvelope: 'm01.brief', OpenAtticDoor: 'm01.dach', ConfirmCharacter: 'm02.spiegel', OpenWindow: 'm03.fenster', FollowGaze: 'm03.blick',
    OpenDoorForMo: 'm03.tuer', ExaminePot: 'm04.toepfe', PhotographPot: 'm04.toepfe', ReadMessage: 'm04.paula', PickBell: 'm05.glocke',
    PackSample: 'm05.tisch', ReplaceSample: 'm06.auftrag', AcceptOrder: 'm06.auftrag', DeliverSample: 'm06.hof', Sleep: 'm04.toepfe',
    'FinishScene s03_kalle': 'm03.blick', 'FinishScene s03_mo': 'm04.toepfe', 'FinishScene s06_benno': 'm07.mira',
  };

  it.each(SCHRITT_FOLGE.map(x => [x] as const))('im Schritt %s ändern unpassende Befehle nichts', (step) => {
    const basis = spieleBis(step);
    let geprueft = 0;
    for (const z of TABELLE) {
      if (z.erlaubt(step)) continue;
      const s = tiefeKopie(basis.s); const w = basis.w;
      if (step !== 'm01.bahn') stelle(s, w, z.ort);
      if (s.mission.step !== step) continue;   // schon das Hingehen hat den Schritt weitergeschaltet (Haustür, Hof)
      const vorher = tiefeKopie(s);
      const r = befehl(s, w, z.body);
      expect(s, `${z.name} im Schritt ${step} hat den Zustand verändert`).toEqual(vorher);
      expect(r.events, z.name).toEqual([]);
      if (schrittIndex(step) < schrittIndex(ERSTER[z.name])) {
        // zu früh: klare Ablehnung mit Hinweis
        expect(r.ok, `${z.name} im Schritt ${step}`).toBe(false);
        expect((r.hint ?? '').length, `${z.name}: Hinweis fehlt`).toBeGreaterThan(8);
        expect(r.reason).toBeDefined();
      } else {
        // schon vorbei: abgelehnt oder als Wiederholung ohne Wirkung gemeldet
        expect(r.ok === false || r.repeated === true, `${z.name} im Schritt ${step}`).toBe(true);
      }
      geprueft++;
    }
    // auf dem Heimweg schaltet schon das Betreten der Wohnung weiter: dort bleiben nur die Ziele außerhalb übrig
    // m20.heim: jeder Ort der Tabelle liegt in der Kiezstraße, und schon die Ankunft dort schaltet weiter
    expect(geprueft).toBeGreaterThanOrEqual(step === 'm09.heim' ? 3 : step === 'm20.heim' ? 0 : 13);
  });

  it('während der Bahnfahrt geht nichts außer Szene, Kamera und Einstellungen', () => {
    const { s, w } = spieleBis('m01.bahn');
    for (const z of TABELLE) expect(befehl(tiefeKopie(s), w, z.body).ok, z.name).toBe(false);
    abgelehnt(s, w, { t: 'Talk', npc: 'benno' }, 'falscher_schritt');
    abgelehnt(s, w, { t: 'BuyItem', item: 'topf' }, 'falscher_schritt');
    expect(befehl(s, w, { t: 'SetCamera', choice: 'schulter' }).ok).toBe(true);
    expect(befehl(s, w, { t: 'SetSetting', key: 'untertitel', value: false }).ok).toBe(true);
    expect(befehl(s, w, { t: 'FinishScene', scene: 's01_bahn' }).ok).toBe(true);
    expect(s.mission.step).toBe('m01.haustuer');
    expect(s.camera).toBe('schulter');
    expect(s.settings.untertitel).toBe(false);
  });

  it('während Mos Szene ruht alles, bis sie zu Ende ist', () => {
    const { s, w } = spieleBis('m03.tuer');
    stelle(s, w, knoten('k:wohnung_tuer'));
    const r = muss(s, w, { t: 'OpenDoorForMo' });
    expect(r.events).toEqual([{ t: 'door', door: 'tuer:dach', open: true }, { t: 'scene', scene: 's03_mo' }]);
    expect(s.flags.szene).toBe('s03_mo');
    expect(s.mission.done).toEqual(['M01', 'M02']);
    expect(w.doorOpen('tuer:dach', s)).toBe(true);
    expect(SIM.targets(s, w)).toEqual([]);
    expect(SIM.goal(s).mission).toBe('M03');
    stelle(s, w, standplatz('p:topf1'));
    abgelehnt(s, w, { t: 'ExaminePot', pot: 'topf1' }, 'falscher_schritt');
    stelle(s, w, standplatz('p:bett'));
    abgelehnt(s, w, { t: 'Sleep' }, 'falscher_schritt');
    const ende = muss(s, w, { t: 'FinishScene', scene: 's03_mo' });
    expect(ende.events).toContainEqual({ t: 'missionDone', mission: 'M03' });
    expect(ende.events).toContainEqual({ t: 'phone', app: 'freigeschaltet' });
    expect(ende.events).toContainEqual({ t: 'contact', npc: 'mo' });
    expect(s.phone.freigeschaltet).toBe(true);
    expect(s.phone.apps).toEqual(expect.arrayContaining(['ziele', 'rucksack', 'einstellungen', 'kontakte', 'chat']));
    expect(s.weather).toBe('klar');
    expect(s.flags.uhr).toBe(true);
    expect(s.messages.map(m => m.id)).toEqual(['msg:mo:1']);
    expect(befehl(s, w, { t: 'FinishScene', scene: 's03_mo' })).toEqual({ ok: true, repeated: true, events: [] });
  });
});

describe('Befehlshülle', () => {
  it('gleiche Befehls-ID wirkt nur einmal, die Liste bleibt auf 300 begrenzt', () => {
    const { s, w } = spieleBis('m01.haustuer');
    expect(SIM.apply(s, { t: 'SetCamera', choice: 'schulter', id: 'k1' }, w).ok).toBe(true);
    expect(SIM.apply(s, { t: 'SetCamera', choice: 'ich', id: 'k1' }, w)).toEqual({ ok: true, repeated: true, events: [] });
    expect(s.camera).toBe('schulter');
    for (let i = 0; i < 700; i++) SIM.apply(s, { t: 'SetCamera', choice: i % 2 ? 'schulter' : 'ich', id: `viele-${i}` }, w);
    expect(s.seenCommands).toHaveLength(300);
    expect(s.seenCommands[299]).toBe('viele-699');
  });

  it('lehnt Befehle ohne ID, aus einer anderen Welt und unbekannte Befehle ab', () => {
    const { s, w } = spieleBis('m01.haustuer');
    const vorher = tiefeKopie(s);
    expect(SIM.apply(s, { t: 'SetCamera', choice: 'schulter', id: '' }, w).reason).toBe('ungueltig');
    expect(SIM.apply(s, { t: 'SetCamera', choice: 'schulter', id: 'x', worldId: 'fremd' }, w).reason).toBe('ungueltig');
    expect(SIM.apply(s, { t: 'Zaubern', id: 'y' } as never, w).reason).toBe('unbekannt');
    expect(SIM.apply(s, { t: 'SetCamera', choice: 'vogel', id: 'z' } as never, w).reason).toBe('ungueltig');
    expect(SIM.apply(s, { t: 'SetSetting', key: 'musik', value: 7, id: 'm' }, w).reason).toBe('ungueltig');
    expect(SIM.apply(s, { t: 'SetSetting', key: 'gibtsnicht', value: 1, id: 'n' } as never, w).reason).toBe('unbekannt');
    expect(s).toEqual(vorher);
    const rev = s.revision;
    expect(SIM.apply(s, { t: 'SetSetting', key: 'musik', value: 0.25, id: 'o' }, w).ok).toBe(true);
    expect(s.settings.musik).toBe(0.25);
    expect(s.revision).toBe(rev + 1);
  });
});

describe('M02 bis M05', () => {
  it('die Dachtür braucht den Schlüssel und die Nähe', () => {
    const { s, w } = spieleBis('m01.dach');
    stelle(s, w, knoten('k:flur0'));
    abgelehnt(s, w, { t: 'OpenAtticDoor' }, 'zu_weit');
    stelle(s, w, standplatz('p:dachtuer'));
    delete s.inventory.schluessel;
    expect(abgelehnt(s, w, { t: 'OpenAtticDoor' }, 'fehlt').hint).toMatch(/Schlüssel/);
    s.inventory.schluessel = 1;
    expect(w.doorOpen('tuer:dach', s)).toBe(false);
    const r = muss(s, w, { t: 'OpenAtticDoor' });
    expect(r.events).toContainEqual({ t: 'missionDone', mission: 'M01' });
    expect(w.doorOpen('tuer:dach', s)).toBe(true);
  });

  it('der Editor prüft Aussehen und Herkunft; später ändert der Spiegel nur das Aussehen', () => {
    const { s, w } = spieleBis('m02.spiegel');
    stelle(s, w, standplatz('p:spiegel'));
    abgelehnt(s, w, { t: 'ConfirmCharacter', look: { ...standardLook('A'), name: 'X1' }, origin: 'kiezkind' }, 'ungueltig');
    abgelehnt(s, w, { t: 'ConfirmCharacter', look: { ...standardLook('A'), haarfarbe: 99 }, origin: 'kiezkind' }, 'ungueltig');
    abgelehnt(s, w, { t: 'ConfirmCharacter', look: standardLook('A'), origin: 'pirat' as never }, 'ungueltig');
    const r = muss(s, w, { t: 'ConfirmCharacter', look: { ...standardLook('C'), name: '  Jo-Ann  ' }, origin: 'kiezkind' });
    expect(r.events).toContainEqual({ t: 'character' });
    expect(s.player.look?.name).toBe('Jo-Ann');
    expect(s.player.origin).toBe('kiezkind');
    expect(s.mission.done).toEqual(['M01', 'M02']);
    const frei = spieleBis('m05.glocke', { origin: 'kiezkind' });
    stelle(frei.s, frei.w, standplatz('p:spiegel'));
    abgelehnt(frei.s, frei.w, { t: 'ConfirmCharacter', look: standardLook('C'), origin: 'rueckkehrer' }, 'ungueltig');
    muss(frei.s, frei.w, { t: 'ConfirmCharacter', look: { ...standardLook('C'), name: 'Neu' }, origin: 'kiezkind' });
    expect(frei.s.player.look?.name).toBe('Neu');
    expect(frei.s.player.origin).toBe('kiezkind');
    expect(frei.s.mission.step).toBe('m05.glocke');
  });

  it('Fenster, Kalle und Mo: Brötchen weg, Tür zu, solange es klopft', () => {
    const { s, w } = spieleBis('m03.fenster');
    expect(s.inventory.broetchen).toBe(1);
    stelle(s, w, standplatz('p:fenster'));
    const r = muss(s, w, { t: 'OpenWindow' });
    expect(r.events).toContainEqual({ t: 'scene', scene: 's03_kalle' });
    expect(r.events).toContainEqual({ t: 'item', item: 'broetchen', delta: -1 });
    expect(s.inventory.broetchen).toBeUndefined();
    expect(s.flags.fensterOffen).toBe(true);
    abgelehnt(s, w, { t: 'FollowGaze' }, 'falscher_schritt');   // erst die Szene
    muss(s, w, { t: 'FinishScene', scene: 's03_kalle' });
    stelle(s, w, knoten('k:wohnung_tuer'));
    stelle(s, w, { x: 7.6, y: 9, z: -3.4 });
    abgelehnt(s, w, { t: 'FollowGaze' }, 'zu_weit');
    stelle(s, w, standplatz('p:fenster'));
    const g = muss(s, w, { t: 'FollowGaze' });
    expect(g.events).toContainEqual({ t: 'step', step: 'm03.tuer', mission: 'M03' });
    expect(w.doorOpen('tuer:dach', s)).toBe(false);
    abgelehnt(s, w, { t: 'OpenDoorForMo' }, 'zu_weit');
    abgelehnt(s, w, { t: 'Talk', npc: 'mo' }, 'falscher_schritt');
  });

  it('Fotos erst nach dem Untersuchen, in beliebiger Reihenfolge, 1/3 bis 3/3', () => {
    const { s, w } = spieleBis('m04.toepfe');
    stelle(s, w, standplatz('p:tisch'));
    abgelehnt(s, w, { t: 'ExaminePot', pot: 'topf2' }, 'zu_weit');
    stelle(s, w, standplatz('p:topf2'));
    abgelehnt(s, w, { t: 'ExaminePot', pot: 'topf9' }, 'unbekannt');
    expect(abgelehnt(s, w, { t: 'PhotographPot', pot: 'topf3' }, 'fehlt').hint).toMatch(/dreh ihn um/);
    const e = muss(s, w, { t: 'ExaminePot', pot: 'topf3' });
    expect(e.events).toContainEqual({ t: 'contact', npc: 'paula' });
    expect(e.events).toContainEqual({ t: 'message', msg: 'msg:mo:2', kontakt: 'mo' });
    expect(s.contacts.find(c => c.id === 'paula')?.bekannt).toBe(true);
    expect(befehl(s, w, { t: 'ExaminePot', pot: 'topf3' })).toEqual({ ok: true, repeated: true, events: [] });
    const zweite = muss(s, w, { t: 'ExaminePot', pot: 'topf1' });
    expect(zweite.events).toEqual([]);   // Paulas Kontakt kommt nur einmal
    abgelehnt(s, w, { t: 'PhotographPot', pot: 'topf2' }, 'fehlt');
    const f1 = muss(s, w, { t: 'PhotographPot', pot: 'topf3' });
    expect(f1.events).toContainEqual({ t: 'photo', pot: 'topf3', n: 1 });
    expect(f1.events).toContainEqual({ t: 'phone', app: 'album' });
    expect(SIM.goal(s).fortschritt).toBe('1/3');
    expect(befehl(s, w, { t: 'PhotographPot', pot: 'topf3' })).toEqual({ ok: true, repeated: true, events: [] });
    expect(muss(s, w, { t: 'PhotographPot', pot: 'topf1' }).events).toContainEqual({ t: 'photo', pot: 'topf1', n: 2 });
    expect(s.mission.step).toBe('m04.toepfe');
    muss(s, w, { t: 'ExaminePot', pot: 'topf2' });
    const f3 = muss(s, w, { t: 'PhotographPot', pot: 'topf2' });
    expect(f3.events).toContainEqual({ t: 'photo', pot: 'topf2', n: 3 });
    expect(f3.events).toContainEqual({ t: 'message', msg: 'msg:paula:2', kontakt: 'paula' });
    expect(s.mission.step).toBe('m04.paula');
    expect(s.album.map(a => a.id).sort()).toEqual(['foto:topf1', 'foto:topf2', 'foto:topf3']);
    expect(s.messages.find(m => m.id === 'msg:du:2')?.fotos).toEqual(['topf1', 'topf2', 'topf3']);
    // Paulas Antwort lesen schließt M04 ab und bringt Lexikon 001
    abgelehnt(s, w, { t: 'ReadMessage', msg: 'msg:gibtsnicht' }, 'unbekannt');
    const l = muss(s, w, { t: 'ReadMessage', msg: 'msg:paula:2' });
    expect(l.events).toContainEqual({ t: 'album', entry: 'flora:001' });
    expect(l.events).toContainEqual({ t: 'missionDone', mission: 'M04' });
    expect(s.album.find(a => a.id === 'flora:001')?.art).toBe('flora');
    expect(befehl(s, w, { t: 'ReadMessage', msg: 'msg:paula:2' })).toEqual({ ok: true, repeated: true, events: [] });
  });

  it('die Glocke gibt es nur am reifen Topf', () => {
    const { s, w } = spieleBis('m05.glocke');
    stelle(s, w, standplatz('p:topf1'));
    expect(abgelehnt(s, w, { t: 'PickBell', pot: 'topf1' }, 'nicht_reif').hint).toMatch(/eingerolltes Blatt/);
    expect(abgelehnt(s, w, { t: 'PickBell', pot: 'topf2' }, 'nicht_reif').hint).toMatch(/drei blauen Glocken/);
    abgelehnt(s, w, { t: 'PackSample', box: 'original', aroma: 'ohne' }, 'fehlt');
    const r = muss(s, w, { t: 'PickBell', pot: 'topf3' });
    expect(r.events).toContainEqual({ t: 'item', item: 'glocke001', delta: 1 });
    expect(s.pots[2].gepflueckt).toBe(true);
    expect(s.pots.map(p => p.stage)).toEqual([1, 2, 3]);
    expect(befehl(s, w, { t: 'PickBell', pot: 'topf3' })).toEqual({ ok: true, repeated: true, events: [] });
    expect(s.inventory.glocke001).toBe(1);
  });

  it('verpackt genau ein Muster: nur Originalschachtel, nur ohne Aroma, kein Geld', () => {
    const { s, w } = spieleBis('m05.tisch');
    stelle(s, w, standplatz('p:topf1'));
    abgelehnt(s, w, { t: 'PackSample', box: 'original', aroma: 'ohne' }, 'zu_weit');
    stelle(s, w, standplatz('p:tisch'));
    expect(abgelehnt(s, w, { t: 'PackSample', box: 'original', aroma: 'zitrone' as never }, 'ungueltig').hint).toMatch(/noch gesperrt/);
    abgelehnt(s, w, { t: 'PackSample', box: 'gold' as never, aroma: 'ohne' }, 'ungueltig');
    const geld = s.cent;
    const r = muss(s, w, { t: 'PackSample', box: 'original', aroma: 'ohne' });
    expect(s.inventory.muster001).toBe(1);
    expect(s.inventory.glocke001).toBeUndefined();
    expect(s.cent).toBe(geld);
    expect(r.events.some(e => e.t === 'money')).toBe(false);
    expect(r.events).toContainEqual({ t: 'order', order: ORDER, status: 'angeboten' });
    expect(r.events).toContainEqual({ t: 'message', msg: 'msg:benno:1', kontakt: 'benno' });
    expect(s.orders).toEqual([{ id: ORDER, von: 'benno', item: 'muster001', menge: 1, preisCent: 1300, ort: 'hof', status: 'angeboten' }]);
    expect(s.phone.apps).toContain('auftraege');
    expect(s.mission.step).toBe('m06.auftrag');
    // Wiederholung: abgelehnt, kein zweites Muster
    abgelehnt(s, w, { t: 'PackSample', box: 'original', aroma: 'ohne' }, 'schon_erledigt');
    expect(s.inventory.muster001).toBe(1);
  });
});

describe('M06: Auftrag und Übergabe', () => {
  it('ohne angenommenen Auftrag verweist Benno aufs Handy; Annehmen im Hof springt direkt zu Benno', () => {
    const { s, w } = spieleBis('m06.auftrag');
    stelle(s, w, knoten('k:gasse_m'));
    stelle(s, w, standplatz('n:benno'));
    expect(s.mission.step).toBe('m06.auftrag');
    abgelehnt(s, w, { t: 'DeliverSample', order: ORDER }, 'falscher_schritt');
    abgelehnt(s, w, { t: 'DeliverSample', order: 'order:fremd' }, 'unbekannt');
    const t = muss(s, w, { t: 'Talk', npc: 'benno' });
    expect(t.events[0]).toMatchObject({ t: 'line', sprecher: 'benno' });
    expect((t.events[0] as { text: string }).text).toMatch(/Handy/);
    expect(SIM.targets(s, w).find(z => z.id === 'ziel:benno')?.action).toEqual({ do: 'cmd', cmd: { t: 'Talk', npc: 'benno' } });
    const a = muss(s, w, { t: 'AcceptOrder', order: ORDER });
    expect(a.events).toContainEqual({ t: 'order', order: ORDER, status: 'aktiv' });
    expect(s.mission.step).toBe('m06.benno');
    expect(s.mission.hofWeg).toBe('gasse');
    expect(s.orders[0].preisCent).toBe(1300);
    expect(befehl(s, w, { t: 'AcceptOrder', order: ORDER })).toEqual({ ok: true, repeated: true, events: [] });
    expect(SIM.targets(s, w).find(z => z.id === 'ziel:benno')).toMatchObject({ ziel: true, sicht: true, range: 1.6, action: { do: 'ui', screen: 'uebergabe', arg: ORDER } });
  });

  it('lehnt die Übergabe ab: zu weit, ohne Sicht, ohne Muster', () => {
    const { s, w } = spieleBis('m06.benno');
    // noch an der Hoftür: 2,9 m entfernt
    expect(abgelehnt(s, w, { t: 'DeliverSample', order: ORDER }, 'zu_weit').hint).toMatch(/Innenhof/);
    stelle(s, w, { x: 5, y: 0, z: -14.3 });   // 1,7 m
    abgelehnt(s, w, { t: 'DeliverSample', order: ORDER }, 'zu_weit');
    stelle(s, w, { x: 5, y: 0, z: -14.45 });  // 1,55 m
    w.sicht = false;
    abgelehnt(s, w, { t: 'DeliverSample', order: ORDER }, 'keine_sicht');
    abgelehnt(s, w, { t: 'Talk', npc: 'benno' }, 'keine_sicht');
    w.sicht = true;
    delete s.inventory.muster001;
    expect(abgelehnt(s, w, { t: 'DeliverSample', order: ORDER }, 'fehlt').hint).toMatch(/Arbeitstisch/);
    expect(s.cent).toBe(8000);
    expect(s.mission.done).not.toContain('M06');
    s.inventory.muster001 = 1;
    const r = muss(s, w, { t: 'DeliverSample', order: ORDER });
    expect(r.events.map(e => e.t)).toEqual(expect.arrayContaining(['item', 'money', 'delivered', 'order', 'contact', 'missionDone', 'step', 'scene']));
    expect(r.events).toContainEqual({ t: 'delivered', order: ORDER, cent: 1300, npc: 'benno' });
    expect(s.today).toEqual({ start: 8000, einnahmen: 1300, ausgaben: 0, uebergaben: 1 });
    expect(s.flags.szene).toBe('s06_benno');
    muss(s, w, { t: 'FinishScene', scene: 's06_benno' });
    expect(s.flags.szene).toBe('');
  });

  it('ersetzt ein fehlendes Muster kostenlos am Tisch – nur wenn es fehlt und nur vor dem Abschluss', () => {
    const frueh = spieleBis('m05.tisch');
    stelle(frueh.s, frueh.w, standplatz('p:tisch'));
    abgelehnt(frueh.s, frueh.w, { t: 'ReplaceSample' }, 'falscher_schritt');

    const { s, w } = spieleBis('m06.hof');
    stelle(s, w, standplatz('p:tisch'));
    abgelehnt(s, w, { t: 'ReplaceSample' }, 'schon_erledigt');   // Muster ist noch da
    delete s.inventory.muster001;
    expect(SIM.goal(s).text).toMatch(/Arbeitstisch/);
    expect(SIM.waypoint(s, w)?.zone).toBe('wohnung');
    expect(SIM.targets(s, w).find(z => z.id === 'ziel:tisch')).toMatchObject({ ziel: true, action: { do: 'ui', screen: 'tisch', arg: 'ersatz' } });
    stelle(s, w, standplatz('p:bett'));
    abgelehnt(s, w, { t: 'ReplaceSample' }, 'zu_weit');
    stelle(s, w, standplatz('p:tisch'));
    const r = muss(s, w, { t: 'ReplaceSample' });
    expect(r.events).toContainEqual({ t: 'item', item: 'muster001', delta: 1 });
    expect(s.inventory.muster001).toBe(1);
    expect(s.cent).toBe(8000);
    expect(s.receipts).toHaveLength(1);
    abgelehnt(s, w, { t: 'ReplaceSample' }, 'schon_erledigt');

    const ende = spieleBis('m07.mira');
    stelle(ende.s, ende.w, standplatz('p:tisch'));
    expect(ende.s.inventory.muster001).toBeUndefined();
    abgelehnt(ende.s, ende.w, { t: 'ReplaceSample' }, 'schon_erledigt');
    abgelehnt(ende.s, ende.w, { t: 'PackSample', box: 'original', aroma: 'ohne' }, 'schon_erledigt');
    expect(ende.s.cent).toBe(9300);
  });

  it('Herkunft färbt den Einstieg: Kiezkind, Rückkehrer, Unternehmer', () => {
    const kiez = spieleBis('m07.mira', { origin: 'kiezkind' }).s;
    expect(kiez.messages.map(m => m.id)).toContain('msg:benno:3');
    const rueck = spieleBis('m05.glocke', { origin: 'rueckkehrer' }).s;
    expect(rueck.messages.map(m => m.id)).toContain('msg:mo:rueckkehrer');
    const firma = spieleBis('m07.mira', { origin: 'unternehmer' }).s;
    expect(firma.messages.map(m => m.id)).toContain('msg:mo:unternehmer');
    const neu = spieleBis('m07.mira', { origin: 'neuanfang' }).s;
    expect(neu.messages.map(m => m.id)).toEqual(['msg:mo:1', 'msg:mo:2', 'msg:du:1', 'msg:paula:1', 'msg:du:2', 'msg:paula:2', 'msg:benno:1', 'msg:benno:2', 'msg:mo:rad']);
  });
});

describe('Vertrauenskasse', () => {
  it('Topf kostet 800 Cent: nur an der Kasse, nur mit Geld, jede Quittung eigen', () => {
    const arm = spieleBis('m01.brief');
    stelle(arm.s, arm.w, knoten('k:haus_vor')); stelle(arm.s, arm.w, knoten('k:laden_s')); stelle(arm.s, arm.w, standplatz('p:kasse'));
    expect(abgelehnt(arm.s, arm.w, { t: 'BuyItem', item: 'topf' }, 'kein_geld').hint).toMatch(/8,00 €.*0,00 €/);

    const { s, w } = spieleBis('m01.dach');
    abgelehnt(s, w, { t: 'BuyItem', item: 'topf' }, 'zu_weit');
    stelle(s, w, knoten('k:laden_s')); stelle(s, w, standplatz('p:kasse'));
    abgelehnt(s, w, { t: 'BuyItem', item: 'kran' as never }, 'unbekannt');
    for (let i = 1; i <= 10; i++) {
      const r = muss(s, w, { t: 'BuyItem', item: 'topf' });
      expect(r.events).toContainEqual({ t: 'money', delta: -800, total: 8000 - 800 * i, receipt: `rcpt:shop:topf:${i}` });
      expect(r.events).toContainEqual({ t: 'bought', item: 'topf', cent: 800 });
    }
    expect(s.cent).toBe(0);
    expect(s.inventory.topf).toBe(10);
    expect(s.today).toEqual({ start: 8000, einnahmen: 0, ausgaben: 8000, uebergaben: 0 });
    abgelehnt(s, w, { t: 'BuyItem', item: 'topf' }, 'kein_geld');
    expect(s.cent).toBe(0);
    expect(new Set(s.receipts.map(q => q.id)).size).toBe(11);
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});

describe('Determinismus', () => {
  it('gleicher Seed und gleiche Befehle ergeben denselben Zustand', () => {
    const lauf = (seed: number) => {
      const { s, w } = spieleBis('m07.mira', { seed, hofWeg: 'gasse', vorkauf: true, origin: 'kiezkind' });
      const zeilen: string[] = [];
      for (let i = 0; i < 4; i++) {
        const r = SIM.apply(s, { t: 'Talk', npc: 'benno', id: `rede-${i}` }, w);
        zeilen.push((r.events[0] as { text: string }).text);
      }
      for (let i = 0; i < 400; i++) SIM.tick(s, w, 1 / 30, { x: 0.3, z: 1, sprint: i % 50 < 10 }, 0.7, false);
      return { s, zeilen };
    };
    const a = lauf(11), b = lauf(11), c = lauf(12);
    expect(a.s).toEqual(b.s);
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
    expect(a.zeilen).toEqual(b.zeilen);
    expect(new Set(a.zeilen).size).toBe(3);          // drei Zeilen wechseln sich ab
    expect(c.zeilen[0]).not.toBe(a.zeilen[0]);       // der Seed bestimmt, womit es beginnt
    expect(c.s.seed).toBe(12);
  });
});
