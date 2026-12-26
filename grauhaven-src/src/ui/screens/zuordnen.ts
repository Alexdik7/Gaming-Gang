/**
 * Karten-Aufgaben (Etappe 2 Teil 2): Aufträge verteilen (M11), Abholtage zuordnen (M12), Schildfarbe wählen (M13),
 * Sortiment auslegen (M16). Die Aufgabe selbst steht in content/aufgaben.ts; geprüft wird in der Simulation.
 * Eine falsche Antwort kostet nichts: Der Hinweis sagt, was nicht passt, und die Auswahl bleibt stehen.
 */
import { h } from '../dom';
import type { ScreenFn } from './types';
import type { AssignId } from '../../domain/types';
import { AUFGABEN } from '../../content/aufgaben';
import { fokus, haupt, hinweis, neben, sende, sperre, taste, wahl, zeile } from './teile';

const istAufgabe = (v: string | undefined): v is AssignId => v === 'm11' || v === 'm12' || v === 'm13' || v === 'm16';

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
  const fertig = haupt(a.knopf, async () => {
    const w = antwort(); if (!w) return;
    const res = await sende(ctx, { t: 'Assign', was: arg, wahl: [...w] }, melde);
    if (res && res.ok) ctx.close('ok');
  });
  const stand = (): void => { sperre(fertig, !antwort()); };

  if (a.art === 'zuweisen') {
    a.karten.forEach((k, i) => {
      const w = wahl(a.wahl.map(x => ({ id: x.id, titel: x.name })), () => fach[i] ?? null, v => { fach[i] = v; melde.setze(null); w.zeige(); stand(); }, k.titel);
      const karte = h('div', { class: 'gs-zkarte' }, zeile({ titel: k.titel, unter: k.text, mehrzeilig: true, symbol: 'paket' }), w.el);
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
          : zeile({ titel: x.name, unter: x.unter, mehrzeilig: true, symbol: 'pflanze', gewaehlt: an, status: an ? 'Liegt aus' : undefined, tipp });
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
