/** Das Gründerfoto als gezeichnete Karte: Vorderseite (vier Leute vor dem Hoftor) und Rückseite („G. A. 1991“). */
import { h } from '../dom';
import { FOTO } from '../../content/texte';

const SVG = 'http://www.w3.org/2000/svg';
function s(tag: string, attrs: Record<string, string | number>, ...kids: SVGElement[]): SVGElement {
  const el = document.createElementNS(SVG, tag);
  for (const k in attrs) el.setAttribute(k, String(attrs[k]));
  for (const c of kids) el.append(c);
  return el;
}
function mensch(x: number, hoehe: number, jacke: string, haar: string, hut = false, blick = 0): SVGElement {
  const y = 150 - hoehe;
  return s('g', {},
    s('rect', { x: x - 11, y: y + 26, width: 22, height: hoehe - 26, rx: 7, fill: jacke }),
    s('rect', { x: x - 8, y: y + 62, width: 7, height: hoehe - 62, fill: '#4a3a2c' }), s('rect', { x: x + 1, y: y + 62, width: 7, height: hoehe - 62, fill: '#4a3a2c' }),
    s('circle', { cx: x + blick, cy: y + 14, r: 10, fill: '#d9b48c' }),
    s('path', { d: `M${x - 10 + blick} ${y + 12}a10 10 0 0 1 20 0q-10-7-20 0z`, fill: haar }),
    ...(hut ? [s('rect', { x: x - 14, y: y + 3, width: 28, height: 3.5, rx: 1.5, fill: '#3b2f26' }), s('rect', { x: x - 8, y: y - 6, width: 16, height: 10, rx: 3, fill: '#3b2f26' })] : []),
  );
}
function vorn(): SVGElement {
  return s('svg', { viewBox: '0 0 240 160', class: 'gs-fotobild', role: 'img', 'aria-label': FOTO.vorn },
    s('rect', { x: 0, y: 0, width: 240, height: 160, fill: '#c9b28a' }),
    s('rect', { x: 0, y: 0, width: 240, height: 118, fill: '#b89a72' }),
    // Hoftor mit Bogen und goldenem Anker
    s('path', { d: 'M62 150V58a58 46 0 0 1 116 0v92z', fill: '#5d4a38' }),
    s('path', { d: 'M70 150V60a50 39 0 0 1 100 0v90z', fill: '#7b6248' }),
    s('path', { d: 'M120 22v92', stroke: '#5d4a38', 'stroke-width': 3 }),
    s('g', { fill: 'none', stroke: '#e3b23c', 'stroke-width': 3, 'stroke-linecap': 'round' },
      s('circle', { cx: 120, cy: 34, r: 4 }), s('path', { d: 'M120 38v20M112 44h16M108 52q12 12 24 0' })),
    s('rect', { x: 0, y: 150, width: 240, height: 10, fill: '#8f7a5c' }),
    mensch(84, 96, '#6f7f6a', '#3a2c20'), mensch(110, 104, '#8a5a3c', '#5a4632'), mensch(137, 92, '#5c6f86', '#2c2420', true), mensch(162, 100, '#93795a', '#6b5a48', false, 3),
    s('rect', { x: 0, y: 0, width: 240, height: 160, fill: '#f3d9a4', opacity: 0.22 }),
  );
}

export interface FotoKarte { el: HTMLElement; dreh(hinten: boolean): void }
/** Karte, die sich umdrehen lässt. */
export function fotoKarte(hinten = false): FotoKarte {
  const v = h('div', { class: 'gs-fseite gs-fvorn' }); v.append(vorn());
  const r = h('div', { class: 'gs-fseite gs-fhinten' }, h('span', { class: 'gs-fschrift' }, FOTO.hinten), h('span', { class: 'gs-funter' }, FOTO.hintenUnter));
  const karte = h('div', { class: 'gs-fotokarte' }, v, r);
  const el = h('div', { class: 'gs-foto' }, karte);
  const dreh = (x: boolean): void => { karte.classList.toggle('um', x); };
  dreh(hinten);
  return { el, dreh };
}
