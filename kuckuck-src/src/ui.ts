// Bühne und wiederverwendbare Spielbausteine. Jeder Baustein ist ein Promise, das bei Abbruch verworfen wird.
import { uhr } from './clock'
import { sound, vibriere } from './sound'
import { KOPF } from './birds'
import type { Spieler } from './rules'

type Kind = Node | string | null | undefined | false | Kind[]
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attr: Record<string, any> = {}, ...kinder: Kind[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attr)) {
    if (v === null || v === undefined || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v
    else if (k === 'style') e.style.cssText = v; else if (k === 'value') (e as any).value = v; else e.setAttribute(k, v === true ? '' : String(v))
  }
  const rein = (x: Kind) => { if (Array.isArray(x)) x.forEach(rein); else if (x) e.append(x) }
  kinder.forEach(rein); return e
}
export const bild = (n: number | string, klasse = '', alt = '') => h('img', { src: `./bilder/${String(n).padStart(2, '0')}.webp`, class: klasse, alt, draggable: 'false' })
export function knopf(text: string, fn: () => void, art = '', extra: Record<string, any> = {}) {
  return h('button', { type: 'button', class: 'knopf ' + art, onclick: () => { sound.start(); sound.spiel('tap'); fn() }, ...extra }, text)
}
export function vogel(p: Pick<Spieler, 'vogel' | 'hut'> & { f?: number }, klasse = '') {
  const [x, y] = KOPF[p.vogel] ?? [.5, .1], f = p.f ?? 5
  return h('span', { class: `vogel ${klasse} ${f === 0 ? 'geist' : ''}`, 'data-f': Math.min(5, f), 'aria-hidden': 'true' },
    bild(p.vogel), p.hut ? h('img', { src: `./bilder/${p.hut}.webp`, class: 'hut', alt: '', style: `left:${x * 100}%;top:${y * 100}%` }) : null, f === 0 ? h('i', { class: 'schein' }) : null)
}
export const federn = (f: number) => h('span', { class: 'federn', 'aria-label': `${f} Federn` },
  ...[0, 1, 2, 3, 4].map(i => bild(13, i < f ? 'an' : 'aus')), f > 5 ? h('b', { class: 'plus' }, `+${f - 5}`) : null)

/* ---------- Bühne ---------- */
export class Abbruch extends Error { constructor(public grund: string) { super(grund) } }
interface Leben { immer(fn: () => void, ms?: number): void; ende(fn: () => void): void; weg: boolean }
export const buehne: HTMLElement = typeof document === 'undefined' ? null as any : h('main', { id: 'buehne' })
let laufend: { nein: (e: Error) => void; raus: () => void } | null = null
export function abbrechen(grund: string) { const l = laufend; if (l) { laufend = null; l.raus(); l.nein(new Abbruch(grund)) } }

/* ---------- Haltung des Handys ---------- */
/** Ansichten mit der Klasse „quer“ stehen immer im Querformat, auch wenn das Handy selbst nicht mitdreht (Ausrichtungssperre).
 *  „fest“ bleibt am Gerät kleben, egal wie es sich dreht. Alles andere ist Hochformat. */
let haltung: '' | 'quer' | 'fest' = '', seite = 1
export const darfQuer = () => haltung !== ''
export function richte(neu?: number) {
  if (neu) { if (neu === seite) return; seite = neu }
  const a = buehne.parentElement; if (!a) return
  const { width: B, height: H } = document.documentElement.getBoundingClientRect(), liegt = B > H, winkel = screen.orientation?.angle ?? (window as any).orientation ?? 90
  const r = haltung === 'quer' && !liegt ? seite * 90 : haltung === 'fest' && liegt ? (winkel % 360 === 270 || winkel === -90 ? 90 : -90) : 0, b = r ? H : B, t = r ? B : H
  a.classList.toggle('querlage', haltung === 'quer'); a.classList.toggle('gedreht', !!r)
  a.style.cssText = haltung ? `--b:${b}px;--h:${t}px;` + (r ? `position:fixed;width:${b}px;height:${t}px;left:${(B - b) / 2}px;top:${(H - t) / 2}px;transform:rotate(${r}deg)` : '') : ''
  a.querySelectorAll<HTMLElement>('.stirnwort').forEach(passe)
}
export const andersherum = () => richte(-seite)
/** Größte Schrift, bei der das Wort ganz auf die Karte passt. */
export function passe(e: HTMLElement) {
  const p = e.parentElement!; let g = Math.min(170, p.clientHeight * .5)
  for (; g > 24; g -= 4) { e.style.fontSize = g + 'px'; if (e.scrollWidth <= e.clientWidth + 1 && e.offsetHeight <= p.clientHeight - 2) break }
}
if (typeof addEventListener === 'function') for (const e of ['resize', 'orientationchange']) addEventListener(e, () => { if (haltung) for (const ms of [0, 120, 450, 900]) setTimeout(richte, ms) })

export function zeige<T>(bau: (fertig: (v: T) => void, leben: Leben) => Kind, klasse = ''): Promise<T> {
  return new Promise<T>((ja, nein) => {
    const enden: (() => void)[] = []
    const leben: Leben = { weg: false, ende: f => enden.push(f), immer(f, ms = 60) { const t = setInterval(() => { if (!uhr.steht) f() }, ms); enden.push(() => clearInterval(t)) } }
    const raus = () => { leben.weg = true; enden.splice(0).forEach(f => f()) }
    const fertig = (v: T) => { if (leben.weg) return; raus(); laufend = null; ja(v) }
    laufend?.raus(); laufend = { nein, raus }
    const v = h('section', { class: 'ansicht frisch ' + klasse }, bau(fertig, leben) as any)
    const vorher = haltung; haltung = v.classList.contains('quer') ? 'quer' : v.classList.contains('fest') ? 'fest' : ''
    buehne.replaceChildren(v); buehne.scrollTop = 0; if (haltung || vorher) richte(); if (vorher && !haltung) dispatchEvent(new Event('wiederhoch')); setTimeout(() => v.classList.remove('frisch'), 220)
    const k = v.querySelector<HTMLElement>('h1,h2'); if (k) { k.tabIndex = -1; k.focus({ preventScroll: true }) }
  })
}
export const warte = (ms: number) => { const bis = uhr.jetzt() + ms; return new Promise<void>(ok => { const t = setInterval(() => { if (uhr.jetzt() >= bis) { clearInterval(t); ok() } }, 30) }) }
export const bewegt = () => !matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Bausteine ---------- */
export const sag = (titel: string, text: Kind = '', weiter = 'Weiter', bildNr?: number, klasse = '') =>
  zeige<void>(ok => [bildNr ? bild(bildNr, 'held') : null, h('h2', {}, titel), h('div', { class: 'text' }, text), h('div', { class: 'fuss' }, knopf(weiter, ok, 'haupt'))], klasse)

export const gibWeiter = (p: Spieler, grund = 'Die anderen schauen weg.') =>
  zeige<void>(ok => [vogel(p, 'gross'), h('h2', {}, `Handy an ${p.name}`), h('p', { class: 'text' }, grund), h('div', { class: 'fuss' }, knopf(`Ich bin ${p.name}`, ok, 'haupt'))], 'uebergabe')

/** Geheime Ansicht: Inhalt steht nur im DOM, solange das Ei gehalten wird. */
export const geheim = (inhalt: { titel: string; gross: string; klein?: string }, weiter = 'Gelesen und verdeckt') =>
  zeige<void>((ok, leben) => {
    let auf = 0, gelesen = false, t1 = 0, t2 = 0
    const text = h('div', { class: 'zettel', 'aria-live': 'polite' }), ring = h('i', { class: 'ring' })
    const ei = h('button', { type: 'button', class: 'ei', 'aria-label': 'Ei gedrückt halten, um das Geheimnis zu lesen' },
      ring, bild(8, 'ganz'), h('span', { class: 'schalen' }, bild('11a', 'oben'), bild('11b', 'unten')), text)
    const w = knopf(weiter, ok, 'haupt', { disabled: true })
    const zu = () => { clearTimeout(t1); clearTimeout(t2); text.replaceChildren(); ei.className = 'ei'; auf = 0; if (gelesen) w.disabled = false }
    const los = (e: Event) => {
      e.preventDefault(); if (auf || uhr.steht) return; auf = 1; sound.start(); sound.spiel('tap'); ei.className = 'ei haelt'
      t1 = window.setTimeout(() => { ei.className = 'ei offen'; sound.spiel('crack'); vibriere(20) }, 450)
      t2 = window.setTimeout(() => { gelesen = true; text.replaceChildren(h('small', {}, inhalt.titel), h('strong', {}, inhalt.gross), inhalt.klein ? h('small', {}, inhalt.klein) : '') }, 750)
    }
    ei.addEventListener('pointerdown', e => { try { ei.setPointerCapture(e.pointerId) } catch { /* egal */ } los(e) })
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) ei.addEventListener(x, zu)
    ei.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) los(e) }); ei.addEventListener('keyup', zu)
    ei.addEventListener('contextmenu', e => e.preventDefault())
    addEventListener('blur', zu); addEventListener('verbergen', zu); leben.ende(() => { zu(); removeEventListener('blur', zu); removeEventListener('verbergen', zu) })
    return [h('h2', {}, 'Nur für dich'), h('p', { class: 'text' }, 'Halte das Ei gedrückt. Beim Loslassen ist alles wieder verdeckt.'), ei, h('div', { class: 'fuss' }, w)]
  }, 'geheim')

export interface Wahl { text: string; vogel?: Spieler; zeichen?: string }
export const waehle = (titel: string, optionen: (string | Wahl)[], unter: Kind = '', passen?: string) =>
  zeige<number>(ok => [h('h2', {}, titel), unter ? h('div', { class: 'text' }, unter) : null,
  h('div', { class: 'wahl' + (optionen.length > 4 ? ' viele' : '') }, ...optionen.map((o, i) => {
    const w = typeof o === 'string' ? { text: o } as Wahl : o
    const b = knopf('', () => ok(i), 'option'); b.append(...[w.vogel ? vogel(w.vogel) : null, w.zeichen ? h('b', { class: 'zeichen' }, w.zeichen) : null, h('span', {}, w.text)].filter(Boolean) as Node[]); return b
  })), passen ? h('div', { class: 'fuss' }, knopf(passen, () => ok(-1), 'leise')) : null])

/** Gruppenurteil. null = keine Einigung, wird neutral gewertet. */
export const urteil = async (titel: string, unter: Kind = '', ja = 'Ja', nein = 'Nein'): Promise<boolean | null> => {
  const w = await waehle(titel, [{ text: ja, zeichen: '✓' }, { text: nein, zeichen: '✕' }], unter, 'Keine Einigung'); return w < 0 ? null : w === 0
}
export const liste = (titel: string, zeilen: string[], unter = '', fertigText = 'Prüfung fertig') =>
  zeige<boolean[]>(ok => { const c = zeilen.map((_, i) => h('input', { type: 'checkbox', id: 'c' + i })); return [h('h2', {}, titel), h('p', { class: 'text' }, unter), h('div', { class: 'haken' }, ...zeilen.map((z, i) => h('label', { for: 'c' + i }, c[i], h('span', {}, z)))), h('div', { class: 'fuss' }, knopf(fertigText, () => ok(c.map(x => x.checked)), 'haupt'))] })

export const schreib = (titel: string, frage: string) =>
  zeige<string>(ok => {
    const f = h('input', { type: 'text', maxlength: 60, autocomplete: 'off', id: 'antwort', 'aria-label': 'Deine Antwort' }), w = knopf('Verdeckt abgeben', () => { const v = f.value.trim(); f.value = ''; ok(v) }, 'haupt', { disabled: true })
    f.addEventListener('input', () => { w.disabled = !f.value.trim() }); return [h('h2', {}, titel), h('p', { class: 'text gross' }, frage), f, h('div', { class: 'fuss' }, w)]
  })

export interface Taste { text: string; wert: string; art?: string }
/** Timer mit Deadline. Liefert die gedrückte Taste oder "zeit". */
export const zeitlauf = (sek: number, o: { titel: string; text?: Kind; tasten?: Taste[]; ticken?: boolean; bau?: (l: Leben) => Kind }) =>
  zeige<string>((ok, l) => {
    const bis = uhr.jetzt() + sek * 1000, z = h('b', { class: 'sek', role: 'timer' }, String(sek)), b = h('i', {}); let alt = sek
    l.immer(() => {
      const r = bis - uhr.jetzt(); b.style.width = Math.max(0, r / sek / 10) + '%'; const s = Math.max(0, Math.ceil(r / 1000))
      if (s !== alt) { alt = s; z.textContent = String(s); if (s <= 5 && s > 0) sound.spiel('tick') } if (r <= 0) { vibriere(120); ok('zeit') }
    })
    return [h('div', { class: 'uhr' }, z, h('span', {}, b)), h('h2', {}, o.titel), o.text ? h('div', { class: 'text gross' }, o.text) : null, o.bau?.(l), h('div', { class: 'fuss' }, ...(o.tasten ?? []).map(t => knopf(t.text, () => ok(t.wert), t.art ?? 'haupt')))]
  })
/** Kartenserie mit gemeinsamer Uhr. zieh liefert die nächste Karte. */
export const serie = (sek: number, titel: string, zieh: () => { gross: string; sperre?: string[] }, regelbruch = '') =>
  zeige<{ treffer: string[]; weiter: string[]; bruch: number }>((ok, l) => {
    const bis = uhr.jetzt() + sek * 1000, r = { treffer: [] as string[], weiter: [] as string[], bruch: 0 }, z = h('b', { class: 'sek', role: 'timer' }), b = h('i', {}), k = h('div', { class: 'karte', 'aria-live': 'polite' }), n = h('p', { class: 'text' })
    let jetzt = zieh(), sperre = 0
    const neu = () => { k.replaceChildren(h('strong', {}, jetzt.gross), ...(jetzt.sperre ? [h('ul', {}, ...jetzt.sperre.map(s => h('li', {}, s)))] : [])); n.textContent = `${r.treffer.length} Treffer` + (r.bruch ? `, ${r.bruch} Verstöße` : '') }
    const tu = (fn: () => void) => () => { if (performance.now() < sperre || l.weg) return; sperre = performance.now() + 300; fn(); jetzt = zieh(); neu() }
    neu(); l.immer(() => { const t = bis - uhr.jetzt(); z.textContent = String(Math.max(0, Math.ceil(t / 1000))); b.style.width = Math.max(0, t / sek / 10) + '%'; if (t <= 0) { vibriere(120); ok(r) } })
    return [h('div', { class: 'uhr' }, z, h('span', {}, b)), h('h2', { class: 'klein' }, titel), k, n, h('div', { class: 'fuss zwei' }, knopf('Weiter', tu(() => r.weiter.push(jetzt.gross)), 'leise'), knopf('Treffer', tu(() => { r.treffer.push(jetzt.gross); sound.spiel('tick') }), 'haupt'),
      regelbruch ? knopf(regelbruch, () => { r.bruch++; if (regelbruch.includes('beendet')) ok(r); else tu(() => { })() }, 'warn') : null)]
  })
export const drei = (titel: string, klasse = '') => zeige<void>((ok, l) => { const z = h('b', { class: 'riesig' }, '3'), t0 = uhr.jetzt(); let a = 3; sound.spiel('tick'); l.immer(() => { const n = 3 - Math.floor((uhr.jetzt() - t0) / 1000); if (n !== a) { a = n; if (n > 0) { z.textContent = String(n); sound.spiel('tick') } else ok() } }); return [h('h2', {}, titel), z] }, klasse)
