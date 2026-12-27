// Ein Handler je Spiel-ID. Alle Zufallswerte werden einmal pro Runde gezogen.
import { uhr } from './clock'
import type { Stapel } from './decks'
import { wortKategorien } from './decks'
import { motiv } from './motiv'
import * as R from './rules'
import type { Deltas, Rng, Spieler, Stand } from './rules'
import { sound, vibriere } from './sound'
import { andersherum, bewegt, bild, drei, geheim, gibWeiter, h, knopf, liste, passe, richte, sag, schreib, serie, urteil, vogel, waehle, warte, zeige, zeitlauf } from './ui'

export interface Runde { s: Stand; r: Rng; stapel: Stapel; wer: number[]; teams: [number[], number[]] }
export interface Ergebnis { d: Deltas; text: string; einsatz: number[]; tricks?: number[] }
type Handler = (g: Spielzug) => Promise<Ergebnis>

export class Spielzug {
  p: Spieler[]; alle: number[]; a: number; b: number
  constructor(public g: Runde) { this.p = g.s.spieler; this.alle = this.p.map((_, i) => i); this.a = g.wer[0]; this.b = g.wer[1] }
  name = (i: number) => this.p[i].name
  namen = (w: number[]) => w.map(this.name).join(', ')
  ohne = (...x: number[]) => this.alle.filter(i => !x.includes(i))
  karte = (...t: string[]) => this.g.stapel.zieh(t)
  mix = <T>(a: T[]) => R.mische(a, this.g.r)
  eins = <T>(a: T[]) => R.eins(a, this.g.r)
  /** Sitzfolge ab einer Person. */
  kreis = (ab: number) => this.alle.map(i => (i + ab) % this.p.length)
  async privat<T>(i: number, fn: () => Promise<T>, grund?: string) { await gibWeiter(this.p[i], grund); return fn() }
  async reihum<T>(wer: number[], fn: (i: number) => Promise<T>) { const o: T[] = []; for (const i of wer) o.push(await this.privat(i, () => fn(i))); return o }
  /** Geheime Personenwahl mit einer Stichwahl. zaehlt: wessen Stimmen gelten. */
  async personenwahl(frage: string, zaehlt: number[] = this.alle, wer = this.alle): Promise<{ sieger: number | null; stimmen: (number | null)[] }> {
    const runde = async (kand: number[]) => {
      const s: (number | null)[] = this.alle.map(() => null)
      for (const i of wer) {
        const o = kand.filter(k => k !== i)
        s[i] = await this.privat(i, async () => { const w = await waehle(frage, o.map(k => ({ text: this.name(k), vogel: this.p[k] })), 'Deine Wahl bleibt geheim.', o.length ? undefined : 'Passen'); return w < 0 ? null : o[w] })
      }
      return s
    }
    const erst = await runde(this.alle), f = R.fuehrende(zaehlt.map(i => erst[i]))
    if (f.length === 1) return { sieger: f[0], stimmen: erst }
    if (f.length < 2) return { sieger: null, stimmen: erst }
    await sag('Gleichstand', `Stichwahl zwischen ${this.namen(f)}.`, 'Zur Stichwahl')
    const zwei = await runde(f); return { sieger: R.mehrheit(zaehlt.map(i => zwei[i])), stimmen: erst }
  }
  async stimmen(frage: string, opt: string[], wer: number[], unter = 'Deine Wahl bleibt geheim.', zeichen?: string[]) {
    return this.reihum(wer, () => waehle(frage, opt.map((t, i) => ({ text: t, zeichen: zeichen?.[i] })), unter))
  }
  balken(titel: string, opt: string[], n: number[], unter = '') {
    const m = Math.max(1, ...n); return sag(titel, [h('div', { class: 'balken' }, ...opt.map((o, i) => h('div', {}, h('span', {}, o), h('i', { style: `width:${n[i] / m * 100}%` }), h('b', {}, String(n[i]))))), unter ? h('p', {}, unter) : ''])
  }
}
const zaehl = (w: number[], n: number) => Array.from({ length: n }, (_, i) => w.filter(x => x === i).length)
const NEUTRAL = 'Keine Einigung, die Runde bleibt neutral.'
const pr = (g: Spielzug, ok: boolean | null, ja: string, nein: string): Ergebnis => ({ d: R.probe(g.a, ok), text: ok === null ? NEUTRAL : ok ? ja : nein, einsatz: [g.a] })

/** Enttarnung mit fallender Vogelmaske. */
export async function enttarnen(g: Spielzug, verdacht: number | null, taeter: number[]) {
  const treffer = verdacht !== null && taeter.includes(verdacht)
  if (verdacht !== null) {
    sound.spiel('roll')
    await zeige<void>((ok, l) => {
      const m = h('div', { class: 'enttarnung' }, bild(2, 'echt'), vogel(g.p[verdacht], 'maske')), t = h('h2', {}, `${g.name(verdacht)} steht unter Verdacht …`), w = knopf('Weiter', ok, 'haupt', { disabled: true })
      const t0 = uhr.jetzt(), dauer = bewegt() ? 1250 : 200; let da = false
      l.immer(() => { if (da || uhr.jetzt() - t0 < dauer) return; da = true; m.classList.add(treffer ? 'faellt' : 'unschuldig'); t.textContent = treffer ? `Ertappt! ${g.name(verdacht)} ist ein Kuckuck.` : `${g.name(verdacht)} ist unschuldig.`; if (treffer) sound.spiel('cuckoo'); w.disabled = false })
      return [t, m, h('div', { class: 'fuss' }, w)]
    })
  }
  if (!treffer) { await sag(taeter.length > 1 ? 'Die Kuckucke waren' : 'Der Kuckuck war', h('strong', {}, g.namen(taeter)), 'Weiter', 1) }
  return treffer
}
const hinweise = async (g: Spielzug, start: number) => {
  await sag('Hinweisrunde', [h('p', {}, h('b', {}, g.name(start)), ' beginnt, dann geht es im Kreis.'), h('p', {}, 'Jeder sagt genau einen Hinweis zum Wort. Keine Teile des Wortes benutzen.')], 'Alle waren dran')
  await zeitlauf(45, { titel: 'Wer ist verdächtig?', text: 'Diskutiert offen. Danach stimmt ihr geheim ab.', tasten: [{ text: 'Jetzt abstimmen', wert: 'ok' }] })
}
const solo = (sek: number, titel: string, was: string, ziel = 'Gruppe hat es erraten'): Handler => async g => {
  const k = g.karte(...was.split(',')); await g.privat(g.a, () => geheim({ titel, gross: String(k.inhalt) }))
  const w = await zeitlauf(sek, { titel: `${g.name(g.a)} ist dran`, text: 'Alle anderen raten laut.', tasten: [{ text: ziel, wert: 'ja' }, { text: 'Regel gebrochen', wert: 'nein', art: 'leise' }] })
  return pr(g, w === 'ja', `Erraten: ${k.inhalt}`, `Es war: ${k.inhalt}`)
}
const wortkette = async (g: Spielzug, folge: (n: number) => number, sek: number, max: number, thema: string) => {
  for (let n = 0; n < max; n++) {
    const i = folge(n), w = await zeitlauf(sek, { titel: g.name(i), text: thema, tasten: [{ text: 'Gültig, weiter', wert: 'ok' }, { text: 'Fehler', wert: 'nein', art: 'leise' }] })
    if (w !== 'ok') { sound.spiel('pop'); return i }
  }
  return null
}

/* ---------- Stirnmodus ---------- */
type Sensor = { an: boolean; k: R.Kipper; null0: number }
let letzteLage: { beta: number; gamma: number; neigung: number; seite: number } | null = null
if (typeof addEventListener === 'function') addEventListener('deviceorientation', (e: DeviceOrientationEvent) => { letzteLage = e.beta === null ? null : { beta: e.beta, gamma: e.gamma ?? 0, ...R.lage(e.beta, e.gamma ?? 0) }; if (letzteLage?.seite) richte(letzteLage.seite) })
async function sensorAn(): Promise<boolean> {
  letzteLage = null
  try { const D = (globalThis as any).DeviceOrientationEvent; if (!D) return false; if (D.requestPermission && await D.requestPermission() !== 'granted') return false } catch { return false }
  await warte(700); return letzteLage !== null
}
const nick = (um = false) => h('p', { class: 'nick' }, h('span', {}, h('b', {}, '↓ Zum Boden kippen'), um ? ': Weiter' : ': Treffer'), h('span', {}, h('b', {}, '↑ Zur Decke kippen'), um ? ': Treffer' : ': Weiter'))
async function stirnVorbereitung(): Promise<Sensor> {
  const s: Sensor = { an: false, k: new R.Kipper(), null0: 0 }
  if (await waehle('Womit steuert ihr?', ['Handy kippen', 'Tasten für die Mitspieler'], 'Kippen klappt nur, wenn dein Handy den Lagesensor freigibt.') === 1) return s
  if (!await sensorAn()) { await sag('Kein Lagesensor', 'Der Sensor liefert hier keine Daten. Ihr spielt mit den Tasten am unteren Rand.'); return s }
  const w = await zeige<string>((ok, l) => {
    const t = h('p', { class: 'text gross', 'aria-live': 'polite' }, 'Halte das Handy quer und aufrecht vor dich. Dann tippe auf „Mitte merken“.')
    l.immer(() => { if (!letzteLage || !s.an) return; const e = s.k.gib(letzteLage.neigung - s.null0, uhr.jetzt()); if (e) { t.textContent = e === 'treffer' ? '✓ Erkannt: Treffer' : '→ Erkannt: Weiter'; melde(e) } }, 25)
    return [h('h2', {}, 'Kipptest'), t, nick(), h('div', { class: 'fuss' }, knopf('Mitte merken', () => { s.null0 = letzteLage?.neigung ?? 0; s.an = true; t.textContent = 'Jetzt kippen und testen.' }),
      knopf('Richtung umkehren', () => { s.k.umgekehrt = !s.k.umgekehrt; document.querySelector('.nick')?.replaceWith(nick(s.k.umgekehrt)); t.textContent = 'Richtung umgekehrt. Teste noch einmal.' }, 'leise'), knopf('Lieber Tasten', () => ok('tasten'), 'leise'), knopf('Passt', () => ok('ok'), 'haupt'))]
  }, 'quer'); s.an = w === 'ok'; return s
}
/** Rückmeldung, die auch ohne Vibration ankommt: Farbe, Zeichen und Ton. */
function melde(e: 'treffer' | 'weiter') {
  const a = document.querySelector('.ansicht'); if (!a) return; vibriere(50); sound.spiel(e === 'treffer' ? 'tick' : 'tap')
  a.querySelector('.erkannt')?.remove(); const b = h('div', { class: 'erkannt ' + e, 'aria-hidden': 'true' }, e === 'treffer' ? '✓' : '→'); a.append(b); setTimeout(() => b.remove(), 450)
}
async function stirn(g: Spielzug, festeId: boolean) {
  const kats = [...(festeId ? ['Persönlichkeiten'] : []), ...wortKategorien(g.g.s.stimmung), ...(festeId ? [] : ['Persönlichkeiten'])]
  const kat = kats[await waehle('Welche Kategorie?', kats)], zeiten = [30, 60, 90, 120], sek = zeiten[await waehle('Wie lange?', zeiten.map(z => `${z} Sekunden${festeId && z === 90 ? ' (empfohlen)' : ''}`))]
  const sensor = await stirnVorbereitung(), treffer: string[] = [], weiter: string[] = []
  await zeige<void>(ok => [motiv(festeId ? 26 : 27, 'querbild'), h('div', { class: 'quertext' }, h('h2', {}, `${g.name(g.a)} rät`), h('p', {}, 'Handy quer an die Stirn, Bildschirm zur Gruppe. ' + (festeId ? 'Stelle nur Fragen, die man mit Ja oder Nein beantwortet.' : 'Die anderen umschreiben, ohne Teile des Wortes zu sagen.')),
    sensor.an ? nick(sensor.k.umgekehrt) : h('p', {}, `Die anderen tippen unten auf „${festeId ? 'Erraten“ oder „Anderes' : 'Treffer“ oder „Weiter'}“.`)),
  h('div', { class: 'fuss' }, letzteLage ? null : knopf('Steht auf dem Kopf', () => andersherum(), 'leise nurgedreht'), knopf('Bereit', ok, 'haupt'))], 'quer bereit')
  await drei('Handy quer an die Stirn', 'quer')
  // Nullpunkt ist die Haltung an der Stirn, nicht die in der Hand.
  if (sensor.an) { const n = letzteLage?.neigung ?? 0; sensor.null0 = Math.abs(n) < 35 ? n : 0 }
  await zeige<void>((ok, l) => {
    const bis = uhr.jetzt() + sek * 1000, z = h('b', { class: 'sek', role: 'timer' }), n = h('b', { class: 'zaehlt' }), wort = h('strong', { class: 'stirnwort' }), feld = h('div', { class: 'wortfeld' }, wort); let sperre = 0
    const neu = () => { wort.textContent = String(g.g.stapel.zieh(['wort', 'person'], kat).inhalt); n.textContent = festeId ? '' : `✓ ${treffer.length}`; if (feld.isConnected) passe(wort) }
    const tu = (e: 'treffer' | 'weiter') => {
      if (performance.now() < sperre || l.weg) return; sperre = performance.now() + 500; const alt = wort.textContent!; melde(e)
      if (e === 'treffer') { treffer.push(alt); if (festeId) return ok() } else weiter.push(alt); neu()
    }
    neu(); l.immer(() => { const t = bis - uhr.jetzt(); z.textContent = String(Math.max(0, Math.ceil(t / 1000))); if (t <= 0) { vibriere([100, 60, 100]); sound.spiel('pop'); return ok() } if (sensor.an && letzteLage) { const e = sensor.k.gib(letzteLage.neigung - sensor.null0, uhr.jetzt()); if (e) tu(e) } }, 25)
    return [h('div', { class: 'stirnkopf' }, z, n), feld, h('div', { class: 'fuss' }, knopf(festeId ? 'Anderes' : 'Weiter', () => tu('weiter'), 'leise'), knopf(festeId ? 'Erraten' : 'Treffer', () => tu('treffer'), 'haupt'))]
  }, 'quer stirn')
  const ziel = festeId ? 1 : Math.ceil(sek / 20), ok = treffer.length >= ziel
  await sag(festeId ? (ok ? 'Erraten!' : 'Zeit um') : `${treffer.length} von ${ziel} nötigen Treffern`, [treffer.length ? h('p', {}, 'Treffer: ' + treffer.join(', ')) : '', weiter.length ? h('p', {}, 'Übersprungen: ' + weiter.join(', ')) : ''], 'Fertig, Handy wieder hochkant', undefined, 'quer')
  return pr(g, ok, `${g.name(g.a)} hat es geschafft.`, 'Das Ziel wurde nicht erreicht.')
}

/* ---------- Handler ---------- */
export const HANDLER: Record<number, Handler> = {
  1: async g => {
    const k = g.karte('wort'), kuckuck = g.eins(g.alle), start = g.eins(g.alle)
    await g.reihum(g.alle, i => geheim(i === kuckuck ? { titel: 'Du bist der Kuckuck', gross: k.kategorie, klein: 'Das ist nur die Kategorie. Tarne dich.' } : { titel: 'Das geheime Wort', gross: String(k.inhalt), klein: 'Kategorie: ' + k.kategorie }))
    await hinweise(g, start)
    const v = await g.personenwahl('Wer ist der Kuckuck?'), erwischt = await enttarnen(g, v.sieger, [kuckuck])
    if (!erwischt) return { d: { [kuckuck]: 1 }, text: `${g.name(kuckuck)} blieb unentdeckt. Das Wort war „${k.inhalt}“.`, einsatz: g.alle, tricks: [kuckuck] }
    await sag('Letzte Chance', `${g.name(kuckuck)}, sag jetzt laut, welches Wort du vermutest.`, 'Wort aufdecken')
    const ok = await urteil('Richtig geraten?', h('strong', {}, `Das Wort war „${k.inhalt}“.`))
    return { d: ok === null ? {} : { [kuckuck]: ok ? 1 : -1 }, text: ok === null ? NEUTRAL : ok ? `${g.name(kuckuck)} hat sich mit dem richtigen Wort gerettet.` : `${g.name(kuckuck)} wurde enttarnt.`, einsatz: g.alle, tricks: ok ? [kuckuck] : [] }
  },
  2: async g => {
    const k = g.karte('kategorie'), T = 18000 + g.g.r() * 20000; let i = g.a
    await sag('Heißes Ei', [h('p', {}, 'Nennt reihum Wörter zu:'), h('strong', {}, String(k.inhalt)), h('p', {}, `${g.name(i)} beginnt. Wort sagen, Handy weitergeben. Erst wer das Handy hat, tippt.`)], 'Ei anzünden', 8)
    const wer = await zeige<number>((ok, l) => {
      const t0 = uhr.jetzt(), n = h('h2', { 'aria-live': 'polite' }, g.name(i)), av = h('div', { class: 'mini' }), ei = h('div', { class: 'heiss s0' }, bild(8, 'e0'), bild(9, 'e1'), bild(10, 'e2'), bild('11a', 'oben'), bild('11b', 'unten'), bild(12, 'kueken'))
      const b = knopf('', () => { if (performance.now() < sperre || vorbei) return; sperre = performance.now() + 350; i = (i + 1) % g.p.length; zeig() }, 'haupt'); let sperre = 0, stufe = 0, tick = 0, vorbei = false
      const zeig = () => { n.textContent = g.name(i); av.replaceChildren(vogel(g.p[i])); b.textContent = `${g.name((i + 1) % g.p.length)} hat das Handy` }; zeig()
      l.immer(() => {
        const t = uhr.jetzt() - t0, q = t / T
        if (q >= 1) { if (!vorbei) { vorbei = true; b.disabled = true; ei.className = 'heiss platzt'; sound.spiel('pop'); vibriere([200, 50, 200]) } if (t >= T + 1400) ok(i); return }
        const s = q < .5 ? 0 : q < .8 ? 1 : 2; if (s !== stufe) { stufe = s; ei.className = 'heiss s' + s; sound.spiel('crack') }
        if (t >= tick) { sound.spiel('tick'); tick = t + 950 - 805 * q }
      }, 30)
      return [h('p', { class: 'text gross' }, String(k.inhalt)), ei, h('div', { class: 'reihe' }, av, n), h('div', { class: 'fuss' }, b)]
    }, 'heissansicht')
    return { d: { [wer]: -1 }, text: `Das Ei ist bei ${g.name(wer)} geschlüpft.`, einsatz: g.alle }
  },
  3: async g => {
    const f = 'Wer würde am ehesten ' + String(g.karte('wahl').inhalt).replace(/^…\s*/, '')
    await sag('Schräger Vogel', h('strong', {}, f)); const tipp = await g.privat(g.a, async () => g.alle[await waehle('Wer bekommt die meisten Stimmen?', g.alle.map(i => ({ text: g.name(i), vogel: g.p[i] })), f)], 'Tippe geheim, wer gewinnt.')
    const { sieger } = await g.personenwahl(f)
    return { d: sieger !== null && sieger === tipp ? { [g.a]: 1 } : {}, text: sieger === null ? 'Kein klarer Schräger Vogel.' : `Schräger Vogel: ${g.name(sieger)}. ${g.name(g.a)} hatte auf ${g.name(tipp)} getippt.`, einsatz: g.alle }
  },
  4: async g => {
    await sag('Zwitschern', `${g.name(g.a)} nimmt das Handy und erklärt Wörter ohne Wortteile oder Gesten. Ziel: drei Treffer in 60 Sekunden.`, 'Los')
    const e = await serie(60, 'Erkläre ohne Gesten', () => ({ gross: String(g.karte('wort').inhalt) })); return pr(g, e.treffer.length >= 3, `${e.treffer.length} Treffer. Geschafft!`, `${e.treffer.length} Treffer, drei waren nötig.`)
  },
  5: async g => {
    const w = await waehle(`${g.name(g.a)}: Wahrheit oder Pflicht?`, ['Wahrheit', 'Pflicht']), k = g.karte(w ? 'pflicht' : 'wahrheit')
    const ok = await waehle(w ? 'Pflicht' : 'Wahrheit', [{ text: 'Geschafft', zeichen: '✓' }], h('strong', {}, String(k.inhalt)), 'Lieber nicht (ohne Strafe)')
    return { d: ok === 0 ? { [g.a]: 1 } : {}, text: ok === 0 ? `${g.name(g.a)} war mutig.` : 'Kein Problem, es kostet nichts.', einsatz: ok === 0 ? [g.a] : [] }
  },
  6: async g => {
    const k = g.karte('luege'); await sag(`${g.name(g.a)} erzählt`, [h('strong', {}, String(k.inhalt)), h('p', {}, 'Überlege dir drei Aussagen. Genau eine ist erfunden.')])
    const l = await g.privat(g.a, () => waehle('Welche Aussage ist erfunden?', ['Aussage 1', 'Aussage 2', 'Aussage 3'], 'Lege es fest, bevor du erzählst.')); await sag('Jetzt erzählen', `${g.name(g.a)} sagt laut: eins, zwei, drei. Die anderen dürfen nachfragen.`, 'Zum Tippen')
    const o = g.ohne(g.a), t = await g.stimmen('Was ist erfunden?', ['Aussage 1', 'Aussage 2', 'Aussage 3'], o), r = o.filter((_, i) => t[i] === l), sp = r.length < o.length / 2
    return { d: sp ? { [g.a]: 1 } : R.alle(r, 1), text: `Aussage ${l + 1} war erfunden. ${sp ? `${g.name(g.a)} hat euch getäuscht.` : `Richtig lagen: ${g.namen(r)}.`}`, einsatz: g.alle, tricks: sp ? [g.a] : [] }
  },
  7: async g => {
    const k = g.mix(g.karte('fragenpaar').inhalt as string[]), x = g.eins(g.alle), a = await g.reihum(g.alle, i => schreib('Antworte kurz', i === x ? k[1] : k[0]))
    await sag('Alle Antworten', h('ul', { class: 'antworten' }, ...a.map((t, i) => h('li', {}, vogel(g.p[i]), h('span', {}, h('b', {}, g.name(i)), t)))), 'Diskutieren')
    await zeitlauf(40, { titel: 'Wer hatte eine andere Frage?', bau: () => h('ul', { class: 'antworten' }, ...a.map((t, i) => h('li', {}, h('span', {}, h('b', {}, g.name(i)), t)))), tasten: [{ text: 'Jetzt abstimmen', wert: 'ok' }] })
    const { sieger: v } = await g.personenwahl('Wer saß im falschen Nest?'); await enttarnen(g, v, [x])
    return { d: v === null ? {} : { [x]: v === x ? -1 : 1 }, text: `Alle: „${k[0]}“ ${g.name(x)}: „${k[1]}“`, einsatz: g.alle, tricks: v !== null && v !== x ? [x] : [] }
  },
  8: async g => {
    const k = g.karte('kunstwort').inhalt; const eigen = await g.privat(g.a, async () => { await geheim({ titel: k.wort, gross: k.text, klein: 'Du darfst das erklären oder etwas Eigenes erfinden.' }); return waehle('Was erklärst du?', ['Die Karte', 'Etwas Eigenes']) })
    await sag(`Was bedeutet „${k.wort}“?`, `${g.name(g.a)} erklärt das Wort laut und überzeugend.`, 'Zum Tippen'); const o = g.ohne(g.a), t = await g.stimmen('Karte oder frei erfunden?', ['Stand auf der Karte', 'Selbst erfunden'], o), r = o.filter((_, i) => t[i] === eigen), sp = r.length < o.length / 2
    return { d: sp ? { [g.a]: 1 } : R.alle(r, 1), text: `${eigen ? 'Selbst erfunden!' : 'Das stand auf der Karte.'} Laut Karte: ${k.text}.`, einsatz: g.alle, tricks: sp ? [g.a] : [] }
  },
  9: async g => {
    const th = String(g.karte('thema').inhalt), m = String(g.karte('mission').inhalt), x = g.eins(g.alle); await g.reihum(g.alle, i => geheim(i === x ? { titel: 'Deine Mission', gross: m, klein: 'Thema: ' + th } : { titel: 'Du bist unschuldig', gross: 'Beobachte die anderen', klein: 'Thema: ' + th }))
    await zeitlauf(90, { titel: 'Sprecht darüber', text: th, tasten: [{ text: 'Genug geredet', wert: 'ok', art: 'leise' }] }); const { sieger } = await g.personenwahl('Wer hatte die Mission?')
    if (await enttarnen(g, sieger, [x])) return { d: { [x]: -1 }, text: `Die Mission war: ${m}.`, einsatz: g.alle }
    const ok = await urteil('Mission erfüllt?', [h('strong', {}, m), h('p', {}, `Alle außer ${g.name(x)} entscheiden.`)]); return { d: ok ? { [x]: 1 } : {}, text: ok ? `${g.name(x)} hat die Mission heimlich erfüllt.` : 'Unentdeckt, aber nicht erfüllt.', einsatz: g.alle, tricks: ok ? [x] : [] }
  },
  10: async g => {
    const k = g.karte('wort'), paar = g.mix(g.alle).slice(0, 2) as [number, number]; await g.reihum(g.alle, i => geheim(paar.includes(i) ? { titel: 'Du bist ein Kuckuck', gross: k.kategorie, klein: 'Finde den zweiten Kuckuck.' } : { titel: 'Das geheime Wort', gross: String(k.inhalt), klein: 'Kategorie: ' + k.kategorie })); await hinweise(g, g.eins(g.alle))
    const v = await g.personenwahl('Kuckuck: Wer ist dein Partner? Alle anderen: Wer ist ein Kuckuck?', g.ohne(...paar)); await enttarnen(g, v.sieger, paar); const d = R.doppeltesSpiel(paar, v.stimmen, v.sieger), n = d[paar[0]]
    return { d, text: `Kuckucke: ${g.namen(paar)}. Wort: ${k.inhalt}. ${n === 1 ? 'Sie haben sich gefunden.' : n === -1 ? 'Einer flog auf.' : 'Nicht enttarnt, aber auch nicht gefunden.'}`, einsatz: g.alle, tricks: n === 1 ? paar : [] }
  },
  11: async g => { const k = String(g.karte('kategorie').inhalt); await sag('Schnabelsalat', [h('strong', {}, k), h('p', {}, `Je fünf Sekunden für ein neues Wort. ${g.name(g.a)} beginnt.`)], 'Los'); const f = await wortkette(g, n => (g.a + n) % g.p.length, 5, g.p.length * 3, k); return { d: f === null ? R.alle(g.alle, 1) : { [f]: -1 }, text: f === null ? 'Drei Umläufe ohne Fehler!' : `${g.name(f)} kam ins Stocken.`, einsatz: g.alle } },
  12: async g => {
    const d: Deltas = {}, txt: string[] = []
    for (const i of g.kreis(g.a)) {
      const sig = g.mix([1, 1, 1, 0, 0]), pausen = sig.map(() => 900 + g.g.r() * 1800); await g.privat(i, async () => { }, 'Tippe nur, wenn das goldene Ei erscheint. Normale Eier ignorieren.')
      const r = await zeige<number>((ok, l) => {
        let n = 0, richtig = 0, phase = 0, ab = uhr.jetzt() + pausen[0], hat = false; const f = h('div', { class: 'signal' }), st = h('p', { class: 'text' }, 'Achtung …')
        const b = h('button', { type: 'button', class: 'tippfeld', 'aria-label': 'Tippen', onpointerdown: () => { if (phase && !hat && uhr.jetzt() - ab <= 900) { hat = true; if (sig[n]) sound.spiel('tick') } } }, f)
        l.immer(() => { const t = uhr.jetzt(); if (!phase && t >= ab) { phase = 1; ab = t; hat = false; f.replaceChildren(bild(sig[n] ? 14 : 8, '', sig[n] ? 'Goldenes Ei' : 'Normales Ei')) } else if (phase && t - ab > 900) { if (hat === !!sig[n]) richtig++; f.replaceChildren(); phase = 0; n++; st.textContent = `${n} von 5`; if (n === 5) return ok(richtig); ab = t + pausen[n] } }, 16)
        return [h('h2', {}, 'Nur Gold zählt'), st, b]
      }); if (r >= 4) d[i] = 1; txt.push(`${g.name(i)} ${r}/5`)
    }
    return { d, text: txt.join(', '), einsatz: g.alle }
  },
  13: async g => {
    await sag('Eierlauf', 'Gebt das Handy zweimal im Kreis, ganz ruhig und mit beiden Händen. Das Ei darf nicht kippen.', 'Handy flach und ruhig halten', 8); const an = await sensorAn(), n0 = letzteLage
    if (!an) await sag('Ohne Lagesensor', 'Die Gruppe schaut genau hin und meldet starkes Wackeln selbst.')
    let fehler: number | null = null
    for (let n = 0; n < g.p.length * 2 && fehler === null; n++) {
      const i = (g.a + n) % g.p.length, nx = (i + 1) % g.p.length
      if (await zeige<string>((ok, l) => { const b = h('i', {}), ei = bild(8, 'wackelei'); let seit = 0; l.immer(() => { if (!an || !letzteLage || !n0) return; const w = Math.hypot(letzteLage.beta - n0.beta, letzteLage.gamma - n0.gamma); b.style.width = Math.min(100, w * 4) + '%'; ei.style.transform = `rotate(${Math.max(-50, Math.min(50, letzteLage.gamma - n0.gamma))}deg)`; if (w > 25) { seit ||= uhr.jetzt(); if (uhr.jetzt() - seit > 500) ok('kipp') } else seit = 0 }); return [h('h2', {}, `${g.name(i)} hält das Ei`), h('p', { class: 'text' }, `Übergabe ${n + 1} von ${g.p.length * 2}`), ei, an ? h('div', { class: 'neigung', 'aria-label': 'Neigung' }, b) : null, h('div', { class: 'fuss' }, knopf(`${g.name(nx)} hat übernommen`, () => ok('ok'), 'haupt'), knopf('Gewackelt!', () => ok('kipp'), 'leise'))] }, 'fest') === 'kipp') fehler = i
    }
    return { d: fehler === null ? R.alle(g.alle, 1) : { [fehler]: -1 }, text: fehler === null ? 'Das Ei ist heil angekommen.' : `Bei ${g.name(fehler)} ist es gekippt.`, einsatz: g.alle }
  },
  14: async g => { const k = String(g.karte('kategorie').inhalt); await sag(`${g.name(g.a)}: nenne drei`, h('strong', {}, k), 'Fünf Sekunden starten'); await zeitlauf(5, { titel: 'Drei Stück!', text: k, tasten: [{ text: 'Fertig', wert: 'ok' }] }); return pr(g, await urteil('Drei passende genannt?', k), 'Drei in fünf Sekunden!', 'Zu langsam oder nicht passend.') },
  15: async g => { const k = String(g.karte('kategorie').inhalt); await sag(`${g.name(g.a)} gegen ${g.name(g.b)}`, [h('strong', {}, k), h('p', {}, 'Abwechselnd ein Wort, je vier Sekunden.')], 'Duell starten'); const f = await wortkette(g, n => n % 2 ? g.b : g.a, 4, 10, k); return { d: f === null ? {} : R.duell([g.a], [g.b], f === g.b ? 1 : 0, f === g.a ? 1 : 0), text: f === null ? 'Zehn gültige Wörter: unentschieden.' : `${g.name(f === g.a ? g.b : g.a)} gewinnt.`, einsatz: [g.a, g.b] } },
  16: async g => { const k = String(g.karte('grimasse').inhalt); await sag(`${g.name(g.a)} bleibt ernst`, [h('p', {}, 'Idee für alle anderen:'), h('strong', {}, k), h('p', {}, 'Nicht berühren, nicht verletzend werden.')], 'Los'); const w = await zeitlauf(30, { titel: 'Nicht lachen!', text: k, tasten: [{ text: 'Gelacht!', wert: 'lacht' }] }); return pr(g, w === 'zeit', `${g.name(g.a)} blieb eiskalt.`, `${g.name(g.a)} musste lachen.`) },
  17: solo(60, 'Stelle stumm dar', 'aktion,wort'), 18: solo(45, 'Nur mit Geräuschen', 'geraeusch'),
  19: async g => {
    const k = g.karte('satz').inhalt; await g.privat(g.a, () => geheim({ titel: 'Merke dir den Satz', gross: k.text })); await sag('Weiterflüstern', `Flüstert den Satz einmal ins nächste Ohr. ${g.name((g.a + g.p.length - 1) % g.p.length)} sagt ihn am Ende laut.`, 'Satz wurde gesagt')
    const c = await liste('Was hat überlebt?', k.schluessel.map((x: string) => `„${x}“ kam vor`), `Original: ${k.text}`), ok = c.every(Boolean); return { d: ok ? R.alle(g.alle, 1) : {}, text: ok ? 'Beide Schlüsselwörter kamen an.' : 'Unterwegs ging etwas verloren.', einsatz: g.alle }
  },
  20: async g => {
    const k = g.karte('tabu').inhalt, n = (g.a + 1) % g.p.length; await sag('Schnabelverbot', `${g.name(g.a)} erklärt. ${g.name(n)} schaut mit aufs Handy und kontrolliert. Alle anderen raten.`, 'Karte zeigen')
    const w = await zeitlauf(45, { titel: 'Erkläre', bau: () => h('div', { class: 'karte' }, h('strong', {}, k.wort), h('ul', {}, ...k.verboten.map((v: string) => h('li', {}, v)))), tasten: [{ text: 'Erraten', wert: 'ja' }, { text: 'Verbotenes Wort!', wert: 'nein', art: 'warn' }] }); return pr(g, w === 'ja', `„${k.wort}“ erraten.`, w === 'zeit' ? 'Die Zeit ist um.' : 'Verbotenes Wort gesagt.')
  },
  21: async g => { const k = g.karte('drei').inhalt, w = await g.stimmen(k.frage, k.optionen, g.alle, 'Wähle, was die meisten wählen.'), m = R.mehrheit(w); await g.balken(k.frage, k.optionen, zaehl(w, 3)); return { d: m === null ? {} : R.alle(g.alle.filter(i => w[i] === m), 1), text: m === null ? 'Kein klarer Schwarm.' : `Der Schwarm sagt: ${k.optionen[m]}.`, einsatz: g.alle } },
  22: async g => { const k = g.karte('typ').inhalt, t = await g.privat(g.a, () => waehle('Was denken die anderen über dich?', k.optionen, k.frage)), w = await g.stimmen(`${g.name(g.a)} ist am ehesten …`, k.optionen, g.ohne(g.a), k.frage), m = R.mehrheit(w); await g.balken(`So seht ihr ${g.name(g.a)}`, k.optionen, zaehl(w, 3)); return { d: m === t ? { [g.a]: 1 } : {}, text: `${g.name(g.a)} hatte „${k.optionen[t]}“ erwartet.`, einsatz: g.alle } },
  23: async g => { const k = String(g.karte('anonym').inhalt), a = await g.reihum(g.alle, () => schreib('Anonyme Antwort', k)), x = g.eins(g.ohne(g.a)), t = a[x]; a.fill(''); const o = g.ohne(g.a), w = o[await waehle(`${g.name(g.a)}: Wer schrieb das?`, o.map(i => ({ text: g.name(i), vogel: g.p[i] })), [h('p', {}, k), h('strong', {}, `„${t}“`)])]; return { d: w === x ? { [g.a]: 1 } : {}, text: `Geschrieben von ${g.name(x)}.`, einsatz: g.alle } },
  24: async g => { const o = g.karte('absurd').inhalt as string[], w = await g.stimmen('Entweder Ei …', o, g.alle, 'Die kleinere Gruppe gewinnt.'), m = R.minderheit(w); await g.balken('So habt ihr gewählt', o, zaehl(w, 2), 'Aus jedem Lager begründet eine Person in einem Satz.'); return { d: R.alle(m, 1), text: m.length ? `In der Minderheit: ${g.namen(m)}.` : 'Einstimmig oder Gleichstand, keine Feder.', einsatz: g.alle } },
  25: async g => { const k = String(g.karte('rede').inhalt); await sag('Der letzte Wurm', [h('strong', {}, k), h('p', {}, 'Jeder erklärt in 15 Sekunden, warum ihm der Wurm zusteht.')]); for (const i of g.kreis(g.a)) await zeitlauf(15, { titel: g.name(i), text: k, tasten: [{ text: 'Fertig', wert: 'ok', art: 'leise' }] }); const { sieger } = await g.personenwahl('Wer bekommt den Wurm?'); return { d: sieger === null ? {} : { [sieger]: 1 }, text: sieger === null ? 'Der Wurm entkommt.' : `Der Wurm geht an ${g.name(sieger)}.`, einsatz: g.alle } },
  26: g => stirn(g, true), 27: g => stirn(g, false),
  28: async g => { const n: number[] = []; for (const t of [0, 1]) { const w = g.g.teams[t][0]; await sag(`Team ${t + 1}: ${g.namen(g.g.teams[t])}`, `${g.name(w)} stellt stumm dar. Nur das eigene Team rät, das andere kontrolliert.`, `Handy an ${g.name(w)}`); n.push((await serie(60, 'Stumm darstellen', () => ({ gross: String(g.karte('aktion', 'wort').inhalt) }))).treffer.length) } return { d: R.duell(g.g.teams[0], g.g.teams[1], n[0], n[1]), text: `Team 1: ${n[0]}, Team 2: ${n[1]}.`, einsatz: g.alle } },
  29: async g => { const k = String(g.karte('aktion').inhalt); await g.privat(g.a, () => geheim({ titel: 'Spiele zehn Sekunden stumm vor', gross: k })); await sag('Stille Post XXL', `Alle schauen weg. ${g.name(g.a)} tippt die nächste Person an und spielt vor. So geht es bis ${g.name((g.a + g.p.length - 1) % g.p.length)}.`, 'Letzte Person hat geraten'); const ok = await urteil('Sinngemäß richtig?', h('strong', {}, k)); return { d: ok ? R.alle(g.alle, 1) : {}, text: ok ? 'Die Post kam an!' : `Es war: ${k}.`, einsatz: g.alle } },
  30: async g => { const k = String(g.karte('nie').inhalt); await sag('Ich hab noch nie', h('strong', {}, k)); const w = await g.stimmen(k, ['Schon', 'Nie', 'Passen'], g.alle, 'Niemand sieht deine Antwort.'), z = zaehl(w, 3); w.fill(0); if (z[0] + z[1] >= 3) await g.balken(k, ['Schon', 'Nie'], z, 'Wer mag, erzählt davon.'); else await sag('Zu wenige Antworten', 'Damit niemand erraten wird, bleibt das Ergebnis geheim.'); return { d: {}, text: 'Eine Gesprächsrunde ohne Wertung.', einsatz: g.alle } },
  31: async g => { const o = g.karte('eher').inhalt as string[], t = await g.privat(g.a, () => waehle('Was wählen die meisten?', o)), w = await g.stimmen('Würdest du eher …', o, g.ohne(g.a)), m = R.mehrheit(w); await g.balken('Würdet ihr eher …', o, zaehl(w, 2), 'Wer mag, begründet.'); return { d: m === t ? { [g.a]: 1 } : {}, text: m === null ? 'Gleichstand.' : `${g.name(g.a)} lag ${m === t ? 'richtig' : 'daneben'}.`, einsatz: g.alle } },
  32: async g => { const k = g.karte('kennen').inhalt, x = await g.privat(g.a, () => waehle(k.frage, k.optionen, 'Wähle ehrlich für dich.')), o = g.ohne(g.a), w = await g.stimmen(`Was hat ${g.name(g.a)} gewählt?`, k.optionen, o, k.frage), r = o.filter((_, i) => w[i] === x); return { d: R.alle(r, 1), text: `${k.frage}: ${k.optionen[x]}. ${r.length ? `Richtig: ${g.namen(r)}.` : 'Niemand lag richtig.'}`, einsatz: g.alle } },
  33: async g => { const k = String(g.karte('situation').inhalt), o = ['Grün: finde ich gut', 'Rot: geht gar nicht', 'Unentschieden']; await sag('Rot oder Grün?', h('strong', {}, k)); const w = await g.stimmen(k, o, g.alle, 'Deine Wahl bleibt geheim.', ['▲', '▼', '●']); await g.balken(k, o, zaehl(w, 3), 'Diskutiert, wenn ihr mögt.'); return { d: {}, text: 'Eine Gesprächsrunde ohne Wertung.', einsatz: g.alle } },
  34: async g => {
    const k = String(g.karte('wort').inhalt); await g.privat(g.a, () => geheim({ titel: 'Male', gross: k }))
    const w = await zeitlauf(60, {
      titel: `${g.name(g.a)} malt`, tasten: [{ text: 'Erraten', wert: 'ja' }, { text: 'Regel gebrochen', wert: 'nein', art: 'leise' }], bau: l => {
        const c = h('canvas', { width: 640, height: 640, 'aria-label': 'Zeichenfläche' }), x = c.getContext('2d')!, st: [number, number][][] = []; x.lineWidth = 12; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#0B1D2A'; let mal = false
        const neu = () => { x.clearRect(0, 0, 640, 640); for (const s of st) { x.beginPath(); s.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (s.length === 1) x.lineTo(s[0][0] + .1, s[0][1]); x.stroke() } }, pos = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 640] }
        c.addEventListener('pointerdown', e => { mal = true; st.push([pos(e)]); neu() }); c.addEventListener('pointermove', e => { if (mal) { st.at(-1)!.push(pos(e)); neu() } }); const aus = () => { mal = false }; addEventListener('pointerup', aus); addEventListener('pointercancel', aus); l.ende(() => { removeEventListener('pointerup', aus); removeEventListener('pointercancel', aus) })
        return [c, h('div', { class: 'reihe' }, knopf('Rückgängig', () => { st.pop(); neu() }, 'leise schmal'), knopf('Leeren', () => { st.length = 0; neu() }, 'leise schmal'))]
      }
    }); return pr(g, w === 'ja', `Erraten: ${k}`, `Es war: ${k}`)
  },
  35: async g => { const k = g.karte('emoji').inhalt; await zeitlauf(25, { titel: `${g.name(g.a)}: Was ist gemeint?`, bau: () => h('div', { class: 'emoji' }, k.wort), tasten: [{ text: 'Antwort steht fest', wert: 'ok' }] }); return pr(g, await urteil('Richtig?', h('strong', {}, k.text)), `Richtig: ${k.text}`, `Gesucht war: ${k.text}`) },
  36: async g => { const k = String(g.karte('lied').inhalt); await sag(`${g.name(g.a)} summt`, [h('strong', {}, k), h('p', {}, 'Suche dir ein passendes Lied aus, das die Gruppe kennt.')], 'Ich habe eins'); const w = await zeitlauf(45, { titel: 'Nur summen!', text: k, tasten: [{ text: 'Erraten', wert: 'ja' }, { text: 'Niemand kommt drauf', wert: 'nein', art: 'leise' }] }); return pr(g, w === 'ja', 'Das Lied wurde erkannt.', 'Das Lied blieb ein Rätsel.') },
  37: async g => {
    const k = String(g.karte('kategorie').inhalt); await sag(`${g.name(g.a)} und ${g.name(g.b)}`, [h('p', {}, 'Denkt an ein Wort zu:'), h('strong', {}, k), h('p', {}, 'Nach dem Countdown sagt ihr es gleichzeitig.')], 'Bereit')
    for (let n = 1; n <= 3; n++) { await drei('Gleich gemeinsam sprechen'); if (await urteil(`Versuch ${n} von 3: dasselbe Wort?`)) return { d: R.alle([g.a, g.b], 1), text: `Gedankenlesen im ${n}. Versuch!`, einsatz: [g.a, g.b] }; if (n < 3) await sag('Fast!', 'Sucht jetzt ein Wort, das eure beiden letzten Wörter verbindet. Keine Wiederholungen.', 'Bereit') } return { d: {}, text: 'Drei Versuche, kein Treffer.', einsatz: [g.a, g.b] }
  },
  38: async g => { const n: number[] = []; for (const t of [0, 1]) { const w = g.g.teams[t][0]; await sag(`Team ${t + 1}: ${g.namen(g.g.teams[t])}`, `${g.name(w)} erklärt, das eigene Team rät. Jemand vom anderen Team schaut mit und meldet verbotene Wörter.`, `Handy an ${g.name(w)}`); const e = await serie(60, 'Erkläre', () => { const k = g.karte('tabu').inhalt; return { gross: k.wort, sperre: k.verboten } }, 'Verbotenes Wort'); n.push(e.treffer.length - e.bruch) } return { d: R.duell(g.g.teams[0], g.g.teams[1], n[0], n[1]), text: `Team 1: ${n[0]}, Team 2: ${n[1]}.`, einsatz: g.alle } },
  39: async g => {
    const n = [0, 0]; await sag('Blitzquiz', `${g.name(g.a)} gegen ${g.name(g.b)}. Je drei Fragen, acht Sekunden pro Frage.`, 'Los')
    for (let q = 0; q < 6; q++) { const i = q % 2, w = [g.a, g.b][i], k = g.karte('quiz').inhalt, o = g.mix(k.optionen as string[]); await sag(`Frage an ${g.name(w)}`, `Spielstand ${n[0]} zu ${n[1]}`, 'Frage zeigen'); const a = await zeitlauf(8, { titel: k.frage, tasten: o.map(x => ({ text: x, wert: x, art: 'option' })) }); if (a === k.loesung) n[i]++; await sag(a === k.loesung ? 'Richtig!' : a === 'zeit' ? 'Zu spät' : 'Leider falsch', h('strong', {}, k.loesung)) }
    return { d: R.duell([g.a], [g.b], n[0], n[1]), text: `${g.name(g.a)} ${n[0]}, ${g.name(g.b)} ${n[1]}.`, einsatz: [g.a, g.b] }
  },
  40: async g => {
    const k = String(g.karte('ordnung').inhalt), o = g.mix(g.alle)
    await zeitlauf(45, { titel: k, tasten: [{ text: 'Reihenfolge steht', wert: 'ok' }], bau: () => { const ul = h('ol', { class: 'sortieren' }), neu = () => ul.replaceChildren(...o.map((i, n) => h('li', {}, vogel(g.p[i]), h('span', {}, g.name(i)), knopf('↑', () => { if (n) { [o[n], o[n - 1]] = [o[n - 1], o[n]]; neu() } }, 'rund', { 'aria-label': `${g.name(i)} nach oben` }), knopf('↓', () => { if (n < o.length - 1) { [o[n], o[n + 1]] = [o[n + 1], o[n]]; neu() } }, 'rund', { 'aria-label': `${g.name(i)} nach unten` })))); neu(); return ul } })
    const ok = await urteil('Stimmt die Reihenfolge?', [h('p', {}, k), h('strong', {}, g.namen(o)), h('p', {}, 'Bei gleichen Werten ist die Reihenfolge egal.')]); return { d: ok ? R.alle(g.alle, 1) : {}, text: ok ? 'Perfekt sortiert.' : 'Noch etwas durcheinander.', einsatz: g.alle }
  },
  41: async g => {
    const m = g.alle.map(() => String(g.karte('mission').inhalt)); await g.reihum(g.alle, i => geheim({ titel: 'Dein geheimer Auftrag', gross: m[i], klein: 'Erledige ihn unauffällig.' })); await zeitlauf(180, { titel: 'Unterhaltet euch frei', text: 'Jeder verfolgt heimlich seinen Auftrag.', tasten: [{ text: 'Früher beenden', wert: 'ok', art: 'leise' }] })
    const d: Deltas = {}; for (const i of g.alle) if (await urteil(`${g.name(i)}: geschafft?`, [h('strong', {}, m[i]), h('p', {}, 'Die anderen entscheiden.')])) d[i] = 1; return { d, text: `${Object.keys(d).length} von ${g.p.length} Aufträgen erfüllt.`, einsatz: g.alle, tricks: Object.keys(d).map(Number) }
  },
  42: async g => {
    const k = String(g.karte('kategorie').inhalt), p = [g.a, g.b]; let bot = 0, dran = 0; await sag(`${g.name(g.a)} gegen ${g.name(g.b)}`, [h('strong', {}, k), h('p', {}, 'Wie viele Beispiele schaffst du? Überbietet euch. Wer das höchste Gebot hat, muss liefern.')], 'Bieten')
    while (bot < 15) { const w = await zeitlauf(5, { titel: `${g.name(p[dran])} bietet`, text: `${k}. Aktuelles Gebot: ${bot || 'keins'}`, tasten: [...[1, 2, 3].filter(x => bot + x <= 15).map(x => ({ text: `${bot + x} biete ich`, wert: String(bot + x), art: 'option' })), ...(bot ? [{ text: 'Stopp, liefere!', wert: 'zeit', art: 'warn' }] : [])] }); if (w === 'zeit') { if (!bot) { bot = 1; dran = 1 } break } bot = +w; dran = 1 - dran }
    const x = p[1 - dran], y = p[dran]; let n = 0; const ok = await zeitlauf(30, { titel: `${g.name(x)} liefert ${bot}`, text: k, bau: l => { const b = knopf(`0 von ${bot}`, () => { n = Math.min(bot, n + 1); b.textContent = `${n} von ${bot}` }, 'zaehler'); void l; return [h('p', {}, 'Die Gruppe tippt bei jedem gültigen Beispiel.'), b] }, tasten: [{ text: 'Fertig', wert: 'ok' }] }); void ok
    return { d: R.duell([x], [y], n >= bot ? 1 : 0, n >= bot ? 0 : 1), text: `${g.name(x)} bot ${bot} und schaffte ${n}.`, einsatz: p }
  },
  43: async g => { const o = g.kreis(g.a), z: string[] = []; await sag('Story-Chaos', `Ihr erzählt gemeinsam eine Geschichte. Jeder ergänzt genau einen Satz mit seinem Wort. ${g.name(g.a)} beginnt.`, 'Los'); for (const i of o) { const k = String(g.karte('wort').inhalt); await sag(`Handy an ${g.name(i)}`, 'Dein Wort kommt gleich, dann hast du zehn Sekunden.', 'Wort zeigen'); const w = await zeitlauf(10, { titel: g.name(i), bau: () => h('div', { class: 'karte' }, h('strong', {}, k)), tasten: [{ text: 'Satz fertig', wert: 'ok' }] }); z.push(`${g.name(i)}: ${k}${w === 'zeit' ? ' (Zeit um)' : ''}`) } const c = await liste('Welche Sätze passten?', z, 'Hakt jeden stimmigen Beitrag ab.'), r = o.filter((_, i) => c[i]); return { d: R.alle(r, 1), text: r.length ? `Stimmig: ${g.namen(r)}.` : 'Das war reines Chaos.', einsatz: g.alle } },
  44: async g => { let n = 0; await sag('Falsche Antworten', `${g.name(g.a)} antwortet fünfmal eindeutig falsch, je drei Sekunden. Keine Antwort doppelt.`, 'Los'); for (let q = 0; q < 5; q++) { const k = String(g.karte('einfach').inhalt); await sag(`Frage ${q + 1} von 5`, 'Jemand liest die Frage gleich laut vor.', 'Frage zeigen'); if (await zeitlauf(3, { titel: k, tasten: [{ text: 'Geantwortet', wert: 'ok' }] }) === 'ok' && await urteil('Eindeutig falsch und neu?', k)) n++ } return pr(g, n >= 4, `${n} von 5 herrlich falsch.`, `${n} von 5, vier waren nötig.`) },
  45: async g => {
    const k = g.karte('alibi').inhalt, p = [g.a, g.b]; await gibWeiter(g.p[g.a], `Holt ${g.name(g.b)} dazu. Nur ihr zwei schaut hin.`); await geheim({ titel: 'Euer Alibi', gross: k.ort, klein: 'Gleich werden drei Details abgefragt.' }); await zeitlauf(45, { titel: 'Sprecht euch leise ab', text: 'Wetter, Uhrzeiten, Essen, Wege: Denkt an alles.', tasten: [{ text: 'Alibi steht', wert: 'ok' }] })
    const o = g.ohne(...p), t = await g.stimmen('Wie gut ist das Alibi?', ['Mindestens zwei Antworten stimmen überein', 'Weniger als zwei'], o); const a: number[][] = []; for (const i of p) { await gibWeiter(g.p[i], 'Antworte allein.'); const w: number[] = []; for (const f of k.fragen) w.push(await waehle(f.frage, f.optionen)); a.push(w) }
    const n = a[0].filter((x, i) => x === a[1][i]).length, ok = n >= 2; await sag(`${n} von 3 stimmen überein`, k.fragen.map((f: any, i: number) => h('p', {}, h('b', {}, f.frage), ` ${f.optionen[a[0][i]]} / ${f.optionen[a[1][i]]}`))); const r = o.filter((_, i) => (t[i] === 0) === ok)
    return { d: { ...(ok ? R.alle(p, 1) : {}), ...R.alle(r, 1) }, text: ok ? 'Das Alibi hält.' : 'Das Alibi ist geplatzt.', einsatz: g.alle, tricks: ok ? p : [] }
  },
}
/** Wie viele Personen im Mittelpunkt stehen. -1 = zwei Teams. */
export const ROLLEN: Record<number, number> = Object.fromEntries(R.SPIELE.map(s => [s.id, [15, 37, 39, 42, 45].includes(s.id) ? 2 : [28, 38].includes(s.id) ? -1 : [1, 7, 9, 10, 12, 21, 24, 30, 33, 40, 41].includes(s.id) ? 0 : 1]))
export const DAUER = (id: number, n: number) => { const m = { 1: 2 + n * .5, 7: 2 + n * .6, 9: 2.5 + n * .5, 10: 2 + n * .5, 41: 4 + n * .4, 12: n * .6, 25: n * .6, 3: n * .35, 23: n * .4 }[id] ?? ([6, 8, 21, 22, 24, 30, 31, 32, 33].includes(id) ? 1 + n * .25 : [28, 38, 39, 45].includes(id) ? 4 : 2); return Math.max(1, Math.round(m)) }
