/**
 * Wege – A* über das Wegenetz des Bauplans (NAV_NODES, NAV_EDGES).
 * Kanten mit Tür gelten nur, solange die Tür aufgeht. Ein- und Ausstieg über die nächsten frei erreichbaren Knoten.
 */
import type { GameState, Vec3 } from '../domain/types';
import { NAV_EDGES, NAV_NODES, ZONES, type NavNode } from './layout';
import { groundNear, groundStep, isOpen, segmentClear as streckeFrei, settle, type Box } from './kollision';

/** Stehende Personen der laufenden Anfrage (route setzt sie; die Suche läuft in einem Stück, ohne Unterbrechung). */
let personen: readonly Box[] = [];
const segmentClear = (a: Vec3, b: Vec3, s: GameState | null) => streckeFrei(a, b, s, undefined, personen);
/** So weit darf ein Punkt über oder unter dem Boden liegen, auf den er gehört (Punkte an Möbeln, Briefkasten, Fenster). */
const BODEN_SUCHE = 2.0;

interface Kante { zu: number; len: number; door?: string }

const NODES: readonly NavNode[] = NAV_NODES;
const INDEX = new Map<string, number>(NODES.map((n, i) => [n.id, i]));
const NACHBARN: Kante[][] = NODES.map(() => []);
for (const e of NAV_EDGES) {
  const a = INDEX.get(e.a); const b = INDEX.get(e.b);
  if (a === undefined || b === undefined) continue;
  const len = dist(NODES[a].pos, NODES[b].pos);
  NACHBARN[a].push({ zu: b, len, door: e.door });
  NACHBARN[b].push({ zu: a, len, door: e.door });
}

function dist(a: Vec3, b: Vec3): number {
  return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
}

/** Wie viele nahe Knoten höchstens auf freie Strecke geprüft werden und wie viele Einstiege genügen. */
const PRUEFEN = 8;
const GENUG = 3;

/** ueber = Zwischenpunkte zwischen dem Punkt und dem Knoten (vom Punkt aus gesehen), leer bei gerader Strecke. */
interface Anschluss { knoten: number; len: number; ueber: Vec3[] }

/** Knoten nahe p, nächste zuerst – nur die der eigenen Ebene (im Treppenhaus liegen Knoten übereinander). */
function nahe(p: Vec3, weit = Infinity): Array<{ i: number; d: number }> {
  const kand: Array<{ i: number; d: number }> = [];
  for (let i = 0; i < NODES.length; i++) {
    const n = NODES[i].pos;
    if (Math.abs(n.y - p.y) > 1.6) continue;
    const d = Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z);
    if (d <= weit) kand.push({ i, d });
  }
  return kand.sort((u, v) => u.d - v.d);
}

/** Raster und Grenze der Umgebungssuche, wenn von einem Punkt aus kein Knoten auf gerader Strecke frei ist. */
const UMWEG_RASTER = 0.3;
const UMWEG_ZELLEN = 360;
const RICHTUNGEN: ReadonlyArray<readonly [number, number]> = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];

/**
 * Umgebungssuche: flutet von p aus ein 30-cm-Raster (jeder Schritt mit segmentClear geprüft), bis von einer Zelle aus
 * ein Knoten frei erreichbar ist. Für Nischen ohne eigenen Knoten (Galerien der unteren Etagen, Platz hinter der Theke).
 */
function umweg(p: Vec3, s: GameState | null, hin: boolean): Anschluss | null {
  const frei = (u: Vec3, v: Vec3) => (hin ? segmentClear(u, v, s) : segmentClear(v, u, s));
  const zellen: Vec3[] = [p];
  const vor: number[] = [-1];
  const weg: number[] = [0];
  const gesehen = new Set<string>(['0,0,' + Math.round(p.y * 2)]);
  const gx: number[] = [0]; const gz: number[] = [0];
  for (let i = 0; i < zellen.length; i++) {
    const c = zellen[i];
    if (i > 0) {
      const kand = nahe(c, 9);
      for (let k = 0; k < kand.length && k < 3; k++) {
        if (!frei(c, NODES[kand[k].i].pos)) continue;
        // Zellenkette p → c einsammeln und begradigen
        const kette: Vec3[] = [];
        for (let j = i; j > 0; j = vor[j]) kette.push(zellen[j]);
        kette.reverse();
        const pkt = [p, ...kette, NODES[kand[k].i].pos];
        const ueber: Vec3[] = [];
        let len = 0;
        for (let a = 0; a < pkt.length - 1;) {
          let b2 = pkt.length - 1;
          while (b2 > a + 1 && !frei(pkt[a], pkt[b2])) b2--;
          len += dist(pkt[a], pkt[b2]);
          if (b2 < pkt.length - 1) ueber.push(pkt[b2]);
          a = b2;
        }
        return { knoten: kand[k].i, len, ueber };
      }
    }
    if (zellen.length >= UMWEG_ZELLEN) continue;
    for (const [ax, az] of RICHTUNGEN) {
      const x = p.x + (gx[i] + ax) * UMWEG_RASTER; const z = p.z + (gz[i] + az) * UMWEG_RASTER;
      const y = groundStep(x, z, c.y);
      if (y === null) continue;
      const key = (gx[i] + ax) + ',' + (gz[i] + az) + ',' + Math.round(y * 2);
      if (gesehen.has(key)) continue;
      const q = { x, y, z };
      if (!frei(c, q)) continue;
      gesehen.add(key);
      zellen.push(q); vor.push(i); weg.push(weg[i] + UMWEG_RASTER); gx.push(gx[i] + ax); gz.push(gz[i] + az);
    }
  }
  return null;
}

/**
 * Knoten, die von p aus (bzw. zu p hin) erreichbar sind: zuerst auf gerader, freier Strecke – nur auf der Ebene von p.
 * Ist keiner frei, sucht umweg() einen Pfad um die Hindernisse herum.
 */
function anschluesse(p: Vec3, s: GameState | null, hin: boolean): Anschluss[] {
  const kand = nahe(p);
  const out: Anschluss[] = [];
  for (let k = 0; k < kand.length && k < PRUEFEN && out.length < GENUG; k++) {
    const n = NODES[kand[k].i].pos;
    const ok = hin ? segmentClear(p, n, s) : segmentClear(n, p, s);
    if (ok) out.push({ knoten: kand[k].i, len: kand[k].d, ueber: [] });
  }
  if (out.length === 0) {
    const u = umweg(p, s, hin);
    if (u) out.push(u);
  }
  return out;
}

/** Kürzeste Knotenfolge zwischen Ein- und Ausstiegen (A*, Schätzung = Luftlinie zum Ziel). */
/** Liegt der Punkt in einem Innenraum (Laden, Treppenhaus, Wohnung)? */
const drinnen = (p: Vec3): boolean => ZONES.some(z => z.innen && p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1 && p.y >= z.y0 && p.y <= z.y1);
const INNEN: boolean[] = NODES.map(k => drinnen(k.pos));

function suche(ein: Anschluss[], aus: Anschluss[], ziel: Vec3, s: GameState | null): number[] | null {
  const n = NODES.length;
  // Mit dem Rad in der Hand führt kein Weg durchs Haus (außer das Ziel liegt selbst drinnen: dann wird es vorher abgestellt)
  const rad = !!s && (s.flags['radModus'] === 'schiebt' || s.flags['radModus'] === 'faehrt') && !drinnen(ziel);
  const g = new Float64Array(n).fill(Infinity);
  const vor = new Int32Array(n).fill(-1);
  const fertig = new Uint8Array(n);
  const rest = new Float64Array(n).fill(-1);
  for (const a of aus) rest[a.knoten] = a.len;
  for (const e of ein) if (e.len < g[e.knoten] && !(rad && INNEN[e.knoten])) g[e.knoten] = e.len;
  const offen = new Map<string, boolean>();
  const tuer = (id: string) => {
    let o = offen.get(id);
    if (o === undefined) { o = isOpen(s, id); offen.set(id, o); }
    return o;
  };
  let bestEnde = -1; let bestLen = Infinity;
  for (;;) {
    let u = -1; let fu = Infinity;
    for (let i = 0; i < n; i++) {
      if (fertig[i] || g[i] === Infinity) continue;
      const f = g[i] + dist(NODES[i].pos, ziel);
      if (f < fu) { fu = f; u = i; }
    }
    if (u < 0 || fu >= bestLen) break;
    fertig[u] = 1;
    if (rest[u] >= 0 && g[u] + rest[u] < bestLen) { bestLen = g[u] + rest[u]; bestEnde = u; }
    for (const k of NACHBARN[u]) {
      if (fertig[k.zu]) continue;
      if (k.door && !tuer(k.door)) continue;
      if (rad && INNEN[k.zu]) continue;
      const neu = g[u] + k.len;
      if (neu < g[k.zu]) { g[k.zu] = neu; vor[k.zu] = u; }
    }
  }
  if (bestEnde < 0) return null;
  const pfad: number[] = [];
  for (let i = bestEnde; i >= 0; i = vor[i]) pfad.push(i);
  return pfad.reverse();
}

/**
 * Wegpunkte von a nach b (ohne a, mit b). Direkte Strecke, wenn sie frei ist; sonst über das Wegenetz, geglättet.
 * Liegt a oder b in einer Nische ohne freien Knoten, führt eine Umgebungssuche hinaus bzw. hinein. Liegt b in einem
 * Möbel oder in einer Person (extra), endet der Weg an der nächsten freien Stelle daneben. null = kein Weg.
 */
export function route(a: Vec3, b: Vec3, s: GameState | null, extra: readonly Box[] = []): Vec3[] | null {
  personen = extra;
  try {
    return suchen(a, b, s);
  } finally {
    personen = [];
  }
}

function suchen(a: Vec3, b: Vec3, s: GameState | null): Vec3[] | null {
  if (![a.x, a.y, a.z, b.x, b.y, b.z].every(Number.isFinite)) return null;
  const ya = groundNear(a.x, a.z, a.y, BODEN_SUCHE);
  const yb = groundNear(b.x, b.z, b.y, BODEN_SUCHE);
  if (ya === null || yb === null) return null;
  // Liegt ein Ende in einem Möbel oder in einer Person, gilt die nächste freie Stelle daneben
  const start = settle({ x: a.x, y: ya, z: a.z }, s, personen);
  const ziel = settle({ x: b.x, y: yb, z: b.z }, s, personen);
  if (Math.abs(start.y - ziel.y) < 1.6 && segmentClear(start, ziel, s)) return [ziel];

  const ein = anschluesse(start, s, true);
  const aus = anschluesse(ziel, s, false);
  if (ein.length === 0 || aus.length === 0) return null;
  const pfad = suche(ein, aus, ziel, s);
  if (!pfad) return null;

  const erster = ein.find(x => x.knoten === pfad[0]);
  const letzter = aus.find(x => x.knoten === pfad[pfad.length - 1]);
  const punkte: Vec3[] = [
    start, ...(erster?.ueber ?? []), ...pfad.map(i => ({ ...NODES[i].pos })), ...[...(letzter?.ueber ?? [])].reverse(), ziel,
  ];

  // Glätten: Zwischenpunkte überspringen, wenn die gerade Strecke frei ist (höchstens vier voraus)
  const out: Vec3[] = [];
  let i = 0;
  const ende = punkte.length - 1;
  while (i < ende) {
    let j = Math.min(ende, i + 4);
    while (j > i + 1 && !segmentClear(punkte[i], punkte[j], s)) j--;
    out.push(punkte[j]);
    i = j;
  }
  return out;
}

/** Länge des Wegs in Metern. Gibt es keinen Weg, die Luftlinie (die Anzeige bleibt so immer eine Zahl). */
export function routeLength(a: Vec3, b: Vec3, s: GameState | null, extra: readonly Box[] = []): number {
  const r = route(a, b, s, extra);
  if (!r) return Number.isFinite(dist(a, b)) ? dist(a, b) : 0;
  let len = 0; let p: Vec3 = { x: a.x, y: groundNear(a.x, a.z, a.y, BODEN_SUCHE) ?? a.y, z: a.z };
  for (const q of r) { len += dist(p, q); p = q; }
  return len;
}
