/**
 * Fensterbank (M04/M05): drei Töpfe als Auswahlleiste. Je Topf nur die Taste, die gerade ausführbar ist:
 * Untersuchen → Topf drehen und fotografieren (Sucher mit Auslöser) → in M05 am reifen Topf die blaue Glocke pflücken.
 */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { fotoZahl, stufeText, topfAktion, topfName, topfStatus, topfTitel } from './logik';
import { fokus, haupt, hinweis, lies, neben, sende, sym, taste, zeile } from './teile';
import { GRUND, ZEICHEN } from './vorgaben';

export const fensterbank: ScreenFn = (ctx, arg) => {
  const s0 = lies(ctx);
  // Start beim Topf aus dem Aufruf, sonst beim ersten, an dem es etwas zu tun gibt.
  let wahl = 0;
  if (s0) {
    const perArg = s0.pots.findIndex(p => p.id === arg);
    const offen = s0.pots.findIndex(p => { const a = topfAktion(s0, p); return a !== 'keine' && a !== 'unreif'; });
    wahl = perArg >= 0 ? perArg : offen >= 0 ? offen : 0;
    ctx.host.focus('fensterbank', s0.pots[wahl]?.id);
  } else ctx.host.focus('fensterbank');

  const melde = hinweis();
  /** Sucher offen: der Topf ist umgedreht, der Auslöser wartet */
  let sucher: { pot: string } | null = null;
  let beschaeftigt = false;
  let weg = false;
  let sig = '';

  const g = fokus('fensterbank', () => { if (!onBack()) ctx.close(); });
  const leiste = h('div', { class: 'gs-toepfe', role: 'tablist', 'aria-label': 'Töpfe auf der Fensterbank' });
  const merkmale = h('div', { class: 'gs-stapel' });
  const fortschritt = h('div', { class: 'gs-fort aus' });
  g.inhalt.append(fortschritt, merkmale);
  g.fuss.append(melde.el);
  const aktion = h('div', { class: 'gs-aktion' });
  g.fuss.append(aktion, leiste);

  // Sucher: Rahmen über dem freien Bildteil, Auslöser und Abbrechen unten.
  const blitz = h('div', { class: 'gs-blitz' });
  const rahmen = h('div', { class: 'gs-sucher aus' },
    h('div', { class: 'gs-rahmen' }, h('i', {}), h('i', {}), h('i', {}), h('i', {}), h('span', { class: 'gs-shin' }, 'Bodenzeichen in den Rahmen')),
    blitz);
  g.oben.append(rahmen);

  const stelleZurueck = async (): Promise<void> => {
    const pot = sucher?.pot; sucher = null;
    if (pot) { try { await ctx.host.turnPot(pot, false); } catch { /* Darstellung darf den Ablauf nicht aufhalten */ } }
  };
  const onBack = (): boolean => {
    if (beschaeftigt) return true;
    if (sucher) { beschaeftigt = true; void stelleZurueck().then(() => { beschaeftigt = false; sig = ''; zeige(); }); sig = ''; zeige(); return true; }
    return false;
  };

  const waehle = (i: number): void => {
    if (beschaeftigt || sucher || i === wahl) return;
    wahl = i; melde.setze(null); sig = '';
    const s = lies(ctx); if (s) ctx.host.focus('fensterbank', s.pots[i]?.id);
    ctx.host.sound('tipp');
    zeige();
  };

  const zeige = (): void => {
    const s = lies(ctx); if (!s || weg) return;
    if (wahl >= s.pots.length) wahl = 0;
    const p = s.pots[wahl]; if (!p) return;
    const akt = topfAktion(s, p); const fotos = fotoZahl(s);
    const neu = JSON.stringify([wahl, s.pots, s.mission.step, s.mission.done.length, !!sucher, beschaeftigt]);
    if (neu === sig) return; sig = neu;
    g.el.classList.toggle('gs-imsucher', !!sucher);
    rahmen.classList.toggle('aus', !sucher);

    const titel = topfTitel(s, p, wahl);
    g.setKopf('Fensterbank / Topf ' + String(wahl + 1).padStart(2, '0') + ' von ' + String(s.pots.length).padStart(2, '0'), titel,
      p.untersucht ? stufeText(p) : 'Noch nicht untersucht');

    const inM04 = s.mission.step === 'm04.toepfe';
    fortschritt.classList.toggle('aus', !inM04 && !(s.mission.step === 'm04.paula'));
    fortschritt.textContent = ''; fortschritt.append(sym('kamera', 20), h('span', {}, 'Fotos ' + fotos + '/' + s.pots.length));

    merkmale.textContent = '';
    if (p.untersucht) {
      merkmale.append(zeile({
        titel: p.fotografiert ? 'Bodenzeichen ' + ZEICHEN[p.zeichen - 1] : 'Bodenzeichen',
        unter: p.fotografiert ? 'Fotografiert · liegt im Album' : 'Unter dem Topf eingeritzt. Dreh ihn um.',
        status: p.fotografiert ? 'Erledigt' : undefined, symbol: 'kamera',
      }));
      if (p.gepflueckt) merkmale.append(zeile({ titel: 'Blaue Glocke', unter: 'Gepflückt · liegt im Rucksack', status: 'Erledigt', symbol: 'pflanze' }));
    }

    aktion.textContent = '';
    if (sucher) {
      const ausloeser = taste('gs-ausloeser taste', [sym('kamera', 32)], async () => {
        const pot = sucher?.pot; if (!pot) return;
        beschaeftigt = true;
        const res = await sende(ctx, { t: 'PhotographPot', pot }, melde);
        if (res && res.ok) {
          ctx.host.sound('kamera');
          if (!lies(ctx)?.settings.wenigerBewegung) { blitz.classList.remove('an'); void blitz.offsetWidth; blitz.classList.add('an'); }
          const foto = res.events.find(e => e.t === 'photo');
          const n = foto && foto.t === 'photo' ? foto.n : fotoZahl(lies(ctx) ?? s);
          await stelleZurueck();
          melde.setze(n >= 3 ? 'Foto 3/3. Alle drei gehen an Paula – schau aufs Handy.' : 'Foto ' + n + '/3 liegt im Album.', 'gut');
          // Weiter zum nächsten Topf, an dem noch etwas offen ist.
          const jetzt = lies(ctx);
          if (jetzt) { const i = jetzt.pots.findIndex(q => topfAktion(jetzt, q) !== 'keine'); if (i >= 0 && i !== wahl) { wahl = i; ctx.host.focus('fensterbank', jetzt.pots[i].id); } }
        }
        beschaeftigt = false; sig = ''; zeige();
      });
      ausloeser.setAttribute('aria-label', 'Foto auslösen');
      aktion.append(h('div', { class: 'gs-sucherzeile' },
        neben('Abbrechen', () => { onBack(); }),
        ausloeser,
        h('span', { class: 'gs-sucherinfo' }, 'Foto ' + Math.min(fotos + 1, s.pots.length) + '/' + s.pots.length)));
    } else if (akt === 'untersuchen') {
      aktion.append(haupt('Untersuchen', async () => {
        const res = await sende(ctx, { t: 'ExaminePot', pot: p.id }, melde);
        if (res && res.ok) { ctx.host.sound('pflanze'); sig = ''; zeige(); }
      }));
    } else if (akt === 'foto') {
      aktion.append(haupt('Topf drehen und fotografieren', async () => {
        beschaeftigt = true; melde.setze(null);
        try { await ctx.host.turnPot(p.id, true); } catch { /* ohne Drehbild geht es trotzdem weiter */ }
        beschaeftigt = false;
        if (weg) return;
        sucher = { pot: p.id }; sig = ''; zeige();
      }));
    } else if (akt === 'pfluecken') {
      aktion.append(haupt('Blaue Glocke pflücken', async () => {
        const res = await sende(ctx, { t: 'PickBell', pot: p.id }, melde);
        if (res && res.ok) { ctx.host.sound('pflanze'); melde.setze('Die Glocke liegt im Rucksack. Der Arbeitstisch steht an der Innenwand.', 'gut'); sig = ''; zeige(); }
      }));
    } else if (akt === 'unreif') {
      aktion.append(h('p', { class: 'gs-grund' }, sym('schloss', 20), h('span', {}, GRUND.nicht_reif)));
    } else if (s.mission.step === 'm04.paula' || (inM04 && fotos >= s.pots.length)) {
      aktion.append(neben('Handy öffnen', () => { ctx.close(); ctx.openPhone('chat'); }, 'telefon'));
    } else if (s.mission.step === 'm05.tisch') {
      aktion.append(haupt('Fertig', () => ctx.close('tisch')));
    } else if (!inM04 && s.mission.step !== 'm05.glocke') {
      aktion.append(h('p', { class: 'gs-grund' }, h('span', {}, 'Hier gibt es gerade nichts zu tun. Die Töpfe wachsen in Ruhe weiter.')));
    }

    // Auswahlleiste: drei Karten, Status immer als Wort.
    leiste.textContent = '';
    leiste.classList.toggle('aus', !!sucher);
    s.pots.forEach((q, i) => {
      const b = taste('gs-topf taste' + (i === wahl ? ' an' : ''), [
        h('span', { class: 'gs-tname' }, topfName(q, i)), h('span', { class: 'gs-tstat' }, topfStatus(s, q)),
      ], () => waehle(i));
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === wahl ? 'true' : 'false'); b.dataset.pot = q.id;
      leiste.append(b);
    });
  };
  zeige();

  return {
    el: g.el,
    closable: true,
    onBack,
    refresh: zeige,
    dispose() {
      weg = true;
      const pot = sucher?.pot; sucher = null;
      if (pot) void ctx.host.turnPot(pot, false).catch(() => undefined);
      ctx.host.focus(null);
    },
  };
};
