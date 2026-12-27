/**
 * SCHNITTSTELLEN zwischen den Bauteilen. Jedes Bauteil erfüllt genau seine Schnittstelle und kennt die anderen
 * nur über diese Datei (plus domain/types und world/layout). So können sie getrennt gebaut und geprüft werden.
 * Änderungen an dieser Datei nur durch die Projektleitung.
 */
import type * as THREE from 'three';
import type {
  Appearance, CameraChoice, CmdResult, CommandBody, GameEvent, GameState, IconId, MoveInput, NpcId, OriginId,
  Target, Vec3, Waypoint, Weather, WorldQuery, Command, PhoneApp,
} from '../domain/types';

/* ============================== Simulation ============================== */

export interface GoalInfo { mission: string; titel: string; text: string; fortschritt?: string }

/** src/domain/sim.ts exportiert genau dieses Objekt als `SIM`. Rein, ohne DOM/Three/Speicher. */
export interface SimApi {
  newGame(seed: number, slotId: string): GameState;
  /** Prüft und führt einen Befehl aus. Verändert `s` nur bei ok. Gleiche Befehls-ID oder gleiche Quittung → kein zweiter Effekt. */
  apply(s: GameState, cmd: Command, world: WorldQuery): CmdResult;
  /** Ein fester Schritt: Bewegung, Uhr (falls nicht pausiert), Auslöser über Ort/Zone. */
  tick(s: GameState, world: WorldQuery, dt: number, move: MoveInput | null, moveYaw: number, paused: boolean): GameEvent[];
  /** Nur ausführbare Ziele im aktuellen Zustand (für Markierung, Aktionsknopf, Antippen). */
  targets(s: GameState, world: WorldQuery): Target[];
  waypoint(s: GameState, world: WorldQuery): Waypoint | null;
  goal(s: GameState): GoalInfo;
  /** Prüft einen geladenen/importierten Zustand vollständig (Typen, Wertebereiche, Version). */
  validate(raw: unknown): { ok: true; state: GameState } | { ok: false; fehler: string };
}

/* ================================= Welt ================================= */

export interface World extends WorldQuery {
  /** Bodenhöhe unter (x,z) nahe yHint, sonst null. */
  groundAt(x: number, z: number, yHint: number): number | null;
  /** Kamera-Strahl von a nach b mit Kugelradius r: Anteil 0…1 der freien Strecke (1 = frei). */
  castCamera(a: Vec3, b: Vec3, r: number, s: GameState): number;
  /** Gerade Strecke auf Fußhöhe begehbar (keine Wand, kein Absatz)? */
  segmentClear(a: Vec3, b: Vec3, s: GameState): boolean;
  /** Wegpunkte von a nach b über das Wegenetz (inkl. b). null = kein Weg (z. B. Laden zu → Gasse wird automatisch gewählt). */
  route(a: Vec3, b: Vec3, s: GameState): Vec3[] | null;
  /** Länge einer Route in Metern (für die Wegpunkt-Anzeige). */
  routeLength(a: Vec3, b: Vec3, s: GameState): number;
  /** Material unter den Füßen (für Schrittgeräusche). */
  matAt(p: Vec3): string;
}

/* ============================ Sitzung/Speicher ============================ */

export interface SaveMeta { slotId: string; revision: number; day: number; minute: number; cent: number; mission: string; name: string; savedAt: number; schemaVersion: number }

/** Speicher-Adapter (IndexedDB im Browser, Speicher-Double im Test). Jeder Schreibvorgang ist eine Transaktion. */
export interface StoreApi {
  write(slotId: string, state: GameState, meta: SaveMeta): Promise<void>;
  read(slotId: string): Promise<{ state: unknown; meta: SaveMeta } | null>;
  /** letzte gültige Sicherung vor dem aktuellen Stand */
  readBackup(slotId: string): Promise<{ state: unknown; meta: SaveMeta } | null>;
  list(): Promise<SaveMeta[]>;
  remove(slotId: string): Promise<void>;
  persistRequest(): Promise<boolean>;
}

export interface SessionApi {
  readonly state: GameState;
  readonly world: World;
  /** Sendet einen Befehl. Kritische Befehle (Geld, Missionsabschluss) gelten erst nach erfolgreichem Schreiben. */
  send(body: CommandBody): Promise<CmdResult>;
  /** Fester Logikschritt (ruft SIM.tick), verteilt Ereignisse. */
  step(dt: number, move: MoveInput | null, moveYaw: number): void;
  on(fn: (e: GameEvent) => void): () => void;
  /** Uhr anhalten, solange mindestens ein Grund aktiv ist (Dialog, Editor, Szene, Fokus, Handy, Pause, Hintergrund). */
  pause(grund: string, an: boolean): void;
  readonly paused: boolean;
  save(grund: string): Promise<boolean>;
  exportJson(): string;
  /** Prüft zuerst in einem getrennten Slot; bei Fehler bleibt der aktuelle Stand unberührt. */
  importJson(text: string): Promise<{ ok: true } | { ok: false; fehler: string }>;
  /** Sichere Position/Kamera in den Zustand schreiben (vor dem Speichern). */
  setPlayerPose(pos: Vec3, yaw: number): void;
}

export interface SessionBoot {
  hasSave(): Promise<SaveMeta | null>;
  continueGame(): Promise<SessionApi>;
  newGame(): Promise<SessionApi>;
}

/* ============================== Darstellung ============================== */

/** Wird jedem sichtbaren Bauteil pro Bild gereicht. */
export interface FrameCtx {
  state: GameState;
  /** reale Sekunden seit Start (für Animationen) */
  time: number;
  playerPos: Vec3;
  cameraPos: Vec3;
  /** Zone, in der die KAMERA steht, und ob sie innen ist */
  zone: string;
  innen: boolean;
  doorOpen(id: string): boolean;
  quality: 0 | 1 | 2;
  /** Helligkeit von Fenstern/Lampen 0…1 (aus der Bühne) und Nässe 0…1 */
  glow: number;
  wet: number;
  /** Spielminute des Tages und Wetter */
  minute: number;
  weather: Weather;
}

export interface StageInfo { fps: number; frameMs: number; p95Ms: number; tris: number; calls: number; pixelRatio: number; quality: 0 | 1 | 2 }

/** src/render/stage.ts: Renderer, Himmel, Licht nach Uhrzeit/Wetter, Regen, Qualitätsstufen, Messwerte. */
export interface StageApi {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  resize(): void;
  /** Licht/Himmel/Nebel nach Spielminute und Wetter, weich überblendet. innen = Kamera steht in einem Raum. */
  setAmbience(minuteOfDay: number, weather: Weather, innen: boolean, dt: number): void;
  /** Regen und Umgebungseffekte um die Kamera. */
  update(dt: number, f: FrameCtx): void;
  render(dt: number): void;
  info(): StageInfo;
  /** 2 = voll, 1 = weniger Auflösung/Schatten, 0 = Minimum. auto = passt sich an die Bildzeit an. */
  setQuality(q: 0 | 1 | 2 | 'auto'): void;
  /** Schatten folgen diesem Punkt (Spielfigur). */
  setFocus(p: Vec3): void;
  /** Helligkeit der Fenster/Lampen 0…1 und Nässe 0…1 – von Block/Requisiten für Leuchtmaterialien abfragbar. */
  readonly glow: number;
  readonly wet: number;
}

export interface TramApi {
  readonly root: THREE.Object3D;
  /** fährt von Westen ein und hält mit der Tür bei p:start; Dauer in Sekunden */
  arrive(sec: number): Promise<void>;
  depart(sec: number): Promise<void>;
  /** steht an der Haltestelle (Türen offen/zu) */
  park(doorsOpen: boolean): void;
  hide(): void;
  /** verschiebt die Haltestelle nach Osten (0 = Kiezstraße, 300 = Nordmarkt) */
  setOst(x: number): void;
  /** Sitzplatz-Kamera für die Anfangsszene (Blick durchs nasse Fenster) */
  readonly seatCam: { pos: Vec3; look: Vec3 };
}

/** src/render/block/index.ts: Straße, Fassaden, Laden, Treppenhaus, Dachwohnung, Gasse, Hof, Werkstatt, Hafen-Kulisse. */
export interface BlockApi {
  readonly root: THREE.Object3D;
  readonly tram: TramApi;
  update(dt: number, f: FrameCtx): void;
  on(e: GameEvent): void;
  /** Fenster der Dachwohnung (M03) */
  setWindowOpen(open: boolean, animate: boolean): void;
  /** Zustand aus dem Spielstand herstellen (nach Laden) */
  sync(s: GameState): void;
}

export type Gesture =
  | 'greifen' | 'uebergeben' | 'nehmen' | 'nicken' | 'winken' | 'schulterzucken' | 'lesen' | 'handy' | 'tuer'
  | 'foto' | 'zeigen' | 'lachen';
export type BasePose = 'stehen' | 'lehnen' | 'koffer' | 'pizza' | 'sitzen' | 'schlafen' | 'rad' | 'schieben';

export interface FigureApi {
  readonly root: THREE.Object3D;
  setPose(pos: Vec3, yaw: number): void;
  /** Tempo in m/s (0 = steht), Sprint, Steigung: −1 Treppe runter, 0 eben, +1 Treppe hoch */
  setMotion(speed: number, sprint: boolean, slope: number): void;
  setBase(p: BasePose): void;
  /** einmalige Geste; Versprechen erfüllt sich am Ende */
  play(g: Gesture): Promise<void>;
  /** Kopf und Augen folgen dem Punkt (null = geradeaus) */
  lookAt(p: Vec3 | null): void;
  setTalking(on: boolean): void;
  /** Ich-Perspektive: eigene Figur und Getragenes nicht zeichnen, der Schatten bleibt */
  setFirstPerson(on: boolean): void;
  setVisible(v: boolean): void;
  /** Weltposition der Augen */
  eyePos(out: Vec3): Vec3;
  /** Halterung in der Hand, um Gegenstände anzuhängen */
  hand(side: 'l' | 'r'): THREE.Object3D;
  setLook(look: Appearance | null): void;
  update(dt: number): void;
  dispose(): void;
}

export interface KalleApi {
  readonly root: THREE.Object3D;
  /** sitzt an diesem Punkt */
  perch(p: Vec3, yaw: number): void;
  flyTo(p: Vec3, yaw: number, sec: number): Promise<void>;
  play(g: 'schauen' | 'picken' | 'schnappen' | 'rufen' | 'schuetteln'): Promise<void>;
  /** Brötchen im Schnabel */
  carry(on: boolean): void;
  lookAt(p: Vec3 | null): void;
  setVisible(v: boolean): void;
  update(dt: number): void;
}

/** src/render/figures/index.ts */
export interface FiguresApi {
  preload(): Promise<void>;
  /** look = null → Ankunft: Regenjacke mit Kapuze (Figur noch nicht gewählt) */
  createPlayer(look: Appearance | null): FigureApi;
  createNpc(id: 'mo' | 'benno' | 'mira' | 'else' | 'emre' | 'yara' | 'nico' | 'levin' | 'juna' | 'rika' | 'ede'): FigureApi;
  createKalle(): KalleApi;
  /** Brustbild als Bild-URL (für Kontakte, Chat, Übergabe). 'du' braucht look. */
  portrait(id: NpcId | 'du', px: number, look?: Appearance | null): Promise<string>;
}

/** src/render/props/index.ts: Töpfe/Flora, Schachtel, Umschlag, Brief, Koffer, Brötchen, Pizza, Handy, Schlüssel … */
export interface PropsApi {
  readonly root: THREE.Object3D;
  /** stellt alle Gegenstände passend zum Spielstand her (nach Laden und nach jedem Ereignis) */
  sync(s: GameState): void;
  on(e: GameEvent): void;
  update(dt: number, f: FrameCtx): void;
  /** Topf für das Foto umdrehen (Bodenzeichen zeigen) bzw. zurückstellen */
  turnPot(pot: string, on: boolean): Promise<void>;
  /** Gegenstand in eine Hand hängen (null = ablegen/verbergen) */
  carry(item: 'koffer' | 'pizza' | 'schachtel' | 'broetchen' | 'handy' | 'brief' | 'schluessel', hand: THREE.Object3D | null): void;
  /** Weltpunkt, auf den die Arbeits-Kamera schauen soll */
  focusPoint(what: 'fensterbank' | 'tisch' | 'briefkasten' | string): Vec3;
}

/* ============================ Kamera und Eingabe ============================ */

export interface CameraFocus { kind: 'gespraech' | 'arbeit' | 'spiegel' | 'szene'; pos?: Vec3; look: Vec3; fov?: number }

/** src/camera/rig.ts */
export interface CameraRigApi {
  readonly choice: CameraChoice;
  /** dauerhafte Wahl des Nutzers (450 ms Übergang) */
  setChoice(c: CameraChoice, animate: boolean): void;
  /** vorübergehender Fokus; null = zurück zur gewählten Ansicht */
  focus(f: CameraFocus | null, sec?: number): void;
  /** feste Einstellung für Szenen: Kamera fährt in sec von der aktuellen Lage zu pos/look */
  shot(pos: Vec3, look: Vec3, fov: number, sec: number): Promise<void>;
  addLook(dxDeg: number, dyDeg: number): void;
  addZoom(delta: number): void;
  /** Blickrichtung (yaw) sofort setzen, z. B. nach Laden oder Szenenende */
  setYaw(yaw: number, pitch?: number): void;
  /** Richtung, auf die sich der Stick bezieht */
  readonly moveYaw: number;
  /** true, wenn gerade die Ich-Ansicht wirkt (eigener Kopf aus) */
  readonly firstPerson: boolean;
  /** true, wenn die Figur wegen Nähe ausgeblendet werden soll (< 0,55 m) */
  readonly hideFigure: boolean;
  readonly busy: boolean;
  update(dt: number, p: { pos: Vec3; yaw: number; speed: number; sprint: boolean; innen: boolean; eye: number }, s: GameState): void;
}

export interface TapInfo { x: number; y: number }

/** src/input/index.ts: Berührung, Maus, Tastatur → Absichten. Besitzt den sichtbaren Stick. */
export interface InputApi {
  readonly move: MoveInput;
  /** aufgelaufene Blickbewegung seit dem letzten Aufruf (Grad) */
  takeLook(): { dx: number; dy: number };
  takeZoom(): number;
  on(evt: 'tap' | 'hold', fn: (t: TapInfo) => void): void;
  on(evt: 'action' | 'camera' | 'phone' | 'back' | 'manual', fn: () => void): void;
  /** false = Welt-Eingaben ruhen (Menü offen, Szene läuft) */
  setEnabled(on: boolean): void;
  releaseAll(): void;
  dispose(): void;
}

/* ================================ Oberfläche ================================ */

export type ScreenId = 'start' | 'brief' | 'editor' | 'fensterbank' | 'tisch' | 'uebergabe' | 'shop' | 'bett' | 'tagesbericht' | 'einstellungen' | 'pause'
  | 'bahn' | 'bau' | 'vergleich' | 'zuordnen';

export interface Marker { id: string; x: number; y: number; dist: number; ziel: boolean; sichtbar: boolean; label: string; hinten: boolean }

/** Was die Oberfläche von der App braucht (3D-Vorschau, Kamera-Fokus, Speichern …). */
export interface UiHost {
  session(): SessionApi;
  /** Figur im Spiegel live anpassen (Editor) */
  previewLook(look: Appearance): void;
  /** Kamera auf einen Fokus richten bzw. lösen (Fensterbank, Tisch, Übergabe, Spiegel) */
  focus(what: 'fensterbank' | 'tisch' | 'spiegel' | 'briefkasten' | 'benno' | 'kasse' | 'bett' | 'verkleidung' | null, arg?: string): void;
  turnPot(pot: string, on: boolean): Promise<void>;
  portrait(id: NpcId | 'du'): Promise<string>;
  /** Standbild der aktuellen 3D-Ansicht als Bild-URL (Fotos im Album) */
  snapshot(w: number, h: number): string;
  sound(name: SoundId): void;
  setVolume(kind: 'musik' | 'stimmen' | 'umgebung', v: number): void;
  setQuality(q: 0 | 1 | 2 | 'auto'): void;
  perf(): StageInfo;
  startGame(mode: 'neu' | 'weiter'): Promise<void>;
  appVersion: string;
  updateReady(): boolean;
  applyUpdate(): Promise<void>;
  /** Wegbeschreibung Standort → Ziel für die Karte */
  mapData(): { du: Vec3; ziel: Vec3 | null; route: Vec3[] };
}

export interface DialogLine { sprecher: NpcId | 'du'; name: string; text: string }

/** src/ui/index.ts */
export interface UiApi {
  mount(root: HTMLElement, host: UiHost): void;
  /** nach jedem Ereignis und einmal pro Sekunde: Anzeigen aus dem Zustand neu lesen */
  refresh(s: GameState): void;
  on(e: GameEvent): void;
  hud: {
    setVisible(v: boolean): void;
    setWaypoint(w: { text: string; dist: number } | null): void;
    setAction(a: { label: string; icon: IconId } | null): void;
    setMarkers(m: Marker[]): void;
    setCamera(c: CameraChoice): void;
    toast(text: string, art?: 'info' | 'warn' | 'gut'): void;
    perf(text: string | null): void;
    onAction(fn: () => void): void;
    onCamera(fn: () => void): void;
    onPhone(fn: () => void): void;
    /** Zusatztasten über der Aktionstaste (Rad: Aufsteigen, Abstellen) */
    setExtra(list: ReadonlyArray<{ id: string; label: string; icon: IconId }>): void;
    onExtra(fn: (id: string) => void): void;
  };
  /** Untertitel mit Sprechername über der Welt; erfüllt sich nach der Lesezeit oder beim Antippen */
  say(line: DialogLine, sek?: number): Promise<void>;
  /** großer Titel (Missionsabschluss, Spieltitel) */
  banner(titel: string, unterzeile: string, sek: number): Promise<void>;
  /** Szenen-Balken oben/unten + „Überspringen“; fn wird bei Überspringen gerufen */
  cinema(an: boolean, onSkip?: () => void): void;
  open(screen: ScreenId, arg?: string): Promise<unknown>;
  openPhone(app?: PhoneApp): void;
  /** schließt die oberste Ebene (Untermenü → Fokus → Welt); false = nichts offen */
  back(): boolean;
  readonly modal: boolean;
  closeAll(): void;
}

/* ================================== Ton ================================== */

export type SoundId =
  | 'tipp' | 'zurueck' | 'bestaetigt' | 'fehler' | 'geld' | 'nachricht' | 'kamera' | 'papier' | 'tuer' | 'tuerglocke'
  | 'schluessel' | 'fenster' | 'schritt' | 'bahn_kommt' | 'bahn_bremse' | 'hafenhorn' | 'moewe' | 'fluegel' | 'klingel'
  | 'falten' | 'abschluss' | 'pflanze' | 'kasse';

/** src/audio/index.ts: alles synthetisch (WebAudio), keine Dateien; startet erst nach der ersten Berührung. */
export interface AudioApi {
  unlock(): void;
  play(id: SoundId, opts?: { vol?: number; pitch?: number; pan?: number }): void;
  step(mat: string, sprint: boolean): void;
  /** Dauergeräusche nach Ort/Wetter: Regen, Wind, Hafen, Raumton */
  ambience(a: { weather: Weather; innen: boolean; zone: string; nacht: boolean }): void;
  /** kurzes eigenes Motiv: 'wilhelm' (Brief), 'hafen' (Titel) */
  motif(id: 'wilhelm' | 'hafen'): void;
  setVolume(kind: 'musik' | 'stimmen' | 'umgebung', v: number): void;
  suspend(on: boolean): void;
}

/* ============================== Testzugang ============================== */

/** window.GH – nur für Tests und den Testmodus. */
export interface DevApi {
  session: SessionApi;
  state(): GameState;
  send(body: CommandBody): Promise<CmdResult>;
  /** Simulation um sek vorspulen (ohne Darstellung), mit optionaler Bewegung */
  step(sek: number, move?: MoveInput, moveYaw?: number): void;
  teleport(pointOrPos: string | Vec3, yaw?: number): void;
  /** läuft der Route entlang bis zum Punkt (simuliert, mit Kollision); liefert true bei Ankunft */
  walkTo(pointOrPos: string | Vec3, maxSek?: number): boolean;
  setClock(minuteOfDay: number): void;
  targets(): Target[];
  waypoint(): Waypoint | null;
  info(): StageInfo;
  skipScene(): void;
  ready: boolean;
  origin?: OriginId;
}
