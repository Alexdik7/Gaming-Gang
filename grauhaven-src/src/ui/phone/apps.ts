/**
 * Kiezphone – die Ansichten (Startbildschirm und Apps der Etappe 1). Jede Ansicht liefert eine Signatur aus dem
 * Spielzustand und baut ihr DOM erst, wenn sich diese Signatur ändert. Inhalte kommen aus dem GameState,
 * hier stehen nur Beschriftungen.
 */
import type { CmdResult, CommandBody, GameState, NpcId } from '../../domain/types';
import type { UiHost } from '../../app/contracts';
import { h, tap, euro } from '../dom';
import { icon } from '../icons';
import type { IconName } from '../icon-names';
import {
  type AppId, NPC_NAME, ROEMISCH, albumSicht, auftragsKarten, berichtSicht, fotoText, gespraeche, kacheln,
  neuesteNachricht, rucksack, tagText, ungelesen, verlauf, zeichenVon, zeit, zielSicht,
} from './modell';
import { bildEl, floraSvg, topfFotoSvg } from './bilder';
import { karteSvg, routenLaenge } from './karte';

/** Wo das Handy gerade steht: Startbildschirm, eine App oder ein Gespräch im KiezChat. */
export type Sicht = { app: 'start' } | { app: AppId; kontakt?: NpcId };

export function sichtSchluessel(s: Sicht): string { return s.app + ('kontakt' in s && s.kontakt ? ':' + s.kontakt : ''); }

export interface AppCtx {
  host: UiHost;
  /** in eine Ansicht wechseln (legt sie auf den Verlauf) */
  gehe(s: Sicht): void;
  /** Zurück-Taste oben links: Gespräch → App → Startbildschirm → Handy zu */
  zurueck(): void;
  /** Handy schließen (z. B. „Ziel verfolgen“) */
  schliesse(): void;
  /** App öffnen; „Einstellungen“ öffnet den eigenen Bildschirm */
  oeffneApp(id: AppId): void;
  /** Befehl senden; die Taste bleibt gesperrt, bis die Antwort da ist. Bei !ok erscheint der Grund als Hinweis. */
  sende(body: CommandBody, taste?: HTMLElement): Promise<CmdResult | null>;
  /** rundes Porträt (lädt nach, bis dahin der Anfangsbuchstabe) */
  portraet(id: NpcId | 'du', px: number): HTMLElement;
  /** frisch freigeschaltete Apps (Punkt an der Kachel) */
  neu: ReadonlySet<AppId>;
}

export interface Ansicht {
  /** ändert sich genau dann, wenn die Ansicht neu gebaut werden muss */
  sig: string;
  baue(): HTMLElement;
  /** Liste beim ersten Zeigen und bei neuen Einträgen ans Ende rollen (Chat) */
  ansEnde?: boolean;
}

/* ------------------------------ Bausteine ------------------------------ */

function kopf(ctx: AppCtx, ober: string, zurueckText: string): HTMLElement {
  const z = h('button', { class: 'zurueck taste', 'aria-label': zurueckText }, icon('zurueck', 24));
  tap(z, () => ctx.zurueck());
  return h('div', { class: 'kopf' }, z, h('div', { class: 'oberzeile' }, ober));
}

function seite(ctx: AppCtx, o: { ober: string; titel: string | HTMLElement; zurueck?: string; klasse?: string }, liste: HTMLElement, fuss?: HTMLElement | null): HTMLElement {
  const titel = typeof o.titel === 'string' ? h('h1', { class: 'titel h-titel' }, o.titel) : o.titel;
  return h('div', { class: 'h-seite ' + (o.klasse ?? '') }, kopf(ctx, o.ober, o.zurueck ?? 'Zurück zum Startbildschirm'), titel, liste, fuss ?? null);
}

interface ZeileOpt { t: string; u?: string; links?: Node | null; wert?: string; status?: string; winkel?: boolean; tipp?: () => void; klasse?: string; label?: string }

function zeile(o: ZeileOpt): HTMLElement {
  const kinder = [
    o.links ?? null,
    h('span', { class: 'txt' }, h('span', { class: 'zt' }, o.t), o.u ? h('span', { class: 'zu' }, o.u) : null),
    o.wert ? h('span', { class: 'wert' }, o.wert) : null,
    o.status ? h('span', { class: 'status' }, o.status) : null,
    o.winkel && o.tipp ? h('span', { class: 'winkel' }, icon('winkel', 20)) : null,
  ];
  if (!o.tipp) return h('div', { class: 'zeile h-ruhig ' + (o.klasse ?? '') }, ...kinder);
  const el = h('button', { class: 'zeile ' + (o.klasse ?? ''), 'aria-label': o.label ?? null }, ...kinder);
  tap(el, o.tipp);
  return el;
}

const symKreis = (name: IconName, klasse = ''): HTMLElement => h('span', { class: 'h-symkreis ' + klasse }, icon(name, 22));
const leer = (text: string): HTMLElement => h('div', { class: 'zeile h-ruhig h-leer' }, h('span', { class: 'txt' }, h('span', { class: 'zu' }, text)));
const abschnitt = (text: string): HTMLElement => h('h2', { class: 'abschnitt h-abschnitt' }, text);
const liste = (klasse: string, ...kinder: Array<Node | null>): HTMLElement => h('div', { class: 'liste ' + klasse }, ...kinder);
const feld = (name: string, wert: string, klasse = ''): HTMLElement =>
  h('div', { class: 'h-feld ' + klasse }, h('span', { class: 'h-feld-n' }, name), h('span', { class: 'h-feld-w' }, wert));
const plus = (cent: number): string => (cent > 0 ? '+' : '') + euro(cent);

/* ---------------------------- Startbildschirm ---------------------------- */

function start(s: GameState, ctx: AppCtx): Ansicht {
  const k = kacheln(s, ctx.neu);
  const n = neuesteNachricht(s);
  const ober = `${tagText(s.clock.day)} / ${zeit(s.clock.minute)}`;
  const chatFrei = k.some(x => x.id === 'kontakte');
  return {
    sig: JSON.stringify([ober, k, n && chatFrei ? [n.id, n.gelesen] : 0]),
    baue() {
      const karte = n && chatFrei
        ? zeile({
          t: NPC_NAME[n.kontakt], u: n.text || fotoText(n.fotos?.length ?? 0), winkel: true, klasse: 'h-nachricht' + (n.gelesen ? '' : ' neu'),
          links: n.gelesen ? null : h('span', { class: 'h-neupunkt' }),
          label: `${n.gelesen ? 'Nachricht' : 'Neue Nachricht'} von ${NPC_NAME[n.kontakt]}: ${n.text}`,
          tipp: () => ctx.gehe({ app: 'kontakte', kontakt: n.kontakt }),
        })
        : leer('Noch keine Nachrichten');
      const raster = h('div', { class: 'h-raster' });
      for (const x of k) {
        const b = h('button', { class: 'h-kachel taste', 'aria-label': x.name + (x.punkt ? ', neu' : '') },
          icon(x.icon, 28), h('span', { class: 'h-kachel-name' }, x.name), x.punkt ? h('span', { class: 'h-punkt' }) : null);
        tap(b, () => ctx.oeffneApp(x.id));
        raster.append(b);
      }
      return seite(ctx, { ober, titel: 'Kiezphone', zurueck: 'Handy schließen', klasse: 'h-start' }, liste('h-startliste', karte, raster));
    },
  };
}

/* ------------------------- Kontakte und KiezChat ------------------------- */

function kontakte(s: GameState, ctx: AppCtx): Ansicht {
  const g = gespraeche(s);
  return {
    sig: JSON.stringify(g),
    baue() {
      const zeilen = g.map(x => zeile({
        t: x.name, u: x.letzte, links: ctx.portraet(x.id, 48), winkel: true, klasse: x.ungelesen ? 'neu' : '',
        status: x.ungelesen ? 'Neu' : undefined,
        label: `${x.name}${x.ungelesen ? ', neue Nachricht' : ''}: ${x.letzte}`,
        tipp: () => ctx.gehe({ app: 'kontakte', kontakt: x.id }),
      }));
      return seite(ctx, { ober: 'KiezChat / Kontakte', titel: 'Kontakte' }, liste('', ...(zeilen.length ? zeilen : [leer('Noch keine Kontakte')])));
    },
  };
}

function chat(s: GameState, ctx: AppCtx, kontakt: NpcId): Ansicht {
  const ms = verlauf(s, kontakt);
  return {
    sig: JSON.stringify(ms.map(m => [m.id, m.gelesen, m.order ? s.orders.find(o => o.id === m.order)?.status : 0])),
    ansEnde: true,
    baue() {
      const kinder: HTMLElement[] = [];
      let tag = -1;
      for (const m of ms) {
        if (m.day !== tag) { tag = m.day; kinder.push(h('div', { class: 'h-tag' }, tagText(m.day))); }
        const ich = m.von === 'du';
        const fotos = m.fotos?.length
          ? h('div', { class: 'h-fotos' }, ...m.fotos.map((f, i) => bildEl(topfFotoSvg(zeichenVon(s, f, i + 1)), 'h-foto', `Foto: Bodenzeichen ${ROEMISCH[zeichenVon(s, f, i + 1)]}`)))
          : null;
        let zumAuftrag: HTMLElement | null = null;
        const auftrag = m.order ? s.orders.find(o => o.id === m.order) : undefined;
        if (auftrag) {
          zumAuftrag = h('button', { class: 'h-blasentaste taste' }, icon('auftraege', 20), h('span', {}, auftrag.status === 'angeboten' ? 'Anfrage ansehen' : 'Zum Auftrag'));
          tap(zumAuftrag, () => ctx.gehe({ app: 'auftraege' }));
        }
        kinder.push(h('div', { class: 'h-blase' + (ich ? ' ich' : '') + (!ich && !m.gelesen ? ' neu' : '') },
          fotos, m.text ? h('p', { class: 'h-btext' }, m.text) : null, zumAuftrag,
          h('span', { class: 'h-bzeit' }, (ich ? 'Du · ' : '') + zeit(m.minute) + (!ich && !m.gelesen ? ' · Neu' : ''))));
      }
      if (!kinder.length) kinder.push(leer('Noch keine Nachrichten'));
      const titel = h('h1', { class: 'titel h-titel h-chatkopf' }, ctx.portraet(kontakt, 44), h('span', {}, NPC_NAME[kontakt]));
      return seite(ctx, { ober: 'KiezChat / ' + NPC_NAME[kontakt], titel, zurueck: 'Zurück zu den Kontakten', klasse: 'h-chatseite' }, liste('h-chat', ...kinder));
    },
  };
}

/* ------------------------------- Aufträge ------------------------------- */

function auftraege(s: GameState, ctx: AppCtx): Ansicht {
  const karten = auftragsKarten(s);
  return {
    sig: JSON.stringify(karten.map(k => [k.id, k.status, k.preis, k.quittung?.id, k.nachricht?.id])),
    baue() {
      const offen = karten.find(k => k.annehmbar) ?? null;
      const aktiv = karten.find(k => k.status === 'aktiv') ?? null;
      const els = karten.map(k => {
        const karte = h('div', { class: 'h-auftrag st-' + k.status },
          h('div', { class: 'h-auftrag-kopf' }, ctx.portraet(k.von, 52),
            h('span', { class: 'txt' }, h('span', { class: 'zt' }, k.wer), h('span', { class: 'zu' }, k.status === 'angeboten' ? 'Fragt bei dir an' : k.status === 'aktiv' ? 'Wartet auf dich' : 'Hat sein Muster')),
            h('span', { class: 'h-status st-' + k.status }, k.statusWort)),
          feld('Was', k.was), feld('Wo', k.wo), feld('Preis', euro(k.preis) + ' fest', 'h-preis'),
          k.quittung ? feld('Quittung', `${plus(k.quittung.cent)} · ${zeit(k.quittung.minute)} Uhr`, 'h-quittung') : null);
        if (k.nachricht) {
          const n = k.nachricht;
          const b = h('button', { class: 'h-feld h-feldtaste taste' }, h('span', { class: 'h-feld-n' }, 'Nachricht'), h('span', { class: 'h-feld-w h-kurz' }, n.text), h('span', { class: 'winkel' }, icon('winkel', 20)));
          tap(b, () => ctx.gehe({ app: 'kontakte', kontakt: n.kontakt }));
          karte.append(b);
        }
        return karte;
      });
      let fuss: HTMLElement | null = null;
      if (offen) {
        const b = h('button', { class: 'haupt h-fuss' }, 'Auftrag annehmen');
        tap(b, () => { void ctx.sende({ t: 'AcceptOrder', order: offen.id }, b); });
        fuss = b;
      } else if (aktiv) {
        const b = h('button', { class: 'haupt h-fuss' }, 'Ziel verfolgen');
        tap(b, () => ctx.schliesse());
        fuss = b;
      }
      const erster = karten[0];
      const ober = erster ? `${erster.wer} / ${erster.statusWort}` : 'Kiezphone / Aufträge';
      return seite(ctx, { ober, titel: 'Aufträge' }, liste('', ...(els.length ? els : [leer('Keine offenen Aufträge')])), fuss);
    },
  };
}

/* --------------------------------- Ziele --------------------------------- */

function ziele(s: GameState, ctx: AppCtx): Ansicht {
  const z = zielSicht(s);
  return {
    sig: JSON.stringify(z),
    baue() {
      const kinder: HTMLElement[] = [];
      if (z.aktuell) {
        const sichtbar = z.aktuell.schritte.filter(x => x.erledigt || x.aktiv);
        kinder.push(h('div', { class: 'h-mission' },
          h('div', { class: 'h-mission-kopf' }, h('span', { class: 'abschnitt' }, z.aktuell.titel), h('span', { class: 'h-status st-aktiv' }, 'Aktiv')),
          ...sichtbar.map(x => h('div', { class: 'h-schritt' + (x.erledigt ? ' fertig' : ' jetzt') },
            icon(x.erledigt ? 'ok' : 'ziel', 22), h('span', { class: 'h-schritt-t' }, x.text),
            h('span', { class: 'h-schritt-s' }, x.erledigt ? 'Erledigt' : (x.zusatz || 'Jetzt'))))));
      } else if (z.frei) {
        kinder.push(zeile({ t: 'Etappe 1 geschafft', u: 'Sieh dich in Ruhe im Kiez um.', links: symKreis('ok'), status: 'Erledigt', klasse: 'h-hoch' }));
        kinder.push(zeile({ t: 'Platter Hinterreifen', u: 'Folgt in der nächsten Etappe', links: symKreis('schloss', 'zu'), klasse: 'gesperrt h-hoch' }));
      }
      if (z.erledigt.length) {
        kinder.push(abschnitt('Geschafft'));
        for (const m of z.erledigt) kinder.push(zeile({ t: m.titel, u: 'Mission ' + m.id.slice(1), links: symKreis('ok'), status: 'Erledigt', klasse: 'h-hoch' }));
      }
      if (!kinder.length) kinder.push(leer('Noch kein Ziel'));
      let fuss: HTMLElement | null = null;
      if (z.aktuell) { fuss = h('button', { class: 'haupt h-fuss' }, 'Ziel verfolgen'); tap(fuss, () => ctx.schliesse()); }
      return seite(ctx, { ober: 'Kapitel 1 / ' + z.zaehler, titel: 'Ziele' }, liste('', ...kinder), fuss);
    },
  };
}

/* --------------------------------- Album --------------------------------- */

function album(s: GameState, ctx: AppCtx): Ansicht {
  const a = albumSicht(s);
  return {
    sig: JSON.stringify(a),
    baue() {
      const kinder: HTMLElement[] = [];
      if (a.fotos.length) {
        kinder.push(h('div', { class: 'h-album' }, ...a.fotos.map(f => h('figure', { class: 'h-albumfoto' },
          bildEl(topfFotoSvg(f.zeichen), 'h-foto', `${f.titel}: Bodenzeichen ${ROEMISCH[f.zeichen]}`),
          h('figcaption', {}, h('span', { class: 'h-fototitel' }, f.titel), h('span', { class: 'h-fotozeichen' }, 'Zeichen ' + ROEMISCH[f.zeichen]))))));
      } else kinder.push(leer('Noch keine Fotos'));
      if (a.flora.length) {
        kinder.push(abschnitt('Lexikon'));
        for (const f of a.flora) {
          kinder.push(h('div', { class: 'h-flora' }, bildEl(floraSvg(), 'h-florabild', f.titel),
            h('span', { class: 'txt' }, h('span', { class: 'oberzeile' }, 'Eintrag 001'), h('span', { class: 'zt' }, f.titel),
              h('span', { class: 'zu' }, `Drei blaue Glocken · ${tagText(f.day)}`))));
        }
      }
      const n = a.fotos.length;
      return seite(ctx, { ober: `Fotos / ${n} von 3`, titel: 'Album' }, liste('', ...kinder));
    },
  };
}

/* -------------------------------- Rucksack -------------------------------- */

function rucksackApp(s: GameState, ctx: AppCtx): Ansicht {
  const r = rucksack(s);
  return {
    sig: JSON.stringify(r),
    baue() {
      const zeilen = r.map(x => zeile({ t: x.name, u: x.text, links: symKreis(x.icon), wert: x.anzahl + ' ×', klasse: 'h-hoch' }));
      const ober = `Inventar / ${r.length} ${r.length === 1 ? 'Platz' : 'Plätze'} belegt`;
      return seite(ctx, { ober, titel: 'Rucksack' }, liste('', ...(zeilen.length ? zeilen : [leer('Der Rucksack ist leer')])));
    },
  };
}

/* --------------------------------- Bericht --------------------------------- */

function bericht(s: GameState, ctx: AppCtx): Ansicht {
  const b = berichtSicht(s);
  return {
    sig: JSON.stringify([b, s.clock.day]),
    baue() {
      const kinder: HTMLElement[] = [
        h('div', { class: 'h-summen' },
          feld('Startguthaben', euro(b.start)), feld('Einnahmen', b.einnahmen ? plus(b.einnahmen) : 'Keine'),
          feld('Ausgaben', b.ausgaben ? euro(-Math.abs(b.ausgaben)) : 'Keine'), feld('Kontostand', euro(b.stand), 'h-stand')),
        abschnitt('Quittungen'),
      ];
      if (b.quittungen.length) {
        for (const q of b.quittungen) {
          kinder.push(zeile({ t: q.text, u: zeit(q.minute) + ' Uhr', links: symKreis(q.cent < 0 ? 'kasse' : 'geld', q.cent < 0 ? 'minus' : ''), wert: plus(q.cent), klasse: 'h-hoch' + (q.cent < 0 ? ' h-minus' : '') }));
        }
      } else kinder.push(leer('Heute noch keine Buchung'));
      return seite(ctx, { ober: `${tagText(s.clock.day)} / Zwischenstand`, titel: 'Bericht' }, liste('', ...kinder));
    },
  };
}

/* ---------------------------------- Karte ---------------------------------- */

function karte(_s: GameState, ctx: AppCtx): Ansicht {
  let d: { du: { x: number; y: number; z: number }; ziel: { x: number; y: number; z: number } | null; route: Array<{ x: number; y: number; z: number }> };
  try { d = ctx.host.mapData(); } catch { d = { du: { x: 4, y: 0, z: 4 }, ziel: null, route: [] }; }
  const r1 = (v: number): number => Math.round(v * 2) / 2;
  return {
    sig: JSON.stringify([r1(d.du.x), r1(d.du.z), d.ziel ? [r1(d.ziel.x), r1(d.ziel.z)] : 0, d.route.length]),
    baue() {
      const m = d.ziel ? Math.round(routenLaenge(d.du, d.route.length ? d.route : [d.ziel])) : 0;
      const legende = h('div', { class: 'h-legende' },
        h('span', { class: 'h-leg' }, h('span', { class: 'h-leg-du' }), 'Du'),
        d.ziel ? h('span', { class: 'h-leg' }, h('span', { class: 'h-leg-ziel' }), 'Ziel') : null,
        d.ziel ? h('span', { class: 'h-leg' }, h('span', { class: 'h-leg-route' }), `Route · ${m} m`) : h('span', { class: 'h-leg' }, 'Kein Ziel gesetzt'));
      const bild = h('div', { class: 'h-kartenbild', html: karteSvg(d) });
      return seite(ctx, { ober: 'Kiezstraße / Block 24', titel: 'Karte' }, liste('h-kartenliste', bild, legende));
    },
  };
}

/** Ansicht zur aktuellen Lage des Handys. */
export function ansicht(sicht: Sicht, s: GameState, ctx: AppCtx): Ansicht {
  switch (sicht.app) {
    case 'start': return start(s, ctx);
    case 'kontakte': return sicht.kontakt ? chat(s, ctx, sicht.kontakt) : kontakte(s, ctx);
    case 'auftraege': return auftraege(s, ctx);
    case 'ziele': return ziele(s, ctx);
    case 'album': return album(s, ctx);
    case 'rucksack': return rucksackApp(s, ctx);
    case 'bericht': return bericht(s, ctx);
    case 'karte': return karte(s, ctx);
    default: return start(s, ctx);
  }
}

/** Nachrichten, die beim Zeigen dieser Ansicht als gelesen gemeldet werden (Chat offen, Auftragskarte mit Nachricht). */
export function zuLesen(sicht: Sicht, s: GameState): string[] {
  if (sicht.app === 'kontakte' && sicht.kontakt) return ungelesen(s, sicht.kontakt).map(m => m.id);
  if (sicht.app === 'auftraege') return ungelesen(s).filter(m => !!m.order).map(m => m.id);
  return [];
}
