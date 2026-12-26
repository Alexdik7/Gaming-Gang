/**
 * Export und Import des Spielstands als JSON-Datei. Reine Funktionen ohne Speicher und ohne DOM.
 * Eine Datei mit anderer Schema-Version wird abgelehnt – es gibt keine stille Umwandlung.
 */
import type { SimApi } from '../app/contracts';
import type { GameState } from '../domain/types';
import { SCHEMA_VERSION } from '../domain/types';
import { pruefsumme } from '../storage/pruefsumme';

export const EXPORT_FORMAT = 'krautkiez-grauhaven';

export interface ExportDatei {
  format: typeof EXPORT_FORMAT;
  schemaVersion: number;
  /** Zeitpunkt als ISO-Text */
  exportiertAm: string;
  pruefsumme: string;
  state: GameState;
}

/** Hübsch formatiertes JSON mit Format, Version, Zeit und Prüfsumme. */
export function baueExport(state: GameState, jetztMs: number): string {
  const datei: ExportDatei = {
    format: EXPORT_FORMAT,
    schemaVersion: state.schemaVersion,
    exportiertAm: new Date(jetztMs).toISOString(),
    pruefsumme: pruefsumme(state),
    state,
  };
  return JSON.stringify(datei, null, 2);
}

export type ImportPruefung = { ok: true; state: GameState; pruefsumme: string } | { ok: false; fehler: string };

/** Prüft eine Exportdatei: JSON → Format → Version → Prüfsumme → vollständige Prüfung durch die Simulation. */
export function pruefeImport(text: string, sim: Pick<SimApi, 'validate'>): ImportPruefung {
  let roh: unknown;
  try {
    roh = JSON.parse(text);
  } catch {
    return { ok: false, fehler: 'Die Datei lässt sich nicht lesen. Sie ist kein gültiges JSON oder unvollständig.' };
  }
  if (typeof roh !== 'object' || roh === null || Array.isArray(roh)) {
    return { ok: false, fehler: 'Das ist kein Spielstand von Krautkiez Grauhaven.' };
  }
  const d = roh as Partial<Record<keyof ExportDatei, unknown>>;
  if (d.format !== EXPORT_FORMAT) {
    return { ok: false, fehler: 'Das ist kein Spielstand von Krautkiez Grauhaven.' };
  }
  if (typeof d.schemaVersion !== 'number' || !Number.isInteger(d.schemaVersion)) {
    return { ok: false, fehler: 'In der Datei fehlt die Versionsnummer. Sie wird nicht geladen.' };
  }
  if (d.schemaVersion !== SCHEMA_VERSION) {
    const art = d.schemaVersion > SCHEMA_VERSION ? 'neueren' : 'älteren';
    return {
      ok: false,
      fehler: `Die Datei hat Version ${d.schemaVersion}, dieses Spiel braucht Version ${SCHEMA_VERSION}. Sie stammt aus einer ${art} Fassung und wird nicht umgewandelt.`,
    };
  }
  if (typeof d.state !== 'object' || d.state === null) {
    return { ok: false, fehler: 'In der Datei fehlt der Spielstand.' };
  }
  const innen = (d.state as { schemaVersion?: unknown }).schemaVersion;
  if (innen !== d.schemaVersion) {
    return {
      ok: false,
      fehler: `Die Datei nennt Version ${d.schemaVersion}, der Stand darin hat Version ${String(innen)}. Sie wird nicht geladen.`,
    };
  }
  const summe = pruefsumme(d.state);
  if (typeof d.pruefsumme !== 'string' || d.pruefsumme !== summe) {
    return { ok: false, fehler: 'Die Prüfsumme stimmt nicht. Die Datei ist beschädigt oder wurde verändert.' };
  }
  const v = sim.validate(d.state);
  if (!v.ok) return { ok: false, fehler: `Der Spielstand in der Datei ist ungültig: ${v.fehler}` };
  return { ok: true, state: v.state, pruefsumme: summe };
}
