/**
 * Kiezphone – reine Ableitungen aus dem Spielzustand (ohne DOM). Alle Inhalte (Nachrichten, Aufträge, Quittungen, Album)
 * kommen aus dem GameState; hier stehen nur Beschriftungen.
 */
import type { ChatMessage, GameState, ItemId, MissionId, NpcId, Order, PhoneApp, Receipt, StepId } from '../../domain/types';
import { ZONES } from '../../world/layout';
import type { IconName } from '../icon-names';

/** Apps auf dem Startbildschirm. „Bericht“ hat keine PhoneApp-Kennung: sichtbar ab der ersten Buchung. */
export type AppId = 'auftraege' | 'ziele' | 'rucksack' | 'kontakte' | 'album' | 'bericht' | 'karte' | 'einstellungen';

export interface Kachel { id: AppId; name: string; icon: IconName; punkt: boolean }

export const NPC_NAME: Record<NpcId | 'du', string> = { mo: 'Mo', benno: 'Benno', kalle: 'Kalle', paula: 'Paula', wilhelm: 'Wilhelm', mira: 'Mira', else: 'Else', emre: 'Emre', yara: 'Yara', nico: 'Nico', levin: 'Levin', marktmeister: 'Marktmeister', juna: 'Juna', rika: 'Rika', ede: 'Ede', du: 'Du' };
/** Unterzeile im Kontakt, solange es noch keine Nachricht gibt. */
export const NPC_ORT: Record<NpcId, string> = {
  mo: 'Kiezstraße · Nachbar', benno: 'Eck 24 · Innenhof', kalle: 'Dachfenster · Möwe', paula: 'Gartenfeld · Kontakt von Mo', wilhelm: 'Dein Großvater',
  mira: 'Hofwerkstatt · Kiezstraße', else: 'Nordmarkt · Grüne Uhr',
  emre: 'Werftkai · Werftkantine', yara: 'Speicherbogen · Atelier', nico: 'Südstrand · Radverleih', levin: 'Nordmarkt · Bäckerei', marktmeister: 'Nordmarkt · Marktamt',
  juna: 'Speicherbogen · am Fleet', rika: 'Glasviertel · Falkenberg-Gruppe', ede: 'Werftkai · Werftkantine',
};
export const ITEM_NAME: Record<ItemId, string> = {
  schluessel: 'Schlüssel', brief: 'Wilhelms Brief', broetchen: 'Halbes Brötchen', glocke001: 'Blaue Glocke', muster001: 'Muster 001', topf: 'Topf',
  rad: 'Gebrauchtes Rad', rahmen: 'Elses Bilderrahmen', gruenderfoto: 'Gründerfoto', ankerschluessel: 'Ankerschlüssel', schildentwurf: 'Schildentwurf',
};
export const ITEM_TEXT: Record<ItemId, string> = {
  schluessel: 'Öffnet die Dachwohnung in der Kiezstraße 24.',
  brief: 'Wilhelm hat ihn dir mit dem Schlüssel hinterlassen.',
  broetchen: 'Dein Reiseproviant, schon halb gegessen.',
  glocke001: 'Frisch gepflückt vom reifen Topf, bereit für die Schachtel.',
  muster001: 'Kiez Kush in der Originalschachtel, ohne Aroma.',
  topf: 'Ein leerer Topf aus dem Eck 24.',
  rad: 'Wilhelms alter Drahtesel. Mira hat ihn wieder flott gemacht. Die Klingel funktioniert.',
  rahmen: 'Gehört an die Fotowand im Café Milchschaum.',
  gruenderfoto: 'Vier junge Leute vor einem Hoftor. Auf der Rückseite steht: G. A. 1991.',
  ankerschluessel: 'Alter Zweitschlüssel mit Anker am Griff. Hing jahrelang im Eck 24.',
  schildentwurf: 'Yaras Entwurf für dein Ladenschild. Gehört ans Schaufenster von Eck 24.',
};
export const ITEM_ICON: Record<ItemId, IconName> = {
  schluessel: 'schluessel', brief: 'brief', broetchen: 'hand', glocke001: 'pflanze', muster001: 'paket', topf: 'pflanze',
  rad: 'rad', rahmen: 'foto', gruenderfoto: 'foto', ankerschluessel: 'schluessel', schildentwurf: 'foto',
};

const APP_INFO: Record<AppId, { name: string; icon: IconName }> = {
  auftraege: { name: 'Aufträge', icon: 'auftraege' }, ziele: { name: 'Ziele', icon: 'ziele' }, rucksack: { name: 'Rucksack', icon: 'rucksack' },
  kontakte: { name: 'Kontakte', icon: 'kontakte' }, album: { name: 'Album', icon: 'album' }, bericht: { name: 'Bericht', icon: 'bericht' },
  karte: { name: 'Karte', icon: 'karte' }, einstellungen: { name: 'Einstellungen', icon: 'einstellungen' },
};
/** Reihenfolge im Raster (STIL-UI): fehlende Kacheln rücken auf. */
export const APP_FOLGE: AppId[] = ['auftraege', 'ziele', 'rucksack', 'kontakte', 'album', 'bericht', 'karte', 'einstellungen'];

/** Öffnet-Wunsch von außen (PhoneApp) auf die eigene App-Kennung abbilden. */
export function appVon(app: PhoneApp): AppId { return app === 'chat' ? 'kontakte' : app; }

export function appFrei(s: GameState, id: AppId): boolean {
  const a = s.phone.apps;
  if (id === 'bericht') return s.receipts.length > 0;
  if (id === 'kontakte') return a.includes('kontakte') || a.includes('chat');
  return a.includes(id);
}

/** Nachrichten anderer, die noch nicht gelesen sind (älteste zuerst). */
export function ungelesen(s: GameState, kontakt?: NpcId): ChatMessage[] {
  return s.messages.filter(m => !m.gelesen && m.von !== 'du' && (!kontakt || m.kontakt === kontakt));
}

const zeitWert = (m: { day: number; minute: number }): number => m.day * 1440 + m.minute;

/** Neueste Nachricht eines anderen (für die Karte oben auf dem Startbildschirm). */
export function neuesteNachricht(s: GameState): ChatMessage | null {
  let best: ChatMessage | null = null;
  for (const m of s.messages) if (m.von !== 'du' && (!best || zeitWert(m) >= zeitWert(best))) best = m;
  return best;
}

/** Kacheln des Startbildschirms. neu = in dieser Sitzung frisch freigeschaltet und noch nicht geöffnet. */
export function kacheln(s: GameState, neu: ReadonlySet<AppId> = new Set()): Kachel[] {
  const out: Kachel[] = [];
  for (const id of APP_FOLGE) {
    if (!appFrei(s, id)) continue;
    let punkt = neu.has(id);
    if (id === 'kontakte' && ungelesen(s).length > 0) punkt = true;
    if (id === 'auftraege' && s.orders.some(o => o.status === 'angeboten')) punkt = true;
    out.push({ id, name: APP_INFO[id].name, icon: APP_INFO[id].icon, punkt });
  }
  return out;
}

export interface Gespraech { id: NpcId; name: string; letzte: string; zeit: string; ungelesen: number; stamm: boolean }

/** Bekannte Kontakte, die mit der neuesten Nachricht zuerst. */
export function gespraeche(s: GameState): Gespraech[] {
  const out: Array<Gespraech & { w: number }> = [];
  for (const k of s.contacts) {
    if (!k.bekannt) continue;
    const ms = s.messages.filter(m => m.kontakt === k.id);
    const l = ms.length ? ms.reduce((a, b) => (zeitWert(b) >= zeitWert(a) ? b : a)) : null;
    out.push({
      id: k.id, name: NPC_NAME[k.id], stamm: k.stamm,
      letzte: l ? (l.von === 'du' ? 'Du: ' : '') + (l.text || (l.fotos?.length ? fotoText(l.fotos.length) : '')) : NPC_ORT[k.id],
      zeit: l ? zeit(l.minute) : '', ungelesen: ungelesen(s, k.id).length, w: l ? zeitWert(l) : -1,
    });
  }
  out.sort((a, b) => b.w - a.w);
  return out.map(({ w: _w, ...g }) => g);
}

export function fotoText(n: number): string { return n === 1 ? '1 Foto' : `${n} Fotos`; }

/** Verlauf einer Unterhaltung in zeitlicher Reihenfolge (stabil bei gleicher Minute). */
export function verlauf(s: GameState, kontakt: NpcId): ChatMessage[] {
  return s.messages.map((m, i) => ({ m, i })).filter(x => x.m.kontakt === kontakt)
    .sort((a, b) => zeitWert(a.m) - zeitWert(b.m) || a.i - b.i).map(x => x.m);
}

export function zonenName(id: string): string { return ZONES.find(z => z.id === id)?.name ?? id; }

export interface AuftragKarte {
  id: string; wer: string; von: NpcId; was: string; wo: string; preis: number;
  status: Order['status']; statusWort: string; annehmbar: boolean; quittung: Receipt | null; nachricht: ChatMessage | null;
}

export const STATUS_WORT: Record<Order['status'], string> = { angeboten: 'Offen', aktiv: 'Aktiv', erledigt: 'Erledigt' };

/** Aufträge als Karten: offene zuerst, dann aktive, dann erledigte. */
export function auftragsKarten(s: GameState): AuftragKarte[] {
  const rang: Record<Order['status'], number> = { angeboten: 0, aktiv: 1, erledigt: 2 };
  return [...s.orders].sort((a, b) => rang[a.status] - rang[b.status]).map(o => ({
    id: o.id, wer: NPC_NAME[o.von], von: o.von, was: `${o.menge} × ${ITEM_NAME[o.item]}`, wo: zonenName(o.ort), preis: o.preisCent,
    status: o.status, statusWort: STATUS_WORT[o.status], annehmbar: o.status === 'angeboten',
    quittung: s.receipts.find(r => r.id === 'rcpt:' + o.id) ?? null,
    nachricht: s.messages.find(m => m.order === o.id) ?? null,
  }));
}

/* ------------------------------- Ziele ------------------------------- */

export const MISSION_TITEL: Record<MissionId, string> = {
  M01: 'Ankunft', M02: 'Wer bist du?', M03: 'Halbes Brötchen', M04: 'Drei Töpfe', M05: 'Das erste Glöckchen', M06: 'Der kurze Weg',
  M07: 'Platter Hinterreifen', M08: 'Unter der Uhr', M09: 'Hinterm Holz', M10: 'G. A. 1991',
  M11: 'Zwei linke Hände', M12: 'Schichtwechsel', M13: 'Farbe bekennen', M14: 'Nicos Wette', M15: 'Papierkram', M16: 'In eigener Sache',
  M17: 'Der rote Umschlag', M18: 'Das zweite Foto', M19: 'Was ist ein Haus wert?', M20: 'Drei Klingeln', M21: 'Wem gehört Eck 24?', M22: 'Schichtende',
};
const SCHRITTE: Array<{ id: Exclude<StepId, 'frei'>; mission: MissionId; text: string }> = [
  { id: 'm01.bahn', mission: 'M01', text: 'Mit der Bahn am Eck 24 ankommen' },
  { id: 'm01.haustuer', mission: 'M01', text: 'Zur Haustür neben dem Eck 24 gehen' },
  { id: 'm01.brief', mission: 'M01', text: 'Den Umschlag im Briefkasten öffnen' },
  { id: 'm01.dach', mission: 'M01', text: 'Die Dachwohnung aufschließen' },
  { id: 'm02.spiegel', mission: 'M02', text: 'In den Spiegel sehen und deine Figur bestätigen' },
  { id: 'm03.fenster', mission: 'M03', text: 'Das Fenster öffnen' },
  { id: 'm03.blick', mission: 'M03', text: 'Kalles Blick folgen' },
  { id: 'm03.tuer', mission: 'M03', text: 'Mo die Tür öffnen' },
  { id: 'm04.toepfe', mission: 'M04', text: 'Drei Bodenzeichen fotografieren' },
  { id: 'm04.paula', mission: 'M04', text: 'Paulas Antwort lesen' },
  { id: 'm05.glocke', mission: 'M05', text: 'Die fertige blaue Glocke wählen' },
  { id: 'm05.tisch', mission: 'M05', text: 'Am Tisch das Muster verpacken' },
  { id: 'm06.auftrag', mission: 'M06', text: 'Bennos Auftrag annehmen' },
  { id: 'm06.hof', mission: 'M06', text: 'In den Innenhof gehen' },
  { id: 'm06.benno', mission: 'M06', text: 'Benno das Muster übergeben' },
];

export interface ZielSchritt { id: string; text: string; erledigt: boolean; aktiv: boolean; zusatz: string }
export interface ZielSicht {
  /** „05 VON 10“ – erledigte Missionen des Kapitels */
  zaehler: string;
  aktuell: { id: MissionId; titel: string; schritte: ZielSchritt[] } | null;
  erledigt: Array<{ id: MissionId; titel: string }>;
  /** Etappe 1 abgeschlossen */
  frei: boolean;
}

export function zielSicht(s: GameState): ZielSicht {
  const stand = SCHRITTE.findIndex(x => x.id === s.mission.step);
  const frei = s.mission.step === 'frei';
  const mission = frei ? null : (stand >= 0 ? SCHRITTE[stand].mission : s.mission.current);
  const fotos = s.pots.filter(p => p.fotografiert).length;
  const schritte: ZielSchritt[] = mission
    ? SCHRITTE.map((x, i) => ({ x, i })).filter(e => e.x.mission === mission).map(({ x, i }) => ({
      id: x.id, text: x.text, erledigt: i < stand, aktiv: i === stand,
      zusatz: x.id === 'm04.toepfe' ? `${Math.min(fotos, 3)}/3` : '',
    }))
    : [];
  return {
    zaehler: `${String(s.mission.done.length).padStart(2, '0')} VON 10`,
    aktuell: mission ? { id: mission, titel: MISSION_TITEL[mission], schritte } : null,
    erledigt: [...s.mission.done].reverse().map(id => ({ id, titel: MISSION_TITEL[id] })),
    frei,
  };
}

/* ------------------------- Rucksack, Bericht, Album ------------------------- */

export interface RucksackZeile { id: ItemId; name: string; anzahl: number; text: string; icon: IconName }

export function rucksack(s: GameState): RucksackZeile[] {
  const folge: ItemId[] = ['muster001', 'glocke001', 'rahmen', 'ankerschluessel', 'schluessel', 'gruenderfoto', 'brief', 'rad', 'broetchen', 'topf'];
  return folge.filter(id => (s.inventory[id] ?? 0) > 0)
    .map(id => ({ id, name: ITEM_NAME[id], anzahl: s.inventory[id] ?? 0, text: ITEM_TEXT[id], icon: ITEM_ICON[id] }));
}

/** Kurzanzeige im HUD: nur der Gegenstand, den der aktuelle Schritt braucht. */
export function rucksackHinweis(s: GameState): RucksackZeile | null {
  const braucht: Partial<Record<StepId, ItemId>> = {
    'm01.dach': 'schluessel', 'm05.tisch': 'glocke001', 'm06.auftrag': 'muster001', 'm06.hof': 'muster001', 'm06.benno': 'muster001',
  };
  const id = braucht[s.mission.step];
  if (!id || (s.inventory[id] ?? 0) <= 0) return null;
  return rucksack(s).find(z => z.id === id) ?? null;
}

export interface BerichtSicht { start: number; einnahmen: number; ausgaben: number; stand: number; uebergaben: number; quittungen: Receipt[] }

/** Zwischenstand des Tages: Summen aus s.today, Buchungen des Tages aus dem Journal (neueste zuerst). */
export function berichtSicht(s: GameState): BerichtSicht {
  const heute = s.receipts.filter(r => r.day === s.clock.day).sort((a, b) => b.minute - a.minute);
  return { start: s.today.start, einnahmen: s.today.einnahmen, ausgaben: s.today.ausgaben, stand: s.cent, uebergaben: s.today.uebergaben, quittungen: heute };
}

export interface AlbumSicht { fotos: Array<{ id: string; titel: string; zeichen: 1 | 2 | 3; day: number }>; flora: Array<{ id: string; titel: string; day: number }> }

/** Zeichen eines Topfes aus einer Kennung wie 'foto:topf2' oder 'topf2'. */
export function zeichenVon(s: GameState, kennung: string, ersatz = 1): 1 | 2 | 3 {
  const t = /topf\d+/.exec(kennung)?.[0];
  const pot = t ? s.pots.find(p => p.id === t) : undefined;
  if (pot) return pot.zeichen;
  return (Math.min(3, Math.max(1, ersatz)) as 1 | 2 | 3);
}

export function albumSicht(s: GameState): AlbumSicht {
  const fotos = s.album.filter(a => a.art === 'foto').map((a, i) => ({ id: a.id, titel: a.titel, zeichen: zeichenVon(s, a.id, i + 1), day: a.day }));
  const flora = s.album.filter(a => a.art === 'flora').map(a => ({ id: a.id, titel: a.titel, day: a.day }));
  return { fotos, flora };
}

/* ------------------------------ Texte ------------------------------ */

export function tagText(day: number): string { return 'Tag ' + String(Math.max(1, day)).padStart(2, '0'); }
export function zeit(minute: number): string {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
export const ROEMISCH: Record<1 | 2 | 3, string> = { 1: 'I', 2: 'II', 3: 'III' };
