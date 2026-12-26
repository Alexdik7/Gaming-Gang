/**
 * Einstellungen: Ton (wirkt sofort), Bild und Steuerung, Spielstand (speichern, exportieren, importieren), App (Version, Update, Lizenzen).
 * Alle Werte stehen im Spielzustand und werden von dort gelesen. Einzige Ausnahme: die Grafikstufe – sie gehört zum Gerät,
 * nicht zum Spielstand, und liegt deshalb unter GRAFIK_SCHLUESSEL im Gerätespeicher.
 */
import { padArt, setPadArt } from '../../input/pad';
import type { CameraChoice, GameState } from '../../domain/types';
import { clear, h } from '../dom';
import type { ScreenFn } from './types';
import { exportName, fehlerText, importVorschau, perfText, tagText, uhrText } from './logik';
import { blatt, bogen, frage, haupt, hinweis, lies, neben, schalter, sende, sperre, sym, taste, Unter, wahl, zeile, type Bogen } from './teile';

export const GRAFIK_SCHLUESSEL = 'krautkiez.grafik';
type Grafik = 'auto' | 2 | 1 | 0;
const GRAFIK: Array<{ id: Grafik; titel: string }> = [{ id: 'auto', titel: 'Auto' }, { id: 2, titel: 'Hoch' }, { id: 1, titel: 'Mittel' }, { id: 0, titel: 'Niedrig' }];
/** Gemerkte Grafikstufe dieses Geräts (Standard: Auto). */
export function grafikWahl(): Grafik {
  try { const v = localStorage.getItem(GRAFIK_SCHLUESSEL); return v === '2' ? 2 : v === '1' ? 1 : v === '0' ? 0 : 'auto'; } catch { return 'auto'; }
}
type TonArt = 'musik' | 'stimmen' | 'umgebung';

interface Regler { el: HTMLElement; zeige(): void }
/** Schieber 0–100 mit 48 px hoher Greiffläche. `live` wirkt bei jeder Bewegung, `fest` einmal beim Loslassen. */
function regler(titel: string, wert: () => number, live: (v: number) => void, fest: (v: number) => void | Promise<unknown>): Regler {
  const zahl = h('span', { class: 'gs-lwert' });
  const bahn = h('div', { class: 'gs-bahn', role: 'slider', tabindex: '0', 'aria-label': titel, 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span', { class: 'gs-schiene' }, h('span', { class: 'gs-fuell' })), h('span', { class: 'gs-griff' }));
  let zieht = -1; let v = 0;
  const male = (): void => {
    const p = Math.round(v * 100);
    zahl.textContent = p + ' %'; bahn.style.setProperty('--p', String(v));
    bahn.setAttribute('aria-valuenow', String(p)); bahn.setAttribute('aria-valuetext', p + ' Prozent');
  };
  const ausX = (x: number): void => {
    const r = bahn.getBoundingClientRect(); const rand = 14;
    const k = Math.min(1, Math.max(0, (x - r.left - rand) / Math.max(1, r.width - 2 * rand)));
    const neu = Math.round(k * 20) / 20;
    if (neu !== v) { v = neu; male(); live(v); }
  };
  bahn.addEventListener('pointerdown', e => { zieht = e.pointerId; try { bahn.setPointerCapture(zieht); } catch { /* egal */ } e.preventDefault(); e.stopPropagation(); bahn.classList.add('an'); ausX(e.clientX); });
  bahn.addEventListener('pointermove', e => { if (e.pointerId === zieht) ausX(e.clientX); });
  const ende = (e: PointerEvent): void => { if (e.pointerId !== zieht) return; zieht = -1; bahn.classList.remove('an'); void fest(v); };
  bahn.addEventListener('pointerup', ende); bahn.addEventListener('pointercancel', ende);
  bahn.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.05 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.05 : 0;
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const neu = Math.min(1, Math.max(0, Math.round((v + d) * 20) / 20));
    if (neu !== v) { v = neu; male(); live(v); void fest(v); }
  });
  const zeige = (): void => { if (zieht >= 0) return; const w = Math.min(1, Math.max(0, wert())); if (w !== v || !zahl.textContent) { v = w; male(); } };
  zeige();
  return { el: h('div', { class: 'gs-regler' }, h('div', { class: 'gs-label' }, h('span', {}, titel), zahl), bahn), zeige };
}

export const einstellungen: ScreenFn = (ctx, arg) => {
  const unter = new Unter();
  const melde = hinweis();
  let weg = false;
  const zeiger: Array<() => void> = [];
  const g = blatt('einstellungen', () => { if (!unter.zurueck()) ctx.close(); });
  g.setKopf(arg === 'start' || arg === 'pause' ? 'Krautkiez / System' : 'Kiezphone / System', 'Einstellungen', null);
  g.fuss.append(melde.el);
  const s0 = lies(ctx);
  const abschnitt = (titel: string): void => { g.inhalt.append(h('h2', { class: 'abschnitt gs-abschnitt' }, titel)); };
  const setze = async (key: keyof GameState['settings'], value: number | boolean): Promise<void> => { await sende(ctx, { t: 'SetSetting', key, value }, melde); zeige(); };

  if (!s0) g.inhalt.append(h('p', { class: 'gs-grund' }, sym('ziel', 20), h('span', {}, 'Ton, Kamera und Spielstand stellst du im laufenden Spiel ein. Öffne die Einstellungen dort über das Handy.')));

  /* ---------- Ton ---------- */
  if (s0) {
    abschnitt('Ton');
    for (const [art, titel] of [['musik', 'Musik'], ['stimmen', 'Stimmen'], ['umgebung', 'Umgebung']] as Array<[TonArt, string]>) {
      const r = regler(titel, () => lies(ctx)?.settings[art] ?? 0, v => { try { ctx.host.setVolume(art, v); } catch { /* Ton darf fehlen */ } }, v => setze(art, v));
      g.inhalt.append(r.el); zeiger.push(r.zeige);
    }
    const ut = schalter('Untertitel', 'Gesprochenes steht mit Sprechername im Bild', () => !!lies(ctx)?.settings.untertitel, v => setze('untertitel', v));
    g.inhalt.append(ut.el); zeiger.push(ut.zeige);
  }

  /* ---------- Bild und Steuerung ---------- */
  abschnitt('Bild und Steuerung');
  const grafikInfo = h('span', { class: 'gs-lwert' });
  const grafik = wahl(GRAFIK, grafikWahl, v => {
    try { ctx.host.setQuality(v); } catch (e) { melde.setze('Die Grafikstufe ließ sich nicht umstellen: ' + fehlerText(e), 'warn'); return; }
    try { localStorage.setItem(GRAFIK_SCHLUESSEL, String(v)); } catch { /* ohne Gerätespeicher gilt die Wahl bis zum Neustart */ }
    ctx.host.sound('tipp'); zeige();
  }, 'Grafik');
  g.inhalt.append(h('div', { class: 'gs-block' }, h('div', { class: 'gs-label' }, h('span', {}, 'Grafik'), grafikInfo), grafik.el));
  zeiger.push(grafik.zeige, () => {
    let q = -1; try { q = ctx.host.perf().quality; } catch { q = -1; }
    grafikInfo.textContent = q < 0 ? '' : 'Gerade aktiv: ' + (['Niedrig', 'Mittel', 'Hoch'][q] ?? '');
  });
  const perf = h('p', { class: 'gs-perf aus', role: 'status' });
  if (s0) {
    const kam = wahl<CameraChoice>([{ id: 'schulter', titel: 'Über die Schulter' }, { id: 'ich', titel: 'Ich-Ansicht' }], () => lies(ctx)?.camera ?? null,
      async v => { await sende(ctx, { t: 'SetCamera', choice: v }, melde); zeige(); }, 'Kamera-Standard');
    g.inhalt.append(h('div', { class: 'gs-block' }, h('div', { class: 'gs-label' }, h('span', {}, 'Kamera-Standard')), kam.el));
    const wb = schalter('Weniger Bewegung', 'Keine Kamerafahrten, Zahlen springen sofort', () => !!lies(ctx)?.settings.wenigerBewegung, v => setze('wenigerBewegung', v));
    const tm = schalter('Testmodus', 'Zeigt Bildrate und Last', () => !!lies(ctx)?.settings.testmodus, v => setze('testmodus', v));
    const sk = schalter('Steuerkreuz', 'Links und rechts drehen die Sicht, weiter außen rennst du. Aus = Joystick', () => padArt() === 'kreuz', v => { setPadArt(v ? 'kreuz' : 'stick'); zeige(); });
    g.inhalt.append(sk.el, wb.el, tm.el, perf);
    zeiger.push(kam.zeige, sk.zeige, wb.zeige, tm.zeige, () => {
      const an = !!lies(ctx)?.settings.testmodus;
      perf.classList.toggle('aus', !an);
      if (an) { try { perf.textContent = perfText(ctx.host.perf()); } catch { perf.textContent = 'Keine Messwerte.'; } }
    });
  }

  /* ---------- Spielstand ---------- */
  if (s0) {
    abschnitt('Spielstand');
    const standText = (): string => { const s = lies(ctx); return s ? tagText(s.clock.day) + ' · ' + uhrText(s.clock.minute) : ''; };
    const speichern = zeile({ titel: 'Jetzt speichern', unter: standText(), symbol: 'speichern', winkel: true, tipp: async () => {
      melde.setze(null);
      try {
        const ok = await ctx.host.session().save('hand');
        if (ok) { melde.setze('Gespeichert. Dein Stand ist sicher.', 'gut'); ctx.host.sound('bestaetigt'); }
        else { melde.setze('Speichern fehlgeschlagen. Versuch es noch einmal oder exportiere den Stand.', 'warn'); ctx.host.sound('fehler'); }
      } catch (e) { melde.setze('Speichern fehlgeschlagen: ' + fehlerText(e) + ' Exportiere den Stand, damit nichts verloren geht.', 'warn'); ctx.host.sound('fehler'); }
    } });
    zeiger.push(() => { const u = speichern.querySelector('.zu'); const t = standText(); if (u && u.textContent !== t) u.textContent = t; });
    g.inhalt.append(speichern,
      zeile({ titel: 'Exportieren', unter: 'Als Datei sichern oder als Text kopieren', symbol: 'export', winkel: true, tipp: () => exportBlatt() }),
      zeile({ titel: 'Importieren', unter: 'Datei wählen oder Text einfügen', symbol: 'import', winkel: true, tipp: () => importBlatt() }));
  }

  /* ---------- App ---------- */
  abschnitt('App');
  const update = zeile({ titel: 'Update suchen', unter: 'Prüft, ob eine neuere Version bereitliegt', symbol: 'import', winkel: true, tipp: async () => {
    let da = false; try { da = ctx.host.updateReady(); } catch { da = false; }
    if (!da) { melde.setze('Kein Update gefunden. Version ' + ctx.host.appVersion + ' ist die neueste, die dieses Gerät kennt.', 'info'); return; }
    if (lies(ctx)) {
      let ok = false; try { ok = await ctx.host.session().save('update'); } catch { ok = false; }
      if (!ok) { melde.setze('Vor dem Update muss gespeichert werden – das ist fehlgeschlagen. Das Update wartet.', 'warn'); ctx.host.sound('fehler'); return; }
    }
    melde.setze('Update wird geladen …', 'info');
    try { await ctx.host.applyUpdate(); } catch (e) { melde.setze('Update fehlgeschlagen: ' + fehlerText(e), 'warn'); ctx.host.sound('fehler'); }
  } });
  zeiger.push(() => {
    let da = false; try { da = ctx.host.updateReady(); } catch { da = false; }
    const t = update.querySelector('.zt'); const u = update.querySelector('.zu');
    if (t) t.textContent = da ? 'Update laden' : 'Update suchen';
    if (u) u.textContent = da ? 'Eine neue Version liegt bereit. Vorher wird gespeichert.' : 'Prüft, ob eine neuere Version bereitliegt';
  });
  const lizenz = h('a', { class: 'zeile gs-zeile', href: 'assets/LIZENZEN.md', target: '_blank', rel: 'noopener' },
    h('span', { class: 'txt' }, h('span', { class: 'zt' }, 'Lizenzen'), h('span', { class: 'zu' }, 'Schriften, Modelle und Werkzeuge · assets/LIZENZEN.md')),
    h('span', { class: 'winkel' }, sym('winkel', 20)));
  lizenz.addEventListener('pointerdown', e => e.stopPropagation());
  g.inhalt.append(zeile({ titel: 'Version', unter: 'Krautkiez – Das Vermächtnis der goldenen Anker', wert: ctx.host.appVersion }), update, lizenz);

  /* ---------- Export ---------- */
  function exportBlatt(): void {
    const s = lies(ctx); if (!s) return;
    let text = '';
    try { text = ctx.host.session().exportJson(); } catch (e) { melde.setze('Export fehlgeschlagen: ' + fehlerText(e), 'warn'); return; }
    const name = exportName(s);
    const m = hinweis();
    const feld = h('textarea', { class: 'gs-text-feld', readonly: true, rows: '5', 'aria-label': 'Spielstand als Text', spellcheck: 'false' });
    feld.value = text;
    feld.addEventListener('keydown', e => e.stopPropagation());
    const kopiere = async (): Promise<void> => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
        else { feld.focus(); feld.select(); if (!document.execCommand('copy')) throw new Error('Kopieren ist hier gesperrt'); }
        m.setze('Kopiert. Füg den Text in eine Notiz oder Nachricht ein.', 'gut');
      } catch { feld.focus(); feld.select(); m.setze('Kopieren hat nicht geklappt. Der Text ist markiert – kopier ihn von Hand.', 'warn'); }
    };
    const lade = (): void => {
      try {
        const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        const a = h('a', { href: url, download: name, class: 'aus' }); document.body.append(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        m.setze('Die Datei ' + name + ' wurde zum Sichern angeboten. Kommt nichts an, kopier den Text.', 'info');
      } catch (e) { m.setze('Die Datei ließ sich nicht anlegen: ' + fehlerText(e) + ' Kopier stattdessen den Text.', 'warn'); }
    };
    const b = bogen(g.el, unter, [
      h('h2', { class: 'abschnitt' }, 'Spielstand exportieren'),
      h('p', { class: 'gs-absatz' }, name + ' · ' + tagText(s.clock.day) + ' · ' + uhrText(s.clock.minute) + '. Auf dem iPhone ist der Text der sichere Weg.'),
      feld, m.el,
      h('div', { class: 'gs-paar' }, neben('Text kopieren', kopiere), haupt('Datei sichern', lade)),
      taste('gs-text taste', [h('span', { class: 'gs-tl' }, 'Schließen')], () => b.zu()),
    ]);
    b.el.classList.add('gs-frage');
  }

  /* ---------- Import ---------- */
  function importBlatt(): void {
    const m = hinweis();
    const vorschau = h('div', { class: 'gs-vorschau-liste' });
    const feld = h('textarea', { class: 'gs-text-feld', rows: '4', 'aria-label': 'Spielstand als Text einfügen', placeholder: 'Text des Spielstands hier einfügen', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off' });
    feld.addEventListener('keydown', e => e.stopPropagation());
    const datei = h('input', { type: 'file', accept: '.json,application/json,text/plain', class: 'gs-datei', tabindex: '-1', 'aria-hidden': 'true' });
    let b: Bogen | null = null;
    const pruefe = (): boolean => {
      const v = importVorschau(feld.value);
      clear(vorschau);
      if (!v.ok) { m.setze(feld.value.trim() ? v.fehler ?? 'Unlesbar.' : null, 'warn'); sperre(ersetzen, true); return false; }
      m.setze(null);
      for (const [k, w] of v.zeilen) vorschau.append(h('div', { class: 'gs-vz' }, h('span', {}, k), h('strong', {}, w)));
      if (!v.zeilen.length) vorschau.append(h('div', { class: 'gs-vz' }, h('span', {}, 'Inhalt'), h('strong', {}, 'Wird beim Laden geprüft')));
      sperre(ersetzen, false); return true;
    };
    feld.addEventListener('input', pruefe);
    datei.addEventListener('change', () => {
      const f = datei.files && datei.files[0]; if (!f) return;
      const leser = new FileReader();
      leser.onload = () => { feld.value = typeof leser.result === 'string' ? leser.result : ''; pruefe(); };
      leser.onerror = () => m.setze('Die Datei ließ sich nicht lesen. Füg den Text von Hand ein.', 'warn');
      leser.readAsText(f); datei.value = '';
    });
    const ersetzen = haupt('Stand ersetzen', async () => {
      if (!pruefe()) return;
      const ja = await frage(g.el, unter, {
        titel: 'Stand wirklich ersetzen?', ja: 'Ersetzen',
        text: ['Dein jetziger Stand wird überschrieben.', 'Exportier ihn vorher, wenn du ihn behalten willst. Der neue Stand wird erst geprüft – ist er fehlerhaft, bleibt alles, wie es ist.'],
      });
      if (!ja || weg) return;
      try {
        const res = await ctx.host.session().importJson(feld.value.trim());
        if (res.ok) { b?.zu(); melde.setze('Importiert. Der neue Stand ist geladen und gespeichert.', 'gut'); ctx.host.sound('bestaetigt'); zeige(); }
        else { m.setze('Import abgelehnt: ' + res.fehler + ' Dein jetziger Stand ist unverändert.', 'warn'); ctx.host.sound('fehler'); }
      } catch (e) { m.setze('Import fehlgeschlagen: ' + fehlerText(e) + ' Dein jetziger Stand ist unverändert.', 'warn'); ctx.host.sound('fehler'); }
    });
    sperre(ersetzen, true);
    b = bogen(g.el, unter, [
      h('h2', { class: 'abschnitt' }, 'Spielstand importieren'),
      h('p', { class: 'gs-absatz' }, 'Wähl die exportierte Datei oder füg den kopierten Text ein.'),
      datei, neben('Datei wählen', () => datei.click(), 'import'),
      feld, vorschau, m.el,
      h('div', { class: 'gs-paar' }, neben('Abbrechen', () => b?.zu()), ersetzen),
    ]);
    b.el.classList.add('gs-frage');
  }

  function zeige(): void { if (weg) return; for (const z of zeiger) z(); }
  zeige();
  const takt = window.setInterval(zeige, 1000);

  return {
    el: g.el,
    closable: true,
    onBack: () => unter.zurueck(),
    refresh: zeige,
    dispose() { weg = true; window.clearInterval(takt); unter.alleZu(); },
  };
};
