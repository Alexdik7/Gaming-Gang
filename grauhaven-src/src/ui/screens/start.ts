/** Titelbild: Die 3D-Welt läuft dahinter weiter. Oben Marke und Schriftzug, unten die Tasten. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { fehlerText, iosBrowser, parseSaveMeta, standZeile } from './logik';
import { frage, haupt, hinweis, neben, setzeText, sperre, taste, sym, Unter } from './teile';

/** Kalle-Marke nach STIL-UI Abschnitt 5 (Feld 100 × 100): Kachel, Mütze mit Bund, Kopf, Hakenschnabel, skeptischer Blick. */
export function kalleMarke(px: number): HTMLElement {
  // Rippen auf dem Bund: neun kurze Striche entlang der Bandlinie (10/47 → 74,5/27), 20° gegen die Senkrechte geneigt.
  const dx = 64.5, dy = -20, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const w = (-20 * Math.PI) / 180; const nx = -uy, ny = ux;
  const rx = nx * Math.cos(w) - ny * Math.sin(w), ry = nx * Math.sin(w) + ny * Math.cos(w);
  let rippen = '';
  for (let i = 0; i < 9; i++) {
    const s = 7.5 + i * 6.5; const cx = 10 + ux * s, cy = 47 + uy * s;
    rippen += `M${(cx - rx * 5).toFixed(1)} ${(cy - ry * 5).toFixed(1)}L${(cx + rx * 5).toFixed(1)} ${(cy + ry * 5).toFixed(1)}`;
  }
  const svg =
    `<svg viewBox="0 0 100 100" width="${px}" height="${px}" role="img" aria-label="Kalle, die Möwe mit der gelben Mütze">` +
    '<rect width="100" height="100" rx="23" fill="#023E24"/>' +
    '<path fill="#FEC119" d="M14.500 35.500C14 20 25 7.500 40 7.500c9.500 0 17.500 3.800 23.500 10.500z"/>' +
    '<path fill="none" stroke="#023E24" stroke-width="1.2" stroke-linecap="round" d="M40 8.500L23 31.500M40 8.500L33.500 28M40 8.500L44 24.500M40 8.500L54 21"/>' +
    '<path fill="none" stroke="#FEC119" stroke-width="13" stroke-linecap="round" d="M12 47.800L73 28.800"/>' +
    `<path fill="none" stroke="#023E24" stroke-width="1.5" stroke-linecap="round" d="${rippen}"/>` +
    '<path fill="#FEF2DA" d="M22 54.500L12.500 66l13.500 2.500L15 74.500l9 1.500L13 93h56.500c-4-5.500-7.500-13-9.500-23l2-3c7-6 11.500-12.500 12-21l-2-8.500z"/>' +
    '<path fill="#FEC119" d="M65 50c8-2.500 16.500-2.500 23 0 4.500 2.500 6.500 8 6.500 15.500-1.500-3.500-3.800-5.800-6.500-6.500L47 57.500c5-3.500 11-6 18-7.500z"/>' +
    '<path fill="#FEC119" d="M55 62.500l33 0c-6 4.500-13 6.500-20 6-5-.500-9.500-2.500-13-6z"/>' +
    '<path fill="none" stroke="#02232A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M44 55l-2.500 4.500c3 1.300 5.800 1.500 8.500 1l39 .800"/>' +
    '<ellipse cx="52" cy="46.500" rx="4" ry="5.300" fill="#02232A"/>' +
    '<path fill="#02232A" d="M43 41.200l15-1.700 12-.300-.500 1.800-11.500 1.300-15 1.700z"/>' +
    '<path fill="none" stroke="#02232A" stroke-width="1.8" stroke-linecap="round" d="M69 43c-.500 5.500-5.500 10.500-15.500 12"/>' +
    '</svg>';
  return h('span', { class: 'gs-marke', html: svg });
}

/** Schriftzug „KRAUTKIEZ“: gewölbt, Randbuchstaben höher und leicht nach außen geneigt, harter Blockschatten. */
function wortmarke(): HTMLElement {
  const wort = 'KRAUTKIEZ';
  const el = h('div', { class: 'gs-wort', role: 'img', 'aria-label': 'Krautkiez' });
  Array.from(wort).forEach((b, i) => {
    const t = (i - (wort.length - 1) / 2) / ((wort.length - 1) / 2);
    const s = h('span', { 'aria-hidden': 'true' }, b);
    s.style.transform = `translateY(${(-(1 - t * t) * 0.07).toFixed(3)}em) rotate(${(t * 4).toFixed(2)}deg) scaleY(${(1 + 0.2 * t * t).toFixed(3)})`;
    el.append(s);
  });
  return el;
}

export const start: ScreenFn = (ctx, arg) => {
  const meta = parseSaveMeta(arg);
  const unter = new Unter();
  const melde = hinweis();
  let weg = false;
  let laeuft = false;

  const tasten: HTMLButtonElement[] = [];
  const starte = async (mode: 'neu' | 'weiter', b: HTMLButtonElement, text: string): Promise<void> => {
    if (laeuft) return;
    laeuft = true; melde.setze(null);
    tasten.forEach(t => sperre(t, true)); setzeText(b, 'Lädt …');
    try {
      await ctx.host.startGame(mode);
      if (!weg) ctx.close(mode);
    } catch (e) {
      melde.setze('Start fehlgeschlagen: ' + fehlerText(e) + ' Versuch es noch einmal.', 'warn');
      ctx.host.sound('fehler');
    } finally {
      laeuft = false;
      if (!weg) { tasten.forEach(t => sperre(t, false)); setzeText(b, text); }
    }
  };

  const el = h('div', { class: 'gs gs-start', 'data-screen': 'start' });
  const kopf = h('div', { class: 'gs-skopf' }, kalleMarke(132), wortmarke(),
    h('p', { class: 'gs-sunter' }, 'Das Vermächtnis der goldenen Anker'));

  const unten = h('div', { class: 'gs-sunten' });
  const ort = h('div', { class: 'oberzeile gs-sort' }, 'Grauhaven');
  unten.append(ort, melde.el);

  if (meta) {
    const weiter = taste('haupt gs-haupt gs-zweizeilig', [h('span', { class: 'gs-tl' }, 'Weiterspielen'), h('span', { class: 'gs-tz' }, standZeile(meta))],
      b => starte('weiter', b, 'Weiterspielen'));
    const neu = neben('Neues Spiel', async b => {
      const ja = await frage(el, unter, {
        titel: 'Neues Spiel beginnen?', ja: 'Neu beginnen',
        text: ['Der alte Stand wandert in die Sicherung.', 'Du fängst wieder an der Haltestelle vor dem Eck 24 an.'],
      });
      if (ja) await starte('neu', b, 'Neues Spiel');
    });
    tasten.push(weiter, neu); unten.append(weiter, neu);
  } else {
    const neu = haupt('Neues Spiel', b => starte('neu', b, 'Neues Spiel'));
    tasten.push(neu); unten.append(neu);
  }
  const einst = taste('gs-text taste', [sym('einstellungen', 20), h('span', { class: 'gs-tl' }, 'Einstellungen')], () => { void ctx.open('einstellungen', 'start'); });
  tasten.push(einst); unten.append(einst);

  // Update-Hinweis erscheint, sobald die App eines meldet.
  const update = taste('chip gs-update aus', [sym('import', 20), h('span', { class: 'gs-tl' }, 'Update bereit – jetzt laden')], async b => {
    setzeText(b, 'Update wird geladen …');
    try { await ctx.host.applyUpdate(); } catch (e) { melde.setze('Update fehlgeschlagen: ' + fehlerText(e), 'warn'); setzeText(b, 'Update bereit – jetzt laden'); }
  });
  const pruefeUpdate = (): void => { let da = false; try { da = ctx.host.updateReady(); } catch { da = false; } update.classList.toggle('aus', !da); };
  pruefeUpdate();
  const takt = window.setInterval(pruefeUpdate, 2000);

  const fuss = h('div', { class: 'gs-sfuss' });
  const nav = navigator as Navigator & { standalone?: boolean };
  const imBrowser = iosBrowser({
    ua: nav.userAgent, platform: nav.platform ?? '', touch: nav.maxTouchPoints ?? 0,
    standalone: nav.standalone === true || (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches),
  });
  if (imBrowser) fuss.append(h('p', { class: 'gs-heim' }, sym('export', 20), h('span', {}, 'Tipp: Teilen-Taste, dann „Zum Home-Bildschirm hinzufügen“. So läuft Krautkiez im Vollbild und ohne Netz.')));
  fuss.append(h('p', { class: 'gs-version' }, 'Version ' + ctx.host.appVersion));
  unten.append(update, fuss);
  el.append(kopf, unten);

  return {
    el,
    closable: false,
    onBack: () => { unter.zurueck(); return true; },
    dispose() { weg = true; window.clearInterval(takt); unter.alleZu(); },
  };
};
