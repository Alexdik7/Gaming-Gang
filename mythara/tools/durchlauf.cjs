// Durchlauf-Test der Hauptgeschichte (Welt 1 und Ysmar): geht die Kette der Ziele Schritt für Schritt durch, indem die Flags gesetzt werden,
// die das Spiel an dieser Stelle setzt. Geprüft wird je Schritt: stimmt das angezeigte Ziel, kennt die Minikarte eine Zielkarte,
// gibt es einen Weg dorthin (zu Fuß oder per Windreise), und sind alle Pflicht-Tore vorher zu und nachher offen.
// Kein Ersatz für echtes Spielen: Kämpfe, Dialoge und Laufwege werden hier nicht gespielt.
// Aufruf: node mythara/tools/durchlauf.cjs   (Server: cd mythara && python3 -m http.server 8056)
const { chromium } = require('playwright');
const SCHRITTE = [ // [Flags, die jetzt dazukommen, erwarteter Anfang des Ziel-Titels, Karte, auf der man dabei steht]
  [{}, 'Ein besonderer Tag', 'lindenhain'], [{ intro: 1 }, 'Der erste Bund', 'lindenhain'], [{ starter: 1 }, 'Tovin wartet', 'lindenhain'], [{ tovin1: 1 }, 'Der Bericht', 'lindenhain'],
  [{ reiten: 1 }, 'Die Rankenhalle', 'lindenpfad'], [{ orden_5: 1 }, 'Der gesperrte Pass', 'lindenpfad'], [{ jost: 1, pass: 'gilde' }, 'Über den Grat', 'erlenpass'],
  [{ erlenfurt: 1 }, 'Drei Stimmen', 'erlenfurt'], [{ zugang: 'gilde' }, 'Die Windhalle', 'erlenfurt'], [{ orden_1: 1 }, 'Die Ätherpumpe', 'erlenfurt'],
  [{ pumpe: 'aus', kap1: 1 }, 'Die Funkenhalle', 'kuestenweg'], [{ orden_6: 1 }, 'Die Küstenstraße', 'kuestenweg'], [{ salzwacht: 1 }, 'Maelis’ Ruf', 'salzwacht'],
  [{ k2start: 1 }, 'Das erloschene Leuchtfeuer', 'salzwacht'], [{ licht: 'gilde', schwimmen: 1 }, 'Die Gezeiteninsel', 'salzwacht'], [{ insel: 1 }, 'Die Gezeitenhalle', 'salzwacht'],
  [{ orden_2: 1 }, 'Hinaus aufs Meer', 'salzwacht'], [{ see: 1 }, 'Die Großpumpe', 'see'], [{ pumpe7: 'aus', kap2: 1 }, 'Der dritte Wächter', 'salzwacht'],
  [{ reise: 1 }, 'Zurück nach Hause', 'salzwacht'], [{ brecher: 1 }, 'Die Felsenhalle', 'hohlweg'], [{ orden_7: 1 }, 'Der alte Hohlweg', 'hohlweg'],
  [{ glutheim: 1 }, 'Der Rat von Glutheim (0/3)', 'glutheim'], [{ hedda: 1, krull: 1, rat: 'gilde' }, 'Die drei Schlösser (0/3)', 'glutheim'],
  [{ orden_3: 1 }, 'Die drei Schlösser (1/3)', 'glutheim'], [{ orden_4: 1 }, 'Die drei Schlösser (2/3)', 'torfstedt'], [{ tovinMoor: 1, raeuber: 1 }, 'Die drei Schlösser (2/3)', 'schlucht'],
  [{ orden_8: 1 }, 'Die Zentrale', 'glutheim'], [{ zAnkunft: 1, varn: 'duell' }, 'Unter dem Berg', 'zentrale'], [{ kap3: 1, ende: 'siegel' }, 'Nach der Geschichte', 'lindenhain'],
  // Welt 2 – Ysmar
  [{ erz: 1 }, 'Die Fähre nach Ysmar', 'salzwacht'], [{ ysmar: true, welt: 2 }, 'Ankunft in Ysmar', 'fjordholm'], [{ ys_ragna: true }, 'Die Schollenhalle', 'fjordholm'], [{ orden_9: 1, schlitten: 1 }, 'Über den Firnpass', 'firnweg'],
  [{ 't:fp_rufer': 1 }, 'Nach Glimmvik', 'firnpass'], [{ ys_glimmvik: 1 }, 'Die Laternenhalle', 'glimmvik'], [{ orden_10: 1 }, 'Die Erzhalle', 'glimmvik'], [{ orden_11: 1, eisbohrer: 1 }, 'Das Große Horn', 'glimmvik'],
  [{ ys_horn: 'still', ys_hakon: 1 }, 'Zum Spiegelsee', 'stollen'], [{ ys_reusvik: 1 }, 'Die Reusenhalle', 'reusvik'], [{ orden_12: 1 }, 'Ins Ewige Eis', 'reusvik'], [{ ys_ewigeis: 1 }, 'Die Harschhalle', 'ewigeis'],
  [{ orden_13: 1, lagerfeuer: 1 }, 'Nach Hochwacht', 'ewigeis'], [{ ys_hochwacht: 1 }, 'Die Prismenhalle', 'hochwacht'], [{ orden_14: 1 }, 'Die Urschrift', 'hochwacht'], [{ ys_vetle: 1 }, 'Der Gipfelsteig', 'hochwacht'],
  [{ ys_gipfelsteig: 1 }, 'Die Nordlichthalle', 'gipfelsteig'], [{ orden_15: 1 }, 'Zum Kratersee', 'gipfelsteig'], [{ ys_kratersee: 1 }, 'Die Wachfeuerhalle', 'kratersee'], [{ orden_16: 1, tauchen: 1 }, 'Unter das Eis', 'kratersee'], [{ ys_auge: 1 }, 'Die achte Zeile', 'kratersee'], [{ ys_rat: 1 }, 'Der Rat am Kratersee', 'kratersee'], [{ ys_wahl: 'schlaf' }, 'Der Eiswächter', 'kratersee'], [{ ys_ende: 'schlaf', ys_tau: 1 }, 'Das Thing von Ysmar', 'kratersee'], [{ ys_thing: 4, ys_liga: 1 }, 'Ein Schiff aus dem Süden', 'fjordholm'], [{ ys_solmere: 1 }, 'Das Schiff nach Solmere', 'fjordholm'], [{ solmere: true, welt: 3 }, 'Ankunft in Solmere', 'safrana'], [{ so_zafira: true }, 'Die Morgenhalle', 'safrana'], [{ orden_17: 1, wasserschlauch: 1 }, 'Über die Karawanenstraße', 'duenenweg'], [{ 't:ks3_gloeckner': 1 }, 'Nach Qasr', 'karawanenstrasse'], [{ so_qasr: 1 }, 'Die Brunnenhalle', 'qasr'], [{ orden_18: 1, so_wort: 1 }, 'Die alte Sonnenstraße', 'qasr'], [{ so_sonnenstrasse: 1 }, 'Nach Mirabad', 'sonnenstrasse'], [{ so_mirabad: 1 }, 'Die Mittagshalle', 'mirabad'], [{ orden_19: 1, spiegel: 1, so_trug1: 1 }, 'In die Schattenschlucht', 'mirabad'], [{ so_schlucht: 1 }, 'Die Schattenhalle', 'schattenschlucht'], [{ orden_20: 1, schattentuch: 1, so_wort4: 1 }, 'Über die Salzpfanne', 'schattenschlucht'], [{ so_tamrit: 1 }, 'Die Salzhalle', 'tamrit'], [{ orden_21: 1, weckglocke: 1, so_schlaf1: 1 }, 'Der Glockensteig', 'tamrit'], [{ so_steig: 1 }, 'Die Glockenhalle', 'glockensteig'], [{ orden_22: 1, so_wort6: 1 }, 'Die Sonnentreppe', 'glockensteig'], [{ so_treppe: 1 }, 'Nach Hochrast', 'sonnentreppe'], [{ so_hochrast: 1 }, 'Die Zenithalle', 'hochrast'], [{ orden_23: 1, russglas: 1 }, 'Hinaufsehen', 'hochrast'], [{ so_blick1: 1, so_blick2: 1, so_blick3: 1 }, 'Der Abendgarten', 'lichttreppe'], [{ orden_24: 1 }, 'Vor dem Sonnentempel (8/8)', 'tempelhof'], [{ so_wort8: 1 }, 'Acht Stundengläser', 'tempelhof'], [{ so_siegel: 1 }, 'Der Sonnengipfel', 'tempelhof'], [{ so_wahl: 'ruhe', so_ende: 'ruhe', so_nacht: 1 }, 'Der Rat der Stunden', 'tempelhof'], [{ so_rat: 4, so_liga: 1 }, 'Solvane', 'safrana'], [{ so_solvane: 1 }, 'Hüter dreier Welten', 'safrana'],
];
// Pflicht-Tore: [Karte, Ziel, Schritt-Titel, ab dem es offen sein muss]
const TORE = [['lindenpfad', 'erlenpass', 'Der gesperrte Pass'], ['erlenfurt', 'aussenposten', 'Die Ätherpumpe'], ['kuestenweg', 'salzwacht', 'Die Küstenstraße'], ['salzwacht', 'see', 'Hinaus aufs Meer'],
  ['hohlweg', 'glutheim', 'Der alte Hohlweg'], ['schlucht', 'arena8', 'Die drei Schlösser (2/3)#2'], ['glutheim', 'zentrale', 'Die Zentrale'],
  ['firnweg', 'firnpass', 'Über den Firnpass'], ['glimmvik', 'stollen', 'Das Große Horn'], ['reusvik', 'ewigeis', 'Ins Ewige Eis'], ['ewigeis', 'hochwacht', 'Nach Hochwacht'], ['hochwacht', 'gipfelsteig', 'Der Gipfelsteig'], ['gipfelsteig', 'kratersee', 'Zum Kratersee'], ['duenenweg', 'karawanenstrasse', 'Über die Karawanenstraße'], ['qasr', 'sonnenstrasse', 'Die alte Sonnenstraße'], ['mirabad', 'schattenschlucht', 'In die Schattenschlucht'], ['schattenschlucht', 'salzpfanne', 'Über die Salzpfanne'], ['tamrit', 'glockensteig', 'Der Glockensteig'], ['glockensteig', 'sonnentreppe', 'Die Sonnentreppe'], ['hochrast', 'lichttreppe', 'Hinaufsehen']];
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8056/?dev&map=lindenhain&x=13&y=14'); await p.waitForTimeout(1800);
  const out = await p.evaluate(async ({ SCHRITTE, TORE }) => {
    const { MAPS } = await import('/js/world/maps.js'), W = await import('/js/world/weg.js'), s = MY.state, f = s.flags, log = [], bad = [];
    for (const k of Object.keys(f)) delete f[k]; f.lv12 = 1; f.lv30 = 1;
    const tor = (map, to) => { const e = [...(MAPS[map].exits || []), ...(MAPS[map].houses || [])].find(e => e.to === to); return !e.gate || e.gate(s); };
    const offen = {}, seen = {};
    for (const [add, titel, karte] of SCHRITTE) {
      Object.assign(f, add); MY.world.load(karte, MAPS[karte].back ? 5 : 13, MAPS[karte].back ? 5 : 14);
      const q = MY.goal(), z = W.zielKarte(q, s), wg = W.wegweiser(MY.world, s, q);
      seen[titel] = (seen[titel] || 0) + 1; const key = titel + (seen[titel] > 1 ? '#' + seen[titel] : '');
      const ok = q && q.t.startsWith(titel), weg = !!wg && (wg.x !== undefined || wg.hier || wg.flug);
      log.push(`${ok ? '✓' : '✗'} ${titel.padEnd(28)} Ziel-Karte ${String(z).padEnd(13)} ${weg ? (wg.flug ? 'Windreise ' + wg.flug : wg.hier ? 'ist hier' : 'Weg ✓') : 'KEIN WEG'}`);
      if (!ok) bad.push(`Ziel: erwartet „${titel}“, angezeigt „${q && q.t}“`); if (!z || !MAPS[z]) bad.push(`keine Zielkarte für „${q && q.t}“`); if (!weg) bad.push(`kein Weg für „${titel}“ von ${karte}`);
      for (const [map, to, ab] of TORE) { if (ab === key) offen[map + to] = true; const o = tor(map, to); if (o !== !!offen[map + to]) bad.push(`Tor ${map}→${to} bei „${key}“: ${o ? 'offen' : 'zu'}, erwartet ${offen[map + to] ? 'offen' : 'zu'}`); }
    }
    return { log, bad };
  }, { SCHRITTE, TORE });
  console.log(out.log.join('\n')); for (const x of [...out.bad, ...errs]) console.log('FEHLER', x);
  console.log(out.bad.length || errs.length ? `${out.bad.length + errs.length} Fehler` : `Alles in Ordnung: ${SCHRITTE.length} Schritte, ${TORE.length} Tore.`);
  await b.close(); process.exit(out.bad.length || errs.length ? 1 : 0);
})();
