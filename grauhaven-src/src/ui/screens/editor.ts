/**
 * Editor am Spiegel (M02): fünf Seiten – Identität, Haare, Details, Kleidung, Herkunft. Jede Änderung geht sofort an die
 * Figur im Spiegel (host.previewLook). „Fertig“ zeigt die Zusammenfassung, erst „So bleibe ich“ sendet ConfirmCharacter.
 * Vor der Bestätigung lässt sich der Editor nicht verlassen. Später am Spiegel: nur das Aussehen, die Herkunft ist fest.
 */
import type { Appearance, OriginId, TemplateId } from '../../domain/types';
import { NAMENSVORSCHLAEGE, pruefeName } from '../../content/editor';
import { clear, h } from '../dom';
import type { ScreenFn } from './types';
import { NAME_MAX, SEITEN, gleichesAussehen, putzeName, standardLook, wechsleVorlage, wuerfle } from './logik';
import { bogen, haupt, hinweis, lies, neben, schalter, sende, sperre, sym, taste, Unter, wahl, zeile, type Bogen } from './teile';
import { ANREDEN, AUGEN, BAERTE, FRISUREN, HAARFARBEN, HAUT, HERKUNFT, KLEIDUNG, VORLAGEN } from './vorgaben';

interface Stand { look: Appearance; origin: OriginId | null; eigen: boolean }
const HERKUNFT_FEST = 'Die Herkunft steht fest. Sie lässt sich nicht mehr ändern.';

/** Brustbild einer Vorlage als einfache Zeichnung in ihren Farben (Jacke, Haut, Haar) – Rückfall ohne 3D-Porträt. */
function bueste(t: TemplateId): HTMLElement {
  const [jacke, haut, haar] = VORLAGEN[t].farben;
  const frisur = t === 'A'
    ? `<path fill="${haar}" d="M27 30c-1-10 5-17 13-17s14 7 13 17c-2-5-6-8-13-8s-11 3-13 8z"/>`
    : `<circle cx="40" cy="11" r="6.500" fill="${haar}"/><path fill="${haar}" d="M27 31c-1-10 5-16 13-16s14 6 13 16c-3-5-7-7-13-7s-10 2-13 7z"/>`;
  return h('span', {
    class: 'gs-bueste', 'aria-hidden': 'true',
    html: '<svg viewBox="0 0 80 72" preserveAspectRatio="xMidYMax meet">'
      + `<path fill="${jacke}" d="M10 72c1-14 10-22 30-22s29 8 30 22z"/><path fill="${haut}" d="M35 42h10v10c-3 3-7 3-10 0z"/>`
      + `<ellipse cx="40" cy="31" rx="11.500" ry="13.500" fill="${haut}"/>${frisur}</svg>`,
  });
}

export const editor: ScreenFn = ctx => {
  const s0 = lies(ctx);
  /** Figur ist schon bestätigt (M02 erledigt): nur das Aussehen lässt sich ändern */
  const spaeter = !!s0 && !!s0.player.look;
  const anfang: Stand = spaeter && s0 && s0.player.look
    ? { look: { ...s0.player.look }, origin: s0.player.origin, eigen: true }
    : { look: standardLook('A'), origin: null, eigen: false };
  let jetzt: Stand = { look: { ...anfang.look }, origin: anfang.origin, eigen: anfang.eigen };
  const verlauf: Stand[] = [];
  let seite = 0;
  let bestaetigt = spaeter;
  let fertig = false;
  let weg = false;
  let blatt: Bogen | null = null;
  const unter = new Unter();
  const melde = hinweis();

  ctx.host.focus('spiegel');
  const zeigeFigur = (): void => { try { ctx.host.previewLook({ ...jetzt.look, name: putzeName(jetzt.look.name) || VORLAGEN[jetzt.look.template].vorschlag }); } catch { /* Vorschau darf den Editor nie aufhalten */ } };

  /* ---------- Gerüst ---------- */
  const zur = taste('zurueck taste gs-zurk', [sym('zurueck', 24)], () => { if (!onBack()) schliesse(); });
  zur.setAttribute('aria-label', 'Zurück');
  const zaehler = h('span', { class: 'gs-ezahl', 'aria-label': 'Seite' });
  const kopf = h('div', { class: 'gs-ekopf' }, zur, h('h1', { class: 'abschnitt gs-etitel' }, 'Deine Figur'), zaehler);
  const reiter = h('div', { class: 'gs-reiter', role: 'tablist', 'aria-label': 'Seiten des Editors' });
  const inhalt = h('div', { class: 'gs-inhalt gs-einhalt', role: 'tabpanel' });
  const wuerfel = taste('taste gs-rund', [sym('wuerfel', 24)], () => wuerfeln()); wuerfel.setAttribute('aria-label', 'Zufall für diese Seite');
  const rueck = taste('taste gs-rund', [sym('rueckgaengig', 24)], () => rueckgaengig()); rueck.setAttribute('aria-label', 'Rückgängig');
  const neuAn = taste('taste gs-rund', [sym('drehen', 24)], () => zuruecksetzen()); neuAn.setAttribute('aria-label', 'Zurücksetzen');
  const weiter = haupt('Weiter', () => vor());
  const fuss = h('div', { class: 'gs-efuss' }, wuerfel, rueck, neuAn, weiter);
  const el = h('div', { class: 'gs gs-editor', 'data-screen': 'editor' }, kopf, h('div', { class: 'gs-oben' }),
    h('div', { class: 'gs-eblatt ein' }, reiter, inhalt, melde.el, fuss));

  /* ---------- Zustand ändern ---------- */
  const merke = (): void => { verlauf.push({ look: { ...jetzt.look }, origin: jetzt.origin, eigen: jetzt.eigen }); if (verlauf.length > 40) verlauf.shift(); };
  const aendere = (fn: (l: Appearance) => Appearance | void, ton = true): void => {
    const vorher = jetzt.look; const kopie = { ...vorher };
    const neu = fn(kopie) ?? kopie;
    if (gleichesAussehen(vorher, neu)) return;
    merke(); jetzt.look = neu; melde.setze(null);
    if (ton) ctx.host.sound('tipp');
    zeigeFigur(); baue();
  };
  const nameFehler = (): string | null => { const p = pruefeName(jetzt.look.name); return p.ok ? null : p.fehler; };

  function wuerfeln(): void {
    const rnd = Math.random;
    if (seite === 4) {
      if (bestaetigt) { melde.setze(HERKUNFT_FEST, 'info'); return; }
      const andere = HERKUNFT.filter(x => x.id !== jetzt.origin);
      merke(); jetzt.origin = andere[Math.min(andere.length - 1, Math.floor(rnd() * andere.length))].id;
      ctx.host.sound('tipp'); baue(); return;
    }
    aendere(l => {
      const neu = wuerfle(l, seite, rnd);
      if (seite === 0 && !jetzt.eigen) { const n = NAMENSVORSCHLAEGE[neu.template]; neu.name = n[Math.min(n.length - 1, Math.floor(rnd() * n.length))]; }
      return neu;
    });
  }
  function rueckgaengig(): void {
    const alt = verlauf.pop();
    if (!alt) { melde.setze('Es gibt nichts zum Zurücknehmen.', 'info'); return; }
    jetzt = alt; melde.setze(null); ctx.host.sound('zurueck'); zeigeFigur(); baue();
  }
  function zuruecksetzen(): void {
    const ziel: Stand = spaeter
      ? { look: { ...anfang.look }, origin: anfang.origin, eigen: true }
      : { look: standardLook(jetzt.look.template), origin: jetzt.origin, eigen: false };
    if (gleichesAussehen(ziel.look, jetzt.look)) { melde.setze('Die Figur ist schon im Ausgangszustand.', 'info'); return; }
    merke(); jetzt = ziel; ctx.host.sound('zurueck'); zeigeFigur(); baue();
    melde.setze(spaeter ? 'Zurückgesetzt auf dein bisheriges Aussehen.' : 'Zurückgesetzt auf ' + VORLAGEN[ziel.look.template].titel + '.', 'info');
  }
  function gehe(n: number): void {
    if (n === seite || n < 0 || n >= SEITEN.length) return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    seite = n; melde.setze(null); ctx.host.sound('tipp'); baue(); inhalt.scrollTop = 0;
  }
  function vor(): void {
    if (seite < SEITEN.length - 1) { gehe(seite + 1); return; }
    const f = nameFehler();
    if (f) { gehe(0); melde.setze(f, 'warn'); return; }
    if (!jetzt.origin) { melde.setze('Wähl erst deine Herkunft aus.', 'warn'); return; }
    zusammenfassung();
  }

  /* ---------- Zusammenfassung und Bestätigung ---------- */
  function zusammenfassung(): void {
    if (blatt) return;
    const meldeB = hinweis();
    const origin = jetzt.origin; if (!origin) return;
    const her = HERKUNFT.find(x => x.id === origin);
    const bild = h('span', { class: 'gs-zbild' }, bueste(jetzt.look.template));
    void ctx.host.portrait('du').then(url => { if (url && !weg) { clear(bild); bild.append(h('img', { src: url, alt: '' })); } }, () => undefined);
    const ja = haupt('So bleibe ich', async () => {
      sperre(zurueckT, true);
      const look: Appearance = { ...jetzt.look, name: putzeName(jetzt.look.name) };
      const res = await sende(ctx, { t: 'ConfirmCharacter', look, origin }, meldeB);
      sperre(zurueckT, false);
      if (!res || !res.ok) return;
      bestaetigt = true; fertig = true;
      ctx.host.sound('bestaetigt');
      ctx.close('ok');
    });
    const zurueckT = neben('Noch ändern', () => blatt?.zu());
    blatt = bogen(el, unter, [
      h('h2', { class: 'abschnitt' }, 'So siehst du aus'),
      h('div', { class: 'gs-zkopf' }, bild, h('div', { class: 'gs-stapel' },
        zeile({ titel: putzeName(jetzt.look.name), unter: 'Name · ' + VORLAGEN[jetzt.look.template].titel, symbol: 'spiegel' }),
        zeile({ titel: her ? her.titel : '', unter: spaeter ? 'Herkunft · steht fest' : 'Herkunft · ' + (her ? her.folge : ''), symbol: 'tuer', gesperrt: false }))),
      h('p', { class: 'gs-absatz' }, spaeter ? 'Dein neues Aussehen gilt sofort. Die Herkunft bleibt, wie sie ist.' : 'Aussehen kannst du später am Spiegel ändern, die Herkunft nicht.'),
      meldeB.el,
      h('div', { class: 'gs-paar' }, zurueckT, ja),
    ], () => { blatt = null; });
    blatt.el.classList.add('gs-frage');
  }

  /* ---------- Seiten ---------- */
  const farbkreise = (titel: string, farben: Array<{ hex: string; titel: string }>, wert: number, setze: (i: number) => void): HTMLElement => {
    const reihe = h('div', { class: 'gs-farben', role: 'radiogroup', 'aria-label': titel });
    farben.forEach((f, i) => {
      const b = taste('taste gs-farbe' + (i === wert ? ' an' : ''), [h('span', { style: 'background:' + f.hex })], () => setze(i));
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === wert ? 'true' : 'false'); b.setAttribute('aria-label', f.titel);
      reihe.append(b);
    });
    return h('div', { class: 'gs-block' }, h('div', { class: 'gs-label' }, h('span', {}, titel), h('span', { class: 'gs-lwert' }, farben[wert]?.titel ?? '')), reihe);
  };
  const block = (titel: string, ...kids: Array<Node | null>): HTMLElement => h('div', { class: 'gs-block' }, h('div', { class: 'gs-label' }, h('span', {}, titel)), ...kids);

  const seiteIdentitaet = (): void => {
    const karten = h('div', { class: 'gs-karten2', role: 'radiogroup', 'aria-label': 'Vorlage' });
    (['A', 'C'] as TemplateId[]).forEach(t => {
      const an = jetzt.look.template === t; const v = VORLAGEN[t];
      const b = taste('taste gs-vkarte' + (an ? ' an' : ''), [bueste(t), h('span', { class: 'gs-vname' }, v.titel), h('span', { class: 'gs-vtext' }, v.text)],
        () => aendere(l => { const neu = wechsleVorlage(l, t); if (jetzt.eigen) neu.name = l.name; return neu; }));
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', an ? 'true' : 'false'); b.dataset.id = t;
      karten.append(b);
    });
    const zahl = h('span', { class: 'gs-lwert' });
    const fehler = h('p', { class: 'gs-nfehler aus', role: 'alert' });
    const feld = h('input', {
      class: 'gs-feld', type: 'text', id: 'gs-name', maxlength: NAME_MAX, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false',
      autocapitalize: 'words', enterkeyhint: 'done', inputmode: 'text', 'aria-label': 'Dein Name', placeholder: VORLAGEN[jetzt.look.template].vorschlag,
    });
    feld.value = jetzt.look.name;
    const pruefe = (): void => {
      zahl.textContent = Array.from(feld.value).length + '/' + NAME_MAX;
      const f = feld.value.trim() === '' ? 'Gib einen Namen ein.' : nameFehler();
      fehler.textContent = f ?? ''; fehler.classList.toggle('aus', !f); feld.classList.toggle('gs-falsch', !!f);
    };
    let vorTippen: Stand | null = null;
    feld.addEventListener('focus', () => { vorTippen = { look: { ...jetzt.look }, origin: jetzt.origin, eigen: jetzt.eigen }; el.classList.add('gs-tippt'); passeAn(); window.setTimeout(() => feld.scrollIntoView({ block: 'center' }), 60); });
    feld.addEventListener('input', () => {
      // Während des Tippens wird nichts neu gebaut – sonst ginge die Tastatur zu.
      jetzt.look = { ...jetzt.look, name: feld.value }; jetzt.eigen = feld.value.trim() !== '';
      pruefe(); zeigeFigur();
    });
    feld.addEventListener('blur', () => {
      el.classList.remove('gs-tippt'); passeAn();
      const sauber = putzeName(feld.value);
      if (sauber !== feld.value) { feld.value = sauber; jetzt.look = { ...jetzt.look, name: sauber }; }
      if (vorTippen && vorTippen.look.name !== jetzt.look.name) { verlauf.push(vorTippen); zeigeFigur(); }
      vorTippen = null; pruefe();
    });
    feld.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); feld.blur(); } e.stopPropagation(); });
    pruefe();
    inhalt.append(block('Vorlage', karten),
      h('div', { class: 'gs-block' }, h('label', { class: 'gs-label', for: 'gs-name' }, h('span', {}, 'Dein Name'), zahl), feld, fehler),
      block('Anrede', wahl(ANREDEN, () => jetzt.look.anrede, v => aendere(l => { l.anrede = v; }), 'Anrede').el));
    if (!spaeter) inhalt.append(taste('gs-text taste', [h('span', { class: 'gs-tl' }, 'Schnellstart: gleich zur Herkunft'), sym('winkel', 20)], () => gehe(4)));
  };

  const seiteHaare = (): void => {
    const karten = h('div', { class: 'gs-karten2', role: 'radiogroup', 'aria-label': 'Frisur' });
    for (const id of VORLAGEN[jetzt.look.template].frisuren) {
      const an = jetzt.look.frisur === id;
      const b = taste('taste gs-fkarte' + (an ? ' an' : ''), [h('span', { class: 'gs-vname' }, FRISUREN[id]?.titel ?? id), h('span', { class: 'gs-vtext' }, an ? 'Gewählt' : 'Antippen zum Wählen')],
        () => aendere(l => { l.frisur = id; }));
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', an ? 'true' : 'false'); b.dataset.id = id;
      karten.append(b);
    }
    inhalt.append(block('Frisur', karten), farbkreise('Haarfarbe', HAARFARBEN, jetzt.look.haarfarbe, i => aendere(l => { l.haarfarbe = i; })));
  };

  const seiteDetails = (): void => {
    inhalt.append(
      farbkreise('Hautton', HAUT, jetzt.look.haut, i => aendere(l => { l.haut = i; })),
      farbkreise('Augenfarbe', AUGEN, jetzt.look.augen, i => aendere(l => { l.augen = i; })),
      block('Bart', wahl(BAERTE, () => jetzt.look.bart, v => aendere(l => { l.bart = v; }), 'Bart').el),
      schalter('Brille', 'Schmales Gestell', () => jetzt.look.brille, v => aendere(l => { l.brille = v; })).el);
  };

  const seiteKleidung = (): void => {
    for (const k of KLEIDUNG) {
      inhalt.append(block(k.titel, wahl([{ id: 0, titel: k.wahl[0] }, { id: 1, titel: k.wahl[1] }], () => jetzt.look[k.feld], v => aendere(l => { l[k.feld] = v; }), k.titel).el));
    }
    inhalt.append(h('p', { class: 'gs-absatz gs-leise' }, 'Die Teile beider Vorlagen lassen sich frei mischen.'));
  };

  const seiteHerkunft = (): void => {
    if (bestaetigt) inhalt.append(h('p', { class: 'gs-grund' }, sym('schloss', 20), h('span', {}, HERKUNFT_FEST)));
    else inhalt.append(h('p', { class: 'gs-absatz gs-leise' }, 'Woher kommst du? Das ändert, wie dich der Kiez empfängt. Die Wahl gilt für immer.'));
    const liste = h('div', { class: 'gs-stapel', role: 'radiogroup', 'aria-label': 'Herkunft' });
    for (const x of HERKUNFT) {
      const an = jetzt.origin === x.id;
      const z = zeile({
        titel: x.titel, unter: x.text, mehrzeilig: true, gewaehlt: an, status: an ? 'Gewählt' : undefined, id: x.id,
        gesperrt: bestaetigt && !an,
        tipp: bestaetigt ? undefined : () => { if (jetzt.origin === x.id) return; merke(); jetzt.origin = x.id; melde.setze(null); ctx.host.sound('tipp'); baue(); },
      });
      z.setAttribute('role', 'radio'); z.setAttribute('aria-checked', an ? 'true' : 'false');
      liste.append(z);
    }
    inhalt.append(liste);
  };

  const SEITE = [seiteIdentitaet, seiteHaare, seiteDetails, seiteKleidung, seiteHerkunft];

  function baue(): void {
    if (weg) return;
    const oben = inhalt.scrollTop;
    el.dataset.seite = String(seite);
    zaehler.textContent = (seite + 1) + '/' + SEITEN.length;
    // Vor der Bestätigung führt Zurück auf Seite 1 nirgendwohin – dann gibt es die Taste nicht.
    zur.classList.toggle('gs-unsichtbar', seite === 0 && !bestaetigt);
    clear(reiter);
    SEITEN.forEach((t, i) => {
      const b = taste('taste gs-reit' + (i === seite ? ' an' : ''), [h('span', { class: 'gs-tl' }, t)], () => gehe(i));
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === seite ? 'true' : 'false');
      reiter.append(b);
      if (i === seite) window.setTimeout(() => { if (b.isConnected) reiter.scrollLeft = Math.max(0, b.offsetLeft - (reiter.clientWidth - b.offsetWidth) / 2); }, 0);
    });
    clear(inhalt);
    SEITE[seite]();
    inhalt.scrollTop = oben;
    weiter.querySelector('.gs-tl')!.textContent = seite === SEITEN.length - 1 ? 'Fertig' : 'Weiter';
    rueck.classList.toggle('gs-matt', verlauf.length === 0);
  }

  /* ---------- Tastatur: sichtbare Höhe statt Bildschirmhöhe ---------- */
  const vv = window.visualViewport ?? null;
  function passeAn(): void {
    const eltern = el.parentElement;
    const voll = eltern ? eltern.clientHeight : window.innerHeight;
    const sichtbar = vv ? vv.height : window.innerHeight;
    const eng = vv !== null && sichtbar < voll - 80;
    el.style.height = eng ? Math.round(sichtbar) + 'px' : '';
    el.style.bottom = eng ? 'auto' : '';
    el.style.top = eng && vv ? Math.round(vv.offsetTop) + 'px' : '';
    el.classList.toggle('gs-eng', eng || sichtbar < 520);
    const feld = document.activeElement;
    if (feld instanceof HTMLInputElement && el.contains(feld)) window.setTimeout(() => feld.scrollIntoView({ block: 'center' }), 30);
  }
  vv?.addEventListener('resize', passeAn); vv?.addEventListener('scroll', passeAn);
  window.addEventListener('resize', passeAn);

  function schliesse(): void {
    // Verlassen ohne Bestätigung: die Figur im Spiegel zeigt wieder das gespeicherte Aussehen.
    if (spaeter) { try { ctx.host.previewLook(anfang.look); } catch { /* egal */ } }
    ctx.close(fertig ? 'ok' : undefined);
  }
  function onBack(): boolean {
    if (unter.zurueck()) return true;
    if (seite > 0) { gehe(seite - 1); return true; }
    return !bestaetigt;
  }

  zeigeFigur(); baue();
  window.setTimeout(passeAn, 0);

  return {
    el,
    get closable() { return bestaetigt; },
    onBack,
    dispose() {
      weg = true;
      vv?.removeEventListener('resize', passeAn); vv?.removeEventListener('scroll', passeAn);
      window.removeEventListener('resize', passeAn);
      unter.alleZu();
      if (spaeter && !fertig) { try { ctx.host.previewLook(anfang.look); } catch { /* egal */ } }
      ctx.host.focus(null);
    },
  };
};
