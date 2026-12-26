/**
 * Hintergrundwechsel: Beim Verstecken, Verlassen oder Einfrieren der Seite wird sofort gespeichert und pausiert.
 * iOS friert die Seite Sekunden nach dem Verstecken ein – darum beginnt das Schreiben im selben Ereignis.
 * Kein DOM-Zugriff beim Import dieser Datei: document/window werden erst in bindLifecycle angefasst.
 */
import type { SessionApi } from '../app/contracts';

export const GRUND_HINTERGRUND = 'hintergrund';

interface Ziel {
  addEventListener(typ: string, fn: () => void, opt?: unknown): void;
  removeEventListener(typ: string, fn: () => void, opt?: unknown): void;
}

export interface LifecycleOpts {
  /** Ersatz für document (Tests). Braucht addEventListener/removeEventListener und visibilityState oder hidden. */
  doc?: Ziel & { visibilityState?: string; hidden?: boolean };
  /** Ersatz für window (Tests). */
  win?: Ziel;
  /** nach dem Anstoßen der Sicherung, z. B. Ton stummschalten */
  onHide?: () => void;
  /** vor dem Lösen der Pause, z. B. Zeitbasis neu setzen (kein Nachholen) und Ton wecken */
  onShow?: () => void;
}

/**
 * Hängt visibilitychange, pagehide, freeze (speichern + pause('hintergrund')) sowie pageshow, resume (Pause lösen) an.
 * Gibt eine Funktion zurück, die alles wieder löst. Ohne DOM (Node) passiert nichts.
 */
export function bindLifecycle(session: Pick<SessionApi, 'save' | 'pause'>, opts: LifecycleOpts = {}): () => void {
  const g = globalThis as { document?: LifecycleOpts['doc']; window?: Ziel };
  const doc = opts.doc ?? g.document;
  const win = opts.win ?? g.window;
  if (!doc && !win) return () => {};

  let versteckt = false;

  const weg = () => {
    // Erst pausieren (die Uhr steht), dann sichern – mehrere Ereignisse hintereinander fasst die Sitzung zusammen.
    session.pause(GRUND_HINTERGRUND, true);
    void session.save(GRUND_HINTERGRUND).catch(() => false);
    if (!versteckt) {
      versteckt = true;
      try { opts.onHide?.(); } catch { /* darf das Sichern nicht stören */ }
    }
  };
  const da = () => {
    if (!versteckt) return;
    versteckt = false;
    try { opts.onShow?.(); } catch { /* weiter */ }
    session.pause(GRUND_HINTERGRUND, false);
  };
  const sichtbarkeit = () => {
    const fort = doc ? (doc.visibilityState !== undefined ? doc.visibilityState === 'hidden' : !!doc.hidden) : false;
    if (fort) weg(); else da();
  };

  const haken: Array<[Ziel, string, () => void]> = [];
  const haenge = (ziel: Ziel | undefined, typ: string, fn: () => void) => {
    if (!ziel || typeof ziel.addEventListener !== 'function') return;
    ziel.addEventListener(typ, fn);
    haken.push([ziel, typ, fn]);
  };
  haenge(doc, 'visibilitychange', sichtbarkeit);
  haenge(doc, 'freeze', weg);
  haenge(doc, 'resume', da);
  haenge(win, 'pagehide', weg);
  haenge(win, 'pageshow', da);

  return () => {
    for (const [ziel, typ, fn] of haken) ziel.removeEventListener(typ, fn);
    haken.length = 0;
  };
}
