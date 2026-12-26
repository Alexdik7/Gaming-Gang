/**
 * Gezeichnete Bilder für das Kiezphone (eigene SVG, keine Fremdbilder, keine Schrift in Bildern):
 * Topf-Foto mit Bodenzeichen I/II/III und der Lexikon-Eintrag 001 mit drei blauen Glocken.
 */
import { h } from '../dom';

/** Foto eines umgedrehten Topfes: Terrakotta-Boden auf Holz, Bodenzeichen als eingeritzte Striche. */
export function topfFotoSvg(zeichen: 1 | 2 | 3): string {
  const n = zeichen; const breite = 7; const luecke = 6;
  const gesamt = n * breite + (n - 1) * luecke; const x0 = 50 - gesamt / 2;
  let striche = '';
  for (let i = 0; i < n; i++) striche += `<rect x="${(x0 + i * (breite + luecke)).toFixed(1)}" y="35" width="${breite}" height="30" rx="1.5"/>`;
  const quer = `<rect x="${(x0 - 5).toFixed(1)}" y="31" width="${gesamt + 10}" height="5" rx="1.5"/><rect x="${(x0 - 5).toFixed(1)}" y="64" width="${gesamt + 10}" height="5" rx="1.5"/>`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="100" height="100" fill="#4b3424"/>
<g stroke="#3a281b" stroke-width="1.2"><path d="M0 24h100M0 50h100M0 76h100"/><path d="M30 0v24M68 24v26M22 50v26M80 76v24" opacity=".7"/></g>
<ellipse cx="53" cy="55" rx="40" ry="40" fill="#20150d" opacity=".45"/>
<circle cx="50" cy="50" r="39" fill="#b5673f"/>
<circle cx="50" cy="50" r="39" fill="none" stroke="#d98a5a" stroke-width="2.5" opacity=".8"/>
<circle cx="50" cy="50" r="30" fill="#a85a36"/>
<circle cx="50" cy="50" r="30" fill="none" stroke="#8a4526" stroke-width="1.6"/>
<circle cx="50" cy="80" r="2.6" fill="#3a2114"/>
<g fill="#5a2b17">${striche}${quer}</g>
<path d="M22 34a32 32 0 0 1 20-14" fill="none" stroke="#e7a476" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
</svg>`;
}

/** Lexikon 001: Stängel mit drei blauen Glocken vor dunklem Grün. */
export function floraSvg(): string {
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="100" height="100" fill="#0d3a2c"/>
<circle cx="50" cy="46" r="36" fill="#104c38"/>
<path d="M50 92V40c0-10 6-18 16-22" fill="none" stroke="#6fbf7c" stroke-width="3.2" stroke-linecap="round"/>
<path d="M50 70c-10 0-18-5-22-14 10-1 18 4 22 12zM50 60c9-1 16-6 19-14-9 0-16 4-19 12z" fill="#4f9f63"/>
<path d="M50 48c-6-2-11-1-15 3M50 40c5-3 11-3 16 0" fill="none" stroke="#6fbf7c" stroke-width="2.4" stroke-linecap="round"/>
<g fill="#5aa7f0" stroke="#2f6fc0" stroke-width="1.6" stroke-linejoin="round">
<path d="M29 50c-1 7-3 11-6 14 4 2 10 2 14 0-3-3-5-7-6-14z"/>
<path d="M68 39c-1 7-3 11-6 14 4 2 10 2 14 0-3-3-5-7-6-14z"/>
<path d="M67 17c-1 7-3 11-6 14 4 2 10 2 14 0-3-3-5-7-6-14z"/>
</g>
<g fill="#e9f4ff"><circle cx="30" cy="66" r="1.6"/><circle cx="69" cy="55" r="1.6"/><circle cx="68" cy="33" r="1.6"/></g>
</svg>`;
}

export function bildEl(svg: string, klasse: string, text: string): HTMLElement {
  return h('span', { class: klasse, role: 'img', 'aria-label': text, html: svg });
}
