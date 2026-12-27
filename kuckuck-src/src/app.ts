import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import './style.css'
import { HUETE, ORTE, VOEGEL } from './birds'
import { uhr } from './clock'
import { alleKarten, deckZahlen, KARTEN, lesen, Stapel, wortKategorien } from './decks'
import { DAUER, HANDLER, ROLLEN, Spielzug, enttarnen, type Ergebnis } from './games'
import * as R from './rules'
import type { Fund, Modus, Stand, Stimmung } from './rules'
import { sound, vibriere } from './sound'
import { ladeStand, profil, sichereStand, sichern, type Karte } from './store'
import { abbrechen, Abbruch, bewegt, bild, buehne, federn, geheim, gibWeiter, h, knopf, sag, urteil, vogel, waehle, zeige } from './ui'

const samen = (globalThis as any).__samen as number | undefined
const zufall: R.Rng = samen === undefined ? () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 : R.seeded(samen)
const app = document.getElementById('app')!, leiste = h('header', { id: 'leiste', hidden: true }), decke = h('div', { id: 'pause', hidden: true, role: 'dialog', 'aria-modal': 'true' })
app.append(leiste, buehne, decke)
const ort = (nest: boolean) => { document.body.classList.toggle('nest', nest) }

/* ---------- Pause ---------- */
let imSpiel = false, geparkt: Node[] | null = null
function pause(grund: string, menue = false) {
  if (geparkt) return
  dispatchEvent(new Event('verbergen')); uhr.pause(); sound.pause(); geparkt = [...buehne.childNodes]; buehne.replaceChildren()
  const weg = (g?: string) => { decke.hidden = true; const k = geparkt!; geparkt = null; uhr.weiter(); sound.weiter(); if (g) abbrechen(g); else buehne.replaceChildren(...k) }
  decke.replaceChildren(h('div', {}, bild(5, 'held'), h('h2', {}, 'Pause'), h('p', {}, grund), knopf('Weiterspielen', () => weg(), 'haupt'),
    ...(imSpiel && menue ? [knopf('Andere Karte, ohne Strafe', () => weg('karte')), knopf('Anderes Spiel, ohne Wertung', () => weg('tausch')), knopf('Partie verlassen', () => weg('ende'), 'leise')] : []), regler())); decke.hidden = false
}
document.addEventListener('visibilitychange', () => { if (document.hidden && (imSpiel || document.body.classList.contains('nest'))) pause('Alles Geheime ist verdeckt. Weiter geht es erst, wenn ihr tippt.', imSpiel); else if (document.hidden) sound.pause(); else if (!geparkt) sound.weiter() })
const quer = matchMedia('(orientation:landscape) and (max-height:480px)'); quer.addEventListener('change', () => { if (quer.matches) pause('Bitte dreht das Handy ins Hochformat.', imSpiel) })
function regler() {
  const r = (t: string, k: 'musik' | 'effekte') => h('label', {}, h('span', {}, t), h('input', { type: 'range', id: 'r-' + k, min: 0, max: 1, step: .05, value: profil[k], oninput: (e: any) => { profil[k] = +e.target.value; sound.regeln(); sichern() } }))
  return h('div', { class: 'regler' }, r('Musik', 'musik'), r('Effekte', 'effekte'), h('label', {}, h('span', {}, 'Vibration'), h('input', { type: 'checkbox', id: 'r-vib', ...(profil.vibration ? { checked: true } : {}), onchange: (e: any) => { profil.vibration = e.target.checked; sichern() } })))
}
const wertung = (t: string) => t.replace(/^Probe/, 'Geschafft bringt +1, sonst −1,').replace(/−1,\./, '−1.').replace(/−1, für ([^.,]+)/, '−1 (für $1)').replace(/−1,,/, '−1,').replace(/^Duell/, 'Gewinner +1, Verlierer −1. Duell')
const kopf = (titel: string, zurueck: () => void) => h('div', { class: 'kopf' }, knopf('‹', zurueck, 'rund', { 'aria-label': 'Zurück' }), h('h1', {}, titel))

/* ---------- Wald und Karte ---------- */
let wunsch: number[] = []
const wald = () => { ort(false); return zeige<string>((ok, l) => {
  const k = h('div', { class: 'guck' }, bild(1)); let t0 = uhr.jetzt() - 6500, ruf = -1e9
  if (bewegt()) l.immer(() => { const t = uhr.jetzt(); if (t - t0 > 7500) { t0 = t; k.classList.add('hoch'); if (t - ruf > 30000) { ruf = t; sound.spiel('cuckoo') } } else if (t - t0 > 1170) k.classList.remove('hoch') }, 100); else k.classList.add('hoch')
  return [h('h1', { class: 'logo' }, 'Kuckuck!'), h('p', { class: 'unter' }, 'Ein Handy, ein Nest, ein Betrüger.'),
  h('div', { class: 'szene', onclick: () => ok('start') }, h('span', { class: 'v1' }, bild(5)), h('span', { class: 'v2' }, bild(4)), h('span', { class: 'v3' }, bild(3)), h('span', { class: 'v4' }, bild(6)), k, bild(7, 'nestbild')),
  h('div', { class: 'fuss' }, knopf('Partie starten', () => ok('start'), 'haupt riesig'), ladeStand() ? knopf('Weiterspielen', () => ok('weiter')) : null, h('div', { class: 'reihe' }, knopf('Spiele wählen', () => ok('karte'), 'leise'), knopf('Ton', () => ok('ton'), 'leise')))]
}, 'wald') }
let seite = 0
const karte = () => zeige<number>(ok => {
  const g = h('div', { class: 'orte' }), tabs = h('div', { class: 'tabs' }); const mal = () => { g.replaceChildren(...ORTE.map((o, i) => ({ o, i })).slice(seite * 5, seite * 5 + 5).map(({ o, i }) => { const b = knopf('', () => ok(i), 'ort'); b.append(bild(o.icon), h('b', {}, o.name), h('small', {}, o.zeile)); return b })); tabs.replaceChildren(...['Am Nest', 'Im Wald'].map((t, i) => knopf(t, () => { seite = i; mal() }, i === seite ? 'an' : '', { 'aria-pressed': i === seite }))) }; mal()
  return [kopf('Der Wald', () => ok(-1)), tabs, g]
})
async function bereich(i: number) {
  const o = ORTE[i]
  for (; ;) {
    const w = await zeige<number>(ok => {
      const los = h('div', { class: 'fuss' }), mal = () => los.replaceChildren(...(wunsch.length ? [knopf(`${wunsch.length} ${wunsch.length === 1 ? 'Spiel' : 'Spiele'} starten`, () => ok(-2), 'haupt'), h('div', { class: 'reihe' }, knopf('Als Set merken', () => ok(-3), 'leise'), knopf('Leeren', () => { wunsch = []; ok(-4) }, 'leise'))] : []))
      mal(); return [kopf(o.name, () => ok(-1)), h('p', { class: 'text' }, o.zeile + ' Tippe auf ein Spiel für die Regeln.'), h('div', { class: 'spiele' }, ...R.SPIELE.filter(s => s.bereich === o.bereich).map(s => { const n = wunsch.filter(x => x === s.id).length, b = knopf('', () => ok(s.id), 'spiel' + (n ? ' an' : '')); b.append(h('b', {}, s.titel), h('small', {}, `ab ${s.min} Personen${n ? `, ${n}× gewählt` : ''}`)); return b })), los]
    }, 'zoom')
    if (w === -1) return false; if (w === -2) return true; if (w === -4) continue
    if (w === -3) { const n = await zeige<string>(ok => { const f = h('input', { type: 'text', id: 'setname', maxlength: 24, value: `Set ${profil.sets.length + 1}`, 'aria-label': 'Name' }); return [h('h2', {}, 'Wie heißt das Set?'), f, h('div', { class: 'fuss' }, knopf('Merken', () => ok(f.value.trim()), 'haupt'), knopf('Zurück', () => ok(''), 'leise'))] }); if (n) { profil.sets.push({ name: n, ids: [...wunsch] }); sichern() } continue }
    const s = R.spiel(w), a = await zeige<number>(ok => [kopf(s.titel, () => ok(0)), h('p', { class: 'text gross' }, s.ablauf), h('p', { class: 'tafel' }, h('b', {}, 'Wertung: '), wertung(s.wertung)), h('p', { class: 'text' }, 'Zum Beispiel: ' + s.beispiel), h('div', { class: 'fuss' }, knopf('Zur Partie hinzufügen', () => ok(1), 'haupt'), wunsch.includes(w) ? knopf('Entfernen', () => ok(2), 'leise') : null)])
    if (a === 1) wunsch.push(w); if (a === 2) wunsch.splice(wunsch.lastIndexOf(w), 1)
  }
}

/* ---------- Spielerliste und Einstellungen ---------- */
if (profil.namen.length < 3) profil.namen = [3, 5, 4].map(v => ({ name: '', vogel: v, hut: 0 }))
let teams = false, modus: Modus = 'krieg', stimmung: Stimmung = 'Familie', kategorien: string[] = [], extras = { mission: true, ei: true, fluch: true }
const rufname = (n: { name: string; vogel: number }) => n.name.trim() || VOEGEL[n.vogel]
async function spielerliste(): Promise<boolean> {
  ort(false)
  for (; ;) {
    const n = profil.namen, w = await zeige<string>(ok => {
      const warn = h('p', { class: 'warnung', role: 'alert' }), weiter = knopf('Weiter', () => { const r = n.map(x => rufname(x).toLowerCase()), d = r.find((x, i) => r.indexOf(x) !== i); if (d) warn.textContent = `„${rufname(n[r.lastIndexOf(d)])}“ gibt es zweimal. Bitte ändert einen Namen.`; else { sichern(); ok('los') } }, 'haupt')
      return [kopf('Wer spielt mit?', () => ok('zurueck')), h('p', { class: 'text' }, 'Reihenfolge wie im Sitzkreis. Tippt auf einen Vogel, um ihn zu wechseln.'),
      h('div', { class: 'leute' }, ...n.map((x, i) => { const v = knopf('', () => ok('v' + i), 'figur', { 'aria-label': `Vogel von ${rufname(x)} ändern` }); v.append(vogel(x)); return h('div', { class: teams ? 'team' + i % 2 : '' }, v, h('input', { type: 'text', id: 'name' + i, maxlength: 14, placeholder: VOEGEL[x.vogel], value: x.name, autocomplete: 'off', 'aria-label': `Name ${i + 1}`, oninput: (e: any) => { x.name = e.target.value } }), i ? knopf('↑', () => { [n[i - 1], n[i]] = [n[i], n[i - 1]]; ok('neu') }, 'rund', { 'aria-label': 'Nach oben' }) : null, n.length > 3 ? knopf('✕', () => { n.splice(i, 1); ok('neu') }, 'rund', { 'aria-label': `${rufname(x)} entfernen` }) : null) })),
      n.length < 12 ? knopf('Person hinzufügen', () => { const f = Object.keys(VOEGEL).map(Number).find(v => !n.some(x => x.vogel === v))!; n.push({ name: '', vogel: f, hut: 0 }); ok('neu') }, 'leise') : null,
      h('label', { class: 'schalter' }, h('input', { type: 'checkbox', id: 'teams', ...(teams ? { checked: true } : {}), onchange: (e: any) => { teams = e.target.checked; ok('neu') } }), h('span', {}, h('b', {}, 'Zwei feste Teams'), h('small', {}, 'Abwechselnd im Sitzkreis, der Federdurchschnitt zählt.'))), warn, h('div', { class: 'fuss' }, weiter)]
    })
    sichern(); if (w === 'los') return true; if (w === 'zurueck') return false; if (w[0] === 'v') await figur(+w.slice(1))
  }
}
async function figur(i: number) {
  const x = profil.namen[i]; await zeige<void>(ok => { const g = h('div'), mal = () => g.replaceChildren(vogel(x, 'gross'), h('h3', {}, 'Vogel'), h('div', { class: 'raster' }, ...Object.entries(VOEGEL).map(([v, t]) => { const weg = profil.namen.some((y, j) => j !== i && y.vogel === +v), b = knopf('', () => { x.vogel = +v; mal() }, 'figur' + (x.vogel === +v ? ' an' : ''), { disabled: weg }); b.append(bild(v), h('small', {}, t)); return b })), h('h3', {}, 'Hut'), h('div', { class: 'raster' }, ...HUETE.map(t => { const zu = profil.partien < t.ab, b = knopf('', () => { x.hut = t.id; mal() }, 'figur' + (x.hut === t.id ? ' an' : ''), { disabled: zu }); b.append(t.id ? bild(t.id) : h('span', { class: 'leer' }, '–'), h('small', {}, zu ? `ab ${t.ab} Partien` : t.name)); return b }))); mal(); return [kopf(rufname(x), ok), g, h('div', { class: 'fuss' }, knopf('Fertig', ok, 'haupt'))] })
}
async function einstellungen(): Promise<boolean> {
  for (; ;) {
    const frei = wunsch.length > 0, w = await zeige<string>(ok => {
      const M: [Modus, string, string][] = [['klein', 'Kleine Runde', '5 Spiele, 10–15 Minuten'], ['krieg', 'Nestkrieg', '9 Spiele, 20–40 Minuten'], ['chaos', 'Federchaos', '12 Spiele, 30–60 Minuten']]
      const E: [keyof typeof extras, string, string][] = [['mission', 'Wandernder Kuckuck', 'Eine Person hat drei Spiele lang einen geheimen Auftrag.'], ['ei', 'Goldenes Ei', 'Zwischen den Spielen taucht manchmal eine Überraschung auf.'], ['fluch', 'Nestfluch', 'Ab und zu gilt ein Spiel lang eine verrückte Zusatzregel.']]
      return [kopf('Eure Partie', () => ok('zurueck')),
      frei ? h('p', { class: 'tafel' }, h('b', {}, 'Freies Spiel: '), wunsch.map(i => R.spiel(i).titel).join(', ')) : h('div', { class: 'modi' }, ...M.map(([m, t, u]) => { const b = knopf('', () => { modus = m; const e = m !== 'klein'; extras = { mission: e, ei: e, fluch: e }; ok('neu') }, 'modus' + (modus === m ? ' an' : ''), { 'aria-pressed': modus === m }); b.append(h('b', {}, t), h('small', {}, u)); return b })),
      h('h3', {}, 'Stimmung'), h('div', { class: 'tabs' }, ...(['Familie', 'Freunde', '18+'] as Stimmung[]).map(s => knopf(s === 'Freunde' ? 'Freundeskreis' : s === '18+' ? 'Party 18+' : s, () => s === '18+' && stimmung !== s ? ok('18') : (stimmung = s, kategorien = [], ok('neu')), stimmung === s ? 'an' : '', { 'aria-pressed': stimmung === s }))),
      h('h3', {}, 'Sonderregeln'), ...E.map(([k, t, u]) => h('label', { class: 'schalter' }, h('input', { type: 'checkbox', id: 'x-' + k, ...(extras[k] ? { checked: true } : {}), onchange: (e: any) => { extras[k] = e.target.checked } }), h('span', {}, h('b', {}, t), h('small', {}, u)))),
      h('details', {}, h('summary', {}, 'Wortkategorien'), h('div', { class: 'chips' }, ...wortKategorien(stimmung).map(k => { const b: HTMLButtonElement = knopf(k, () => { kategorien = kategorien.includes(k) ? kategorien.filter(x => x !== k) : [...kategorien, k]; b.classList.toggle('an', kategorien.includes(k)) }, kategorien.includes(k) ? 'an' : ''); return b })), h('small', {}, 'Ohne Auswahl sind alle dabei.')),
      h('div', { class: 'fuss' }, knopf('Ins Nest', () => ok('los'), 'haupt'))]
    })
    if (w === 'los') return true; if (w === 'zurueck') return false
    if (w === '18' && await waehle('Sind alle volljährig?', ['Ja, alle sind mindestens 18'], 'Party 18+ enthält anzügliche Fragen. Niemand muss antworten, und jede Karte lässt sich ohne Strafe tauschen.', 'Zurück') === 0) { stimmung = '18+'; kategorien = [] }
  }
}

/* ---------- Partie ---------- */
let mission: { wer: number; text: string; ab: number } | null = null
const kopfzeile = (s: Stand, t: string) => { leiste.hidden = false; leiste.replaceChildren(h('span', {}, `Runde ${Math.min(s.runde + 1, s.plan.length)} von ${s.plan.length}`), h('b', {}, t), knopf('II', () => pause('Kurz durchatmen.', true), 'rund', { 'aria-label': 'Pause und Menü' })) }
const aeste = (s: Stand) => { const z = (von: number, bis: number) => h('div', { class: 'ast' }, ...s.spieler.slice(von, bis).map((p, i) => h('div', { class: s.teams ? 'team' + (von + i) % 2 : '' }, vogel(p), h('b', {}, p.name), h('span', { class: 'stand' }, bild(13), String(p.f), p.schutz ? h('i', { class: 'schild', title: 'Geschützt', 'aria-label': 'Geschützt' }, '◆') : '')))); return h('div', { class: 'aeste' }, z(0, s.spieler.length > 6 ? Math.ceil(s.spieler.length / 2) : 6), s.spieler.length > 6 ? z(Math.ceil(s.spieler.length / 2), 12) : '') }

async function buchen(s: Stand, titel: string, text: string, d: R.Deltas, id: string, einsatz: number[] = []): Promise<{ s: Stand; gewertet: boolean }> {
  const umleitung: Record<number, number> = {}
  for (const [k, v] of Object.entries(d)) { const i = +k; if (v < 0 && s.spieler[i].schutz === 'rueckflug' && s.spieler[i].f > 0) { const o = s.spieler.map((_, j) => j).filter(j => j !== i); umleitung[i] = o[await waehle(`Rückflug! ${s.spieler[i].name}, wer verliert stattdessen eine Feder?`, o.map(j => ({ text: s.spieler[j].name, vogel: s.spieler[j] })))] } }
  const neu = R.buche(s, { id, d, einsatz, umleitung }), diff = neu.spieler.map((p, i) => p.f - s.spieler[i].f); let gilt = true
  if (diff.some(x => x < 0)) { sound.spiel('lose'); vibriere(80) } else if (diff.some(x => x > 0)) sound.spiel('tick')
  await zeige<void>(ok => {
    const g = h('div', { class: 'abrechnung' }), u: HTMLButtonElement = knopf('Wertung zurücknehmen', () => { gilt = !gilt; mal(); u.textContent = gilt ? 'Wertung zurücknehmen' : 'Doch werten' }, 'leise')
    const mal = () => g.replaceChildren(...(diff.some(Boolean) ? diff.flatMap((x, i) => x ? [h('div', {}, vogel((gilt ? neu : s).spieler[i]), h('span', {}, h('b', {}, s.spieler[i].name), federn((gilt ? neu : s).spieler[i].f)), h('strong', { class: x > 0 ? 'plus' : 'minus' }, gilt ? (x > 0 ? '+' : '−') + Math.abs(x) : '0'), x < 0 && gilt && bewegt() ? bild(13, 'faellt') : null)] : []) : [h('p', { class: 'text' }, 'Diesmal bleiben alle Federn, wo sie sind.')])); mal()
    return [h('h2', {}, titel), h('p', { class: 'text gross' }, text), g, h('div', { class: 'fuss' }, knopf('Weiter', ok, 'haupt'), diff.some(Boolean) ? u : null)]
  }, 'ergebnis')
  return { s: gilt ? neu : s, gewertet: gilt }
}

const FUND: Record<Fund, [string, string]> = { panzer: ['Panzerfeder', 'Dein nächster Verlust wird um eine Feder kleiner.'], rueckflug: ['Rückflug', 'Deinen nächsten Verlust gibst du an jemand anderen weiter.'], dieb: ['Federdieb', 'Nimm einer Person eine Feder weg.'], regen: ['Federregen', 'Alle bekommen eine Feder.'], faul: ['Faules Ei', 'Du verlierst eine Feder.'], auge: ['Adlerauge', 'Du erfährst heimlich, wer nicht der wandernde Kuckuck ist.'], wechsel: ['Nestwechsel', 'Tausche deinen Federstand mit jemandem.'], geburt: ['Wiedergeburt', 'Ein Nestgeist bekommt zwei Federn.'] }
async function goldenesEi(s: Stand): Promise<Stand> {
  const w = R.finder(s, zufall), f = R.eins(R.moeglicheFunde(s, w, !!mission), zufall), id = `ei-${s.runde}`, p = s.spieler, o = p.map((_, i) => i).filter(i => i !== w); let ziel: number | null = null
  await sag('Ein goldenes Ei!', `${p[w].name} hat es gefunden.`, 'Aufschlagen', 14); sound.spiel('crack'); await sag(FUND[f][0], FUND[f][1], 'Weiter', f === 'faul' ? 10 : 12)
  if (f === 'dieb' || f === 'wechsel') { const c = f === 'dieb' ? o.filter(i => p[i].f > 0) : o; ziel = c[await waehle(f === 'dieb' ? 'Von wem?' : 'Mit wem?', c.map(i => ({ text: `${p[i].name} (${p[i].f})`, vogel: p[i] })))] }
  if (f === 'geburt') ziel = R.eins(p.flatMap((x, i) => x.f === 0 ? [i] : []), zufall)
  if (f === 'faul' && p[w].schutz === 'rueckflug') ziel = o[await waehle('Rückflug! Wer bekommt den Verlust?', o.map(i => ({ text: p[i].name, vogel: p[i] })))]
  if (f === 'auge' && mission) { const u = R.eins(o.filter(i => i !== mission!.wer), zufall); await gibWeiter(p[w]); await geheim({ titel: 'Unschuldig ist', gross: p[u].name }) }
  let n = R.wendeFundAn(s, f, w, ziel, id); n = { ...n, letztesEi: s.runde, spieler: n.spieler.map((x, i) => i === w ? { ...x, funde: x.funde + 1 } : x) }
  await sag('Neuer Stand', [ziel !== null && f === 'dieb' && p[ziel].schutz ? h('p', {}, `${p[ziel].name} war geschützt.`) : '', aeste(n)]); return n
}
const BEOBACHTE = ['Achte darauf, wer heute besonders viele Fragen stellt.', 'Achte darauf, wer andere zu etwas überreden will.', 'Achte darauf, wer auffällig unauffällig wirkt.', 'Achte darauf, wer plötzlich das Thema wechselt.']

export async function partie(s: Stand): Promise<'ende' | 'fertig'> {
  imSpiel = true; mission = null; ort(true); let ausgesetzt = R.imBlock(s.runde, s.plan.length) && !R.bloecke(s.plan.length).includes(s.runde)
  try {
    while (s.runde < s.plan.length) {
      const N = s.plan.length, z = new Stapel(s, zufall)
      if (s.extras.mission && !mission && R.bloecke(N).includes(s.runde)) {
        if (s.plan.slice(s.runde, s.runde + 3).some(i => R.VERDECKT.includes(i))) { await sag('Kuckuck macht Pause', 'In den nächsten drei Spielen gibt es schon geheime Rollen. Der wandernde Kuckuck setzt solange aus.') }
        else {
          kopfzeile(s, 'Geheimer Auftrag'); const wer = R.eins(s.spieler.map((_, i) => i).filter(i => i !== s.letzterKuckuck), zufall), text = String(z.zieh(['mission']).inhalt)
          await sag('Der wandernde Kuckuck', 'Eine Person bekommt einen geheimen Auftrag für die nächsten drei Spiele. Danach stimmt ihr ab, wer es war.', 'Handy herumgeben', 1)
          for (const [i, p] of s.spieler.entries()) { await gibWeiter(p); await geheim(i === wer ? { titel: 'Du bist der wandernde Kuckuck', gross: text, klein: 'Erledige das in den nächsten drei Spielen.' } : { titel: 'Du bist unschuldig', gross: R.eins(BEOBACHTE, zufall) }) }
          mission = { wer, text, ab: s.runde }; s = { ...s, letzterKuckuck: wer }; ausgesetzt = false
        }
      }
      const sp = R.spiel(s.plan[s.runde]); kopfzeile(s, sp.titel)
      let fluch: string | null = null
      if (s.extras.fluch && s.runde >= s.fluchRunde) { const f = R.passendeFlueche(sp.id); if (f.length) fluch = R.eins(f, zufall).text }
      const rolle = ROLLEN[sp.id], wer = R.besetze(s, Math.max(1, rolle), zufall), teams = R.mannschaften(s, zufall).map(t => [...t].sort((a, b) => s.spieler[a].einsaetze - s.spieler[b].einsaetze)) as [number[], number[]]
      const icon = ORTE.find(o => o.bereich === sp.bereich)!.icon
      const los = await zeige<string>(ok => [bild(icon, 'held'), h('h2', {}, sp.titel), h('p', { class: 'text' }, sp.ablauf), rolle > 0 ? h('div', { class: 'reihe besetzung' }, ...wer.map(i => h('span', {}, vogel(s.spieler[i]), h('b', {}, s.spieler[i].name)))) : null,
        h('p', { class: 'tafel' }, h('b', {}, `Etwa ${DAUER(sp.id, s.spieler.length)} Min. `), wertung(sp.wertung)), fluch ? h('p', { class: 'tafel fluch' }, h('b', {}, 'Nestfluch: '), fluch, ' Wer einen Verstoß bemerkt, ruft „Kuckuck!“. Entschieden wird nach dem Spiel.') : null, ausgesetzt ? h('p', { class: 'text' }, 'Der wandernde Kuckuck setzt bis zum nächsten Block aus.') : null, h('div', { class: 'fuss' }, knopf('Los geht’s', () => ok('los'), 'haupt'), knopf('Anderes Spiel', () => ok('tausch'), 'leise'))], 'vorschau')
      const wechsel = () => { const p = [...s.plan]; p[s.runde] = R.tausche(s, zufall); s = { ...s, plan: p } }
      if (los === 'tausch') { wechsel(); continue }
      let e: Ergebnis | null = null, tauschen = false
      while (!e && !tauschen) try { e = await HANDLER[sp.id](new Spielzug({ s, r: zufall, stapel: z, wer, teams })) } catch (x) { if (!(x instanceof Abbruch)) throw x; if (x.grund === 'tausch') tauschen = true; else if (x.grund !== 'karte') throw x }
      if (!e) { wechsel(); continue }
      const b = await buchen(s, 'Abrechnung', e.text, e.d, `spiel-${s.runde}`, e.einsatz)
      s = { ...b.s, spieler: b.s.spieler.map((p, i) => ({ ...p, einsaetze: p.einsaetze + (rolle > 0 && wer.includes(i) || rolle < 0 && teams.some(t => t[0] === i) ? 1 : 0), tricks: p.tricks + (b.gewertet && e!.tricks?.includes(i) ? 1 : 0) })) }
      if (fluch) {
        const bestraft = new Set<number>(); let n = 0
        for (; ;) {
          const w = await waehle('Fluchgericht', [n ? 'Noch ein Verstoß' : 'Es gab einen Verstoß', n ? 'Fertig' : 'Alle waren brav'], fluch); if (w) break
          const leute = s.spieler.map((_, i) => i), o = (x: number[]) => x.map(i => ({ text: s.spieler[i].name, vogel: s.spieler[i] })), tk = leute.filter(i => !bestraft.has(i)), taeter = tk[await waehle('Wer hat dagegen verstoßen?', o(tk))], ak = leute.filter(i => i !== taeter), klaeger = ak[await waehle('Wer hat „Kuckuck!“ gerufen?', o(ak))]
          const u = await urteil('Stimmt der Vorwurf?', 'Die Unbeteiligten entscheiden.', 'Ja, erwischt', 'Nein, falscher Alarm'); n++
          if (u !== null) { const v = u ? taeter : klaeger; if (!bestraft.has(v)) { bestraft.add(v); s = (await buchen(s, 'Fluchstrafe', `${s.spieler[v].name} verliert eine Feder.`, { [v]: -1 }, `fluch-${s.runde}-${v}`)).s } }
          if (bestraft.size >= s.spieler.length) break
        }
        s = { ...s, fluchRunde: R.naechsterFluch(s, zufall) }
      }
      if (mission && s.runde === mission.ab + 2) {
        const m = mission; kopfzeile(s, 'Wer war’s?'); await sag('Drei Spiele sind vorbei', 'Wer hatte den geheimen Auftrag? Stimmt verdeckt ab.', 'Abstimmen', 1)
        const g = new Spielzug({ s, r: zufall, stapel: z, wer, teams }), v = await g.personenwahl('Wer ist der wandernde Kuckuck?'), auf = await enttarnen(g, v.sieger, [m.wer])
        const erf = auf ? false : await urteil('Auftrag erfüllt?', [h('strong', {}, m.text), h('p', {}, `Alle außer ${s.spieler[m.wer].name} entscheiden.`)]), d = auf ? -2 : erf ? 2 : 0
        const q = await buchen(s, 'Der Auftrag', `„${m.text}“. ${auf ? 'Aufgeflogen!' : erf ? 'Heimlich erledigt!' : 'Unentdeckt, aber nicht bestätigt.'}`, { [m.wer]: d }, `mission-${m.ab}`); s = q.s
        if (d > 0 && q.gewertet) s = { ...s, spieler: s.spieler.map((p, i) => i === m.wer ? { ...p, tricks: p.tricks + 1 } : p) }; mission = null
      }
      if (R.eiFaellig(s, zufall)) { kopfzeile(s, 'Goldenes Ei'); s = await goldenesEi(s) }
      s = { ...s, runde: s.runde + 1 }; if (!R.imBlock(s.runde, N) || R.bloecke(N).includes(s.runde)) ausgesetzt = false
      sichereStand(s.runde < N ? s : null)
      if (s.runde < N) { kopfzeile(s, 'Hauptnest'); await sag('Im Nest', aeste(s), 'Nächstes Spiel') }
    }
  } catch (x) { if (x instanceof Abbruch) return 'ende'; throw x } finally { imSpiel = false; mission = null; leiste.hidden = true }
  return finale(s)
}
async function finale(s: Stand): Promise<'ende' | 'fertig'> {
  const e = R.sieger(s), namen = e.wer.map(i => s.spieler[i].name).join(', '), text = e.team === null ? `${namen} ${e.wer.length > 1 ? 'gewinnen' : 'gewinnt'}!` : e.team === 2 ? 'Beide Teams gewinnen!' : `Team ${e.team + 1} gewinnt!`
  const vorher = profil.partien; profil.partien++; profil.ergebnisse.unshift({ tag: new Date().toLocaleDateString('de-DE'), text: `${text} (${s.spieler.length} Spieler, ${s.plan.length} Spiele)` }); profil.ergebnisse.splice(20); sichern(); sichereStand(null)
  sound.leiser(3200); setTimeout(() => sound.spiel('win'), 350); const neu = HUETE.find(t => t.ab > vorher && t.ab <= profil.partien), tricks = s.spieler.filter(p => p.tricks)
  const w = await zeige<string>(ok => [bewegt() ? h('div', { class: 'regen', 'aria-hidden': 'true' }, ...Array.from({ length: 18 }, (_, i) => h('img', { src: './bilder/13.webp', alt: '', style: `left:${(i * 37) % 96}%;animation-delay:${[650, 1000, 1350][i % 3]}ms` }))) : null, h('h1', {}, text), h('div', { class: 'sieg' }, bild(14, 'gold'), bild(7, 'nestbild')), e.team !== null ? h('p', { class: 'text' }, `Durchschnitt: ${e.schnitt.map(x => x.toFixed(2).replace('.', ',')).join(' zu ')} Federn`) : null, aeste(s),
    tricks.length ? h('p', { class: 'text' }, 'Erfolgreiche Täuschungen: ' + tricks.map(p => `${p.name} ${p.tricks}`).join(', ')) : null, neu ? h('p', { class: 'tafel' }, h('b', {}, 'Neu in der Federkammer: '), neu.name) : null, h('div', { class: 'fuss' }, knopf('Revanche', () => ok('revanche'), 'haupt'), knopf('Zurück in den Wald', () => ok('fertig'), 'leise'))], 'finale')
  if (w === 'revanche') { const frei = s.modus === 'frei' ? s.plan : undefined; return partie(R.neuerStand({ ...s, namen: s.spieler.map(({ name, vogel, hut }) => ({ name, vogel, hut })), plan: frei }, zufall)) } return 'fertig'
}

/* ---------- Werkstatt, Ergebnisse, Federkammer ---------- */
const TYPEN: [string, string, string][] = [['wort', 'Begriff', 'Regenbogenbrücke'], ['kategorie', 'Kategorie', 'Dinge in Omas Küche'], ['wahl', 'Wer würde am ehesten …', '… im Zoo wohnen?'], ['wahrheit', 'Wahrheit', 'Was war dein bester Urlaub?'], ['pflicht', 'Pflicht', 'Singe wie ein Roboter.'], ['nie', 'Ich hab noch nie', 'Ich habe noch nie …'], ['eher', 'Würdest du eher', 'Nur Suppe / Nur Brot'], ['quiz', 'Quizfrage', 'Frage? = Richtig / Falsch / Falsch'], ['tabu', 'Sperrwörter', 'Wort: eins, zwei, drei, vier, fünf']]
const alsText = (k: Karte) => typeof k.inhalt === 'string' ? k.inhalt : Array.isArray(k.inhalt) ? k.inhalt.join(' / ') : k.inhalt.frage ?? k.inhalt.wort
const gueltig = (typ: string, i: any): boolean => { const t = (x: any) => typeof x === 'string' && x.length > 0 && x.length <= 200; return typ === 'eher' ? Array.isArray(i) && i.length === 2 && i.every(t) : typ === 'quiz' ? t(i?.frage) && Array.isArray(i.optionen) && i.optionen.length === 3 && i.optionen.every(t) && i.optionen.includes(i.loesung) : typ === 'tabu' ? t(i?.wort) && Array.isArray(i.verboten) && i.verboten.length === 5 && i.verboten.every(t) : t(i) }
async function werkstatt() {
  let typ = 'wort', stufe = 'Familie', meldung = ''
  for (; ;) {
    const w = await zeige<string>(ok => {
      const T = TYPEN.find(t => t[0] === typ)!, f = h('input', { type: 'text', id: 'karte', maxlength: 200, placeholder: T[2], 'aria-label': 'Text der Karte' }), a = h('select', { id: 'typ', 'aria-label': 'Art', onchange: (e: any) => { typ = e.target.value; meldung = ''; ok('neu') } }, ...TYPEN.map(t => h('option', { value: t[0], ...(t[0] === typ ? { selected: true } : {}) }, t[1]))), s = h('select', { id: 'stufe', 'aria-label': 'Stimmung', onchange: (e: any) => { stufe = e.target.value } }, ...['Familie', 'Freunde', '18+'].map(x => h('option', { value: x, ...(x === stufe ? { selected: true } : {}) }, x)))
      const dazu = () => { const i = lesen(typ, f.value.trim()); if (!i || !gueltig(typ, i)) meldung = `Bitte im Format: ${T[2]}`; else { profil.eigene.push({ id: 'e-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), typ, kategorie: 'Eigene', stufe, inhalt: i, eigen: true }); sichern(); meldung = 'Gespeichert.' } ok('neu') }
      return [kopf('Baumwerkstatt', () => ok('zurueck')), h('p', { class: 'text' }, `${KARTEN.length} Karten sind dabei. Eigene Karten mischen sich im Spiel dazu und bleiben nur auf diesem Gerät.`), h('div', { class: 'reihe' }, a, s), f, knopf('Karte speichern', dazu, 'haupt'), h('p', { class: 'warnung', role: 'status' }, meldung),
      h('div', { class: 'eigene' }, ...profil.eigene.map((k, i) => h('div', {}, h('span', {}, h('b', {}, TYPEN.find(t => t[0] === k.typ)?.[1] ?? k.typ), alsText(k)), knopf('✕', () => { profil.eigene.splice(i, 1); sichern(); ok('neu') }, 'rund', { 'aria-label': 'Karte löschen' })))),
      profil.sets.length ? h('h3', {}, 'Eure Spielsets') : null, ...profil.sets.map((x, i) => h('div', { class: 'eigene' }, h('div', {}, h('span', {}, h('b', {}, x.name), x.ids.map(n => R.spiel(n).titel).join(', ')), knopf('Los', () => { wunsch = [...x.ids]; ok('set') }), knopf('✕', () => { profil.sets.splice(i, 1); sichern(); ok('neu') }, 'rund', { 'aria-label': 'Set löschen' })))),
      h('div', { class: 'reihe' }, knopf('Sichern und einlesen', () => ok('daten'), 'leise'), profil.eigene.length ? knopf('Alle löschen', () => ok('leeren'), 'leise') : null)]
    })
    if (w === 'zurueck') return false; if (w === 'set') return true
    if (w === 'leeren' && await waehle('Alle eigenen Karten löschen?', ['Ja, löschen'], `${profil.eigene.length} Karten verschwinden endgültig.`, 'Behalten') === 0) { profil.eigene = []; sichern() }
    if (w === 'daten') await zeige<void>(ok => {
      const f = h('textarea', { id: 'daten', rows: 8, 'aria-label': 'Kartendaten' }), m = h('p', { class: 'warnung', role: 'status' }); f.value = JSON.stringify(profil.eigene.map(({ typ, stufe, inhalt }) => ({ typ, stufe, inhalt })))
      return [kopf('Karten sichern', ok), h('p', { class: 'text' }, 'Kopiere den Text zum Sichern oder füge gesicherten Text ein.'), f, h('div', { class: 'reihe' }, knopf('Kopieren', () => { navigator.clipboard.writeText(f.value).then(() => { m.textContent = 'Kopiert.' }, () => { f.select(); m.textContent = 'Text ist markiert, bitte selbst kopieren.' }) }), knopf('Einlesen', () => {
        try { const d = JSON.parse(f.value); if (!Array.isArray(d) || d.length > 2000) throw 0; let n = 0; const da = new Set(profil.eigene.map(k => k.typ + JSON.stringify(k.inhalt))); for (const k of d) { if (!TYPEN.some(t => t[0] === k?.typ) || !['Familie', 'Freunde', '18+'].includes(k.stufe) || !gueltig(k.typ, k.inhalt)) continue; const s = k.typ + JSON.stringify(k.inhalt); if (da.has(s)) continue; da.add(s); profil.eigene.push({ id: 'e-' + Date.now().toString(36) + '-' + n++, typ: k.typ, kategorie: 'Eigene', stufe: k.stufe, inhalt: k.inhalt, eigen: true }) } sichern(); m.textContent = `${n} neue Karten übernommen.` } catch { m.textContent = 'Das ist kein gültiger Kartentext.' }
      }, 'haupt')), m]
    })
  }
}
const ergebnisse = () => zeige<boolean>(ok => [kopf('Goldener Baum', () => ok(false)), bild(36, 'held'), h('p', { class: 'text' }, 'Im Teamturnier spielen zwei feste Teams gegeneinander. Es zählt der Durchschnitt der Federn.'), knopf('Teamturnier starten', () => { teams = true; wunsch = []; ok(true) }, 'haupt'), h('h3', {}, 'Letzte Partien'), profil.ergebnisse.length ? h('ul', { class: 'antworten' }, ...profil.ergebnisse.map(e => h('li', {}, h('span', {}, h('b', {}, e.tag), e.text)))) : h('p', { class: 'text' }, 'Noch keine Partie beendet. Der erste Sieg wartet.')])
const kammer = () => zeige<void>(ok => [kopf('Federkammer', ok), h('p', { class: 'text' }, `${profil.partien} ${profil.partien === 1 ? 'Partie' : 'Partien'} beendet. Hüte gelten für alle auf diesem Gerät, auswählen könnt ihr sie in der Spielerliste.`), h('div', { class: 'raster' }, ...HUETE.slice(1).map(t => h('div', { class: 'figur' + (profil.partien < t.ab ? ' zu' : '') }, bild(t.id), h('b', {}, t.name), h('small', {}, profil.partien < t.ab ? `nach ${t.ab} ${t.ab === 1 ? 'Partie' : 'Partien'}` : 'freigespielt')))), h('h3', {}, 'Alle Vögel'), h('div', { class: 'raster' }, ...Object.entries(VOEGEL).map(([v, t]) => h('div', { class: 'figur' }, bild(v), h('b', {}, t))))])

/* ---------- Ablauf ---------- */
async function start() {
  if (!await spielerliste() || !await einstellungen()) return
  const n = profil.namen.length, frei = wunsch.filter(i => R.spiel(i).min <= n), weg = [...new Set(wunsch.filter(i => R.spiel(i).min > n))]
  if (weg.length) { await sag('Zu wenige Vögel', `Für ${weg.map(i => `${R.spiel(i).titel} (ab ${R.spiel(i).min})`).join(', ')} seid ihr zu wenige. ${frei.length ? 'Der Rest wird gespielt.' : 'Wählt bitte andere Spiele.'}`); if (!frei.length) { wunsch = []; return } }
  const s = R.neuerStand({ modus: wunsch.length ? 'frei' : modus, stimmung, extras: { ...extras }, kategorien: [...kategorien], teams, namen: profil.namen.map(x => ({ ...x, name: rufname(x) })), plan: wunsch.length ? frei : undefined }, zufall)
  wunsch = []; await partie(s)
}
async function haupt() {
  for (; ;) {
    const w = await wald()
    if (w === 'start') { wunsch = []; await start() }
    if (w === 'weiter') { const s = ladeStand(); if (s) { ort(true); await sag('Willkommen zurück', [h('p', {}, `Weiter mit Runde ${s.runde + 1} von ${s.plan.length}. Eine unterbrochene Runde beginnt neu.`), aeste(s)], 'Weiter'); await partie(s) } }
    if (w === 'ton') await zeige<void>(ok => [kopf('Ton und Vibration', ok), regler(), h('p', { class: 'text' }, 'Alle Spiele funktionieren auch stumm.')])
    if (w === 'karte') for (; ;) {
      const i = await karte(); if (i < 0) break; let los = false
      if (i === 0) { wunsch = []; los = true } else if (i === 7) los = await ergebnisse(); else if (i === 8) await kammer(); else if (i === 9) los = await werkstatt(); else { los = await bereich(i); if (los) extras = { mission: false, ei: false, fluch: false } }
      if (los) { await start(); break }
    }
  }
}
if (import.meta.env.DEV) console.info('Karten je Deck', deckZahlen(), alleKarten().length)
Object.assign(globalThis, { __partie: samen === undefined ? undefined : { partie, R, profil } })
if (import.meta.env.PROD && 'serviceWorker' in navigator) try { navigator.serviceWorker.register('./sw.js').catch(() => { }) } catch { /* eingebettete Ansicht ohne Offline-Speicher */ }
void haupt()
