// Produktbilder für den Handy-Shop (v4.6): kleine gezeichnete Packungen statt bunter Kreise.
import { STRAINS, MIX } from './data.js';

const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const I = '#23262b';
const S = `stroke="${I}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="${I}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
const shade = (n, f) => { const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, m = (v) => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))); return hex((m(r) << 16) | (m(g) << 8) | m(b)); };

// Bildmotiv einer Sorte (Mitte 0/0, etwa 16 breit)
function motif(st) {
  const c = hex(st.bud), d = shade(st.bud, 0.72), g = hex(st.col);
  if (st.form === 'shroom') return `<rect x="-2.5" y="0" width="5" height="8" rx="2" fill="#f1e6cc" ${T}/><path d="M-9 1a9 8 0 0 1 18 0Z" fill="${c}" ${T}/><circle cx="-4" cy="-3" r="1.4" fill="#fff"/><circle cx="2" cy="-5" r="1.2" fill="#fff"/><circle cx="5" cy="-1.6" r="1" fill="#fff"/>`;
  if (st.form === 'bloom') return `<path d="M0 3v6" ${T} fill="none"/>` + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.2" rx="2.9" ry="4.4" transform="rotate(${a})" fill="${c}" ${T}/>`).join('') + `<circle r="2.6" fill="#f2c544" ${T}/>`;
  if (st.form === 'pod') return `<path d="M-5-7q5-2 7 2" fill="none" stroke="${g}" stroke-width="2.4" stroke-linecap="round"/><path d="M2-6c5 2 6 9-3 15 3-6 2-9-2-12Z" fill="${c}" ${T}/><path d="M2-2q2 3 0 6" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>`;
  return [-52, 52, -24, 24, 0].map((a) => `<path d="M0 8C-3 3-3-3 0-9 3-3 3 3 0 8Z" transform="rotate(${a} 0 8)" fill="${g}" ${T}/>`).join('')
    + `<path d="M0-8c4 0 5 3 4 5 2 2 1 5-1 6 0 2-2 3-3 3s-3-1-3-3c-2-1-3-4-1-6-1-2 0-5 4-5Z" transform="translate(0 2) scale(.72)" fill="${c}" stroke="${I}" stroke-width="1.9"/><path d="M-1 0q1 1 0 2M1.5 2q1 1 0 2" stroke="${d}" stroke-width="1" fill="none"/>`;
}

function seedPack(st) {
  const c = hex(st.bud), dk = shade(st.bud, 0.7);
  return `<path d="M13 9h30v38a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3Z" fill="#f8f2e2" ${S}/><path d="M13 9h30v6H13Z" fill="#e3d8bd" ${S}/><path d="M16 12h24" stroke="#b9ab88" stroke-width="1.2" stroke-dasharray="2 2"/>`
    + `<rect x="14" y="36" width="28" height="9" fill="${c}"/><path d="M14 36h28M14 45h28" stroke="${I}" stroke-width="1.4"/><path d="M19 40.5h18" stroke="${dk}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<g transform="translate(28 25)">${motif(st)}</g><path d="M40 16v30" stroke="#fff" stroke-width="1.6" opacity=".7"/>`
    + `<ellipse cx="46" cy="49" rx="2.6" ry="1.8" transform="rotate(-25 46 49)" fill="#8a6a3a" ${T}/><ellipse cx="50" cy="45" rx="2.4" ry="1.7" transform="rotate(30 50 45)" fill="#a07c46" ${T}/>`;
}

// Aromaflasche mit Etikett
function bottle(k, mx) {
  const c = hex(mx.col), dk = shade(mx.col, 0.7);
  const lab = {
    zit: `<circle r="5.4" fill="#ffe14d" ${T}/><circle r="3.6" fill="#fff6b8"/><path d="M0-3.6v7.2M-3.1-1.8l6.2 3.6M-3.1 1.8l6.2-3.6" stroke="#e8b800" stroke-width="1"/>`,
    minz: `<path d="M-5 4C-6-3 0-6 5-5 6 1 2 6-5 4Z" fill="#5fd0a0" ${T}/><path d="M-4 3.4L4-4M-1 .5l-2-2M1.5-1.5l-.4 3" stroke="#23806a" stroke-width="1" fill="none"/>`,
    beere: `<circle cx="-3" cy="1" r="3" fill="#7a3fc0" ${T}/><circle cx="3" cy="1.6" r="3" fill="#9a4fd0" ${T}/><circle cx="0" cy="-2.6" r="3" fill="#b06ae0" ${T}/><path d="M0-5.5q2-2 4-1" stroke="#3f9a4a" stroke-width="1.4" fill="none"/>`,
    honig: `<path d="M-5-2.5L0-5.4 5-2.5v5L0 5.4-5 2.5Z" fill="#f2b632" ${T}/><path d="M0-1.5c1.6 2 1.6 3.4 0 4-1.6-.6-1.6-2 0-4Z" fill="#fff3c2"/>`,
    vanille: `<path d="M-5 5q4-2 9-10" stroke="#5a3a1c" stroke-width="2.2" fill="none" stroke-linecap="round"/>` + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="2" cy="-1.6" rx="1.5" ry="2.6" transform="rotate(${a} 2 1.4)" fill="#fff8e0" stroke="${I}" stroke-width=".9"/>`).join('') + '<circle cx="2" cy="1.4" r="1.1" fill="#f2c544"/>',
    feuer: `<path d="M0 6c-5 0-6-5-3-8 0 2 1 2 2 2-1-3 1-5 2-6 0 3 5 5 4 9-.4 2-2 3-5 3Z" fill="#f0562e" ${T}/><path d="M0 5c-2 0-2.6-2-1-3.6.4 1 1 1 1.6.4C2 3 2 5 0 5Z" fill="#ffd24a"/>`,
  }[k] || '';
  return `<rect x="22" y="6" width="12" height="7" rx="1.5" fill="#6b4a2a" ${S}/><path d="M24 13h8v4l7 6v24a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V23l7-6Z" fill="#fdfdfb" ${S}/>`
    + `<path d="M19 26h18v20a2 2 0 0 1-2 2H21a2 2 0 0 1-2-2Z" fill="${c}"/><path d="M19 26h18" stroke="${dk}" stroke-width="1.4"/>`
    + `<rect x="19.5" y="29" width="17" height="15" rx="2" fill="#fffdf4" ${T}/><g transform="translate(28 36.5) scale(.95)">${lab}</g><path d="M21 22v3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
    + `<rect x="41" y="38" width="9" height="12" rx="2" fill="${c}" ${T}/><rect x="43" y="35" width="5" height="3.5" rx="1" fill="#6b4a2a" ${T}/>`;
}

const sack = (col, dk, logo, top) => `<path d="M15 16q13-5 26 0l3 30a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="${col}" ${S}/><path d="M15 16q13 5 26 0l-1-7q-12 3-24 0Z" fill="${top || dk}" ${S}/><path d="M17 20q11 4 22 0" stroke="${dk}" stroke-width="1.4" fill="none" stroke-dasharray="2 2.4"/><rect x="19" y="26" width="18" height="16" rx="3" fill="#fffdf4" ${T}/><g transform="translate(28 34)">${logo}</g><path d="M40 22l1.6 22" stroke="#fff" stroke-width="1.6" opacity=".45"/>`;
const leaf = (c) => `<path d="M0 6V-1" ${T} fill="none"/><path d="M0-1C-6-1-6-6-5-7-1-7 0-4 0-1Z" fill="${c}" ${T}/><path d="M0 1C5 1 6-3 5-5 1-5 0-2 0 1Z" fill="${c}" ${T}/>`;
const bolt = `<path d="M2-7L-4 1h4l-2 6 6-8H0Z" fill="#ffd24a" ${T}/>`;
const star = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-5L1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill="${c}" stroke="${I}" stroke-width="${1.2 / k}"/>`;
const pot = (x, y, k, plant) => `<g transform="translate(${x} ${y}) scale(${k})">${plant ? `<path d="M0-6V-16" stroke="#3f9a4a" stroke-width="2.4" stroke-linecap="round"/><path d="M0-10C-8-10-9-16-8-18-2-18 0-14 0-10Z" fill="#6fcf4a" ${T}/><path d="M0-12C7-12 9-17 8-20 2-20 0-16 0-12Z" fill="#8fdc5a" ${T}/>` : ''}<path d="M-11-6h22l-3 17a2 2 0 0 1-2 2H-6a2 2 0 0 1-2-2Z" fill="#c9683f" ${S}/><rect x="-13" y="-10" width="26" height="6" rx="2" fill="#dd7d4f" ${S}/><ellipse cx="0" cy="-7.2" rx="9" ry="1.6" fill="#5a3a22"/><path d="M-7 0l1.2 9" stroke="#f0a077" stroke-width="1.6" stroke-linecap="round"/></g>`;

const ART = {
  bags: () => [[-7, 4, -10], [6, 3, 9], [0, 0, 0]].map(([x, y, r]) => `<g transform="translate(${28 + x} ${28 + y}) rotate(${r})"><rect x="-11" y="-14" width="22" height="28" rx="3" fill="#eef6fb" fill-opacity=".92" ${S}/><rect x="-11" y="-14" width="22" height="6" rx="2" fill="#3f8fd0" ${S}/><path d="M-8-11h16" stroke="#fff" stroke-width="1.2"/><path d="M7-5v16" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>`).join(''),
  fert: () => sack('#5fae4a', '#3f7f34', leaf('#6fcf4a')),
  turbo: () => `<rect x="30" y="6" width="9" height="6" rx="1.5" fill="#23262b"/><path d="M16 14h17l8 6v27a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3Z" fill="#f08a2e" ${S}/><path d="M17 14h8v6h-8Z" fill="#fde9cf" ${T}/><rect x="16" y="26" width="22" height="17" rx="3" fill="#fffdf4" ${T}/><g transform="translate(27 34.5)">${bolt}</g><path d="M38 23v22" stroke="#fff" stroke-width="1.6" opacity=".5"/>`,
  bio: () => sack('#c9a56a', '#9a7a44', leaf('#3f9a4a'), '#b08e56') + '<circle cx="23" cy="12" r="1.6" fill="#5a3a22"/><circle cx="30" cy="13.4" r="1.8" fill="#6b4a2a"/><circle cx="35" cy="12" r="1.4" fill="#5a3a22"/>',
  wunder: () => `<rect x="23" y="5" width="10" height="5" rx="1.5" fill="#6b4a2a" ${S}/><path d="M24 10h8v11l11 22a4 4 0 0 1-4 6H17a4 4 0 0 1-4-6l11-22Z" fill="#fdfdfb" ${S}/><path d="M20.5 30h15l6.4 13a2.6 2.6 0 0 1-2.4 4H16.5a2.6 2.6 0 0 1-2.4-4Z" fill="#a25fe0"/><path d="M20.5 30h15" stroke="#6f35b0" stroke-width="1.4"/><circle cx="24" cy="40" r="2" fill="#d9b8ff"/><circle cx="32" cy="36" r="1.4" fill="#d9b8ff"/>${star(44, 14, 1.1, '#ffd24a')}${star(11, 22, .75, '#ffd24a')}`,
  mixer: () => `<rect x="7" y="30" width="42" height="6" rx="2" fill="#b88655" ${S}/><path d="M11 36v14M45 36v14" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M11 36v14M45 36v14" stroke="#8a6238" stroke-width="2.4" stroke-linecap="round"/><path d="M14 20h16a8 8 0 0 1-16 0Z" transform="translate(0 2)" fill="#e9eef2" ${S}/><path d="M26 10l-5 14" stroke="${I}" stroke-width="4.4" stroke-linecap="round"/><path d="M26 10l-5 14" stroke="#c9a56a" stroke-width="2" stroke-linecap="round"/><rect x="35" y="17" width="8" height="13" rx="2" fill="#ffe14d" ${T}/><rect x="36.5" y="14" width="5" height="3.4" rx="1" fill="#6b4a2a" ${T}/><rect x="41" y="21" width="7" height="9" rx="2" fill="#5fd0a0" ${T}/>`,
  garden: () => `<rect x="6" y="36" width="44" height="13" rx="3" fill="#7a5232" ${S}/><path d="M10 41h36" stroke="#5a3a22" stroke-width="1.4" stroke-dasharray="3 3"/>` + [14, 28, 42].map((x, i) => `<path d="M${x} 37V${26 - i % 2 * 4}" stroke="#3f9a4a" stroke-width="2.4" stroke-linecap="round"/><path d="M${x} ${30 - i % 2 * 4}c-6 0-7-5-6-7 5 0 6 3 6 7Z" fill="#6fcf4a" ${T}/><path d="M${x} ${28 - i % 2 * 4}c6 0 7-5 6-7-5 0-6 3-6 7Z" fill="#8fdc5a" ${T}/>`).join('') + '<circle cx="44" cy="11" r="5" fill="#ffd24a" ' + T + '/>',
  pot4: () => pot(28, 34, 1.25, 1), pot5: () => pot(28, 34, 1.25, 1), pot6: () => pot(28, 34, 1.25, 1),
  potx: () => pot(19, 38, .85, 1) + pot(38, 38, .85, 1),
  room2: () => `<rect x="8" y="8" width="40" height="42" fill="#e8dcc0" ${S}/><path d="M8 20h40M8 32h40M8 44h40M20 8v12M34 8v12M14 20v12M28 20v12M42 20v12" stroke="#c9b98f" stroke-width="1.2"/><path d="M19 50V22q9-8 18 0v28Z" fill="#3a4350" ${S}/><path d="M19 50V22q9-8 18 0" fill="none" stroke="#b88655" stroke-width="2.2"/>${pot(28, 44, .5, 1)}`,
  bike: () => `<circle cx="14" cy="36" r="9" fill="#fdfdfb" ${S}/><circle cx="42" cy="36" r="9" fill="#fdfdfb" ${S}/><circle cx="14" cy="36" r="5.6" fill="none" stroke="#b9c2ca" stroke-width="1.2"/><circle cx="42" cy="36" r="5.6" fill="none" stroke="#b9c2ca" stroke-width="1.2"/><path d="M14 36l9-15h14l5 15M23 21l5 15h-14M37 21l-9 15" fill="none" stroke="${I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 36l9-15h14l5 15M23 21l5 15h-14M37 21l-9 15" fill="none" stroke="#e0432f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M19 18h8M35 16h6" stroke="${I}" stroke-width="3.4" stroke-linecap="round"/>`,
  lamp: () => `<path d="M28 4v8" stroke="${I}" stroke-width="2.4"/><path d="M12 24q16-22 32 0Z" fill="#3a4350" ${S}/><path d="M16 24h24l8 24H8Z" fill="#e9a8ff" opacity=".45"/><rect x="16" y="23" width="24" height="5" rx="2" fill="#f6c8ff" ${S}/>${pot(28, 46, .42, 1)}`,
  can2: () => `<path d="M15 22h22v24a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3Z" fill="#3f8fd0" ${S}/><path d="M37 28l12-10" stroke="${I}" stroke-width="6.4" stroke-linecap="round"/><path d="M37 28l12-10" stroke="#3f8fd0" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="17" rx="3" ry="4.4" transform="rotate(40 50 17)" fill="#9fc8ee" ${T}/><path d="M15 26c-10-2-10 16 0 16" fill="none" ${S}/><path d="M19 22c0-10 14-10 14 0" fill="none" ${S}/><path d="M19 27v18" stroke="#9fc8ee" stroke-width="2" stroke-linecap="round"/><path d="M52 24v3M48 26v3" stroke="#3f8fd0" stroke-width="1.6" stroke-linecap="round"/>`,
  net: () => `${pot(28, 44, .7, 1)}<path d="M9 48q0-40 19-40t19 40" fill="#ffffff" fill-opacity=".35" ${S}/><path d="M14 30q14 6 28 0M11 40q17 6 34 0M18 19q10 5 20 0M28 8v38M19 13q-3 16-4 34M37 13q3 16 4 34" stroke="${I}" stroke-width="1" fill="none" opacity=".6"/>`,
  dryer: () => `<rect x="11" y="6" width="34" height="44" rx="4" fill="#dfe5ea" ${S}/><rect x="15" y="16" width="26" height="30" rx="2" fill="#3a4350" ${S}/><path d="M15 26h26M15 36h26" stroke="#9aa6b0" stroke-width="1.6"/><circle cx="17" cy="11" r="1.8" fill="#5fd06a" ${T}/><path d="M24 11h16" stroke="#9aa6b0" stroke-width="2" stroke-linecap="round"/>` + [[21, 22], [28, 23], [35, 22], [24, 32], [33, 33], [22, 42], [29, 42], [36, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#b7e36a" stroke="${I}" stroke-width="1"/>`).join(''),
  scale: () => `<path d="M10 34h36l3 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z" fill="#3a4350" ${S}/><rect x="17" y="38" width="22" height="8" rx="2" fill="#bfe8c0" ${T}/><path d="M21 44v-4h3v4M27 44v-4h3v2h-3M33 40h3v4h-3Z" stroke="${I}" stroke-width="1.1" fill="none"/><rect x="8" y="28" width="40" height="6" rx="2" fill="#dfe5ea" ${S}/><path d="M28 14c4 0 5 3 4 5 2 2 1 5-1 6 0 2-2 3-3 3s-3-1-3-3c-2-1-3-4-1-6-1-2 0-5 4-5Z" fill="#b7e36a" ${T}/>`,
  drip: () => `<path d="M4 14h48" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M4 14h48" stroke="#4a5560" stroke-width="3.6" stroke-linecap="round"/>` + [15, 41].map((x) => `<rect x="${x - 2.5}" y="15" width="5" height="5" rx="1" fill="#e0432f" ${T}/><path d="M${x} 23c2.4 3 2.4 5.4 0 6.4-2.4-1-2.4-3.4 0-6.4Z" fill="#5ab0ee" ${T}/>`).join('') + pot(15, 44, .62, 1) + pot(41, 44, .62, 1),
};

function store(it) {
  const c = hex(it.col || 0x3f8fd0), dk = shade(it.col || 0x3f8fd0, 0.7);
  let s = `<rect x="7" y="8" width="42" height="42" fill="#efe6cf" ${S}/><rect x="11" y="10" width="34" height="8" rx="2" fill="${dk}" ${T}/><path d="M16 14h24" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 2"/>`;
  s += `<path d="M5 20h46l-3 9H8Z" fill="${c}" ${S}/>` + [14, 24, 34, 44].map((x) => `<path d="M${x - 3} 20h4l-.8 9h-4Z" fill="#fff" opacity=".8"/>`).join('');
  s += `<rect x="11" y="33" width="15" height="11" rx="1.5" fill="#bfe1f5" ${S}/><path d="M13 42l6-7" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><rect x="31" y="33" width="12" height="17" rx="1.5" fill="#8a6238" ${S}/><circle cx="40" cy="42" r="1.2" fill="#ffd24a"/>`;
  return s;
}

const crate = `<path d="M10 20l18-8 18 8v22l-18 8-18-8Z" fill="#c9a56a" ${S}/><path d="M10 20l18 8 18-8M28 28v22" fill="none" ${S}/><path d="M19 16l18 8v8" fill="none" stroke="#fffdf4" stroke-width="3"/>`;

export function shopPic(it) {
  const b = it.kind === 'seed' ? seedPack(STRAINS[it.strain]) : it.kind === 'ing' ? bottle(it.mix, MIX[it.mix]) : it.kind === 'biz' ? store(it) : (ART[it.id] || (() => crate))();
  return `<svg viewBox="0 0 56 56" width="56" height="56">${b}</svg>`;
}
