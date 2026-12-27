import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import './style.css'
import { HUETE, VOEGEL } from './birds'
import { uhr } from './clock'
import { alleKarten, deckZahlen, KARTEN, lesen, Stapel, wortKategorien } from './decks'
import { DAUER, HANDLER, ROLLEN, Spielzug, enttarnen, type Ergebnis } from './games'
import { motiv } from './motiv'
import * as R from './rules'
import type { Fund, Modus, Stand, Stimmung } from './rules'
import { sound, vibriere } from './sound'
import { ladeStand, profil, sichereStand, sichern, type Karte } from './store'
import { BEREICHE, TEXTE } from './texte'
import { abbrechen, Abbruch, bewegt, bild, buehne, darfQuer, federn, geheim, gibWeiter, h, knopf, passe, sag, urteil, vogel, waehle, zeige } from './ui'

const samen = (globalThis as any).__samen as number | undefined
const zufall: R.Rng = samen === undefined ? () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 : R.seeded(samen)
const app = document.getElementById('app')!, leiste = h('header', { id: 'leiste', hidden: true }), decke = h('div', { id: 'pause', hidden: true, role: 'dialog', 'aria-modal': 'true' })
app.append(leiste, buehne, decke)
const ort = (nest: boolean) => { document.body.classList.toggle('nest', nest) }

/* ---------- Pause ---------- */
let imSpiel = false, einzeln = false, geparkt: Node[] | null = null, nachDrehen: (() => void) | null = null
function pause(grund: string, menue = false) {
  if (geparkt) return
  dispatchEvent(new Event('verbergen')); uhr.pause(); sound.pause(); geparkt = [...buehne.childNodes]; buehne.replaceChildren()
  const weg = (g?: string) => { decke.hidden = true; nachDrehen = null; const k = geparkt!; geparkt = null; uhr.weiter(); sound.weiter(); if (g) abbrechen(g); else buehne.replaceChildren(...k) }
  decke.replaceChildren(h('div', {}, bild(5, 'held'), h('h2', {}, 'Pause'), h('p', {}, grund), knopf('Weiterspielen', () => weg(), 'haupt'),
    ...(imSpiel && menue ? [knopf('Andere Karte, ohne Strafe', () => weg('karte')), einzeln ? null : knopf('Anderes Spiel, ohne Wertung', () => weg('tausch')), knopf(einzeln ? 'Zurück zur Spielauswahl' : 'Partie verlassen', () => weg('ende'), 'leise')] : []), regler())); decke.hidden = false; return weg
}
document.addEventListener('visibilitychange', () => { if (document.hidden && (imSpiel || document.body.classList.contains('nest'))) pause('Alles Geheime ist verdeckt. Weiter geht es erst, wenn ihr tippt.', imSpiel); else if (document.hidden) sound.pause(); else if (!geparkt) sound.weiter() })
const quer = matchMedia('(orientation:landscape) and (max-height:480px)'); // Nur die Stirnspiele stehen quer. Sonst wartet das Spiel, bis das Handy wieder hochkant ist, und läuft dann von selbst weiter.
const hochkant = () => { if (!quer.matches) nachDrehen?.(); else if (!darfQuer()) nachDrehen = pause('Bitte dreht das Handy wieder hochkant. Dann geht es von selbst weiter.', imSpiel) ?? nachDrehen }
quer.addEventListener('change', hochkant); addEventListener('wiederhoch', () => { if (quer.matches) hochkant() })
/** Hält den Bildschirm während einer Partie an, sonst wird er an der Stirn nach kurzer Zeit dunkel. Ältere iPhones können das in der Home-Bildschirm-App nicht. */
let wach: WakeLockSentinel | null = null
async function wachhalten(an: boolean) { try { if (!an) { await wach?.release(); wach = null } else if (!document.hidden && (!wach || wach.released)) wach = await navigator.wakeLock.request('screen') } catch { wach = null } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && imSpiel) void wachhalten(true) })
function regler() {
  const r = (t: string, k: 'musik' | 'effekte') => h('label', {}, h('span', {}, t), h('input', { type: 'range', id: 'r-' + k, min: 0, max: 1, step: .05, value: profil[k], oninput: (e: any) => { profil[k] = +e.target.value; sound.regeln(); sichern() } }))
  return h('div', { class: 'regler' }, r('Musik', 'musik'), r('Effekte', 'effekte'), h('label', {}, h('span', {}, 'Vibration'), h('input', { type: 'checkbox', id: 'r-vib', ...(profil.vibration ? { checked: true } : {}), onchange: (e: any) => { profil.vibration = e.target.checked; sichern() } })))
}
const kopf = (titel: string, zurueck: () => void) => h('div', { class: 'kopf' }, knopf('‹', zurueck, 'rund', { 'aria-label': 'Zurück' }), h('h1', {}, titel))

/* ---------- Wald und Karte ---------- */
let wunsch: number[] = []
const wald = () => { ort(false); return zeige<string>((ok, l) => {
  const k = h('div', { class: 'guck' }, bild(1)); let t0 = uhr.jetzt() - 6500, ruf = -1e9
  if (bewegt()) l.immer(() => { const t = uhr.jetzt(); if (t - t0 > 7500) { t0 = t; k.classList.add('hoch'); if (t - ruf > 30000) { ruf = t; sound.spiel('cuckoo') } } else if (t - t0 > 1170) k.classList.remove('hoch') }, 100); else k.classList.add('hoch')
  return [h('h1', { class: 'logo' }, 'Kuckuck!'), h('p', { class: 'unter' }, 'Ein Handy, ein Nest, ein Betrüger.'),
  h('div', { class: 'szene', onclick: () => ok('spiele') }, h('span', { class: 'v1' }, bild(5)), h('span', { class: 'v2' }, bild(4)), h('span', { class: 'v3' }, bild(3)), h('span', { class: 'v4' }, bild(6)), k, bild(7, 'nestbild')),
  h('div', { class: 'fuss' }, knopf('Alle Spiele', () => ok('spiele'), 'haupt'), ladeStand() ? knopf('Weiterspielen', () => ok('weiter')) : null, knopf('Partie starten', () => ok('start')))]
}, 'wald') }
let filter = '', rolle = 0
const minuten = (id: number) => `${DAUER(id, profil.namen.length)} Min.`
const REIHUM = [2, 11, 13, 19, 25, 29, 43]
const besetzung = (id: number) => { const n = ROLLEN[id]; return n < 0 ? 'Zwei Teams' : n === 2 ? 'Zwei sind dran' : n === 1 && !REIHUM.includes(id) ? 'Eine Person ist dran' : 'Alle machen mit' }
/** Vor dem ersten Eintragen stehen nur Platzhalter in der Liste. Dann nichts als „zu wenige“ markieren. */
const bekannt = () => vorgestellt || profil.namen.some(x => x.name.trim())
const vogelreihe = (n: number) => h('span', { class: 'vogelreihe' }, ...profil.namen.slice(0, n).map(x => vogel(x)))
async function uebersicht(): Promise<string> {
  ort(false)
  const p = zeige<string>(ok => {
    const n = profil.namen.length, weg = (w: string) => { rolle = buehne.scrollTop; ok(w) }
    const kachel = (s: R.Spiel) => {
      const dabei = wunsch.includes(s.id), wenig = bekannt() && s.min > n, b = knopf('', () => weg('s' + s.id), 'kachel' + (wenig ? ' wenig' : ''), { 'data-b': s.bereich, 'data-id': s.id })
      b.append(motiv(s.id), h('span', { class: 'kt' }, h('b', {}, s.titel), h('small', {}, TEXTE[s.id].k), h('span', { class: 'fakten' }, h('i', {}, `ab ${s.min}`), h('i', {}, minuten(s.id)), dabei ? h('i', { class: 'dabei' }, '✓ gemerkt') : null))); return b
    }
    const liste = h('div', { class: 'regal' }), chips = h('nav', { class: 'filter', 'aria-label': 'Spiele filtern' })
    const mal = () => {
      liste.replaceChildren(...BEREICHE.filter(b => !filter || b.id === filter).map(b => h('section', {}, h('div', { class: 'regalkopf' }, bild(b.icon), h('div', {}, h('h2', {}, b.name), h('small', {}, b.zeile))), h('div', { class: 'kacheln' }, ...R.SPIELE.filter(s => s.bereich === b.id).map(kachel)))))
      chips.replaceChildren(...[{ id: '', name: 'Alle' }, ...BEREICHE].map(b => knopf(b.name, () => { filter = b.id; mal(); const y = chips.offsetTop; if (buehne.scrollTop > y) buehne.scrollTop = y; chips.querySelector('.an')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, b.id === filter ? 'an' : '', { 'aria-pressed': b.id === filter })))
    }; mal()
    const leute = knopf('', () => weg('leute'), 'leise leuteknopf', { 'aria-label': bekannt() ? `${n} Personen, Mitspieler ändern` : 'Mitspieler eintragen' }); leute.append(vogelreihe(3), h('b', {}, bekannt() ? String(n) : '+'))
    const misch = knopf('', () => weg('start'), 'mischkarte'); misch.append(h('span', { class: 'mischbild' }, bild(4), bild(3), bild(7)), h('span', {}, h('b', {}, 'Bunte Partie'), h('small', {}, 'Ihr spielt, wir mischen: 5, 9 oder 12 Spiele am Stück mit Federn und Sieger.')))
    const mehr = (nr: number, t: string, u: string, w: string) => { const b = knopf('', () => weg(w), 'mehr'); b.append(bild(nr), h('span', {}, h('b', {}, t), h('small', {}, u))); return b }
    return [h('div', { class: 'dach' }, knopf('‹', () => ok('zurueck'), 'rund leise', { 'aria-label': 'Zurück zum Start' }), h('h1', {}, 'Kuckuck!'), leute, knopf('♪', () => weg('ton'), 'rund leise', { 'aria-label': 'Ton und Vibration' })),
    misch, ladeStand() ? knopf('Angefangene Partie weiterspielen', () => weg('weiter'), 'voll') : null, chips, liste,
    h('section', { class: 'extras' }, h('h2', {}, 'Mehr'), mehr(38, 'Baumwerkstatt', 'Eigene Karten und Spielsets', 'werkstatt'), mehr(36, 'Goldener Baum', 'Teamturnier und Ergebnisse', 'pokal'), mehr(37, 'Federkammer', 'Vögel und freigespielte Hüte', 'kammer')),
    wunsch.length ? h('div', { class: 'fuss korb' }, knopf(wunsch.length === 1 ? '1 Spiel starten' : `${wunsch.length} Spiele starten`, () => ok('mix'), 'haupt', { 'aria-label': `${wunsch.length} gemerkte Spiele als Partie starten` }), knopf('Set', () => weg('set'), 'leise', { 'aria-label': 'Als Set speichern' }), knopf('✕', () => weg('leeren'), 'leise', { 'aria-label': 'Gemerkte Spiele leeren' })) : null]
  }, 'uebersicht')
  buehne.scrollTop = rolle; return p
}
/** Drei nummerierte Schritte, auf der Spielseite und vor jeder Runde. */
const schritte = (id: number) => h('ol', { class: 'schritte' }, ...TEXTE[id].s.map(t => h('li', {}, t)))
const STIMMUNGEN: [Stimmung, string][] = [['Familie', 'Familie'], ['Freunde', 'Freunde'], ['18+', '18+']]
const wortwahl = () => h('details', {}, h('summary', {}, 'Wortkategorien'), h('div', { class: 'chips' }, ...wortKategorien(stimmung).map(k => { const b: HTMLButtonElement = knopf(k, () => { kategorien = kategorien.includes(k) ? kategorien.filter(x => x !== k) : [...kategorien, k]; b.classList.toggle('an', kategorien.includes(k)) }, kategorien.includes(k) ? 'an' : ''); return b })), h('small', {}, 'Ohne Auswahl sind alle dabei.'))
const MIT_WORT = [1, 4, 10, 17, 28, 34, 43]
async function volljaehrig() { if (await waehle('Sind alle volljährig?', ['Ja, alle sind mindestens 18'], 'Party 18+ enthält anzügliche Fragen. Niemand muss antworten, und jede Karte lässt sich ohne Strafe tauschen.', 'Zurück') === 0) { stimmung = '18+'; kategorien = [] } }
async function spielseite(id: number) {
  const s = R.spiel(id), T = TEXTE[id]
  for (; ;) {
    ort(false); const n = profil.namen.length, fehlt = bekannt() ? s.min - n : 0, dabei = wunsch.includes(id)
    const w = await zeige<string>(ok => {
      const leute = knopf('', () => ok('leute'), 'leise rundeknopf', { 'aria-label': `${n} Personen, Mitspieler ändern` }); leute.append(vogelreihe(12), h('span', {}, h('b', {}, bekannt() ? `Ihr seid ${n}` : 'Wer spielt mit?'), h('small', {}, bekannt() ? profil.namen.map(rufname).join(', ') : 'Namen und Vögel eintragen')), h('i', {}, bekannt() ? 'Ändern' : 'Los'))
      return [h('div', { class: 'buehnenbild', 'data-b': s.bereich }, knopf('‹', () => ok('zurueck'), 'rund leise', { 'aria-label': 'Zurück zur Übersicht' }), motiv(id, 'gross')),
      h('div', { class: 'blatt' }, h('h1', {}, s.titel), h('p', { class: 'kurz' }, T.k), h('div', { class: 'fakten' }, h('i', {}, `ab ${s.min} Personen`), h('i', {}, `etwa ${minuten(id)}`), h('i', {}, besetzung(id)), id === 26 || id === 27 ? h('i', {}, 'Handy quer') : null),
        h('p', {}, T.t), h('h2', { class: 'klein' }, 'So geht’s'), schritte(id), h('div', { class: 'tafel' }, h('p', {}, h('b', {}, 'Zum Beispiel: '), s.beispiel), h('p', {}, h('b', {}, 'Federn (Punkte): '), T.f)),
        leute, h('div', { class: 'tabs', role: 'group', 'aria-label': 'Stimmung' }, ...STIMMUNGEN.map(([k, t]) => knopf(t, () => k === '18+' && stimmung !== k ? ok('18') : (stimmung = k, kategorien = [], ok('neu')), stimmung === k ? 'an' : '', { 'aria-pressed': stimmung === k }))), MIT_WORT.includes(id) ? wortwahl() : null),
      h('div', { class: 'fuss' }, fehlt > 0 ? knopf(`Noch ${fehlt} ${fehlt === 1 ? 'Person' : 'Personen'} hinzufügen`, () => ok('leute'), 'haupt') : knopf('Jetzt spielen', () => ok('los'), 'haupt'), knopf(dabei ? '✓ Gemerkt, wieder entfernen' : 'Für eigene Partie merken', () => ok('merken'), 'leise'))]
    }, 'spielseite')
    if (w === 'zurueck') return
    if (w === 'merken') { if (dabei) wunsch = wunsch.filter(x => x !== id); else wunsch.push(id); if (!dabei) return }
    if (w === 'leute') await spielerliste(true)
    if (w === '18') await volljaehrig()
    if (w === 'los') {
      if (!bekannt() && !await spielerliste(true) || profil.namen.length < s.min) continue
      await partie({ ...R.neuerStand({ modus: 'frei', stimmung, extras: { mission: false, ei: false, fluch: false }, kategorien: [...kategorien], teams: false, namen: profil.namen.map(x => ({ ...x, name: rufname(x) })), plan: [id] }, zufall), solo: true }); return
    }
  }
}
async function setSpeichern() { const n = await zeige<string>(ok => { const f = h('input', { type: 'text', id: 'setname', maxlength: 24, value: `Set ${profil.sets.length + 1}`, 'aria-label': 'Name' }); return [h('h2', {}, 'Wie heißt das Set?'), f, h('div', { class: 'fuss' }, knopf('Speichern', () => ok(f.value.trim()), 'haupt'), knopf('Zurück', () => ok(''), 'leise'))] }); if (n) { profil.sets.push({ name: n, ids: [...wunsch] }); sichern(); await sag('Gespeichert', `„${n}“ liegt jetzt in der Baumwerkstatt.`) } }

/* ---------- Spielerliste und Einstellungen ---------- */
if (profil.namen.length < 3) profil.namen = [3, 5, 4].map(v => ({ name: '', vogel: v, hut: 0 }))
let vorgestellt = false
let teams = false, modus: Modus = 'krieg', stimmung: Stimmung = 'Familie', kategorien: string[] = [], extras = { mission: true, ei: true, fluch: true }
const rufname = (n: { name: string; vogel: number }) => n.name.trim() || VOEGEL[n.vogel]
async function spielerliste(nurLeute = false): Promise<boolean> {
  ort(false)
  for (; ;) {
    const n = profil.namen, w = await zeige<string>(ok => {
      const warn = h('p', { class: 'warnung', role: 'alert' }), weiter = knopf(nurLeute ? 'Fertig' : 'Weiter', () => { const r = n.map(x => rufname(x).toLowerCase()), d = r.find((x, i) => r.indexOf(x) !== i); if (d) warn.textContent = `„${rufname(n[r.lastIndexOf(d)])}“ gibt es zweimal. Bitte ändert einen Namen.`; else { sichern(); ok('los') } }, 'haupt')
      return [kopf('Wer spielt mit?', () => ok('zurueck')), h('p', { class: 'text' }, 'Reihenfolge wie im Sitzkreis. Tippt auf einen Vogel, um ihn zu wechseln.'),
      h('div', { class: 'leute' }, ...n.map((x, i) => { const v = knopf('', () => ok('v' + i), 'figur', { 'aria-label': `Vogel von ${rufname(x)} ändern` }); v.append(vogel(x)); return h('div', { class: teams && !nurLeute ? 'team' + i % 2 : '' }, v, h('input', { type: 'text', id: 'name' + i, maxlength: 14, placeholder: VOEGEL[x.vogel], value: x.name, autocomplete: 'off', 'aria-label': `Name ${i + 1}`, oninput: (e: any) => { x.name = e.target.value } }), i ? knopf('↑', () => { [n[i - 1], n[i]] = [n[i], n[i - 1]]; ok('neu') }, 'rund', { 'aria-label': 'Nach oben' }) : null, n.length > 3 ? knopf('✕', () => { n.splice(i, 1); ok('neu') }, 'rund', { 'aria-label': `${rufname(x)} entfernen` }) : null) })),
      n.length < 12 ? knopf('Person hinzufügen', () => { const f = Object.keys(VOEGEL).map(Number).find(v => !n.some(x => x.vogel === v))!; n.push({ name: '', vogel: f, hut: 0 }); ok('neu') }, 'leise') : null,
      nurLeute ? null : h('label', { class: 'schalter' }, h('input', { type: 'checkbox', id: 'teams', ...(teams ? { checked: true } : {}), onchange: (e: any) => { teams = e.target.checked; ok('neu') } }), h('span', {}, h('b', {}, 'Zwei feste Teams'), h('small', {}, 'Abwechselnd im Sitzkreis, der Federdurchschnitt zählt.'))), warn, h('div', { class: 'fuss' }, weiter)]
    })
    sichern(); if (w === 'los') return vorgestellt = true; if (w === 'zurueck') return false; if (w[0] === 'v') await figur(+w.slice(1))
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
      wortwahl(),
      h('div', { class: 'fuss' }, knopf('Ins Nest', () => ok('los'), 'haupt'))]
    })
    if (w === 'los') return true; if (w === 'zurueck') return false
    if (w === '18') await volljaehrig()
  }
}

/* ---------- Partie ---------- */
let mission: { wer: number; text: string; ab: number } | null = null
const kopfzeile = (s: Stand, t: string) => { leiste.hidden = false; leiste.replaceChildren(h('span', {}, s.solo ? `Runde ${s.runde + 1}` : `Runde ${Math.min(s.runde + 1, s.plan.length)} von ${s.plan.length}`), h('b', {}, t), knopf('II', () => pause('Kurz durchatmen.', true), 'rund', { 'aria-label': 'Pause und Menü' })) }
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
  imSpiel = true; void wachhalten(true); einzeln = !!s.solo; mission = null; ort(true); let ausgesetzt = R.imBlock(s.runde, s.plan.length) && !R.bloecke(s.plan.length).includes(s.runde)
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
      const los = s.solo ? 'los' : await zeige<string>(ok => [motiv(sp.id, 'mittel'), h('h2', {}, sp.titel), h('p', { class: 'kurz' }, TEXTE[sp.id].k), schritte(sp.id), rolle > 0 ? h('div', { class: 'reihe besetzung' }, ...wer.map(i => h('span', {}, vogel(s.spieler[i]), h('b', {}, s.spieler[i].name)))) : null,
        h('p', { class: 'tafel' }, h('b', {}, `Etwa ${DAUER(sp.id, s.spieler.length)} Min. `), 'Federn: ' + TEXTE[sp.id].f), fluch ? h('p', { class: 'tafel fluch' }, h('b', {}, 'Nestfluch: '), fluch, ' Wer einen Verstoß bemerkt, ruft „Kuckuck!“. Entschieden wird nach dem Spiel.') : null, ausgesetzt ? h('p', { class: 'text' }, 'Der wandernde Kuckuck setzt bis zum nächsten Block aus.') : null, h('div', { class: 'fuss' }, knopf('Los geht’s', () => ok('los'), 'haupt'), knopf('Anderes Spiel', () => ok('tausch'), 'leise'))], 'vorschau')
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
      if (!s.solo) sichereStand(s.runde < N ? s : null)
      if (s.runde < N) { kopfzeile(s, 'Hauptnest'); await sag('Im Nest', aeste(s), 'Nächstes Spiel') }
    }
  } catch (x) { if (x instanceof Abbruch) return 'ende'; throw x } finally { imSpiel = false; void wachhalten(false); einzeln = false; mission = null; leiste.hidden = true }
  return s.solo ? nochmal(s) : finale(s)
}
/** Nach einem einzeln gewählten Spiel: gleich noch eine Runde mit denselben Federn oder zurück zur Auswahl. */
async function nochmal(s: Stand): Promise<'ende' | 'fertig'> {
  const f = Math.max(...s.spieler.map(p => p.f)), vorn = s.spieler.filter(p => p.f === f), text = vorn.length === s.spieler.length ? 'Noch eine Runde?' : `${vorn.map(p => p.name).join(' und ')} ${vorn.length > 1 ? 'liegen' : 'liegt'} vorn`
  const w = await zeige<string>(ok => [h('h1', {}, text), motiv(s.plan[0], 'mittel'), aeste(s), h('div', { class: 'fuss' }, knopf('Noch mal', () => ok('mal'), 'haupt'), knopf('Anderes Spiel', () => ok('fertig')))], 'finale')
  if (w === 'mal') return partie({ ...s, plan: [...s.plan, s.plan[0]] })
  profil.partien++; profil.ergebnisse.unshift({ tag: new Date().toLocaleDateString('de-DE'), text: `${R.spiel(s.plan[0]).titel}, ${s.runde} ${s.runde === 1 ? 'Runde' : 'Runden'}: ${vorn.length === s.spieler.length ? 'unentschieden' : vorn.map(p => p.name).join(', ') + ' vorn'}` }); profil.ergebnisse.splice(20); sichern(); return 'fertig'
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
async function fortsetzen() { const s = ladeStand(); if (s) { ort(true); await sag('Willkommen zurück', [h('p', {}, `Weiter mit Runde ${s.runde + 1} von ${s.plan.length}. Eine unterbrochene Runde beginnt neu.`), aeste(s)], 'Weiter'); await partie(s) } }
/** Ein Besuch der Übersicht. Liefert true, wenn es zurück zum Startbild geht. */
async function auswahl(): Promise<boolean> {
  const w = await uebersicht()
  if (w === 'zurueck') { filter = ''; rolle = 0; return true }
  if (w[0] === 's' && +w.slice(1)) await spielseite(+w.slice(1))
  else if (w === 'start') { const m = wunsch; wunsch = []; await start(); if (!wunsch.length) wunsch = m }
  else if (w === 'weiter') await fortsetzen()
  else if (w === 'leute') await spielerliste(true)
  else if (w === 'ton') await zeige<void>(ok => [kopf('Ton und Vibration', ok), regler(), h('p', { class: 'text' }, 'Alle Spiele funktionieren auch stumm.')])
  else if (w === 'mix') { extras = { mission: false, ei: false, fluch: false }; await start() }
  else if (w === 'set') await setSpeichern()
  else if (w === 'leeren') wunsch = []
  else if (w === 'werkstatt') { if (await werkstatt()) { extras = { mission: false, ei: false, fluch: false }; await start() } }
  else if (w === 'pokal') { if (await ergebnisse()) await start() }
  else if (w === 'kammer') await kammer()
  return false
}
async function haupt() {
  for (; ;) {
    const w = await wald()
    if (w === 'start') { wunsch = []; await start() }
    if (w === 'weiter') await fortsetzen()
    if (w === 'spiele') while (!await auswahl()) { /* bleibt in der Übersicht, bis jemand zurückgeht */ }
  }
}
if (import.meta.env.DEV) console.info('Karten je Deck', deckZahlen(), alleKarten().length)
Object.assign(globalThis, { __partie: samen === undefined ? undefined : { partie, R, profil, alleKarten, passe } })
if (import.meta.env.PROD && 'serviceWorker' in navigator) try { navigator.serviceWorker.register('./sw.js').catch(() => { }) } catch { /* eingebettete Ansicht ohne Offline-Speicher */ }
void haupt()
