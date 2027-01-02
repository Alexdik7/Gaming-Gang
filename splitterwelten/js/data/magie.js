// Magie: Runen (Zauber), Stäbe und Verzauberungen. Reine Daten, keine Abhängigkeiten. Neue Runen nur hinten anhängen.
// Rune: n Name, gr Art, k Magiekraft, w Pause in Sekunden, f Farbe, t was sie tut, z Zeichen (24er-Feld), aus Zutaten neben der leeren Rune
export const RUNEN = {
  feuer: { n: 'Feuerkugel', gr: 'z_kampf', k: 7, w: .55, f: 0xff7a3c, t: 'Fliegt geradeaus, trifft und lässt das Wesen noch brennen', z: 'M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500 0 1.500.7 2.300 1.500 2.500C10 8 11 5.500 12 3z', aus: [['#kohle', 4], ['stern', 2]] },
  frost: { n: 'Frost', gr: 'z_kampf', k: 7, w: .55, f: 0x8fdcff, t: 'Macht Wesen ganz langsam und lässt Wasser zu Eis werden', z: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500', aus: [['glocke', 4], ['#stein', 2]] },
  blitz: { n: 'Blitz', gr: 'z_kampf', k: 13, w: .9, f: 0xffe45c, t: 'Trifft sofort, auch weit weg, und springt auf zwei weitere über', z: 'M13 2 5 13h6l-1 9 9-12h-6l1-8z', aus: [['quarz_d', 2], ['kupfer_b', 2]] },
  huelle: { n: 'Schutzhülle', gr: 'z_kampf', k: 16, w: 1, f: 0x6fe3d6, t: 'Fängt die nächsten drei Treffer ganz ab', z: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8.500 12h7', aus: [['eisen_b', 2], ['staub', 2]] },
  satz: { n: 'Weitsprung', gr: 'z_weg', k: 8, w: .9, f: 0x9be86a, t: 'Wirft dich weit in Blickrichtung. Du landest immer weich', z: 'M3 19C6 7 14 5 20 9M20 9l-5-1M20 9l-2 5', aus: [['fell', 2], ['#st', 2]] },
  feder: { n: 'Schweben', gr: 'z_weg', k: 9, w: 1, f: 0xe9f4ff, t: 'Eine halbe Minute lang sinkst du sanft, statt zu fallen', z: 'M20 4C11 4 6 9 5 19M20 4c0 8-4 12-12 12M9 12h6', aus: [['faser', 6], ['quarz_d', 1]] },
  blink: { n: 'Ortswechsel', gr: 'z_weg', k: 12, w: .7, f: 0xc08bff, t: 'Bringt dich sofort dorthin, wohin du schaust, bis 18 Blöcke weit', z: 'M7 5a2 2 0 1 0 .1 0M17 15a2 2 0 1 0 .1 0M10 9l1 1M13 12l1 1', aus: [['splitter_d', 1], ['azur_d', 2]] },
  heim: { n: 'Heimkehr', gr: 'z_weg', k: 30, w: 1, f: 0xffc873, t: 'Von überall zurück zu einem deiner Torsteine', z: 'M4 20V11l8-7 8 7v9M9 20v-5a3 3 0 0 1 6 0v5', aus: [['splitter_d', 1], ['gold_b', 1]] },
  weit: { n: 'Weite Hand', gr: 'z_bau', k: 14, w: 1, f: 0xf6b54a, t: 'Zwei Minuten lang baust und gräbst du bis 20 Blöcke weit', z: 'M4 12h15M14 7l5 5-5 5M4 8v8', aus: [['gold_b', 1], ['stock', 4]] },
  wandel: { n: 'Stofftausch', gr: 'z_bau', k: 12, w: 1, f: 0xff8fc8, t: 'Tauscht eine ganze Wand gegen einen Baustoff aus deinem Beutel', z: 'M4 8h13l-3-3M20 16H7l3 3', aus: [['azur_d', 2], ['ton', 4]] },
  irr: { n: 'Schwebelicht', gr: 'z_bau', k: 4, w: .35, f: 0xfff0b0, t: 'Hängt ein Licht in die Luft, ganz ohne Halt', z: 'M12 8a4 4 0 1 0 .1 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5', aus: [['leucht', 2], ['staub', 1]] },
  wachs: { n: 'Wachstum', gr: 'z_natur', k: 14, w: 1, f: 0x6fd06a, t: 'Felder ringsum reifen eine Stufe, Setzlinge werden Bäume', z: 'M12 21V9M12 13c-5 0-7-3-7-7 5 0 7 3 7 7zM12 10c0-4 2-6 6-6 0 4-2 6-6 6z', aus: [['farn', 4], ['saat_korn', 2]] },
  lock: { n: 'Lockruf', gr: 'z_natur', k: 8, w: 1, f: 0xffa8b8, t: 'Friedliche Tiere kommen von weit her zu dir', z: 'M5 10v4h3l5 4V6L8 10zM16 9c1.500 1.500 1.500 4.500 0 6M19 6.500c3 3 3 8 0 11', aus: [['glocke', 2], ['mohn', 2]] },
  regen: { n: 'Regenruf', gr: 'z_natur', k: 26, w: 1.5, f: 0x5aa8ff, t: 'Es regnet zwei Minuten. Alle Felder werden nass und wachsen schneller', z: 'M7 14a4 4 0 0 1 .5-8A5 5 0 0 1 17 7a3.500 3.500 0 0 1 0 7zM8 17l-1 3M12 17l-1 3M16 17l-1 3', aus: [['schilf', 4], ['azur_d', 2]] },
};
export const RGR = { z_kampf: 'Kampf', z_weg: 'Bewegung', z_bau: 'Bauen', z_natur: 'Natur' };
// Stäbe: plätze = wie viele Runen hineinpassen, kraft = größte Magiekraft, lade = je Sekunde zurück, macht = Faktor auf Schaden
export const STAEBE = { stab1: { n: 'Wanderstab', plaetze: 3, kraft: 40, lade: 1.6, macht: 1 }, stab3: { n: 'Quarzstab', plaetze: 5, kraft: 70, lade: 2.6, macht: 1.4 }, stab5: { n: 'Splitterstab', plaetze: 8, kraft: 110, lade: 4, macht: 1.9 } };
export const SCHADEN = { feuer: 6, frost: 3, blitz: 7 }, BRAND = { n: 2, mal: 3, takt: .8 }, FROST = 5, WEIT = 20, HUELLE = 15, REGEN = 120;
// Verzauberungen: an = für welches Werkzeug, st = Wirkung je Stufe, t = Text je Stufe (# = Zahl), preis je Stufe
const P = (...l) => l, staub = (a, b, c) => [['staub', a], ...(b ? [[b, c]] : [])];
export const ZAUBER = {
  hart: { n: 'Haltbar', an: P('hacke', 'axt', 'schaufel', 'klinge', 'harke', 'schere'), st: [1.6, 2.4, 4], t: 'Hält # Mal so lange', preis: [staub(3, 'kupfer_b', 1), staub(6, 'eisen_b', 2), staub(10, 'splitter_d', 1)], f: 0x9fb4c8 },
  schnell: { n: 'Zügig', an: P('hacke', 'axt', 'schaufel'), st: [1.25, 1.55, 2], t: 'Baut # Mal so schnell ab', preis: [staub(3, 'quarz_d', 1), staub(6, 'quarz_d', 3), staub(10, 'azur_d', 4)], f: 0xf6b54a },
  breit: { n: 'Breitschlag', an: P('hacke', 'schaufel'), st: [1], t: 'Nimmt drei mal drei Blöcke auf einmal. Schleichen nimmt nur einen', preis: [staub(12, 'splitter_d', 2)], f: 0xff8fc8 },
  faell: { n: 'Baumfäller', an: P('axt'), st: [1], t: 'Ein Schlag unten, und der ganze gewachsene Stamm fällt', preis: [staub(8, 'azur_d', 3)], f: 0x6fd06a },
  glueck: { n: 'Glückshand', an: P('hacke', 'axt'), st: [.35, .7, 1], t: '# % Aussicht auf ein Stück mehr aus Erz', preis: [staub(4, 'gold_b', 1), staub(7, 'gold_b', 2), staub(12, 'azur_d', 6)], f: 0xffe27a, pro: 1 },
  glut: { n: 'Glutkern', an: P('hacke'), st: [1], t: 'Kupfer, Eisen und Gold kommen gleich als Barren heraus', preis: [staub(8, 'quarz_d', 4)], f: 0xff7a3c },
  scharf: { n: 'Schärfe', an: P('klinge', 'axt'), st: [2, 4, 7], t: 'Trifft um # stärker', preis: [staub(3, 'kupfer_b', 2), staub(6, 'eisen_b', 3), staub(10, 'splitter_d', 2)], f: 0xff8a70 },
  flamme: { n: 'Flammenklinge', an: P('klinge'), st: [1], t: 'Getroffene Wesen brennen weiter', preis: [staub(6, 'quarz_d', 2)], f: 0xff9f38 },
  saug: { n: 'Lebensraub', an: P('klinge'), st: [1, 2], t: 'Jeder Treffer heilt dich um #', preis: [staub(6, 'mohn', 6), staub(12, 'splitter_d', 1)], f: 0xd0486a },
};
export const HOECHST = 3; // so viele verschiedene Verzauberungen trägt ein Werkzeug
export const ztext = (k, i) => { const z = ZAUBER[k]; return z.t.replace('#', z.pro ? Math.round(z.st[i] * 100) : String(z.st[i]).replace('.', ',')); };
