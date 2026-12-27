// Reine Spielregeln: keine Uhr, kein DOM, Zufall nur über die übergebene Quelle.
import katalog from './spiele.json'

export type Rng = () => number
export type Spiel = (typeof katalog)[number]
export const SPIELE: Spiel[] = katalog
export const spiel = (id: number) => SPIELE.find(s => s.id === id)!
export type Schutz = null | 'panzer' | 'rueckflug'
export interface Spieler { name: string; vogel: number; hut: number; f: number; schutz: Schutz; einsaetze: number; funde: number; tricks: number }
export type Deltas = Record<number, number>
export interface Stand {
  v: 1; id: string; spieler: Spieler[]; runde: number; plan: number[]; modus: Modus; stimmung: Stimmung
  extras: { mission: boolean; ei: boolean; fluch: boolean }; kategorien: string[]; teams: boolean
  gebucht: string[]; getauscht: boolean; letztesEi: number; fluchRunde: number; benutzt: string[]; letzterKuckuck: number
  /** Einzeln gewähltes Spiel aus der Übersicht: ohne Vorschau, Finale und Speicherstand. */
  solo?: boolean
}
export type Modus = 'klein' | 'krieg' | 'chaos' | 'frei'
export type Stimmung = 'Familie' | 'Freunde' | '18+'
export const RUNDEN: Record<Modus, number> = { klein: 5, krieg: 9, chaos: 12, frei: 0 }
export const MAX = 7
export const VERDECKT = [1, 7, 9, 10, 41, 45]

export function seeded(seed: number): Rng {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const eins = <T>(a: readonly T[], r: Rng): T => a[Math.floor(r() * a.length)]
export function mische<T>(a: readonly T[], r: Rng): T[] {
  const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b
}
export const klemme = (n: number) => Math.max(0, Math.min(MAX, n))

/* ---------- Wertungen ---------- */
export const alle = (wer: number[], wert: number): Deltas => Object.fromEntries(wer.map(i => [i, wert]))
export const probe = (i: number, ok: boolean | null): Deltas => ok === null ? {} : { [i]: ok ? 1 : -1 }
export const duell = (a: number[], b: number[], pa: number, pb: number): Deltas =>
  pa === pb ? {} : { ...alle(a, pa > pb ? 1 : -1), ...alle(b, pa > pb ? -1 : 1) }

/** Führende einer Abstimmung. null = enthalten/gepasst. */
export function fuehrende(stimmen: (number | null)[]): number[] {
  const z = new Map<number, number>(); for (const s of stimmen) if (s !== null) z.set(s, (z.get(s) ?? 0) + 1)
  const m = Math.max(0, ...z.values()); return m ? [...z].filter(([, n]) => n === m).map(([k]) => k).sort((a, b) => a - b) : []
}
export const mehrheit = (s: (number | null)[]): number | null => { const f = fuehrende(s); return f.length === 1 ? f[0] : null }
export const minderheit = (wahl: number[]): number[] => {
  const a = wahl.flatMap((w, i) => w === 0 ? [i] : []), b = wahl.flatMap((w, i) => w === 1 ? [i] : [])
  return !a.length || !b.length || a.length === b.length ? [] : a.length < b.length ? a : b
}
export const doppeltesSpiel = (paar: [number, number], stimmen: (number | null)[], verdacht: number | null): Deltas =>
  verdacht !== null && paar.includes(verdacht) ? alle(paar, -1)
    : stimmen[paar[0]] === paar[1] && stimmen[paar[1]] === paar[0] ? alle(paar, 1) : {}

/* ---------- Buchen ---------- */
export interface Buchung { id: string; d: Deltas; einsatz?: number[]; umleitung?: Record<number, number>; ohneSchutz?: boolean }
/** Bucht ein Ereignis genau einmal. Gibt neuen Stand zurück; dieselbe ID ändert nichts mehr. */
export function buche(s: Stand, b: Buchung): Stand {
  if (s.gebucht.includes(b.id)) return s
  const p = s.spieler.map(x => ({ ...x })), geist = p.map(x => x.f === 0), extra: Deltas = {}
  const zieh = (i: number, d: number, umleitbar: boolean) => {
    if (d < 0 && p[i].f > 0 && !b.ohneSchutz) {
      if (p[i].schutz === 'panzer') { d++; p[i].schutz = null }
      else if (umleitbar && p[i].schutz === 'rueckflug') {
        const ziel = b.umleitung?.[i]
        if (ziel !== undefined && ziel !== i) { d++; p[i].schutz = null; extra[ziel] = (extra[ziel] ?? 0) - 1 }
      }
    }
    p[i].f = klemme(p[i].f + d)
  }
  for (const [i, d] of Object.entries(b.d)) if (d) zieh(+i, d, true)
  for (const [i, d] of Object.entries(extra)) zieh(+i, d, false)
  for (const i of b.einsatz ?? []) if (geist[i] && p[i].f === 0) p[i].f = 1
  return { ...s, spieler: p, gebucht: [...s.gebucht, b.id] }
}

/* ---------- Spielplan ---------- */
/** Runden (0-basiert), in denen ein Missionsblock aus drei Spielen beginnt. Dazwischen bleibt Platz für verdeckte Rollen. */
export const bloecke = (n: number) => { const r: number[] = []; for (let i = 1; i + 3 <= n; i += 4) r.push(i); return r }
export const imBlock = (i: number, n: number) => bloecke(n).some(b => i >= b && i < b + 3)
export function planen(anzahl: number, spieler: number, mission: boolean, r: Rng): number[] {
  const plan: number[] = []; let fam = new Set<string>()
  for (let i = 0; i < anzahl; i++) {
    const zu = (s: Spiel) => s.min <= spieler && !plan.includes(s.id) && !(mission && imBlock(i, anzahl) && VERDECKT.includes(s.id))
    let c = SPIELE.filter(s => zu(s) && !fam.has(s.familie))
    // In freien Runden zwischen Missionsblöcken bevorzugt die verdeckten Spiele zeigen.
    if (mission && !imBlock(i, anzahl)) { const v = c.filter(s => VERDECKT.includes(s.id)); if (v.length) c = v }
    if (!c.length) { fam = new Set(); c = SPIELE.filter(zu) }
    if (!c.length) c = SPIELE.filter(s => s.min <= spieler && s.id !== plan.at(-1))
    const s = eins(c, r); plan.push(s.id); fam.add(s.familie)
  }
  return plan
}
export function tausche(s: Stand, r: Rng): number {
  const block = s.extras.mission && imBlock(s.runde, s.plan.length)
  const c = SPIELE.filter(x => x.min <= s.spieler.length && !s.plan.includes(x.id) && !(block && VERDECKT.includes(x.id)))
  return eins(c.length ? c : SPIELE.filter(x => x.min <= s.spieler.length && x.id !== s.plan[s.runde] && !(block && VERDECKT.includes(x.id))), r).id
}
/** Besetzung: wer bisher am seltensten dran war, zuerst. */
export function besetze(s: Stand, wieviele: number, r: Rng): number[] {
  return mische(s.spieler.map((_, i) => i), r).sort((a, b) => s.spieler[a].einsaetze - s.spieler[b].einsaetze).slice(0, wieviele)
}
export function mannschaften(s: Stand, r: Rng): [number[], number[]] {
  const o = s.spieler.map((_, i) => i), q = s.teams ? o : mische(o, r)
  return [q.filter((_, i) => i % 2 === 0), q.filter((_, i) => i % 2 === 1)]
}

/* ---------- Goldenes Ei ---------- */
export type Fund = 'panzer' | 'rueckflug' | 'dieb' | 'regen' | 'faul' | 'auge' | 'wechsel' | 'geburt'
export function moeglicheFunde(s: Stand, finder: number, mission: boolean): Fund[] {
  const p = s.spieler, f: Fund[] = ['regen', 'faul']
  if (!p[finder].schutz) f.push('panzer', 'rueckflug')
  if (p[finder].f < MAX && p.some((x, i) => i !== finder && x.f > 0)) f.push('dieb')
  if (mission && p.length >= 5) f.push('auge')
  if (!s.getauscht) f.push('wechsel')
  if (p.some(x => x.f === 0)) f.push('geburt')
  return f
}
export const eiFaellig = (s: Stand, r: Rng) => s.extras.ei && s.runde + 1 < s.plan.length && s.letztesEi !== s.runde - 1 && r() < (s.modus === 'chaos' ? 0.4 : 0.25)
export function finder(s: Stand, r: Rng) { const m = Math.min(...s.spieler.map(p => p.funde)); return eins(s.spieler.flatMap((p, i) => p.funde === m ? [i] : []), r) }
export function wendeFundAn(s: Stand, f: Fund, wer: number, ziel: number | null, id: string): Stand {
  if (s.gebucht.includes(id)) return s
  const mit = (fn: (p: Spieler[]) => void, plus: Partial<Stand> = {}): Stand => { const p = s.spieler.map(x => ({ ...x })); fn(p); return { ...s, ...plus, spieler: p, gebucht: [...s.gebucht, id] } }
  switch (f) {
    case 'panzer': case 'rueckflug': return mit(p => { p[wer].schutz = f })
    case 'dieb': return mit(p => { if (ziel === null || p[ziel].f < 1 || p[wer].f >= MAX) return; if (p[ziel].schutz) p[ziel].schutz = null; else { p[ziel].f--; p[wer].f++ } })
    case 'regen': return mit(p => p.forEach(x => { x.f = klemme(x.f + 1) }))
    case 'faul': return buche(s, { id, d: { [wer]: -1 }, umleitung: ziel === null ? {} : { [wer]: ziel } })
    case 'wechsel': return mit(p => { if (ziel !== null) [p[wer].f, p[ziel].f] = [p[ziel].f, p[wer].f] }, { getauscht: true })
    case 'geburt': return mit(p => { if (ziel !== null && p[ziel].f === 0) p[ziel].f = 2 })
    case 'auge': return mit(() => { })
  }
}

/* ---------- Nestfluch ---------- */
export const FLUECHE: { text: string; nicht: number[] }[] = [
  { text: 'Niemand darf einen Vornamen sagen.', nicht: [17, 28, 29, 40, 13] },
  { text: 'Niemand darf „Ja“ oder „Nein“ sagen.', nicht: [26, 17, 28, 29, 13] },
  { text: 'Niemand darf auf etwas oder jemanden zeigen.', nicht: [17, 28, 29, 34] },
  { text: 'Vor jedem Satz erst zwitschern.', nicht: [2, 11, 14, 15, 17, 18, 19, 26, 28, 29, 36, 37, 42, 43, 44, 12, 13, 27, 4, 20, 38] },
  { text: 'Jeder Satz endet mit „Gurr“.', nicht: [2, 11, 14, 15, 17, 18, 19, 28, 29, 36, 37, 42, 44, 12, 13, 27, 4, 20, 38] },
  { text: 'Alle bleiben ernst. Lachen ist verboten.', nicht: [16, 5, 30] },
]
export const passendeFlueche = (id: number) => FLUECHE.filter(f => !f.nicht.includes(id))
export const naechsterFluch = (s: Stand, r: Rng) => s.runde + (s.modus === 'chaos' ? 2 : 2 + Math.floor(r() * 3))

/* ---------- Ende ---------- */
export function sieger(s: Stand): { wer: number[]; team: null | 0 | 1 | 2; schnitt: [number, number] } {
  const m = (t: number) => { const a = s.spieler.filter((_, i) => i % 2 === t); return a.reduce((x, p) => x + p.f, 0) / (a.length || 1) }
  const schnitt: [number, number] = [m(0), m(1)]
  if (s.teams) { const g = Math.abs(schnitt[0] - schnitt[1]) < 1e-9 ? 2 : schnitt[0] > schnitt[1] ? 0 : 1; return { team: g as 0 | 1 | 2, wer: s.spieler.flatMap((_, i) => g === 2 || i % 2 === g ? [i] : []), schnitt } }
  const h = Math.max(...s.spieler.map(p => p.f)); return { team: null, wer: s.spieler.flatMap((p, i) => p.f === h ? [i] : []), schnitt }
}
export function neuerStand(o: Pick<Stand, 'modus' | 'stimmung' | 'extras' | 'kategorien' | 'teams'> & { namen: { name: string; vogel: number; hut: number }[]; plan?: number[] }, r: Rng): Stand {
  const { namen, plan, ...rest } = o
  const s: Stand = {
    v: 1, id: Math.floor(r() * 1e9).toString(36), ...rest, runde: 0, plan: plan ?? planen(RUNDEN[o.modus], namen.length, o.extras.mission, r),
    spieler: namen.map(n => ({ ...n, f: 5, schutz: null, einsaetze: 0, funde: 0, tricks: 0 })), gebucht: [], getauscht: false, letztesEi: -9, fluchRunde: 0, benutzt: [], letzterKuckuck: -1,
  }
  s.fluchRunde = naechsterFluch(s, r); return s
}

/* ---------- Kippen (Stirnmodus) ---------- */
/** Lage des Handys aus der Schwerkraft, gleich ob hoch oder quer gehalten.
 *  neigung in Grad: 0 = aufrecht, positiv = Bildschirm zum Boden. seite: 1 = rechte Kante oben, -1 = linke Kante oben, 0 = unklar. */
export function lage(beta: number, gamma: number) {
  const b = beta * Math.PI / 180, g = gamma * Math.PI / 180, x = -Math.cos(b) * Math.sin(g), z = Math.cos(b) * Math.cos(g)
  return { neigung: -Math.asin(Math.max(-1, Math.min(1, z))) * 180 / Math.PI, seite: x > .45 ? 1 : x < -.45 ? -1 : 0 }
}
/** Erkennt eine Kippung genau einmal; danach muss das Handy zurück in die Mitte. */
export class Kipper {
  private seit = 0; private richtung = 0; private mitteSeit = -1; private frei = true; private letzter = -1e9
  constructor(public umgekehrt = false) { }
  gib(grad: number, t: number): 'treffer' | 'weiter' | null {
    if (this.umgekehrt) grad = -grad
    if (!this.frei) {
      if (Math.abs(grad) < 10) { if (this.mitteSeit < 0) this.mitteSeit = t; if (t - this.mitteSeit >= 250 && t - this.letzter >= 500) { this.frei = true; this.richtung = 0 } } else this.mitteSeit = -1
      return null
    }
    const r = grad > 28 ? 1 : grad < -28 ? -1 : 0
    if (r !== this.richtung) { this.richtung = r; this.seit = t; return null }
    if (r && t - this.seit >= 150) { this.frei = false; this.mitteSeit = -1; this.letzter = t; return r > 0 ? 'treffer' : 'weiter' }
    return null
  }
}
