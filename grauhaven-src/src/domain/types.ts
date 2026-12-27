/**
 * KERNVERTRAG der Simulation (Etappe 1 und Etappe 2 Teil 1: M01–M10).
 * Diese Datei kennt weder Three.js noch DOM, Speicher oder Netz.
 * Ablauf: Eingabe → Befehl → geprüfte Zustandsänderung → Ereignisse → Ansicht.
 * Geld immer in ganzen Cent. IDs sind stabil und dürfen nie umbenannt werden.
 */

export type Cent = number;
export const SCHEMA_VERSION = 1;
export const WORLD_ID = 'grauhaven-lokal';
/** Fester Logikschritt laut Baubuch: 1/30 s. */
export const STEP = 1 / 30;
/** 48 Spielminuten je realer Minute = 0,8 Spielminuten je Sekunde. */
export const GAME_MIN_PER_SEC = 48 / 60;

export interface Vec3 { x: number; y: number; z: number }

export type MissionId = 'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08' | 'M09' | 'M10' | 'M11' | 'M12' | 'M13' | 'M14' | 'M15' | 'M16'
  | 'M17' | 'M18' | 'M19' | 'M20' | 'M21' | 'M22';
/** Teilschritte in fester Reihenfolge. 'frei' = alle gebauten Missionen abgeschlossen, freies Erkunden. */
export type StepId =
  | 'm01.bahn'      // Szene: Bahn im Regen (überspringbar)
  | 'm01.haustuer'  // zur Haustür neben dem Späti gehen
  | 'm01.brief'     // Umschlag am Briefkasten öffnen, Brief lesen (+80 € einmalig, Schlüssel)
  | 'm01.dach'      // nach oben gehen, Dachwohnung öffnen
  | 'm02.spiegel'   // Spiegel ansehen → Editor → Figur bestätigen
  | 'm03.fenster'   // Fenster öffnen (Kalle stiehlt das Brötchen)
  | 'm03.blick'     // Kalles Blick zur Tür folgen
  | 'm03.tuer'      // Mo die Tür öffnen (Gespräch, KiezChat)
  | 'm04.toepfe'    // drei Bodenzeichen fotografieren (0/3 … 3/3)
  | 'm04.paula'     // Paulas Antwort im KiezChat lesen
  | 'm05.glocke'    // fertige blaue Glocke am reifen Topf wählen
  | 'm05.tisch'     // am Arbeitstisch die Schachtel gestalten und Muster verpacken
  | 'm06.auftrag'   // Bennos Nachricht öffnen, Auftrag annehmen
  | 'm06.hof'       // durch Eck 24 oder die Seitengasse in den Hof
  | 'm06.benno'     // Benno ansprechen, Muster übergeben
  | 'm07.mira'      // zur Hofwerkstatt, Mira ansprechen (sie gibt das Rad und den Schlüssel)
  | 'm07.rad'       // Rad fahren oder schieben bis zur Haltestelle (Mo wartet dort)
  | 'm08.fahrt'     // mit der Kiezbahn 1 zum Nordmarkt
  | 'm08.else'      // Else an der grünen Uhr ansprechen (Bilderrahmen)
  | 'm08.cafe'      // Rahmen an die Fotowand im Café Milchschaum hängen (+25 € einmalig)
  | 'm09.heim'      // zurück in die Dachwohnung
  | 'm09.verkleidung' // im Baumodus die lose Verkleidung wählen, Fach öffnen
  | 'm09.foto'      // Rückseite des Gründerfotos ansehen
  | 'm10.benno'     // Benno das Foto zeigen, Tor und Zweitschlüssel vergleichen, Schlüssel annehmen
  // Etappe 2 Teil 2
  | 'm11.mo' | 'm11.plan' | 'm11.liefern' | 'm11.quittung'
  | 'm12.fahrt' | 'm12.emre' | 'm12.karten'
  | 'm13.fahrt' | 'm13.yara' | 'm13.farbe' | 'm13.schild'
  | 'm14.fahrt' | 'm14.nico' | 'm14.wette'
  | 'm15.fahrt' | 'm15.buchen' | 'm15.stand'
  | 'm16.besucher' | 'm16.sortiment'
  // Etappe 2 Teil 3
  | 'm17.umschlag' | 'm17.termin'
  | 'm18.fahrt' | 'm18.juna' | 'm18.foto'
  | 'm19.fahrt' | 'm19.rika' | 'm19.pruefen'
  | 'm20.heim' | 'm20.klingeln'
  | 'm21.versammlung' | 'm21.wahl'
  | 'm22.fahrt' | 'm22.ede' | 'm22.foto'
  | 'frei';

export type CameraChoice = 'schulter' | 'ich';
export type OriginId = 'kiezkind' | 'neuanfang' | 'familienerbe' | 'unternehmer' | 'rueckkehrer';
export type TemplateId = 'A' | 'C';
export type Weather = 'regen' | 'klar';
export type DayPhase = 'morgen' | 'tag' | 'abend' | 'nacht';
export type HofWeg = 'laden' | 'gasse';
export type NpcId = 'mo' | 'benno' | 'kalle' | 'paula' | 'wilhelm' | 'mira' | 'else' | 'emre' | 'yara' | 'nico' | 'levin' | 'marktmeister' | 'juna' | 'rika' | 'ede';
export type ItemId = 'schluessel' | 'brief' | 'broetchen' | 'glocke001' | 'muster001' | 'topf' | 'rad' | 'rahmen' | 'gruenderfoto' | 'ankerschluessel' | 'schildentwurf';
export type SceneId = 's01_bahn' | 's03_kalle' | 's03_mo' | 's06_benno' | 's07_mira' | 's07_mo' | 's08_else' | 's10_benno' | 's_fahrt'
  | 's11_mo' | 's12_emre' | 's13_yara' | 's14_nico' | 's14_ziel' | 's15_mo'
  | 's17_benno' | 's18_juna' | 's19_rika' | 's21_benno' | 's21_wahl' | 's22_ede';
/** Haltestellen der Kiezbahn 1, die schon gebaut sind. */
export type StopId = 'kiezstrasse' | 'nordmarkt' | 'werftkai' | 'speicherbogen' | 'suedstrand' | 'rummelpier' | 'glasviertel';
/** Aufgaben mit Karten zum Zuordnen (Bildschirm „zuordnen“). */
export type AssignId = 'm11' | 'm12' | 'm13' | 'm16' | 'm17' | 'm18' | 'm19' | 'm21';
/** Die vier Wege für Eck 24 (M21, Baubuch „Folgen der drei Entscheidungen“). */
export type HausWahl = 'benno' | 'eigen' | 'falkenberg' | 'genossenschaft';
/** Rad: steht irgendwo, wird geschoben oder gefahren. '' = noch keins. */
export type BikeMode = '' | 'steht' | 'schiebt' | 'faehrt';
export type FinishId = 'kalk' | 'salbei' | 'ocker' | 'hafenblau';
export type PotStage = 1 | 2 | 3;
export type ShopItemId = 'topf';
export type PhoneApp = 'chat' | 'auftraege' | 'kontakte' | 'ziele' | 'rucksack' | 'album' | 'karte' | 'einstellungen';

/** Aussehen der Spielfigur (Editor, fünf Seiten). Alle Werte sind Schlüssel aus content/editor.ts. */
export interface Appearance {
  template: TemplateId;
  name: string;          // frei, 1–16 Zeichen
  anrede: 'sie' | 'er' | 'neutral';
  haut: number;          // Index in HAUT
  frisur: string;        // Schlüssel in FRISUREN
  haarfarbe: number;     // Index in HAARFARBEN
  augen: number;         // Index in AUGENFARBEN
  bart: string;          // 'kein' | Schlüssel
  brille: boolean;
  statur: number;        // -1 … +1
  groesse: number;       // 1.58 … 1.94 m
  jacke: number;         // Index Farbvariante
  hose: number;
  schuhe: number;
}

export interface PotState {
  /** stabile ID 'topf1' | 'topf2' | 'topf3' (Fensterbank, von links nach rechts) */
  id: string;
  flora: '001';
  stage: PotStage;       // 3 = drei blaue Glocken (reif)
  /** Bodenzeichen I, II, III */
  zeichen: 1 | 2 | 3;
  untersucht: boolean;
  fotografiert: boolean;
  /** Glocke wurde für das Muster gepflückt (nur am reifen Topf). */
  gepflueckt: boolean;
}

export interface Receipt {
  /** eindeutige Buchungs-ID, z. B. 'rcpt:m01:umschlag', 'rcpt:order:benno-001', 'rcpt:shop:topf:1' */
  id: string;
  cent: Cent;            // + Einnahme, − Ausgabe
  text: string;
  day: number;
  minute: number;
}

export interface Order {
  id: string;            // 'order:benno-001'
  von: NpcId;
  item: ItemId;
  menge: number;
  /** fest zugesagter Preis in Cent – wird bei der Annahme eingefroren */
  preisCent: Cent;
  ort: string;           // Zonen-ID des Treffpunkts
  status: 'angeboten' | 'aktiv' | 'erledigt';
}

export interface ChatMessage {
  id: string;            // stabil, z. B. 'msg:mo:1'
  von: NpcId | 'du';
  kontakt: NpcId;        // Unterhaltung
  text: string;
  day: number;
  minute: number;
  gelesen: boolean;
  /** optional: verknüpfter Auftrag */
  order?: string;
  /** optional: Foto-Anhang (Topf-IDs) */
  fotos?: string[];
}

export interface Contact { id: NpcId; bekannt: boolean; stamm: boolean }

export interface AlbumEntry { id: string; art: 'foto' | 'szene' | 'flora'; titel: string; day: number }

export interface DayStats { start: Cent; einnahmen: Cent; ausgaben: Cent; uebergaben: number }

export interface PlayerState {
  pos: Vec3;
  yaw: number;           // Blickrichtung der Figur (rad, 0 = nach −Z/Norden, positiv im Uhrzeigersinn von oben)
  /** letzte sichere Position (für Speichern/Laden) */
  safe: Vec3;
  zone: string;          // Zonen-ID aus world/layout
  look: Appearance | null;   // null bis M02 bestätigt
  origin: OriginId | null;
}

export interface GameState {
  schemaVersion: number;
  worldId: string;
  slotId: string;
  mode: 'einzel';
  /** steigt bei jeder bestätigten Änderung; für Speichern und spätere Mehrspieler-Versionierung */
  revision: number;
  seed: number;
  clock: { day: number; minute: number; total: number };   // minute 0…1439, total = Spielminuten seit Start
  weather: Weather;
  player: PlayerState;
  camera: CameraChoice;
  cent: Cent;
  inventory: Partial<Record<ItemId, number>>;
  pots: PotState[];
  mission: { current: MissionId | null; step: StepId; done: MissionId[]; hofWeg: HofWeg | null };
  flags: Record<string, boolean | number | string>;
  contacts: Contact[];
  messages: ChatMessage[];
  orders: Order[];
  receipts: Receipt[];
  /** bereits verarbeitete Befehls-IDs (Schutz gegen Doppel-Eingaben), höchstens die letzten 300 */
  seenCommands: string[];
  album: AlbumEntry[];
  phone: { freigeschaltet: boolean; apps: PhoneApp[] };
  today: DayStats;
  stats: { schritte: number; spielSek: number };
  settings: { musik: number; stimmen: number; umgebung: number; untertitel: boolean; wenigerBewegung: boolean; testmodus: boolean };
}

/* ----------------------------- Befehle ----------------------------- */

export type CommandBody =
  | { t: 'FinishScene'; scene: SceneId }
  | { t: 'OpenEnvelope' }
  | { t: 'OpenAtticDoor' }
  | { t: 'ConfirmCharacter'; look: Appearance; origin: OriginId }
  | { t: 'OpenWindow' }
  | { t: 'FollowGaze' }
  | { t: 'OpenDoorForMo' }
  | { t: 'ExaminePot'; pot: string }
  | { t: 'PhotographPot'; pot: string }
  | { t: 'ReadMessage'; msg: string }
  | { t: 'PickBell'; pot: string }
  | { t: 'PackSample'; box: 'original'; aroma: 'ohne' }
  | { t: 'ReplaceSample' }
  | { t: 'AcceptOrder'; order: string }
  | { t: 'DeliverSample'; order: string }
  | { t: 'BuyItem'; item: ShopItemId }
  | { t: 'Talk'; npc: NpcId }
  | { t: 'Sleep' }
  | { t: 'MeetMira' }
  | { t: 'Bike'; tun: 'nehmen' | 'auf' | 'ab' | 'abstellen' }
  | { t: 'RideTram'; nach: StopId }
  | { t: 'MeetElse' }
  | { t: 'HangFrame' }
  | { t: 'OpenPanel' }
  | { t: 'TurnPhoto' }
  | { t: 'ChooseFinish'; farbe: FinishId }
  | { t: 'AcceptAnchorKey' }
  // Etappe 2 Teil 2 (M11–M16)
  | { t: 'Assign'; was: AssignId; wahl: string[] }
  | { t: 'Meet'; npc: NpcId }
  | { t: 'Act'; was: 'liefern' | 'schild' | 'buchen' | 'stand' | 'umschlag' | 'foto' }
  | { t: 'SetCamera'; choice: CameraChoice }
  | { t: 'SetSetting'; key: keyof GameState['settings']; value: number | boolean };

/** Hülle für spätere Mehrspieler-Fähigkeit: Welt, Akteur, eindeutige Befehls-ID. */
export type Command = CommandBody & { id: string; worldId?: string; actorId?: string };

export type Reason =
  | 'falscher_schritt' | 'zu_weit' | 'keine_sicht' | 'fehlt' | 'schon_erledigt' | 'kein_geld'
  | 'geschlossen' | 'unbekannt' | 'nicht_reif' | 'ungueltig' | 'doppelt' | 'speichern';

/* ---------------------------- Ereignisse ---------------------------- */

export type GameEvent =
  | { t: 'money'; delta: Cent; total: Cent; receipt: string }
  | { t: 'item'; item: ItemId; delta: number }
  | { t: 'step'; step: StepId; mission: MissionId | null }
  | { t: 'missionDone'; mission: MissionId }
  | { t: 'scene'; scene: SceneId }
  | { t: 'line'; sprecher: NpcId | 'du'; text: string; key: string }
  | { t: 'message'; msg: string; kontakt: NpcId }
  | { t: 'contact'; npc: NpcId }
  | { t: 'phone'; app: PhoneApp | 'freigeschaltet' }
  | { t: 'photo'; pot: string; n: number }
  | { t: 'album'; entry: string }
  | { t: 'order'; order: string; status: Order['status'] }
  | { t: 'delivered'; order: string; cent: Cent; npc: NpcId }
  | { t: 'bought'; item: ShopItemId; cent: Cent }
  | { t: 'letter' }
  | { t: 'door'; door: string; open: boolean }
  | { t: 'window' }
  | { t: 'character' }
  | { t: 'camera'; choice: CameraChoice }
  | { t: 'day'; day: number; report: DayStats & { ende: Cent } }
  | { t: 'zone'; zone: string; from: string }
  | { t: 'hint'; text: string; key: string }
  | { t: 'bike'; mode: BikeMode }
  | { t: 'tram'; von: StopId; nach: StopId }
  | { t: 'panel' }
  | { t: 'finish'; farbe: FinishId }
  | { t: 'rank'; rang: number; titel: string }
  | { t: 'save'; grund: string };

export interface CmdResult {
  ok: boolean;
  reason?: Reason;
  /** erklärender Text für die Anzeige (deutsch), falls nicht ok */
  hint?: string;
  events: GameEvent[];
  /** true, wenn derselbe Befehl (gleiche ID oder gleiche Quittung) schon einmal ausgeführt wurde – kein zweiter Effekt */
  repeated?: boolean;
}

/* ------------------- Abfragen an die Welt (injiziert) ------------------- */

/** Die Simulation fragt die Welt nur über diese schmale Schnittstelle. Testdoubles sind erlaubt. */
export interface WorldQuery {
  zoneAt(p: Vec3): string;
  npcPos(npc: NpcId, s: GameState): Vec3 | null;
  pointPos(id: string): Vec3 | null;
  lineOfSight(a: Vec3, b: Vec3): boolean;
  /** Bewegung mit Kollision und Bodenhöhe; liefert die neue Position. */
  move(from: Vec3, dx: number, dz: number, s: GameState): Vec3;
  doorOpen(door: string, s: GameState): boolean;
}

export interface MoveInput { x: number; z: number; sprint: boolean }

/* ---------------------- Ziele für die Interaktion ---------------------- */

export type TargetKind = 'person' | 'objekt' | 'tuer' | 'ort';
export type IconId =
  | 'hand' | 'sprechen' | 'kamera' | 'tuer' | 'brief' | 'fenster' | 'spiegel' | 'bett' | 'tisch'
  | 'pflanze' | 'kasse' | 'schluessel' | 'paket' | 'rad' | 'bahn' | 'foto';

/** Was beim Auslösen passiert: ein Befehl direkt oder ein Bildschirm, der seinerseits Befehle sendet. */
export type TargetAction =
  | { do: 'cmd'; cmd: CommandBody }
  | { do: 'ui'; screen: 'brief' | 'editor' | 'fensterbank' | 'tisch' | 'uebergabe' | 'shop' | 'bett' | 'bahn' | 'bau' | 'vergleich' | 'zuordnen'; arg?: string }
  | { do: 'hint'; text: string };

export interface Target {
  id: string;            // stabil, z. B. 'ziel:benno', 'ziel:topf1'
  kind: TargetKind;
  pos: Vec3;             // Punkt, an dem die Markierung schwebt
  /** höchste Entfernung der Figur (m), in der die Aktion ausgelöst werden darf */
  range: number;
  label: string;         // Text auf dem Aktionsknopf, z. B. 'Benno ansprechen'
  icon: IconId;
  action: TargetAction;
  /** true = aktuelles Missionsziel (goldene/mintfarbene Raute, Wegpunkt) */
  ziel: boolean;
  /** Sichtlinie nötig (Personen) */
  sicht: boolean;
}

export interface Waypoint { text: string; pos: Vec3; zone: string }
