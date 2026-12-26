/**
 * Beispiel-Spielstände für die Testseite (dev/hud.html) und die Prüfungen der Oberfläche. Nicht Teil des Spiels:
 * die echten Inhalte erzeugt die Simulation.
 */
import { SCHEMA_VERSION, WORLD_ID, type ChatMessage, type GameState } from '../../domain/types';

export type BeispielStufe = 'ankunft' | 'frueh' | 'spaet' | 'fertig';

const nachrichten = (stufe: BeispielStufe): ChatMessage[] => {
  if (stufe === 'ankunft' || stufe === 'frueh') return [];
  const fertig = stufe === 'fertig';
  return [
    { id: 'msg:mo:1', von: 'mo', kontakt: 'mo', text: 'Paula kennt sich mit dem Grünzeug aus. Ich schick dir ihren Kontakt.', day: 1, minute: 1105, gelesen: true },
    { id: 'msg:du:paula:1', von: 'du', kontakt: 'paula', text: 'Hallo Paula, Mo meint, du erkennst die Zeichen auf den Töpfen.', day: 1, minute: 1128, gelesen: true, fotos: ['topf1', 'topf2', 'topf3'] },
    { id: 'msg:paula:1', von: 'paula', kontakt: 'paula', text: 'Das ist Wilhelms alte Zählung. Drei Striche heißt: Die ist fertig. Nimm nur die blaue Glocke.', day: 1, minute: 1136, gelesen: true },
    { id: 'msg:mo:2', von: 'mo', kontakt: 'mo', text: 'Benno vom Eck 24 fragt nach dir. Sei nett, er schuldet mir noch eine Pizza.', day: 1, minute: 1171, gelesen: true },
    { id: 'msg:benno:1', von: 'benno', kontakt: 'benno', text: 'Bin hinten im Hof. Komm durch!', day: 1, minute: 1180, gelesen: fertig, order: 'order:benno-001' },
  ];
};

/** ankunft = M01 ohne Handy, frueh = Handy mit vier Kacheln, spaet = M06 vor der Annahme, fertig = Etappe 1 geschafft. */
export function beispielZustand(stufe: BeispielStufe): GameState {
  const spaet = stufe === 'spaet' || stufe === 'fertig'; const fertig = stufe === 'fertig'; const ankunft = stufe === 'ankunft';
  const s: GameState = {
    schemaVersion: SCHEMA_VERSION, worldId: WORLD_ID, slotId: 'beispiel', mode: 'einzel', revision: fertig ? 61 : spaet ? 44 : 9, seed: 7,
    clock: { day: 1, minute: fertig ? 1198 : spaet ? 1180 : 1040, total: 180 },
    weather: 'regen',
    player: { pos: { x: 4, y: 0, z: 2.5 }, yaw: 0, safe: { x: 4, y: 0, z: 2.5 }, zone: 'strasse', look: null, origin: null },
    camera: 'schulter',
    cent: ankunft ? 0 : fertig ? 9300 : 8000,
    inventory: ankunft ? { broetchen: 1 } : spaet ? (fertig ? { schluessel: 1, brief: 1 } : { muster001: 1, schluessel: 1, brief: 1 }) : { schluessel: 1, brief: 1, broetchen: 1 },
    pots: [
      { id: 'topf1', flora: '001', stage: 3, zeichen: 3, untersucht: spaet, fotografiert: spaet, gepflueckt: spaet },
      { id: 'topf2', flora: '001', stage: 1, zeichen: 1, untersucht: spaet, fotografiert: spaet, gepflueckt: false },
      { id: 'topf3', flora: '001', stage: 2, zeichen: 2, untersucht: spaet, fotografiert: spaet, gepflueckt: false },
    ],
    mission: {
      current: fertig ? null : spaet ? 'M06' : 'M01', step: fertig ? 'frei' : spaet ? 'm06.auftrag' : ankunft ? 'm01.haustuer' : 'm01.dach',
      done: fertig ? ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'] : spaet ? ['M01', 'M02', 'M03', 'M04', 'M05'] : [], hofWeg: fertig ? 'laden' : null,
    },
    flags: ankunft ? {} : { uhr: true },
    contacts: [
      { id: 'mo', bekannt: spaet, stamm: false }, { id: 'paula', bekannt: spaet, stamm: false }, { id: 'benno', bekannt: spaet, stamm: false },
    ],
    messages: nachrichten(stufe),
    orders: spaet ? [{ id: 'order:benno-001', von: 'benno', item: 'muster001', menge: 1, preisCent: 1300, ort: 'hof', status: fertig ? 'erledigt' : 'angeboten' }] : [],
    receipts: ankunft ? [] : [
      { id: 'rcpt:m01:umschlag', cent: 8000, text: 'Wilhelms Umschlag', day: 1, minute: 1032 },
      ...(fertig ? [{ id: 'rcpt:order:benno-001', cent: 1300, text: 'Benno · 1 Muster', day: 1, minute: 1196 }] : []),
    ],
    seenCommands: [],
    album: spaet ? [
      { id: 'foto:topf1', art: 'foto', titel: 'Topf links', day: 1 }, { id: 'foto:topf2', art: 'foto', titel: 'Topf Mitte', day: 1 },
      { id: 'foto:topf3', art: 'foto', titel: 'Topf rechts', day: 1 }, { id: 'flora:001', art: 'flora', titel: 'Kiez Kush', day: 1 },
    ] : [],
    phone: {
      freigeschaltet: !ankunft,
      apps: ankunft ? [] : spaet ? ['ziele', 'rucksack', 'einstellungen', 'kontakte', 'chat', 'album', 'auftraege', 'karte'] : ['ziele', 'rucksack', 'einstellungen'],
    },
    today: { start: ankunft ? 0 : 8000, einnahmen: fertig ? 1300 : 0, ausgaben: 0, uebergaben: fertig ? 1 : 0 },
    stats: { schritte: 412, spielSek: 900 },
    settings: { musik: 0.6, stimmen: 0.8, umgebung: 0.7, untertitel: true, wenigerBewegung: false, testmodus: false },
  };
  return s;
}
