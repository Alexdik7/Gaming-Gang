import start from './startkarten.json'
import roh from './extra.txt?raw'
import { mische, type Rng, type Stand, type Stimmung } from './rules'
import { profil, type Karte } from './store'

const teile = (s: string, t: string) => s.split(t).map(x => x.trim())
/** Wandelt eine Textzeile in den strukturierten Inhalt ihres Decks um. */
export function lesen(typ: string, z: string): any {
  if (typ === 'fragenpaar' || typ === 'absurd' || typ === 'eher') { const p = teile(z, ' / '); return p.length === 2 && p.every(Boolean) ? p : null }
  if (typ === 'tabu') { const [w, r = ''] = teile(z, ':'), v = teile(r, ',').filter(Boolean); return w && v.length === 5 ? { wort: w, verboten: v } : null }
  if (typ === 'quiz') { const [f, r = ''] = teile(z, ' = '), o = teile(r, ' / ').filter(Boolean); return f && o.length === 3 && new Set(o).size === 3 ? { frage: f, optionen: o, loesung: o[0] } : null }
  if (typ === 'drei' || typ === 'typ' || typ === 'kennen') { const [f, r = ''] = teile(z, ' = '), o = teile(r, ' / ').filter(Boolean); return f && o.length === 3 ? { frage: f, optionen: o } : null }
  if (typ === 'kunstwort' || typ === 'emoji') { const [a, b] = teile(z, ' = '); return a && b ? { wort: a, text: b } : null }
  if (typ === 'satz') { const [a, b = ''] = teile(z, ' = '); return b ? { text: a, schluessel: teile(b, ' / ') } : null }
  if (typ === 'alibi') { const [a, b = ''] = teile(z, ' = '); return { ort: a, fragen: teile(b, ';').map(q => { const [frage, o] = teile(q, ' : '); return { frage, optionen: teile(o, ',') } }) } }
  return z || null
}
const norm = (x: unknown) => JSON.stringify(x).toLowerCase().replace(/[^a-zäöüß0-9]/g, '')
function baue(): Karte[] {
  const k: Karte[] = (start as any[]).map(({ id, typ, kategorie, stufe, inhalt }) => ({ id, typ, kategorie: kategorie === 'Küche' ? 'Küche' : kategorie, stufe, inhalt }))
  let typ = '', kat = '', stufe = '', n = 0
  for (const z of roh.split('\n')) {
    if (z.startsWith('# ')) { const [a, s] = teile(z.slice(2), '|'), [t, c = ''] = teile(a, ':'); typ = t; kat = c || t; stufe = s; n = 0; continue }
    if (!z.trim()) continue
    const inhalt = lesen(typ, z.trim()); if (!inhalt) throw new Error('Karte unlesbar: ' + z)
    k.push({ id: `x-${typ}-${kat}-${stufe}-${++n}`, typ, kategorie: kat, stufe, inhalt })
  }
  const da = new Set<string>(); return k.filter(c => { const s = c.typ + norm(c.inhalt || ''); return c.typ === 'emoji' || !da.has(s) && !!da.add(s) })
}
export const KARTEN = baue()
const RANG: Record<string, number> = { Familie: 0, Freunde: 1, '18+': 2 }
export const erlaubt = (c: Karte, s: Stimmung) => (RANG[c.stufe] ?? 2) <= RANG[s]
export const alleKarten = () => [...KARTEN, ...profil.eigene]
export const wortKategorien = (s: Stimmung) => [...new Set(alleKarten().filter(c => c.typ === 'wort' && erlaubt(c, s)).map(c => c.kategorie))]

/** Zieht ohne Wiederholung. Ist ein Deck leer, wird es neu gemischt. */
export class Stapel {
  constructor(private s: Stand, private r: Rng) { }
  zieh(typen: string[], kategorie?: string): Karte {
    let p = alleKarten().filter(c => typen.includes(c.typ) && erlaubt(c, this.s.stimmung))
    if (kategorie) p = p.filter(c => c.kategorie === kategorie || (kategorie === 'Persönlichkeiten' && c.typ === 'person'))
    else if (this.s.kategorien.length) { const f = p.filter(c => c.typ !== 'wort' || this.s.kategorien.includes(c.kategorie)); if (f.length) p = f }
    let frei = p.filter(c => !this.s.benutzt.includes(c.id))
    if (!frei.length) { const weg = new Set(p.map(c => c.id)); this.s.benutzt = this.s.benutzt.filter(x => !weg.has(x)); frei = p }
    const k = mische(frei, this.r)[0]; this.s.benutzt.push(k.id); return k
  }
}
export const deckZahlen = () => { const z: Record<string, number> = {}; for (const c of KARTEN) z[c.typ] = (z[c.typ] ?? 0) + 1; return z }
