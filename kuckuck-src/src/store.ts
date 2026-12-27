import type { Stand } from './rules'
export interface Karte { id: string; typ: string; kategorie: string; stufe: string; inhalt: any; eigen?: boolean }
export interface Profil {
  v: 1; partien: number; ergebnisse: { tag: string; text: string }[]; musik: number; effekte: number; vibration: boolean
  namen: { name: string; vogel: number; hut: number }[]; eigene: Karte[]; sets: { name: string; ids: number[] }[]
}
const P = 'kuckuck.profil', S = 'kuckuck.stand'
const lies = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }
const setz = (k: string, v: unknown) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch { /* privates Fenster: Spiel läuft ohne Speicher */ } }
const leer: Profil = { v: 1, partien: 0, ergebnisse: [], musik: 0.35, effekte: 0.8, vibration: true, namen: [], eigene: [], sets: [] }
const p = lies(P)
export const profil: Profil = p?.v === 1 ? { ...leer, ...p } : leer
export const sichern = () => setz(P, profil)
export const ladeStand = (): Stand | null => { const s = lies(S); return s?.v === 1 && Array.isArray(s.spieler) && s.runde < s.plan.length ? s : null }
export const sichereStand = (s: Stand | null) => setz(S, s)
