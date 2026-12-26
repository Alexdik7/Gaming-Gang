/**
 * Kiezphone in Etappe 1: Was jede App zeigt – rein aus dem Spielstand abgeleitet (kein DOM).
 * Kacheln laut STIL-UI: Rucksack, Ziele, Bericht und Einstellungen von Anfang an (das Handy selbst kommt mit Mo,
 * Ende M03), Kontakte nach M03, Album mit dem ersten Foto in M04, Aufträge mit Bennos Nachricht.
 */
import type { AlbumEntry, ChatMessage, DayStats, GameState, ItemId, MissionId, NpcId, Order, PhoneApp } from '../domain/types';
import { AUSBLICK, MISSIONEN, MISSION_FOLGE, SCHRITTE } from './missionen';
import { KONTAKTE, KONTAKT_FOLGE } from './kontakte';
import { DINGE, FLORA } from './flora';
import { AUFTRAG_BENNO } from './shop';

export interface AppDef { id: PhoneApp | 'bericht'; name: string; ab: string }
/** Reihenfolge im Raster; fehlende Kacheln rücken auf. */
export const HANDY_APPS: readonly AppDef[] = [
  { id: 'auftraege', name: 'Aufträge', ab: 'Bennos Nachricht (Beginn M06)' },
  { id: 'ziele', name: 'Ziele', ab: 'M01' },
  { id: 'rucksack', name: 'Rucksack', ab: 'M01' },
  { id: 'kontakte', name: 'Kontakte', ab: 'Ende M03' },
  { id: 'album', name: 'Album', ab: 'erstes Foto in M04' },
  { id: 'bericht', name: 'Bericht', ab: 'erste Buchung (80 €)' },
  { id: 'einstellungen', name: 'Einstellungen', ab: 'M01' },
];

/** Sichtbare Kacheln. Vor dem Ende von M03 bleibt das Handy in der Tasche: leere Liste. */
export function handyApps(s: GameState): AppDef[] {
  if (!s.phone.freigeschaltet) return [];
  return HANDY_APPS.filter(a => (a.id === 'bericht' ? s.receipts.length > 0 : s.phone.apps.includes(a.id)));
}

export interface ZielZeile { id: string; titel: string; text: string; status: 'erledigt' | 'aktiv' | 'gesperrt'; fortschritt?: string }
/** Ziele-App: erledigte und die aktive Mission, dazu der gesperrte Ausblick auf M07. Kein Zeitlimit. */
export function zieleApp(s: GameState): ZielZeile[] {
  const out: ZielZeile[] = [];
  for (const m of MISSION_FOLGE) {
    if (s.mission.done.includes(m)) out.push({ id: m, titel: MISSIONEN[m].titel, text: MISSIONEN[m].abschluss, status: 'erledigt' });
    else if (s.mission.current === m) {
      const z: ZielZeile = { id: m, titel: MISSIONEN[m].titel, text: SCHRITTE[s.mission.step].ziel, status: 'aktiv' };
      if (s.mission.step === 'm04.toepfe') z.fortschritt = `${s.pots.filter(p => p.fotografiert).length}/${s.pots.length}`;
      out.push(z);
    }
  }
  // gesperrt darunter: die nächste Mission, am Ende der Ausblick auf den nächsten Teil
  const i = s.mission.current ? MISSION_FOLGE.indexOf(s.mission.current) : -1;
  const next = i >= 0 ? MISSION_FOLGE[i + 1] : undefined;
  if (next) out.push({ id: next, titel: MISSIONEN[next].titel, text: 'Kommt als Nächstes.', status: 'gesperrt' });
  else out.push({ id: AUSBLICK.id, titel: AUSBLICK.titel, text: s.mission.step === 'frei' ? AUSBLICK.grund : AUSBLICK.unterzeile, status: 'gesperrt' });
  return out;
}

export interface KontaktZeile { id: NpcId; name: string; ort: string; stamm: boolean; ungelesen: number; letzte: string }
/** Kontakte-App: bekannte Personen in fester Folge, mit der letzten Nachricht. */
export function kontakteApp(s: GameState): KontaktZeile[] {
  return KONTAKT_FOLGE.filter(id => s.contacts.some(c => c.id === id && c.bekannt)).map(id => {
    const ms = chatVerlauf(s, id);
    return {
      id, name: KONTAKTE[id].name, ort: KONTAKTE[id].ort, stamm: !!s.contacts.find(c => c.id === id)?.stamm,
      ungelesen: ms.filter(m => !m.gelesen && m.von !== 'du').length, letzte: ms.length ? ms[ms.length - 1].text : '',
    };
  });
}

/** Nachrichtenverlauf mit einer Person in der Reihenfolge des Eingangs. */
export function chatVerlauf(s: GameState, kontakt: NpcId): ChatMessage[] { return s.messages.filter(m => m.kontakt === kontakt); }

/** Album: die drei Topffotos, danach Lexikon 001. */
export function albumApp(s: GameState): { fotos: AlbumEntry[]; lexikon: Array<AlbumEntry & { name: string; text: string }> } {
  return {
    fotos: s.album.filter(a => a.art === 'foto'),
    lexikon: s.album.filter(a => a.art === 'flora').map(a => ({ ...a, name: FLORA['001'].name, text: FLORA['001'].lexikon })),
  };
}

export interface AuftragZeile { order: Order; titel: string; text: string; treffpunkt: string; preisCent: number; taste: 'annehmen' | 'unterwegs' | 'erledigt' }
/** Aufträge-App: Bennos Auftrag mit dem festen Preis aus dem Spielstand (nie aus einem Text). */
export function auftraegeApp(s: GameState): AuftragZeile[] {
  return s.orders.map(o => ({
    order: o, titel: o.id === AUFTRAG_BENNO.id ? AUFTRAG_BENNO.titel : o.id, text: o.id === AUFTRAG_BENNO.id ? AUFTRAG_BENNO.text : '',
    treffpunkt: o.id === AUFTRAG_BENNO.id ? AUFTRAG_BENNO.treffpunkt : o.ort, preisCent: o.preisCent,
    taste: o.status === 'angeboten' ? 'annehmen' : o.status === 'aktiv' ? 'unterwegs' : 'erledigt',
  }));
}

/** Rucksack: Gegenstände mit Name, Verwendung und Menge. Nichts davon ist in Etappe 1 verkäuflich. */
export function rucksackApp(s: GameState): Array<{ item: ItemId; name: string; text: string; menge: number; verkaeuflich: boolean }> {
  const folge: ItemId[] = ['muster001', 'glocke001', 'rahmen', 'ankerschluessel', 'schluessel', 'gruenderfoto', 'brief', 'rad', 'broetchen', 'topf'];
  return folge.filter(i => (s.inventory[i] ?? 0) > 0).map(i => ({ item: i, name: DINGE[i].name, text: DINGE[i].text, menge: s.inventory[i] ?? 0, verkaeuflich: DINGE[i].verkaeuflich }));
}

/** Tagesbericht als Zwischenstand: Start + Einnahmen − Ausgaben = Kontostand. */
export function berichtApp(s: GameState): DayStats & { ende: number; tag: number; buchungen: GameState['receipts'] } {
  return { ...s.today, ende: s.cent, tag: s.clock.day, buchungen: s.receipts.filter(q => q.day === s.clock.day) };
}

export type { MissionId };
