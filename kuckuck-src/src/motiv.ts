// Setzt für jedes Spiel ein eigenes kleines Bild aus Vögeln und gezeichneten Gegenständen zusammen.
import { bild, h } from './ui'

const L = '#0B1D2A', C = '#FFF4DC', G = '#FFC93C', K = '#FF5A4F', P = '#1B7489'
const blase = (f: string, in_: string) => `<path d="M10 8h44q6 0 6 6v26q0 6-6 6H30L18 58V46h-8q-6 0-6-6V14q0-6 6-6z" fill="${f}"/>${in_}`
const txt = (t: string, x: number, y: number, g: number, f = L) => `<text x="${x}" y="${y}" font-size="${g}" fill="${f}" stroke="none" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800">${t}</text>`
const karte = (x: number, y: number, r: number, f: string, t: string) => `<g transform="rotate(${r} ${x + 11} ${y + 40})"><rect x="${x}" y="${y}" width="22" height="31" rx="4" fill="${f}"/>${txt(t, x + 11, y + 23, 21)}</g>`
/** Gegenstände, viewBox 0 0 64 64, dicke dunkle Kontur wie bei den Vögeln. */
const DING: Record<string, string> = {
  frage: blase(C, txt('?', 32, 40, 36)),
  finger: `<path d="M24 58V40l-9-6q-5-4-1-8 3-3 8 0l4 3V9q0-5 5-5t5 5v18l14 4q6 2 5 8l-3 13q-1 6-7 6z" fill="${C}"/><path d="M36 27v9M44 30v7" fill="none"/>`,
  drei: karte(3, 18, -14, C, '1') + karte(39, 18, 14, C, '3') + karte(21, 12, 0, G, '2'),
  uhr: `<path d="M25 4h14v8H25z" fill="${K}"/><circle cx="32" cy="36" r="23" fill="${C}"/><path d="M32 36V20a16 16 0 0 1 14 24z" fill="${G}" stroke="none"/><path d="M32 22v14l9 6M52 14l4 4" fill="none"/>`,
  lupe: `<path d="m40 40 16 17" stroke-width="13"/><path d="m41 41 14 15" stroke="${K}" stroke-width="6"/><circle cx="27" cy="27" r="20" fill="#BFEFFF"/><path d="M15 26q1-11 12-12" fill="none" stroke="#fff"/>`,
  vs: `<path d="m32 2 7 12 13-6-2 14 13 5-11 9 8 12-14 1-1 14-13-8-13 8-1-14-14-1 8-12-11-9 13-5-2-14 13 6z" fill="${K}"/>${txt('VS', 32, 40, 23, C)}`,
  lach: `<circle cx="32" cy="32" r="27" fill="${G}"/><path d="M14 35h36q-3 17-18 17T14 35z" fill="${K}"/><path d="m16 20 9 5-9 5M48 20l-9 5 9 5" fill="none"/>`,
  kino: `<rect x="6" y="26" width="52" height="32" rx="4" fill="${P}"/><path d="M6 26 4 16l50-12 2 10z" fill="${C}"/><path d="m16 13 7 9M31 9l7 9M46 6l6 8" /><path d="m27 34 13 8-13 8z" fill="${G}"/>`,
  megafon: `<path d="M8 24h12l30-16v42L20 36H8q-4-6 0-12z" fill="${K}"/><path d="M14 36l5 18h9l-5-17z" fill="${C}"/><path d="M56 20q5 9 0 18" fill="none"/>`,
  note: `<path d="M22 46V12l32-7v35" fill="none" stroke-width="6"/><path d="M22 12v9l32-7V5z" fill="${G}"/><ellipse cx="15" cy="48" rx="9" ry="7" fill="${G}"/><ellipse cx="47" cy="42" rx="9" ry="7" fill="${G}"/>`,
  psst: blase(C, txt('psst', 32, 34, 20)),
  verbot: blase(C, `<path d="M16 21h32M16 31h22" fill="none"/><circle cx="46" cy="42" r="15" fill="${K}"/><path d="m39 35 14 14M53 35 39 49" fill="none" stroke="${C}"/>`),
  spiegel: `<path d="M28 44h8v17h-8z" fill="${K}"/><ellipse cx="32" cy="26" rx="20" ry="23" fill="${G}"/><ellipse cx="32" cy="26" rx="13" ry="16" fill="#BFEFFF"/><path d="M25 27q0-8 6-11" fill="none" stroke="#fff"/>`,
  schloss: `<path d="M20 30V19q0-13 12-13t12 13v11" fill="none" stroke-width="9"/><path d="M20 30V19q0-13 12-13t12 13v11" fill="none" stroke="${C}" stroke-width="3"/><rect x="10" y="28" width="44" height="32" rx="7" fill="${G}"/><circle cx="32" cy="41" r="4" fill="${L}"/><path d="M32 43v8"/>`,
  brief: `<rect x="4" y="13" width="56" height="39" rx="5" fill="${C}"/><path d="m6 16 26 20 26-20M7 50l17-19M57 50 40 31" fill="none"/><circle cx="32" cy="38" r="7" fill="${K}"/>`,
  wurm: `<path d="M8 52q10-22 18-8t16-2 8-26" fill="none" stroke-width="17" stroke-linecap="round"/><path d="M8 52q10-22 18-8t16-2 8-26" fill="none" stroke="${G}" stroke-width="10" stroke-linecap="round"/><circle cx="47" cy="17" r="2.5" fill="${L}" stroke-width="1"/><circle cx="54" cy="17" r="2.5" fill="${L}" stroke-width="1"/>`,
  stirn: `<rect x="7" y="4" width="50" height="34" rx="6" fill="${C}"/>${txt('???', 32, 30, 24)}`,
  denk: `<path d="M18 46q-14-1-13-13 1-9 10-10 2-15 17-15 13 0 16 11 12 1 12 14 0 13-15 13z" fill="${C}"/><circle cx="16" cy="54" r="4" fill="${C}"/><circle cx="22" cy="31" r="3" fill="${L}"/><circle cx="33" cy="31" r="3" fill="${L}"/><circle cx="44" cy="31" r="3" fill="${L}"/>`,
  glas: `<path d="M14 16h32l-5 44H19z" fill="${C}"/><path d="M16 28h28l-4 31H20z" fill="${K}"/><path d="m32 28 8-24h12" fill="none" stroke-width="8"/><path d="m32 28 8-24h12" fill="none" stroke="${G}" stroke-width="3"/><circle cx="17" cy="16" r="9" fill="${G}"/>`,
  weg: `<path d="M28 6h8v56h-8z" fill="#A9643A"/><path d="M12 10h32l12 8-12 8H12z" fill="${G}"/><path d="M52 32H20L8 40l12 8h32z" fill="${K}"/>`,
  herz: `<path d="M32 58Q4 38 6 21 8 8 20 8q8 0 12 8 4-8 12-8 12 0 14 13 2 17-26 37z" fill="${K}"/><path d="M14 23q1-7 7-8" fill="none" stroke="${C}"/>`,
  ampel: `<rect x="17" y="3" width="30" height="54" rx="10" fill="${P}"/><circle cx="32" cy="17" r="9" fill="${K}"/><circle cx="32" cy="42" r="9" fill="#5FD08F"/><path d="M32 57v6"/>`,
  palette: `<path d="M32 10q26 0 28 20 1 12-12 11-9-1-9 6 1 11-11 10Q5 54 4 34 5 11 32 10z" fill="${C}"/><circle cx="19" cy="29" r="5" fill="${K}"/><circle cx="34" cy="21" r="5" fill="${G}"/><circle cx="48" cy="28" r="5" fill="#5FD08F"/><circle cx="18" cy="43" r="5" fill="${P}"/>`,
  emoji: `<circle cx="24" cy="26" r="20" fill="${G}"/><path d="M15 21v4M29 20v4M14 32q10 8 19-1" fill="none"/><path d="M48 60q-16-11-15-21 1-7 7-7 5 0 8 5 3-5 8-5 6 0 6 7 0 10-14 21z" fill="${K}"/>`,
  mehr: `<path d="M15 60V34H3L32 4l29 30H49v26z" fill="${G}"/>${txt('+1', 31, 48, 22)}`,
  kreuz: blase(C, `<path d="m21 17 22 20M43 17 21 37" fill="none" stroke="${L}" stroke-width="12"/><path d="m21 17 22 20M43 17 21 37" fill="none" stroke="${K}" stroke-width="6"/>`),
  koffer: `<path d="M22 20v-9h20v9" fill="none" stroke-width="5"/><rect x="4" y="19" width="56" height="38" rx="6" fill="#A9643A"/><path d="M4 36h56" /><rect x="26" y="31" width="12" height="11" rx="2" fill="${G}"/>`,
  akte: `<path d="M5 14h20l5 7h29v36H5z" fill="${G}"/><path d="M5 28h54v29H5z" fill="#FFDC7C"/>${txt('TOP', 32, 50, 19, '#C22F25')}`,
}
const ding = (n: string | number) => typeof n === 'number' ? bild(n) : (() => { const s = h('span'); s.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="${L}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${DING[n]}</svg>`; return s })()
type Teil = [was: string | number, x: number, y: number, breite: number, dreh?: number, gespiegelt?: boolean]
/** Lagen in Prozent der Bildfläche (y von oben). */
const einer = (v: number, d: string | number): Teil[] => [[v, -5, -1, 74], [d, 61, 10, 37, 8]]
const andersrum = (v: number, d: string | number): Teil[] => [[v, 31, -1, 74, 0, true], [d, 3, 10, 37, -8]]
const zwei = (a: number, b: number, d: string | number): Teil[] => [[a, -9, 16, 62], [b, 47, 16, 62, 0, true], [d, 34, 1, 33, 0]]
export const MOTIV: Record<number, Teil[]> = {
  1: [[1, 13, -4, 72], [7, 8, 46, 84], ['frage', 69, 4, 29, 8]], 2: [[6, -9, -1, 72], [35, 46, 34, 54], [10, 50, 3, 45, 8]], 3: andersrum(18, 'finger'), 4: einer(22, 33), 5: andersrum(23, 35),
  6: einer(20, 'drei'), 7: [[3, -6, 0, 72], [29, 52, 36, 48], ['frage', 61, 3, 30, 6]], 8: andersrum(4, 32), 9: einer(12, 'koffer'), 10: [[1, -8, -2, 66], [1, 42, -2, 66, 0, true], [7, 8, 46, 84]],
  11: andersrum(22, 'uhr'), 12: einer(24, 14), 13: [[23, -5, -1, 74], [8, 62, 6, 36, 16]], 14: andersrum(19, 'uhr'), 15: zwei(4, 22, 'vs'),
  16: einer(5, 'lach'), 17: andersrum(21, 'kino'), 18: einer(3, 'megafon'), 19: zwei(6, 18, 'psst'), 20: andersrum(20, 'verbot'),
  21: [[3, -9, 16, 56], [24, 53, 16, 56, 0, true], [6, 22, -2, 58]], 22: einer(17, 'spiegel'), 23: andersrum(5, 'schloss'), 24: [[8, -1, 8, 42, -12], [14, 60, 8, 42, 12], [12, 17, 4, 66]], 25: zwei(3, 6, 'wurm'),
  26: [[23, 13, 8, 72], ['stirn', 29, -4, 42, -4]], 27: andersrum(24, 'denk'), 28: zwei(21, 23, 31), 29: einer(18, 'brief'), 30: andersrum(21, 'glas'),
  31: einer(20, 'weg'), 32: andersrum(3, 'herz'), 33: einer(19, 'ampel'), 34: andersrum(17, 'palette'), 35: einer(24, 'emoji'),
  36: andersrum(19, 'note'), 37: zwei(5, 24, 'denk'), 38: zwei(4, 20, 'verbot'), 39: einer(5, 34), 40: [[12, -7, 30, 46], [5, 22, 12, 56], [21, 49, -4, 64]],
  41: andersrum(1, 'akte'), 42: zwei(17, 20, 'mehr'), 43: einer(4, 38), 44: andersrum(2, 'kreuz'), 45: zwei(1, 3, 'lupe'),
}
export const motiv = (id: number, klasse = '') => h('span', { class: 'motiv ' + klasse, 'aria-hidden': 'true' }, ...MOTIV[id].map(([was, x, y, b, r = 0, s], i) => {
  const e = ding(was); e.classList.add('teil', i ? 'ding' : 'haupttier'); e.style.cssText = `left:${x}%;top:${y}%;width:${b}%;transform:rotate(${r}deg)${s ? ' scaleX(-1)' : ''}`; return e
}))
