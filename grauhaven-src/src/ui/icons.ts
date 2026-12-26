/**
 * Symbole der Oberfläche: eigene SVG im 24er-Raster, Strich 2,5 (docs/STIL-UI.md Abschnitt 4).
 * Farbe kommt über currentColor aus der Umgebung. Einzige Füllform ist die Kalle-Marke.
 */
import type { IconName } from './icon-names';

/** Kurzschreibweise: p = Strichpfad, f = gefüllter Punkt/Fläche in Strichfarbe. */
const p = (d: string): string => `<path d="${d}"/>`;
const c = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const f = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const r = (x: number, y: number, w: number, hh: number, rx: number): string => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}"/>`;

/** Kalle: Möwenkopf nach rechts mit Mütze und Hakenschnabel (Kurzfassung des Logos, ohne Rippen). */
const KALLE =
  '<g stroke="none">' +
  // Mützenkuppel und schräger Bund
  '<path fill="var(--c-muetze, currentColor)" d="M4.6 8.1C5 4.6 7.6 2 10.6 2c2.300 0 4.300 1.300 5.200 3.300z"/>' +
  '<path fill="none" stroke="var(--c-muetze, currentColor)" stroke-width="3.200" stroke-linecap="round" d="M4.200 10.800L16.800 6.900"/>' +
  // Kopf und Hals mit zwei Federzacken am Hinterkopf
  '<path fill="var(--c-feder, currentColor)" d="M5.800 13.200l10.900-3.400c.900.800 1.300 1.900 1.300 3.100l-.300 1.500c-1.500.500-2.300 1.600-2.300 3.100 0 1.400.600 2.900 1.600 4.500H3.800c.400-1.800 1.200-3.200 2.300-4.300l-2-.600 1.800-1.400-2-.900c.400-.700 1-1.200 1.900-1.600z"/>' +
  // Hakenschnabel
  '<path fill="var(--c-muetze, currentColor)" d="M16.500 11.300c2.800-.900 5.200-.500 6.200 1 .600.900.500 2.400-.200 3.700-.400-1.200-1.200-1.900-2.500-2l-3.600.300z"/>' +
  // Auge und skeptische Braue
  '<ellipse fill="var(--c-linie, currentColor)" cx="13.300" cy="12.600" rx=".950" ry="1.250"/>' +
  '<path fill="none" stroke="var(--c-linie, currentColor)" stroke-width=".900" stroke-linecap="round" d="M11.400 10.900l3.600-.800"/>' +
  '</g>';

const FORM: Record<IconName, string> = {
  kalle: KALLE,
  geld: c(12, 12, 9) + p('M15.5 8.5a5 5 0 1 0 0 7M7 11h6M7 13.5h5'),
  uhr: c(12, 12, 9) + p('M12 7v5l3.5 2'),
  ziel: p('M12 3l9 9-9 9-9-9z') + f(12, 12, 1.5),
  kamera: p('M3 8.5a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z') + c(12, 13, 3.5) + f(17.5, 10, 0.6),
  sprechen: p('M12 4c5 0 9 2.900 9 6.500S17 17 12 17c-.700 0-1.400-.100-2.100-.200L5 21l1.500-5.300C4.400 14.500 3 12.600 3 10.500 3 6.900 7 4 12 4z') + f(8, 10.5, 1.1) + f(12, 10.5, 1.1) + f(16, 10.5, 1.1),
  hand: p('M8.500 12V6M11.500 11V4M14.500 11V5M17.500 12.500V7.500M17.500 12.500V15a6 6 0 0 1-6 6 6 6 0 0 1-5.200-3L4 14.200c-.600-1.100.900-2.200 1.800-1.200l2.700 2.500V12'),
  rucksack: p('M6 21a1 1 0 0 1-1-1v-7a7 5 0 0 1 14 0v7a1 1 0 0 1-1 1zM9 8.600V6.500a3 2.500 0 0 1 6 0v2.100M5 13h14M9.500 11.500v3M14.500 11.500v3'),
  telefon: r(6.5, 2.5, 11, 19, 2.5) + p('M10.500 5.500h3') + f(12, 18.5, 1),
  auftraege: r(4, 4, 16, 16, 2) + p('M8 12l3 3 5-6'),
  karte: p('M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14'),
  kontakte: r(7, 3, 13, 18, 2) + p('M4 8h4M4 12h4M4 16h4M11.500 9h5M11.500 13h5'),
  ziele: p('M6 3v18M6 4l12 3.500L6 11'),
  album: r(3, 7, 14, 14, 2) + p('M3 17l4-4 3 3 2-2 5 5M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2'),
  zurueck: p('M15 5l-7 7 7 7'),
  schliessen: p('M6 6l12 12M18 6L6 18'),
  speichern: p('M5 3h11l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 3v6h8V3M7 21v-7h10v7'),
  fehler: c(12, 12, 9) + p('M12 7v6') + f(12, 16.5, 1.2),
  ok: c(12, 12, 9) + p('M7.500 12.500l3 3 6-7'),
  winkel: p('M9 5l7 7-7 7'),
  schloss: r(5, 11, 14, 10, 2) + p('M8 11V8a4 4 0 0 1 8 0v3'),
  wuerfel: r(4, 4, 16, 16, 3) + f(8.5, 8.5, 1.2) + f(15.5, 15.5, 1.2) + f(12, 12, 1.2) + f(15.5, 8.5, 1.2) + f(8.5, 15.5, 1.2),
  rueckgaengig: p('M9 14L4 9l5-5M4 9h10.500a5.500 5.500 0 0 1 0 11H11'),
  einstellungen: p('M4 8h2.500M11.500 8H20M4 16h8.500M17.500 16H20') + c(9, 8, 2.3) + c(15, 16, 2.3),
  bericht: r(4, 5, 16, 16, 2) + p('M4 10h16M8 3v4M16 3v4M8.500 15h4'),
  auge: p('M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z') + c(12, 12, 3),
  schulter: c(12, 7.5, 3.5) + p('M4 20.500c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500'),
  plus: p('M12 5v14M5 12h14'),
  minus: p('M5 12h14'),
  pflanze: p('M12 21v-8M12 13.500c0-4-3-6.500-8-6.500 0 4 3 6.500 8 6.500zM12 12c0-4 3-7 8-7 0 4.500-3 7-8 7z'),
  tuer: p('M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M3 21h18') + f(14.5, 12, 1.1),
  brief: r(3, 5, 18, 14, 2) + p('M3.500 7.500l8.500 6 8.500-6'),
  fenster: r(4, 3, 16, 18, 1.5) + p('M12 3v18M4 12h16'),
  spiegel: '<ellipse cx="12" cy="10" rx="6" ry="7"/>' + p('M12 17v4M8 21h8M10 6.500l-1.500 2.500'),
  bett: p('M3 6v14M3 16h18M21 20v-6a3 3 0 0 0-3-3h-7.500v5') + c(6.8, 12.3, 1.6),
  tisch: p('M3 8h18M5 8v12M19 8v12M5 13.500h14'),
  kasse: p('M4 12h16v8H4zM7 12V7.500h7V12M14.500 4h4M16.500 4v8M8 16h4'),
  schluessel: c(8, 15.5, 4.5) + p('M11.200 12.300L20 3.500M16 7.500l3 3M13.500 10l2 2'),
  paket: p('M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8'),
  rad: c(6, 16, 3.5) + c(18, 16, 3.5) + p('M6 16l4-8h5l3 8M10 8l4.500 8M8.500 8h3M15 8l-1-2.500h2.500'),
  bahn: p('M6 4h12a1.500 1.500 0 0 1 1.500 1.500V16a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V5.500A1.500 1.500 0 0 1 6 4zM4.500 11h15M8.500 14.500h.010M15.500 14.500h.010M8 18l-2 3M16 18l2 3M9 1.500h6'),
  foto: p('M4 5h16v14H4zM4 15l4.500-4.500 4 4 2.500-2.500L20 16') + c(15.5, 9, 1.2),
  pfeil_l: p('M19 12H5M11 6l-6 6 6 6'),
  pfeil_r: p('M5 12h14M13 6l6 6-6 6'),
  ton: p('M4 9.500h3.500l4.500-4v13l-4.500-4H4zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11'),
  export: p('M12 15V3M7.500 7.500L12 3l4.500 4.500M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5'),
  import: p('M12 3v12M7.500 10.500L12 15l4.500-4.500M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5'),
  pause: p('M8.500 5v14M15.500 5v14'),
  weiter: p('M5 5l7 7-7 7M13 5l7 7-7 7'),
  drehen: p('M20 12a8 8 0 1 1-2.600-5.900M20 3.500V8.500h-5'),
};

/** Alle gezeichneten Namen (für Prüfungen und die Testseite). */
export const ICON_NAMES = Object.keys(FORM) as IconName[];

/** SVG-Quelltext eines Symbols (ohne DOM – auch in Node nutzbar). */
export function iconSvg(name: IconName): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${FORM[name]}</svg>`;
}

/** Symbol als Element. px = Kantenlänge (Standard 24). */
export function icon(name: IconName, px = 24): HTMLElement {
  const el = document.createElement('span');
  el.className = 'sym sym-' + name;
  if (px !== 24) { el.style.width = px + 'px'; el.style.height = px + 'px'; }
  el.innerHTML = iconSvg(name);
  return el;
}
