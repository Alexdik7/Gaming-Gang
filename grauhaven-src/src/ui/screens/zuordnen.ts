/**
 * Karten-Aufgaben (Etappe 2 Teil 2): Aufträge verteilen (M11), Abholtage zuordnen (M12), Schildfarbe wählen (M13),
 * Sortiment auslegen (M16), Termin (M17), Fotovergleich (M18), Exposé (M19), Hauswahl (M21). Die Aufgabe selbst steht in content/aufgaben.ts; geprüft wird in der Simulation.
 * Eine falsche Antwort kostet nichts: Der Hinweis sagt, was nicht passt, und die Auswahl bleibt stehen.
 */
import { h } from '../dom';
import type { ScreenFn } from './types';
import type { AssignId } from '../../domain/types';
import { AUFGABEN } from '../../content/aufgaben';
import { fokus, haupt, hinweis, neben, sende, sperre, taste, wahl, zeile } from './teile';

const istAufgabe = (v: string | undefined): v is AssignId => typeof v === 'string' && Object.prototype.hasOwnProperty.call(AUFGABEN, v);
/** Zwei Zeichnungen der Markthalle (M18): links 1962 mit Seitenflügel und Bahnsteig, rechts der neue Plan ohne ihn. */
function hallenBild(): HTMLElement {
  const halle = (alt: boolean): string => {
    const f = alt ? '#5b4a36' : '#2c5a7a', bg = alt ? '#e9dcc0' : '#eef4f7', hell = alt ? '#cdb98f' : '#c9dde8';
    const fluegel = alt
      ? `<rect x="118" y="66" width="62" height="34" fill="${hell}" stroke="${f}" stroke-width="2"/><path d="M118 66h62l-6-10h-50z" fill="${f}"/>`
        + `<path d="M124 100v-22a8 8 0 0116 0v22M146 100v-22a8 8 0 0116 0v22" fill="none" stroke="${f}" stroke-width="2"/><path d="M112 104h74M112 108h74" stroke="${f}" stroke-width="2"/><path d="M120 104v4M134 104v4M148 104v4M162 104v4M176 104v4" stroke="${f}" stroke-width="1.5"/>`
      : `<rect x="124" y="82" width="22" height="18" fill="none" stroke="${f}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="135" y="95" font-size="9" text-anchor="middle" fill="${f}" font-family="sans-serif">WC</text>`;
    return `<svg viewBox="0 0 196 128" role="img" aria-label="${alt ? 'Aufnahme von 1962' : 'Plan der Stadt'}"><rect width="196" height="128" rx="8" fill="${bg}"/>`
      + `<rect x="34" y="52" width="84" height="48" fill="${hell}" stroke="${f}" stroke-width="2"/><path d="M30 52q46-30 92 0z" fill="${alt ? '#a9b7b0' : '#dcebf2'}" stroke="${f}" stroke-width="2"/>`
      + `<path d="M46 50v-8M62 44v-10M76 42v-11M90 44v-10M106 50v-8" stroke="${f}" stroke-width="1.2"/>`
      + `<rect x="12" y="30" width="20" height="70" fill="${hell}" stroke="${f}" stroke-width="2"/><path d="M10 30l12-14 12 14z" fill="${f}"/><circle cx="22" cy="44" r="6" fill="${bg}" stroke="${f}" stroke-width="1.5"/><path d="M22 44v-4M22 44h3" stroke="${f}" stroke-width="1.2"/>`
      + `<path d="M64 100v-24a12 12 0 0124 0v24z" fill="${bg}" stroke="${f}" stroke-width="2"/><path d="M76 72v10M71 76h10M70 82q6 6 12 0" fill="none" stroke="${f}" stroke-width="1.6"/>`
      + fluegel + `<path d="M6 100h184" stroke="${f}" stroke-width="2"/>`
      + `<text x="98" y="120" font-size="11" text-anchor="middle" fill="${f}" font-family="Georgia, serif" font-weight="700">${alt ? 'Markthalle 1962' : 'Plan der Stadt'}</text></svg>`;
  };
  const el = h('div', { class: 'gs-hallen' });
  el.innerHTML = `<figure>${halle(true)}</figure><figure>${halle(false)}</figure>`;
  return el;
}


export const zuordnen: ScreenFn = (ctx, arg) => {
  const melde = hinweis();
  const g = fokus('zuordnen', () => ctx.close());
  if (!istAufgabe(arg)) {
    g.setKopf('', 'Hier ist gerade nichts zu tun.');
    g.fuss.append(neben('Zurück', () => ctx.close()));
    return { el: g.el, closable: true, onBack: () => false };
  }
  const a = AUFGABEN[arg];
  g.el.dataset.aufgabe = arg;
  g.setKopf(a.oberzeile, a.titel, a.unter);
  /** zuweisen: Fach je Karte · eine/mehrere: gewählte IDs in Tipp-Reihenfolge */
  const fach: Array<string | null> = a.karten.map(() => null);
  let auswahl: string[] = [];
  const antwort = (): string[] | null => (a.art === 'zuweisen' ? (fach.every(f => f !== null) ? (fach as string[]) : null) : auswahl.length === a.anzahl ? auswahl : null);
  /** Unwiderrufliche Wahl: Der erste Tipp fragt nach, erst der zweite sendet. */
  let sicher = false;
  const beschrifte = (): void => { const t = fertig.querySelector('.gs-tl') ?? fertig; t.textContent = sicher && a.bestaetigen ? a.bestaetigen : a.knopf; fertig.dataset.sicher = sicher ? '1' : ''; };
  const fertig = haupt(a.knopf, async () => {
    const w = antwort(); if (!w) return;
    if (a.bestaetigen && !sicher) { sicher = true; beschrifte(); return; }
    const res = await sende(ctx, { t: 'Assign', was: arg, wahl: [...w] }, melde);
    if (res && res.ok) ctx.close('ok');
  });
  const stand = (): void => { sperre(fertig, !antwort()); if (sicher) { sicher = false; beschrifte(); } };
  if (a.bild === 'halle') g.inhalt.append(hallenBild());

  if (a.art === 'zuweisen') {
    a.karten.forEach((k, i) => {
      const w = wahl(a.wahl.map(x => ({ id: x.id, titel: x.name })), () => fach[i] ?? null, v => { fach[i] = v; melde.setze(null); w.zeige(); stand(); }, k.titel);
      const karte = h('div', { class: 'gs-zkarte' }, zeile({ titel: k.titel, unter: k.text, mehrzeilig: true, symbol: a.symbol ?? 'paket' }), w.el);
      karte.dataset.id = 'karte-' + k.id;
      g.inhalt.append(karte);
    });
  } else {
    const reihe = h('div', { class: a.wahl.some(x => x.hex) ? 'gs-wandwahl' : 'gs-stapel' });
    const male = (): void => {
      reihe.textContent = '';
      for (const x of a.wahl) {
        const an = auswahl.includes(x.id);
        const tipp = (): void => {
          melde.setze(null);
          if (a.art === 'eine') auswahl = [x.id];
          else if (an) auswahl = auswahl.filter(v => v !== x.id);
          else auswahl = [...auswahl, x.id].slice(-a.anzahl);
          male(); stand();
        };
        const el = x.hex
          ? taste('gs-wandf' + (an ? ' an' : ''), [h('span', { class: 'gs-fleck', style: 'background:' + x.hex }), h('span', { class: 'gs-tl' }, x.name)], tipp)
          : zeile({ titel: x.name, unter: x.unter, mehrzeilig: true, symbol: a.symbol ?? 'pflanze', gewaehlt: an, status: an ? (a.status ?? 'Liegt aus') : undefined, tipp });
        el.dataset.id = 'wahl-' + x.id; if (an) el.setAttribute('aria-pressed', 'true');
        reihe.append(el);
      }
    };
    male(); g.inhalt.append(reihe);
  }
  stand();
  g.fuss.append(melde.el, fertig, neben('Später', () => ctx.close()));
  return { el: g.el, closable: true, onBack: () => false };
};
