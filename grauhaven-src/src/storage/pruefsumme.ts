/**
 * Prüfsumme über den Spielstand. Dient nur dem Erkennen beschädigter oder veränderter Stände, nicht der Sicherheit.
 * Grundlage ist ein JSON mit sortierten Schlüsseln – so ergibt derselbe Inhalt immer dieselbe Summe,
 * egal ob er aus IndexedDB (strukturierter Klon) oder aus einer Exportdatei kommt.
 */

/** JSON mit sortierten Schlüsseln. Verhält sich bei undefined, Funktionen, NaN und −0 wie JSON.stringify. */
export function stabilJson(v: unknown): string {
  if (v === null) return 'null';
  switch (typeof v) {
    case 'number': return Number.isFinite(v) ? String(v === 0 ? 0 : v) : 'null';
    case 'boolean': return v ? 'true' : 'false';
    case 'string': return JSON.stringify(v);
    case 'object': break;
    default: return 'null';   // undefined, Funktion, Symbol (nur in Feldern erreichbar – wie bei JSON.stringify)
  }
  if (Array.isArray(v)) {
    let out = '[';
    for (let i = 0; i < v.length; i++) out += (i ? ',' : '') + stabilJson(v[i]);
    return out + ']';
  }
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o).sort();
  let out = '{', erstes = true;
  for (const k of keys) {
    const w = o[k];
    if (w === undefined || typeof w === 'function' || typeof w === 'symbol') continue;
    out += (erstes ? '' : ',') + JSON.stringify(k) + ':' + stabilJson(w);
    erstes = false;
  }
  return out + '}';
}

/** Zwei verschränkte 32-Bit-Summen → 53 Bit als Hex-Text (14 Zeichen). */
export function hashText(text: string): string {
  let h1 = 0xdeadbeef ^ text.length, h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hoch = (h2 >>> 0) & 0x1fffff, tief = h1 >>> 0;
  return hoch.toString(16).padStart(6, '0') + tief.toString(16).padStart(8, '0');
}

export function pruefsumme(state: unknown): string {
  return hashText(stabilJson(state));
}

/** Tiefe Kopie ohne gemeinsame Teile. structuredClone, sonst über JSON (Spielstände sind reine Daten). */
export function klon<T>(v: T): T {
  const sc = (globalThis as { structuredClone?: <U>(x: U) => U }).structuredClone;
  return typeof sc === 'function' ? sc(v) : (JSON.parse(JSON.stringify(v)) as T);
}
