/**
 * Reine Hilfsrechnungen der Bildschirme – ohne DOM, damit sie in Node prüfbar sind (tests/screens.test.ts).
 * Alles liest nur aus dem Spielzustand; nichts wird hier gespeichert oder doppelt geführt.
 */
import type { Appearance, CmdResult, DayStats, GameState, MissionId, Order, PotState, Receipt, TemplateId } from '../../domain/types';
import type { SaveMeta } from '../../app/contracts';
import { AUGEN, BART_AN, BART_AUS, FLORA_NAME, GRUND, HAARFARBEN, HAUT, MISSIONSTITEL, PLATZ, QUITTUNG_UMSCHLAG, STUFEN, VORLAGEN, ZEICHEN } from './vorgaben';

/* ------------------------------- Texte ------------------------------- */

export function euroText(cent: number): string {
  const neg = cent < 0; const a = Math.abs(Math.round(cent)); const e = Math.floor(a / 100); const c = a % 100;
  return (neg ? '−' : '') + String(e).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (c ? ',' + String(c).padStart(2, '0') : '') + ' €';
}
export function uhrText(minute: number): string {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
export function tagText(day: number): string { return 'Tag ' + String(Math.max(1, Math.floor(day))).padStart(2, '0'); }

/** Lesbarer Grund für einen abgelehnten Befehl: erst der Hinweis der Simulation, sonst Klartext zum Grund. */
export function grundText(res: Pick<CmdResult, 'hint' | 'reason'>): string {
  if (res.hint && res.hint.trim()) return res.hint.trim();
  return GRUND[res.reason ?? 'unbekannt'] ?? GRUND.unbekannt;
}
export function fehlerText(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  if (typeof e === 'string' && e) return e;
  return 'Unbekannter Fehler';
}

/* ------------------------------- Editor ------------------------------- */

export const NAME_MAX = 16;
/** Räumt eine Namenseingabe auf: Ränder weg, Mehrfach-Leerzeichen zu einem, Steuerzeichen raus, höchstens 16 Zeichen. */
export function putzeName(roh: string): string {
  const s = roh.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, NAME_MAX).join('').trim();
}
export function nameOk(roh: string): boolean { const n = putzeName(roh); return Array.from(n).length >= 1; }

export function standardLook(t: TemplateId, name?: string): Appearance {
  const v = VORLAGEN[t];
  return { ...v.standard, name: name === undefined ? v.vorschlag : name };
}
export function gleichesAussehen(a: Appearance, b: Appearance): boolean {
  return (Object.keys(a) as Array<keyof Appearance>).every(k => a[k] === b[k]) && Object.keys(a).length === Object.keys(b).length;
}
/** Wechselt die Vorlage: Körper, Frisur und Kleidung kommen von der neuen Vorlage; ein eigener Name bleibt, ein Vorschlag wechselt mit. */
export function wechsleVorlage(look: Appearance, t: TemplateId): Appearance {
  if (look.template === t) return look;
  const eigenerName = putzeName(look.name) !== '' && look.name !== VORLAGEN[look.template].vorschlag;
  return standardLook(t, eigenerName ? look.name : VORLAGEN[t].vorschlag);
}
export const SEITEN = ['Identität', 'Haare', 'Details', 'Kleidung', 'Herkunft'] as const;
/**
 * Zufall für genau eine Seite (0 Identität … 3 Kleidung). Seite 4 (Herkunft) würfelt der Editor selbst.
 * `rnd` liefert Zahlen in [0, 1) – im Test eine feste Folge.
 */
export function wuerfle(look: Appearance, seite: number, rnd: () => number): Appearance {
  const pick = (n: number): number => Math.min(n - 1, Math.floor(rnd() * n));
  const l = { ...look };
  if (seite === 0) return wechsleVorlage(l, pick(2) === 0 ? 'A' : 'C');
  if (seite === 1) { l.frisur = VORLAGEN[l.template].frisuren[pick(2)]; l.haarfarbe = pick(HAARFARBEN.length); return l; }
  // Details: Hautton, Augen, Brille frei; ein Bart fällt nur bei Vorlage A.
  if (seite === 2) { l.haut = pick(HAUT.length); l.augen = pick(AUGEN.length); l.bart = l.template === 'A' && pick(2) === 1 ? BART_AN : BART_AUS; l.brille = pick(4) === 0; return l; }
  if (seite === 3) { l.jacke = pick(2); l.hose = pick(2); l.schuhe = pick(2); return l; }
  return l;
}

/* ------------------------------- Brief ------------------------------- */

export function umschlagOffen(s: GameState): boolean {
  return s.receipts.some(r => r.id === QUITTUNG_UMSCHLAG) || (s.inventory.brief ?? 0) > 0;
}

/* ----------------------------- Fensterbank ----------------------------- */

export function fotoZahl(s: GameState): number { return s.pots.filter(p => p.fotografiert).length; }
export function missionFertig(s: GameState, m: MissionId): boolean { return s.mission.done.includes(m); }

/** Name eines Topfes: erst nach dem Untersuchen „Topf I/II/III“, vorher nur der Platz auf der Bank. */
export function topfName(p: PotState, index: number): string {
  return p.untersucht ? 'Topf ' + ZEICHEN[p.zeichen - 1] : 'Topf ' + (PLATZ[index] ?? String(index + 1)).toLowerCase();
}
export function topfTitel(s: GameState, p: PotState, index: number): string {
  if (missionFertig(s, 'M04') && p.untersucht) return FLORA_NAME;
  return p.untersucht ? 'Topf ' + ZEICHEN[p.zeichen - 1] : 'Topf ' + (PLATZ[index] ?? '').toLowerCase();
}
export function stufeText(p: PotState): string { return STUFEN[p.stage - 1] + ' · Stufe ' + p.stage + ' von 3'; }

export type TopfAktion = 'untersuchen' | 'foto' | 'pfluecken' | 'unreif' | 'keine';
/** Was am Topf gerade ausführbar ist. „unreif“ ist keine Taste, sondern der Grund, warum es keine gibt. */
export function topfAktion(s: GameState, p: PotState): TopfAktion {
  const st = s.mission.step;
  if (st === 'm04.toepfe') {
    if (!p.untersucht) return 'untersuchen';
    if (!p.fotografiert) return 'foto';
    return 'keine';
  }
  if (st === 'm05.glocke') {
    if (p.gepflueckt) return 'keine';
    return p.stage === 3 ? 'pfluecken' : 'unreif';
  }
  return 'keine';
}
export function topfStatus(s: GameState, p: PotState): string {
  if (p.gepflueckt) return 'Gepflückt';
  if (s.mission.step === 'm05.glocke') return p.stage === 3 ? 'Reif' : 'Noch nicht reif';
  if (p.fotografiert) return 'Fotografiert';
  if (p.untersucht) return 'Untersucht';
  return 'Neu';
}

/* ------------------------------- Tisch ------------------------------- */

export type TischLage = 'glocke' | 'muster' | 'ersatz' | 'fehlt' | 'frei';
/**
 * glocke = Glocke im Rucksack, es kann verpackt werden · muster = Muster liegt fertig im Rucksack ·
 * ersatz = M05 fertig, M06 offen, Muster weg → einmal gratis ersetzen · fehlt = Glocke noch nicht gepflückt · frei = nichts zu tun.
 */
export function tischLage(s: GameState): TischLage {
  const muster = s.inventory.muster001 ?? 0; const glocke = s.inventory.glocke001 ?? 0;
  if (s.mission.step === 'm05.tisch' && glocke > 0) return 'glocke';
  if (muster > 0) return 'muster';
  if (missionFertig(s, 'M05') && !missionFertig(s, 'M06')) return 'ersatz';
  if (!missionFertig(s, 'M05')) return 'fehlt';
  return 'frei';
}

/* ------------------------------ Übergabe ------------------------------ */

export function bennoAuftrag(s: GameState): Order | null {
  return s.orders.find(o => o.von === 'benno' && o.status === 'aktiv')
    ?? s.orders.find(o => o.von === 'benno' && o.status === 'angeboten')
    ?? s.orders.find(o => o.von === 'benno') ?? null;
}
export type UebergabeLage = 'bereit' | 'annehmen' | 'kein_muster' | 'erledigt' | 'kein_auftrag';
export function uebergabeLage(s: GameState): UebergabeLage {
  const o = bennoAuftrag(s);
  if (!o) return 'kein_auftrag';
  if (o.status === 'erledigt') return 'erledigt';
  if (o.status === 'angeboten') return 'annehmen';
  return (s.inventory[o.item] ?? 0) >= o.menge ? 'bereit' : 'kein_muster';
}
/** Offene Aufträge (für den Hinweis am Bett). */
export function offeneAuftraege(s: GameState): Order[] { return s.orders.filter(o => o.status !== 'erledigt'); }

/* ----------------------------- Tagesbericht ----------------------------- */

export interface BerichtArg { tag: number; report: DayStats & { ende: number }; abschluss: boolean }
export interface Bericht {
  tag: number;
  /** Startguthaben, wie es die Zeile zeigt (inkl. Wilhelms Umschlag am ersten Tag, Entscheidung W-06) */
  start: number; startText: string;
  einnahmen: number; einnahmenText: string;
  ausgaben: number; ausgabenText: string;
  ende: number;
  uebergaben: number;
  buchungen: Receipt[];
  /** true, wenn Start + Einnahmen − Ausgaben = Ende */
  stimmt: boolean;
}
/** Baut die Zeilen des Tagesberichts aus Journal und Tageswerten. Rechnet nur in ganzen Cent. */
export function bericht(s: GameState, arg: BerichtArg | null): Bericht {
  const tag = arg ? arg.tag : s.clock.day;
  const r = arg ? arg.report : { ...s.today, ende: s.cent };
  const buchungen = s.receipts.filter(x => x.day === tag);
  const umschlag = buchungen.find(x => x.id === QUITTUNG_UMSCHLAG);
  const u = umschlag && umschlag.cent > 0 && r.einnahmen >= umschlag.cent ? umschlag.cent : 0;
  const start = r.start + u; const einnahmen = r.einnahmen - u; const ausgaben = Math.abs(r.ausgaben);
  const ein = buchungen.filter(x => x.cent > 0 && x.id !== QUITTUNG_UMSCHLAG);
  const aus = buchungen.filter(x => x.cent < 0);
  return {
    tag, start, startText: u ? 'Wilhelms Umschlag' : 'Stand am Morgen',
    einnahmen, einnahmenText: ein.length ? kurzListe(ein.map(x => x.text)) : 'Keine Einnahmen',
    ausgaben, ausgabenText: aus.length ? kurzListe(aus.map(x => x.text)) : 'Keine Ausgaben',
    ende: r.ende, uebergaben: r.uebergaben, buchungen,
    stimmt: start + einnahmen - ausgaben === r.ende,
  };
}
function kurzListe(t: string[]): string { return t.length <= 2 ? t.join(' · ') : t.slice(0, 2).join(' · ') + ' · +' + (t.length - 2); }

export function parseBerichtArg(arg: string | undefined): BerichtArg | null {
  if (!arg) return null;
  try {
    const o = JSON.parse(arg) as Partial<BerichtArg> & { day?: number };
    const r = o.report; const tag = typeof o.tag === 'number' ? o.tag : o.day;
    if (!r || typeof tag !== 'number') return null;
    for (const k of ['start', 'einnahmen', 'ausgaben', 'uebergaben', 'ende'] as const) if (!Number.isInteger(r[k])) return null;
    return { tag, report: r, abschluss: o.abschluss !== false };
  } catch { return null; }
}
export function erledigteMissionen(s: GameState): string[] { return s.mission.done.map(m => MISSIONSTITEL[m] ?? m); }

/* ------------------------- Spielstand / Start ------------------------- */

export function exportName(s: GameState): string { return 'krautkiez-spielstand-tag' + Math.max(1, Math.floor(s.clock.day)) + '.json'; }

export function parseSaveMeta(arg: string | undefined): SaveMeta | null {
  if (!arg) return null;
  try {
    const m = JSON.parse(arg) as Partial<SaveMeta> | null;
    if (!m || typeof m !== 'object') return null;
    if (!Number.isFinite(m.day) || !Number.isFinite(m.minute) || !Number.isFinite(m.cent)) return null;
    return m as SaveMeta;
  } catch { return null; }
}
export function standZeile(m: SaveMeta): string {
  const teile = [tagText(m.day), uhrText(m.minute), euroText(m.cent)];
  if (m.name) teile.unshift(m.name);
  return teile.join(' · ');
}

export interface ImportVorschau { ok: boolean; fehler?: string; zeilen: Array<[string, string]> }
/** Schaut in einen Export, bevor er der Sitzung übergeben wird. Die eigentliche Prüfung macht session.importJson. */
export function importVorschau(text: string): ImportVorschau {
  const t = text.trim();
  if (!t) return { ok: false, fehler: 'Es ist noch kein Spielstand eingefügt.', zeilen: [] };
  let o: unknown;
  try { o = JSON.parse(t); } catch { return { ok: false, fehler: 'Der Text ist kein lesbarer Spielstand (kein gültiges JSON). Dein jetziger Stand bleibt unberührt.', zeilen: [] }; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, fehler: 'Der Text ist kein Spielstand. Dein jetziger Stand bleibt unberührt.', zeilen: [] };
  const top = o as Record<string, unknown>;
  const st = (top.state && typeof top.state === 'object' ? top.state : top) as Record<string, unknown>;
  const zeilen: Array<[string, string]> = [];
  const clock = st.clock as { day?: unknown; minute?: unknown } | undefined;
  if (clock && typeof clock.day === 'number' && typeof clock.minute === 'number') zeilen.push(['Zeitpunkt', tagText(clock.day) + ' · ' + uhrText(clock.minute)]);
  if (typeof st.cent === 'number') zeilen.push(['Geld', euroText(st.cent)]);
  const mis = st.mission as { step?: unknown; done?: unknown } | undefined;
  if (mis && Array.isArray(mis.done)) zeilen.push(['Missionen', mis.done.length + ' erledigt']);
  const ver = st.schemaVersion ?? top.schemaVersion;
  if (typeof ver === 'number') zeilen.push(['Version', String(ver)]);
  return { ok: true, zeilen };
}

/** iPhone/iPad im Browser (nicht als Web-App vom Home-Bildschirm gestartet)? */
export function iosBrowser(env: { ua: string; platform: string; touch: number; standalone: boolean }): boolean {
  const ios = /iPad|iPhone|iPod/.test(env.ua) || (env.platform === 'MacIntel' && env.touch > 1);
  return ios && !env.standalone;
}

/** Werte der Leistungsanzeige als eine Zeile. */
export function perfText(i: { fps: number; frameMs: number; p95Ms: number; tris: number; calls: number; pixelRatio: number; quality: number }): string {
  const q = ['Niedrig', 'Mittel', 'Hoch'][i.quality] ?? '?';
  return Math.round(i.fps) + ' Bilder/s · ' + i.frameMs.toFixed(1).replace('.', ',') + ' ms (95 %: ' + i.p95Ms.toFixed(1).replace('.', ',') + ' ms) · '
    + Math.round(i.tris / 1000) + ' Tsd. Dreiecke · ' + i.calls + ' Aufrufe · Stufe ' + q + ' · Pixel ×' + i.pixelRatio.toFixed(2).replace('.', ',');
}
