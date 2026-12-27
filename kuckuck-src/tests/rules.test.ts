import { describe, expect, it } from 'vitest'
import * as R from '../src/rules'
import { KARTEN, Stapel, erlaubt } from '../src/decks'
import { HANDLER, ROLLEN } from '../src/games'
const st = (n: number, o: Partial<R.Stand> = {}) => ({ ...R.neuerStand({ modus: 'krieg', stimmung: 'Familie', extras: { mission: true, ei: true, fluch: true }, kategorien: [], teams: false, namen: Array.from({ length: n }, (_, i) => ({ name: 'S' + i, vogel: 3 + i, hut: 0 })) }, R.seeded(n)), ...o })
const mit = (s: R.Stand, i: number, p: Partial<R.Spieler>) => ({ ...s, spieler: s.spieler.map((x, j) => i === j ? { ...x, ...p } : x) })
describe('Buchen', () => {
  it('bucht jede ID nur einmal', () => { const a = R.buche(st(3), { id: 'x', d: { 0: -1 } }); expect(R.buche(a, { id: 'x', d: { 0: -1 } })).toBe(a); expect(a.spieler[0].f).toBe(4) })
  it('bleibt zwischen 0 und 7', () => { let s = st(3); for (let i = 0; i < 9; i++) s = R.buche(s, { id: 'g' + i, d: { 0: 1, 1: -1 } }); expect(s.spieler.map(p => p.f)).toEqual([7, 0, 5]) })
  it('holt Geister beim nächsten eigenen Einsatz zurück, aber nicht im Spiel des Verlusts', () => { let s = mit(st(3), 0, { f: 1 }); s = R.buche(s, { id: 'a', d: { 0: -1 }, einsatz: [0] }); expect(s.spieler[0].f).toBe(0); expect(R.buche(s, { id: 'b', d: {}, einsatz: [1] }).spieler[0].f).toBe(0); expect(R.buche(s, { id: 'c', d: { 0: -1 }, einsatz: [0] }).spieler[0].f).toBe(1) })
  it('Panzer senkt nur einen Verlust', () => { let s = mit(st(3), 0, { schutz: 'panzer' }); s = R.buche(s, { id: 'a', d: { 0: -2 } }); expect(s.spieler[0]).toMatchObject({ f: 4, schutz: null }) })
  it('Rückflug springt nicht weiter', () => { let s = mit(mit(st(3), 0, { schutz: 'rueckflug' }), 1, { schutz: 'rueckflug' }); s = R.buche(s, { id: 'a', d: { 0: -1 }, umleitung: { 0: 1, 1: 0 } }); expect(s.spieler.map(p => p.f)).toEqual([5, 4, 5]); expect(s.spieler[1].schutz).toBe('rueckflug') })
})
describe('Abstimmung', () => {
  it('erkennt Mehrheit, Gleichstand und leere Wahl', () => { expect(R.mehrheit([1, 1, 2])).toBe(1); expect(R.fuehrende([1, 2, null])).toEqual([1, 2]); expect(R.mehrheit([1, 2])).toBeNull(); expect(R.mehrheit([null, null])).toBeNull() })
  it('findet die Minderheit', () => { expect(R.minderheit([0, 1, 1])).toEqual([0]); expect(R.minderheit([0, 0])).toEqual([]); expect(R.minderheit([0, 1])).toEqual([]) })
  it('wertet Doppeltes Spiel', () => { expect(R.doppeltesSpiel([0, 1], [1, 0, 3, 2], 2)).toEqual({ 0: 1, 1: 1 }); expect(R.doppeltesSpiel([0, 1], [1, 0, 0, 0], 0)).toEqual({ 0: -1, 1: -1 }); expect(R.doppeltesSpiel([0, 1], [2, 0, 3, 2], null)).toEqual({}) })
})
describe('Plan', () => {
  it.each([3, 4, 6, 12])('mit %i Personen gültig', n => { for (let seed = 0; seed < 200; seed++) for (const a of [5, 9, 12]) { const p = R.planen(a, n, true, R.seeded(seed)); expect(p).toHaveLength(a); expect(new Set(p).size).toBe(a); p.forEach((id, i) => { expect(R.spiel(id).min).toBeLessThanOrEqual(n); if (R.imBlock(i, a)) expect(R.VERDECKT).not.toContain(id) }) } })
  it('Tausch respektiert Missionsblock und Mindestzahl', () => { for (let i = 0; i < 100; i++) { const s = { ...st(3), runde: 2 }, id = R.tausche(s, R.seeded(i)); expect(R.VERDECKT).not.toContain(id); expect(s.plan).not.toContain(id) } })
})
describe('Goldenes Ei', () => {
  it('nie nach dem Finale oder zweimal hintereinander', () => { expect(R.eiFaellig({ ...st(3), runde: 8 }, () => 0)).toBe(false); expect(R.eiFaellig({ ...st(3), runde: 3, letztesEi: 2 }, () => 0)).toBe(false); expect(R.eiFaellig({ ...st(3), runde: 3 }, () => 0)).toBe(true) })
  it('Dieb scheitert am Schutz, Wechsel nur einmal', () => { const s = mit(st(3), 1, { schutz: 'panzer' }), d = R.wendeFundAn(s, 'dieb', 0, 1, 'e'); expect(d.spieler.map(p => p.f)).toEqual([5, 5, 5]); const w = R.wendeFundAn(mit(s, 0, { f: 1 }), 'wechsel', 0, 1, 'e'); expect(w.spieler.map(p => p.f)).toEqual([5, 1, 5]); expect(R.moeglicheFunde(w, 0, false)).not.toContain('wechsel') })
})
describe('Kipper', () => {
  it('zählt beim Halten nur einmal und braucht Rückkehr', () => { const k = new R.Kipper(), r: string[] = []; const f = (g: number, von: number, bis: number) => { for (let t = von; t < bis; t += 20) { const e = k.gib(g, t); if (e) r.push(e) } }; f(0, 0, 100); f(40, 100, 1500); f(0, 1500, 1900); f(-40, 1900, 2200); expect(r).toEqual(['treffer', 'weiter']) })
  it('ignoriert kurzes Zucken', () => { const k = new R.Kipper(); expect([k.gib(40, 0), k.gib(40, 100), k.gib(0, 120), k.gib(40, 140)].every(x => x === null)).toBe(true) })
})
describe('Lage des Handys', () => {
  it('hochkant aufrecht, gekippt und flach', () => { expect(R.lage(90, 0).neigung).toBeCloseTo(0); expect(R.lage(90, 0).seite).toBe(0); expect(R.lage(130, 0).neigung).toBeCloseTo(40); expect(R.lage(50, 0).neigung).toBeCloseTo(-40); expect(R.lage(0, 0).neigung).toBeCloseTo(-90) })
  it('quer in beide Richtungen, auch über den Sprung bei 90 Grad', () => { for (const s of [1, -1]) { expect(R.lage(0, -s * 90)).toMatchObject({ seite: s }); expect(R.lage(0, -s * 90).neigung).toBeCloseTo(0); expect(R.lage(180, s * 50).neigung).toBeCloseTo(40); expect(R.lage(180, s * 50).seite).toBe(s); expect(R.lage(0, -s * 50).neigung).toBeCloseTo(-40); expect(R.lage(0, -s * 50).seite).toBe(s) } })
})
describe('Karten', () => {
  it('IDs und Inhalte sind eindeutig', () => { expect(new Set(KARTEN.map(k => k.id)).size).toBe(KARTEN.length); expect(new Set(KARTEN.map(k => k.typ + JSON.stringify(k.inhalt))).size).toBe(KARTEN.length) })
  it('Quizlösungen stehen in den Optionen', () => { for (const k of KARTEN.filter(k => k.typ === 'quiz')) expect(k.inhalt.optionen).toContain(k.inhalt.loesung) })
  it('Familie filtert Erwachsenes', () => { const s = st(3), z = new Stapel(s, R.seeded(1)); for (let i = 0; i < 400; i++) expect(erlaubt(z.zieh(['wort', 'wahl', 'nie', 'eher']), 'Familie')).toBe(true) })
  it('leeres Deck wird neu gemischt', () => { const s = st(3), z = new Stapel(s, R.seeded(1)); for (let i = 0; i < 50; i++) expect(z.zieh(['rede'])).toBeTruthy() })
})
it('jede der 45 IDs hat Handler und Besetzung', () => { expect(R.SPIELE).toHaveLength(45); for (const s of R.SPIELE) { expect(HANDLER[s.id], s.titel).toBeTypeOf('function'); expect(ROLLEN[s.id]).toBeDefined() } })
it('Sieger: Gleichstand gemeinsam, Teams nach Durchschnitt', () => { expect(R.sieger(st(3)).wer).toEqual([0, 1, 2]); const s = { ...st(5), teams: true }; expect(R.sieger(s).team).toBe(2); expect(R.sieger(mit(s, 1, { f: 7 })).team).toBe(1) })
