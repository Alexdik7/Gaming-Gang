/**
 * Alle Texte der Etappe 1: Dialogzeilen, Brief, Nachrichten, Hinweise und die Regie-Listen der vier Szenen.
 * Zeilen aus dem Baubuch stehen wörtlich hier; eigene Zusatzzeilen tragen `ergaenzt: true`.
 * Reine Daten – kein DOM, kein Three.
 */
import type { GameState, NpcId, SceneId, StepId } from '../domain/types';
import { MISSIONEN } from './missionen';
import { HERKUENFTE, NOTIZ_RAHMEN } from './herkunft';
import { AUFTRAG_BENNO, LADEN } from './shop';

export interface Zeile { sprecher: NpcId | 'du'; text: string; ergaenzt?: true }

/* ------------------------------ Kernzeilen ------------------------------ */

export const ZEILEN = {
  /** Baubuch „Inszenierung E“, 8–17 s */
  'm01.wilhelm.narr': { sprecher: 'wilhelm', text: 'Eine Stadt gehört denen, die sich um sie kümmern. Vielleicht war ich ein alter Narr.' },
  'm01.wilhelm.schluessel': { sprecher: 'wilhelm', text: MISSIONEN.M01.dialog },
  'm02.du.blick': { sprecher: 'du', text: MISSIONEN.M02.dialog },
  'm03.du.kalle': { sprecher: 'du', text: 'Was guckst du so? Ich hab auch keine Ahnung, wie’s jetzt weitergeht.' },
  'm03.mo.millionaer': { sprecher: 'mo', text: 'Du bist also der neue Millionär?' },
  'm03.du.achtzig': { sprecher: 'du', text: 'Achtzig Euro.' },
  'm03.mo.bezahlt': { sprecher: 'mo', text: 'Gut, dass ich schon bezahlt hab.' },
  'm03.mo.kern': { sprecher: 'mo', text: MISSIONEN.M03.dialog },
  'm04.paula.kern': { sprecher: 'paula', text: MISSIONEN.M04.dialog },
  'm05.mo.kern': { sprecher: 'mo', text: MISSIONEN.M05.dialog },
  'm06.benno.kern': { sprecher: 'benno', text: MISSIONEN.M06.dialog },
  /** Herkunft Kiezkind (Baubuch, wörtlich) */
  'm06.benno.kiezkind': { sprecher: 'benno', text: 'Immer noch die zweite Stufe übersprungen?' },
  /** Text aus Bild 05-05 (Übergabe) */
  'm06.benno.blau': { sprecher: 'benno', text: 'Die sind ja blau wie damals.' },
  'm07.mo.kern': { sprecher: 'mo', text: MISSIONEN.M07.dialog },
  'm08.else.kern': { sprecher: 'else', text: MISSIONEN.M08.dialog },
  'm09.du.kern': { sprecher: 'du', text: MISSIONEN.M09.dialog },
  'm10.benno.kern': { sprecher: 'benno', text: MISSIONEN.M10.dialog },
  'm11.mo.kern': { sprecher: 'mo', text: MISSIONEN.M11.dialog },
  'm12.emre.kern': { sprecher: 'emre', text: MISSIONEN.M12.dialog },
  'm13.yara.kern': { sprecher: 'yara', text: MISSIONEN.M13.dialog },
  'm14.nico.kern': { sprecher: 'nico', text: MISSIONEN.M14.dialog },
  'm15.mo.kern': { sprecher: 'mo', text: MISSIONEN.M15.dialog },
  'm16.yara.kern': { sprecher: 'yara', text: MISSIONEN.M16.dialog },
  // Etappe 2 Teil 2: kurze Zeilen außerhalb von Szenen (ergänzt)
  'm11.mo.los': { sprecher: 'mo', text: 'Zwei Leute haben nach deinem Muster gefragt. Ich hab zwei Schachteln fertig gemacht. Sag du, wer was trägt.', ergaenzt: true },
  'm11.mo.ab': { sprecher: 'mo', text: 'Bin schon weg. Wir treffen uns bei Benno.', ergaenzt: true },
  'm11.du.geliefert': { sprecher: 'du', text: 'Abgegeben. Jetzt zu Benno, die Quittungen holen.', ergaenzt: true },
  'm12.emre.danke': { sprecher: 'emre', text: 'So stimmt der Plan. Ich schick ihn dir aufs Handy. Wenn du mal einen Arbeitsplatz brauchst, frag mich.', ergaenzt: true },
  'm13.yara.entwurf': { sprecher: 'yara', text: 'Kleb den Entwurf erst mal von innen ans Schaufenster. So siehst du, ob er dir in zwei Wochen noch gefällt.', ergaenzt: true },
  'm13.du.haengt': { sprecher: 'du', text: 'Hängt. Sieht aus wie ein richtiger Laden.', ergaenzt: true },
  'm15.du.gebucht': { sprecher: 'du', text: 'Probeschicht gebucht. Kostet nichts, steht da.', ergaenzt: true },
  'm16.else.wunsch': { sprecher: 'else', text: 'Für mich was Blaues, wie Wilhelm es hatte. Und mild, bitte. Ich will dabei noch Kreuzworträtsel lösen können.', ergaenzt: true },
  'm16.levin.wunsch': { sprecher: 'levin', text: 'Ich steh seit vier am Ofen. Ich will was, das nach Hafen riecht und nicht nach Hefe.', ergaenzt: true },
  'm16.mo.fertig': { sprecher: 'mo', text: 'Sechzig Euro in der Kasse und zwei Leute, die wiederkommen. Chef, das läuft.', ergaenzt: true },
  // Etappe 2 Teil 3
  'm17.benno.kern': { sprecher: 'benno', text: MISSIONEN.M17.dialog },
  'm18.juna.kern': { sprecher: 'juna', text: MISSIONEN.M18.dialog },
  'm19.rika.kern': { sprecher: 'rika', text: MISSIONEN.M19.dialog },
  'm20.else.kern': { sprecher: 'else', text: MISSIONEN.M20.dialog },
  'm21.benno.kern': { sprecher: 'benno', text: MISSIONEN.M21.dialog },
  'm22.ede.kern': { sprecher: 'ede', text: MISSIONEN.M22.dialog },
  'm17.du.termin': { sprecher: 'du', text: 'Donnerstag, halb sieben. Benno hat zu, und das Büro schickt noch jemanden.', ergaenzt: true },
  'm17.benno.akte': { sprecher: 'benno', text: 'Im Keller liegt die Gebäudeakte. Ich schick dir ab, was drinsteht. Lies sie, bevor die kommen.', ergaenzt: true },
  'm18.juna.danke': { sprecher: 'juna', text: 'Wer einen Bahnsteig verschwinden lässt, will auch den Rest loswerden. Ich bleib dran. Meine Nummer hast du jetzt.', ergaenzt: true },
  'm19.rika.angebote': { sprecher: 'rika', text: 'Zwei Fehler gefunden. Die meisten finden keinen. Hier sind alle vier Wege, schwarz auf weiß. Meiner ist der schnellste.', ergaenzt: true },
  'm19.du.angebote': { sprecher: 'du', text: 'Vier Angebote. Das entscheide ich nicht allein.', ergaenzt: true },
  'm20.else.zusage': { sprecher: 'else', text: 'Schreib auf: Else gießt die Kübel und passt auf, wer durchs Tor kommt. Solange die Bank bleibt.', ergaenzt: true },
  'm20.benno.zusage': { sprecher: 'benno', text: 'Ich brauch den Hof für die Lieferungen, dienstags und freitags. Sonst gehört er allen. Das unterschreib ich.', ergaenzt: true },
  'm20.benno.kiezkind': { sprecher: 'benno', text: 'Und dem Mieterrat stell ich dich selbst vor. Die kennen dich noch mit Schulranzen.', ergaenzt: true },
  'm20.mo.zusage': { sprecher: 'mo', text: 'Ich schließ abends das Tor ab und trag Else die Einkäufe hoch. Dafür will ich eine Werkbank im Hof. Chef, schreib das auf.', ergaenzt: true },
  'm20.du.rat': { sprecher: 'du', text: 'Drei Zusagen, drei Unterschriften. Das ist ein Mieterrat.', ergaenzt: true },
  'm22.ede.1': { sprecher: 'ede', text: 'Du bist das also. Emre sagt, du hast etwas, das ich sehen soll.', ergaenzt: true },
} satisfies Record<string, Zeile>;
export type ZeilenKey = keyof typeof ZEILEN;

/* -------------------------------- Brief -------------------------------- */

export const BRIEF = {
  titel: 'Wilhelms Brief',
  anrede: 'Mein Kind,',
  absaetze: [
    { text: 'wenn du das liest, bist du wirklich gekommen. Das freut mich mehr, als ich dir je gesagt habe.', ergaenzt: true },
    { text: 'Die Dachwohnung in der Kiezstraße 24 gehört jetzt dir. Wohnrecht, schwarz auf weiß. Viel ist es nicht: ein Bett, ein Tisch und drei Töpfe auf der Fensterbank.', ergaenzt: true },
    { text: 'Im Umschlag liegen achtzig Euro. Mehr war nicht übrig. Gieß die Töpfe trotzdem.', ergaenzt: true },
    { text: ZEILEN['m01.wilhelm.narr'].text, ergaenzt: false },
    { text: MISSIONEN.M01.dialog, ergaenzt: false },
  ],
  gruss: 'Dein Opa Wilhelm',
  beilage: ['Schlüssel zum Dachgeschoss', '80 € in Scheinen'],
  taste: 'Umschlag öffnen',
  tasteGelesen: 'Brief weglegen',
} as const;

/* ------------------------------ Nachrichten ------------------------------ */

export interface NachrichtDef { id: string; von: NpcId | 'du'; kontakt: NpcId; text: string; ergaenzt?: true; order?: string; fotos?: string[] }

export const NACHRICHTEN = {
  /** erster Chat mit Mo – bleibt auch beim Überspringen der Szene erhalten (Baubuch Zeile 846) */
  'msg:mo:1': { id: 'msg:mo:1', von: 'mo', kontakt: 'mo', text: MISSIONEN.M03.dialog },
  'msg:mo:2': { id: 'msg:mo:2', von: 'mo', kontakt: 'mo', text: 'Die Töpfe von Wilhelm? Frag Paula. Die kennt alles, was grün ist. Ich schick dir ihren Kontakt.', ergaenzt: true },
  'msg:du:1': { id: 'msg:du:1', von: 'du', kontakt: 'paula', text: 'Hallo Paula. Mo hat mir deine Nummer gegeben. Ich hab drei Töpfe von Wilhelm geerbt. Einer blüht blau.', ergaenzt: true },
  'msg:paula:1': { id: 'msg:paula:1', von: 'paula', kontakt: 'paula', text: MISSIONEN.M04.dialog },
  'msg:du:2': { id: 'msg:du:2', von: 'du', kontakt: 'paula', text: 'Hier sind die drei Zeichen.', ergaenzt: true, fotos: ['topf1', 'topf2', 'topf3'] },
  'msg:paula:2': { id: 'msg:paula:2', von: 'paula', kontakt: 'paula', text: 'Ein Strich, zwei Striche, drei Striche. Das ist Kiez Kush, Nummer 001. Die mit den drei blauen Glocken ist reif. Pflück eine und pack sie ordentlich ein.', ergaenzt: true },
  'msg:benno:1': { id: 'msg:benno:1', von: 'benno', kontakt: 'benno', text: 'Bin hinten im Hof. Komm durch!', ergaenzt: true, order: AUFTRAG_BENNO.id },
  /** Kernzeile M06 auch als Nachricht (Baubuch: jede Begleitzeile funktioniert auch als Nachricht) */
  'msg:benno:2': { id: 'msg:benno:2', von: 'benno', kontakt: 'benno', text: MISSIONEN.M06.dialog },
  'msg:benno:3': { id: 'msg:benno:3', von: 'benno', kontakt: 'benno', text: ZEILEN['m06.benno.kiezkind'].text },
  /** Herkunft Rückkehrer und Unternehmer laufen in Etappe 1 als Nachricht über Mo (W-14) */
  'msg:mo:rueckkehrer': { id: 'msg:mo:rueckkehrer', von: 'mo', kontakt: 'mo', text: 'Unten stand einer, der dich von früher kennt. Der trägt jetzt einen Firmenausweis von Rika Falkenberg.', ergaenzt: true },
  'msg:mo:rad': { id: 'msg:mo:rad', von: 'mo', kontakt: 'mo', text: 'Mira ist wieder da. In der Hofwerkstatt steht Wilhelms alter Drahtesel. Hol ihn dir, ich warte an der Haltestelle.', ergaenzt: true },
  'msg:else:1': { id: 'msg:else:1', von: 'else', kontakt: 'else', text: 'Hängt gerade, sagt die Bedienung. Deine 25 € sind unterwegs. Und sieh dir das Foto daneben an: eure Dachwohnung, 1991. Die Holzverkleidung an der Nordwand war nie richtig fest.', ergaenzt: true },
  'msg:mo:foto': { id: 'msg:mo:foto', von: 'mo', kontakt: 'mo', text: 'Ein Foto hinterm Holz? Zeig das Benno. Der kennt jedes Tor in diesem Block.', ergaenzt: true },
  // Etappe 2 Teil 2
  'msg:mo:hof': { id: 'msg:mo:hof', von: 'mo', kontakt: 'mo', text: 'Komm mal in den Hof. Zwei Leute haben nach deinem Muster gefragt. Zu zweit sind wir schneller.', ergaenzt: true },
  'msg:mo:werft': { id: 'msg:mo:werft', von: 'mo', kontakt: 'mo', text: 'Am Werftkai sucht einer Hilfe beim Planen. Emre, steht meistens vor der Kantine. Am Nordmarkt steigst du in die Hafenbahn 2 um.', ergaenzt: true },
  'msg:emre:plan': { id: 'msg:emre:plan', von: 'emre', kontakt: 'emre', text: 'Dein Arbeitsplan: Montag Lager, Mittwoch Kantine, Freitag Kran 3. Dienstag bleibt frei. Aus gutem Grund.', ergaenzt: true },
  'msg:emre:yara': { id: 'msg:emre:yara', von: 'emre', kontakt: 'emre', text: 'Wenn du ein Schild brauchst: Yara, Atelier am Eisvogel, Speicherbogen. Eine Station mit der Hafenbahn 2.', ergaenzt: true },
  'msg:yara:schild': { id: 'msg:yara:schild', von: 'yara', kontakt: 'yara', text: MISSIONEN.M13.dialog },
  'msg:yara:nico': { id: 'msg:yara:nico', von: 'yara', kontakt: 'yara', text: 'Nico vom Südstrand sucht Leute, die Rad fahren können. Er wettet gern. Nimm dein Rad mit in die Kiezbahn 1.', ergaenzt: true },
  'msg:nico:sieg': { id: 'msg:nico:sieg', von: 'nico', kontakt: 'nico', text: 'Du bist schneller, als das Rad aussieht. Wenn ich Kurierfahrten übrig hab, schreib ich dir.', ergaenzt: true },
  'msg:nico:revanche': { id: 'msg:nico:revanche', von: 'nico', kontakt: 'nico', text: 'Revanche? Jederzeit, gleiche Strecke. Die Kurierfahrten, die ich nicht schaffe, kriegst du trotzdem.', ergaenzt: true },
  'msg:mo:markt': { id: 'msg:mo:markt', von: 'mo', kontakt: 'mo', text: 'Am Nordmarkt ist ein Stand frei geworden. Der Marktmeister vergibt Probeschichten. Ich komm hin.', ergaenzt: true },
  'msg:markt:1': { id: 'msg:markt:1', von: 'marktmeister', kontakt: 'marktmeister', text: 'Probeschicht bestätigt. Stand 7, links unter den Bäumen. Kostenlos. Stempel folgt.', ergaenzt: true },
  'msg:yara:auslage': { id: 'msg:yara:auslage', von: 'yara', kontakt: 'yara', text: MISSIONEN.M16.dialog },
  'msg:mo:unternehmer': { id: 'msg:mo:unternehmer', von: 'mo', kontakt: 'mo', text: 'Dein alter Geschäftspartner hat angerufen. Er hat von deinem ersten Kassenbon gehört. Ich hab nur gesagt, du meldest dich.', ergaenzt: true },
  // Etappe 2 Teil 3
  'msg:benno:umschlag': { id: 'msg:benno:umschlag', von: 'benno', kontakt: 'benno', text: 'Am Schaufenster klebt ein roter Umschlag. Ich fass den nicht an, bis du da bist.', ergaenzt: true },
  'msg:benno:akte': { id: 'msg:benno:akte', von: 'benno', kontakt: 'benno', text: 'Gebäudeakte Eck 24: Baujahr 1898. Laden 46 m². Der Hof gehört zum Haus und allen, die drin wohnen. Wohnrecht Dachgeschoss: eingetragen, bleibt bei Verkauf. Kaufpreis laut Ankündigung: 32.000 €. Besichtigung Donnerstag, halb sieben.', ergaenzt: true },
  'msg:else:juna': { id: 'msg:else:juna', von: 'else', kontakt: 'else', text: 'Eine Juna Park hat an der Uhr nach dir gefragt. Journalistin, dunkelblauer Mantel. Sie wartet am Speicherbogen am Fleet und hat alte Fotos von der Markthalle dabei.', ergaenzt: true },
  'msg:juna:foto': { id: 'msg:juna:foto', von: 'juna', kontakt: 'juna', text: 'Ich hab den Seitenflügel markiert und ans Archiv geschickt. Wenn du noch mehr alte Fotos findest: erst zu mir.', ergaenzt: true },
  'msg:benno:buero': { id: 'msg:benno:buero', von: 'benno', kontakt: 'benno', text: 'Falkenberg hat angerufen. Das Exposé fürs Haus hängt in ihrem Büro im Glasviertel aus. Hafenbahn 2, Endstation. Nimm die Akte mit.', ergaenzt: true },
  'msg:rika:angebote': { id: 'msg:rika:angebote', von: 'rika', kontakt: 'rika', text: 'Die vier Wege, wie besprochen: 1. Der Ladeninhaber kauft. 2. Sie kaufen, 32.000 € oder Mietkauf. 3. Die Falkenberg-Gruppe kauft und saniert. 4. Die Bewohner gründen eine Genossenschaft. Mein Angebot gilt bis zur Hausversammlung.', ergaenzt: true },
  'msg:else:hof': { id: 'msg:else:hof', von: 'else', kontakt: 'else', text: 'Komm heim. Benno läuft seit einer Stunde im Hof im Kreis, und Mo hat schon Stühle rausgestellt.', ergaenzt: true },
  'msg:haus:benno': { id: 'msg:haus:benno', von: 'benno', kontakt: 'benno', text: 'Der Maler war da. „Eck 24“ in Gold, wie früher. Samstag ist deine erste Schicht.', ergaenzt: true },
  'msg:haus:eigen': { id: 'msg:haus:eigen', von: 'benno', kontakt: 'benno', text: 'Dein Schild hängt jetzt unter meinem. Die Miete überweis ich ab sofort dir. Komisches Gefühl.', ergaenzt: true },
  'msg:haus:falkenberg': { id: 'msg:haus:falkenberg', von: 'rika', kontakt: 'rika', text: 'Der Vertrag ist durch. Das Bauschild hängt, das Glasvordach ist montiert. Ihr Wohnrecht ist vermerkt.', ergaenzt: true },
  'msg:haus:genossenschaft': { id: 'msg:haus:genossenschaft', von: 'else', kontakt: 'else', text: 'Die Tafel hängt im Hof. Du stehst ganz unten, weil du zuletzt eingezogen bist. Beschwer dich bei Benno.', ergaenzt: true },
  'msg:emre:ede': { id: 'msg:emre:ede', von: 'emre', kontakt: 'emre', text: 'Ede Kröger hat von der Sache mit dem Haus gehört. Er will dich sehen, nach der Schicht, auf der Bank vor der Kantine. Bring das alte Foto mit.', ergaenzt: true },
  'msg:ede:werft': { id: 'msg:ede:werft', von: 'ede', kontakt: 'ede', text: 'Am Tor weiß man Bescheid. Komm, wenn du Fragen hast. Nicht alle beantworte ich.', ergaenzt: true },
} satisfies Record<string, NachrichtDef>;
export type NachrichtId = keyof typeof NACHRICHTEN;

/* -------------------------------- Regie -------------------------------- */

/**
 * Ein Schritt der Regie: beginnt `ab` Sekunden nach Szenenstart und dauert `sek` Sekunden.
 * `stichwort` sagt der App-Regie, was zu sehen oder zu hören ist; mit `sprecher` + `text` ist es eine Untertitelzeile.
 */
export interface RegieSchritt { ab: number; sek: number; stichwort: string; sprecher?: NpcId | 'du'; text?: string; key?: string; ergaenzt?: true }
export interface Szene { id: SceneId; titel: string; dauer: number; schritte: RegieSchritt[] }

const z = (key: ZeilenKey): { sprecher: NpcId | 'du'; text: string; key: string } => ({ sprecher: ZEILEN[key].sprecher as NpcId | 'du', text: ZEILEN[key].text, key });

/** Stichworte je Szene (für die App-Regie zum Nachschlagen). */
export const STICHWORTE = {
  s01_bahn: ['regen_scheibe', 'hafenhorn', 'dachfenster', 'zeile', 'bahn_haelt', 'tuer_auf', 'steuerung'],
  s03_kalle: ['fenster_auf', 'kalle_landet', 'kalle_schaut', 'zeile', 'kalle_schnappt', 'kalle_fluegel', 'kalle_blick_tuer'],
  s03_mo: ['tuer_auf', 'mo_pizza', 'zeile', 'mo_rein', 'blick_hafen', 'titel', 'kamera_zurueck'],
  s06_benno: ['benno_nimmt', 'benno_schaut', 'zeile', 'benno_nickt', 'kamera_zurueck'],
  s07_mira: ['zeile'], s07_mo: ['zeile'], s08_else: ['zeile'], s10_benno: ['zeile'], s_fahrt: ['bahn_faehrt'],
  s11_mo: ['zeile'], s12_emre: ['zeile'], s13_yara: ['zeile'], s14_nico: ['zeile'], s14_ziel: ['zeile'], s15_mo: ['zeile'],
  s17_benno: ['zeile'], s18_juna: ['zeile'], s19_rika: ['zeile'], s21_benno: ['zeile'], s21_wahl: ['zeile'], s22_ede: ['zeile'],
} as const;

/**
 * Regie-Liste einer Szene. Mit Spielstand werden Herkunft-Zeilen eingesetzt
 * (Neuanfang und die anderen: Mos erste Zeile; Kiezkind: Bennos Zusatzzeile).
 * Zeiten nach Baubuch „Inszenierung E“: Bahn 0–24 s, Kalle 25–40 s, Mo 40–75 s.
 */
export function szene(id: SceneId, s?: GameState | null): Szene {
  const origin = s?.player.origin ?? null;
  switch (id) {
    case 's01_bahn':
      return {
        id, titel: 'Ankunft im Regen', dauer: 24, schritte: [
          { ab: 0, sek: 8, stichwort: 'regen_scheibe' },
          { ab: 3, sek: 3, stichwort: 'hafenhorn' },
          { ab: 8, sek: 9, stichwort: 'dachfenster' },
          { ab: 9.5, sek: 7, stichwort: 'zeile', ...z('m01.wilhelm.narr') },
          { ab: 17, sek: 5, stichwort: 'bahn_haelt' },
          { ab: 22, sek: 2, stichwort: 'tuer_auf' },
          { ab: 24, sek: 0, stichwort: 'steuerung' },
        ],
      };
    case 's03_kalle':
      return {
        id, titel: 'Halbes Brötchen', dauer: 15, schritte: [
          { ab: 0, sek: 1.5, stichwort: 'fenster_auf' },
          { ab: 1.5, sek: 2.5, stichwort: 'kalle_landet' },
          { ab: 4, sek: 3, stichwort: 'kalle_schaut' },
          { ab: 5, sek: 5, stichwort: 'zeile', ...z('m03.du.kalle') },
          { ab: 10, sek: 2, stichwort: 'kalle_schnappt' },
          { ab: 12, sek: 2, stichwort: 'kalle_fluegel' },
          { ab: 14, sek: 1, stichwort: 'kalle_blick_tuer' },
        ],
      };
    case 's03_mo': {
      const erste = origin ? HERKUENFTE[origin].mo : null;
      const schritte: RegieSchritt[] = [
        { ab: 0, sek: 1.5, stichwort: 'tuer_auf' },
        { ab: 1.5, sek: 2, stichwort: 'mo_pizza' },
      ];
      let t = 3.5;
      if (erste) { schritte.push({ ab: t, sek: 4, stichwort: 'zeile', sprecher: 'mo', text: erste.text, key: `m03.mo.herkunft.${origin}`, ergaenzt: true }); t += 4; }
      schritte.push({ ab: t, sek: 3, stichwort: 'zeile', ...z('m03.mo.millionaer') }); t += 3;
      schritte.push({ ab: t, sek: 2, stichwort: 'zeile', ...z('m03.du.achtzig') }); t += 2;
      schritte.push({ ab: t, sek: 3, stichwort: 'zeile', ...z('m03.mo.bezahlt') }); t += 3;
      schritte.push({ ab: t, sek: 1.5, stichwort: 'mo_rein' }); t += 1.5;
      schritte.push({ ab: t, sek: 5, stichwort: 'zeile', ...z('m03.mo.kern') }); t += 5;
      schritte.push({ ab: 22, sek: 6, stichwort: 'blick_hafen' });
      schritte.push({ ab: 28, sek: 5, stichwort: 'titel' });
      schritte.push({ ab: 33, sek: 2, stichwort: 'kamera_zurueck' });
      return { id, titel: 'Mo an der Tür', dauer: 35, schritte };
    }
    case 's06_benno': {
      const schritte: RegieSchritt[] = [
        { ab: 0, sek: 1.5, stichwort: 'benno_nimmt' },
        { ab: 1.5, sek: 1.5, stichwort: 'benno_schaut' },
        { ab: 3, sek: 4.5, stichwort: 'zeile', ...z('m06.benno.kern') },
      ];
      let t = 7.5;
      if (origin === 'kiezkind') { schritte.push({ ab: t, sek: 3.5, stichwort: 'zeile', ...z('m06.benno.kiezkind') }); t += 3.5; }
      schritte.push({ ab: t, sek: 1, stichwort: 'benno_nickt' });
      schritte.push({ ab: t + 1, sek: 0.5, stichwort: 'kamera_zurueck' });
      return { id, titel: 'Der kurze Weg', dauer: t + 1.5, schritte };
    }
    default: {
      // Etappe 2: einfache Gespräche zu zweit – Zeile für Zeile, ohne weitere Stichworte
      const schritte: RegieSchritt[] = []; let t = 0.6;
      for (const zl of dialog(id, s)) { schritte.push({ ab: t, sek: zl.sek, stichwort: 'zeile', sprecher: zl.sprecher, text: zl.text, key: zl.key, ...(zl.ergaenzt ? { ergaenzt: true as const } : {}) }); t += zl.sek; }
      if (id === 's_fahrt') schritte.push({ ab: 0, sek: 5, stichwort: 'bahn_faehrt' });
      return { id, titel: SZENEN_TITEL[id], dauer: Math.max(t, 5), schritte };
    }
  }
}

interface DialogZeile { sprecher: NpcId | 'du'; text: string; sek: number; key: string; ergaenzt?: true }
const dz = (key: ZeilenKey, sek: number): DialogZeile => ({ ...z(key), sek });
const de = (sprecher: NpcId | 'du', text: string, sek: number, key: string): DialogZeile => ({ sprecher, text, sek, key, ergaenzt: true });
/** Gespräche von Etappe 2 Teil 1. Kernzeilen wörtlich aus dem Baubuch, alles andere ergänzt. */
const DIALOGE: Record<Exclude<SceneId, 's01_bahn' | 's03_kalle' | 's03_mo' | 's06_benno'>, DialogZeile[]> = {
  s07_mira: [
    de('mira', 'Du wohnst jetzt oben bei Wilhelm, ja? Sein alter Drahtesel steht seit dem Winter bei mir.', 5, 'm07.mira.1'),
    de('mira', 'Der Hinterreifen war platt, die Kette trocken. Läuft wieder. Kostet nichts, der Schlauch war sowieso von ihm.', 6, 'm07.mira.2'),
    de('du', 'Danke. Und wohin fährt man hier zuerst?', 3, 'm07.du.1'),
    de('mira', 'Zur Haltestelle. Die Kiezbahn nimmt Räder mit. Hier ist der Schlüssel fürs Schloss.', 5, 'm07.mira.3'),
  ],
  s07_mo: [
    dz('m07.mo.kern', 5),
    de('mo', 'Fahr mal zum Nordmarkt. Oma Else steht da jeden Tag unter der grünen Uhr. Die kennt jeden, der was braucht.', 6, 'm07.mo.2'),
  ],
  s08_else: [
    de('else', 'Das Rad kenn ich. Das hat Wilhelm geschoben, wenn er es eilig hatte.', 4.5, 'm08.else.1'),
    dz('m08.else.kern', 5),
    de('else', 'Trag mir den Rahmen rüber ins Café Milchschaum, an die Fotowand. Meine Hände wollen das nicht mehr.', 6, 'm08.else.2'),
  ],
  s10_benno: [
    de('benno', 'Das Tor auf dem Foto. Wart mal kurz.', 3, 'm10.benno.1'),
    dz('m10.benno.kern', 4.5),
    de('benno', 'G. A. 1991. Derselbe Anker wie über dem Tor. Nimm ihn, Wilhelm hätte ihn dir gegeben.', 6, 'm10.benno.2'),
  ],
  s_fahrt: [],
  s11_mo: [
    de('benno', 'Vierzig Euro, zwei Quittungen. Und Mo: Wer zweimal pünktlich liefert, ist bei mir Lehrling.', 6, 'm11.benno.1'),
    dz('m11.mo.kern', 5),
    de('du', 'Bleib bei meinem Namen. Und danke fürs Mittragen.', 3.5, 'm11.du.1'),
  ],
  s12_emre: [
    de('emre', 'Du bist der mit den blauen Glöckchen. Mo hat dich angekündigt.', 4.5, 'm12.emre.1'),
    dz('m12.emre.kern', 4),
    de('emre', 'Jemand hat drei Auftragskarten auf Dienstag gelegt. Hilf mir, die richtig zu sortieren.', 5.5, 'm12.emre.2'),
  ],
  s13_yara: [
    de('yara', 'Du bist das mit den Schachteln. Die Schrift darauf war mutig. Ich mein das nett.', 5, 'm13.yara.1'),
    de('du', 'Ich brauch ein Schild fürs Schaufenster.', 3, 'm13.du.1'),
    de('yara', 'Dann fangen wir mit der Farbe an. Der Rest ergibt sich.', 4, 'm13.yara.2'),
  ],
  s14_nico: [
    de('nico', 'Ist das Wilhelms altes Rad? Respekt. Ich bin Nico.', 4, 'm14.nico.1'),
    de('nico', 'Wette: Wer zuerst am Tor vom Rummelpier ist. Verlierst du, schuldest du mir eine Revanche.', 6, 'm14.nico.2'),
    de('du', 'Und wenn ich gewinne?', 2.5, 'm14.du.1'),
    de('nico', 'Dann kriegst du die Kurierfahrten, die ich nicht schaffe. Los!', 4.5, 'm14.nico.3'),
  ],
  s14_ziel: [
    de('nico', 'Okay. Okay! Das Rad ist älter als ich und trotzdem vorn.', 4.5, 'm14.nico.4'),
    dz('m14.nico.kern', 4.5),
    de('nico', 'Du kriegst meine Kurierfahrten. Ich schreib dir.', 4, 'm14.nico.5'),
  ],
  s15_mo: [
    de('mo', 'Stand 7. Unser Stand. Ich hab schon mal gewischt.', 4.5, 'm15.mo.1'),
    dz('m15.mo.kern', 4.5),
    de('du', 'Rang drei, sagt das Handy. Kiezkenner.', 3.5, 'm15.du.1'),
  ],
  s17_benno: [
    de('benno', 'Rot heißt bei denen dringend. Lies du, meine Brille liegt im Laden.', 4.5, 'm17.benno.1'),
    de('du', '„Verkaufsankündigung. Das Haus Kiezstraße 24 wird veräußert. Besichtigung nach Vereinbarung.“', 6, 'm17.du.1'),
    dz('m17.benno.kern', 4.5),
    de('benno', 'Dreißig Jahre Miete, und jetzt messen die meine Tür aus. Wir sehen uns das zusammen an. Such einen Termin.', 6, 'm17.benno.2'),
  ],
  s18_juna: [
    de('juna', 'Du wohnst bei Wilhelm unterm Dach. Ich bin Juna Park, ich schreibe über die alte Markthalle.', 5.5, 'm18.juna.1'),
    de('juna', 'Ich hab zwei Aufnahmen. Eine von 1962 und den Plan, den die Stadt letzte Woche ausgehängt hat.', 5.5, 'm18.juna.2'),
    de('du', 'Und was soll ich darauf finden?', 2.5, 'm18.du.1'),
    de('juna', 'Das, was fehlt. Vier Augen sehen mehr als zwei.', 3.5, 'm18.juna.3'),
  ],
  s19_rika: [
    de('rika', 'Sie wohnen unterm Dach von Eck 24. Rika Falkenberg. Bleiben wir stehen, es dauert nicht lang.', 5.5, 'm19.rika.1'),
    de('rika', 'Das Exposé hängt hier aus. Kaufpreis, Flächen, Rechte. Prüfen Sie es ruhig.', 5, 'm19.rika.2'),
    de('du', 'Warum wollen Sie ein Haus mit einem Späti?', 3, 'm19.du.1'),
    dz('m19.rika.kern', 4.5),
  ],
  s21_benno: [
    de('benno', 'So. Alle da, die hier wohnen. Else hat sogar Kuchen mitgebracht.', 4.5, 'm21.benno.1'),
    de('benno', 'Vier Wege liegen auf dem Tisch: Ich kaufe, du kaufst, Falkenberg kauft oder wir alle zusammen.', 6, 'm21.benno.2'),
    dz('m21.benno.kern', 5),
    de('else', 'Und lies das Kleingedruckte. Meine Brille kannst du haben.', 4, 'm21.else.1'),
  ],
  s21_wahl: [],
  s22_ede: [
    de('ede', 'Wilhelm, ich, Elisabeth, Friedrich. Vor dem Tor, einundneunzig. Wo hast du das her?', 5.5, 'm22.ede.2'),
    de('du', 'Aus einem Fach hinter der Wand. Was war zwischen dir und Wilhelm?', 4.5, 'm22.du.1'),
    dz('m22.ede.kern', 5),
    de('ede', 'Frag mich das ein andermal. Aber komm ruhig wieder: Am Werfttor sagst du meinen Namen, dann lassen sie dich rein.', 6.5, 'm22.ede.3'),
    de('du', 'Rang vier, sagt das Handy. Selbstständiger.', 3.5, 'm22.du.2'),
  ],
};
/** Nach der Unterschrift (M21): je Weg eigene Zeilen, das Wohnrecht bleibt immer. */
const NACH_WAHL: Record<import('../domain/types').HausWahl, DialogZeile[]> = {
  benno: [
    de('benno', 'Dann mach ich das. Mein Erspartes, mein Risiko. Und du übernimmst samstags eine Ladenschicht.', 6, 'm21.benno.w1'),
    de('du', 'Abgemacht. Und der alte Schriftzug kommt wieder dran.', 4, 'm21.du.w1'),
  ],
  eigen: [
    de('du', 'Ich kaufe. Mietkauf: zwanzig Prozent von dem, was der Laden übrig lässt, bis die 32.000 voll sind.', 6.5, 'm21.du.w2'),
    de('benno', 'Dann bist du jetzt mein Vermieter. Sei ein besserer als der letzte.', 4.5, 'm21.benno.w2'),
    de('mo', 'Chef hat ein Haus. Chef hat ein HAUS!', 3.5, 'm21.mo.w2'),
  ],
  falkenberg: [
    de('du', 'Falkenberg kauft. Neue Fassade, und keiner von uns muss Geld auftreiben.', 5, 'm21.du.w3'),
    de('benno', 'Dann hab ich hier nichts mehr zu sagen. Komm in den Hof, wenn du reden willst.', 5, 'm21.benno.w3'),
    de('else', 'Die Bank bleibt trotzdem.', 3, 'm21.else.w3'),
  ],
  genossenschaft: [
    de('du', 'Wir kaufen zusammen. Jeder zeichnet Anteile, keiner allein.', 4.5, 'm21.du.w4'),
    de('else', 'Ich nehm zwei. Einen für mich, einen für die Bank.', 4, 'm21.else.w4'),
    de('benno', 'Dann brauchen wir eine Tafel im Hof. Mit allen Namen.', 4, 'm21.benno.w4'),
  ],
};
const WOHNRECHT_ZEILE = de('benno', 'Dein Wohnrecht unterm Dach bleibt, egal wie. Das steht im Grundbuch, und Wilhelm hat es selbst hingeschrieben.', 6, 'm21.benno.wohnrecht');
const istHausWahl = (v: unknown): v is import('../domain/types').HausWahl => v === 'benno' || v === 'eigen' || v === 'falkenberg' || v === 'genossenschaft';
/** Zeilen einer einfachen Szene – manche hängen am Spielstand (Wette, Hauswahl). */
function dialog(id: keyof typeof DIALOGE, s?: GameState | null): DialogZeile[] {
  if (id === 's14_ziel' && s?.flags['wette'] === 'revanche') return ZIEL_REVANCHE;
  if (id === 's21_wahl') { const h = s?.flags['haus']; return [...NACH_WAHL[istHausWahl(h) ? h : 'benno'], WOHNRECHT_ZEILE]; }
  return DIALOGE[id];
}
/** Nicos Wette verloren: gleiche Szene, andere Zeilen – mit Einladung zur Revanche (Baubuch M14). */
const ZIEL_REVANCHE: DialogZeile[] = [
  de('nico', 'Erster! Aber du warst dicht dran.', 3.5, 'm14.nico.6'),
  dz('m14.nico.kern', 4.5),
  de('nico', 'Revanche, wann du willst. Und die Kurierfahrten kriegst du trotzdem.', 5, 'm14.nico.7'),
];

/** Eine gesprochene Zeile einer Szene: wer, was, wie lange. `teil` trennt bei Mo die Zeilen an der Tür von denen in der Küche. */
export interface SzenenZeile { sprecher: NpcId | 'du'; text: string; sek: number; key: string; teil?: 'tuer' | 'kueche'; ergaenzt?: true }

/** Nur die Zeilen einer Szene in Sprechfolge (für Untertitel und Stimmen). Die Stichworte stehen in szene(). */
export function szenenZeilen(id: SceneId, s?: GameState | null): SzenenZeile[] {
  const out: SzenenZeile[] = [];
  let teil: 'tuer' | 'kueche' = 'tuer';
  for (const r of szene(id, s).schritte) {
    if (r.stichwort === 'mo_rein') teil = 'kueche';
    if (r.stichwort !== 'zeile' || !r.sprecher || !r.text) continue;
    out.push({ sprecher: r.sprecher, text: r.text, sek: r.sek, key: r.key ?? `${id}.${out.length}`, ...(id === 's03_mo' ? { teil } : {}), ...(r.ergaenzt ? { ergaenzt: true as const } : {}) });
  }
  return out;
}

export const SZENEN_IDS: readonly SceneId[] = ['s01_bahn', 's03_kalle', 's03_mo', 's06_benno', 's07_mira', 's07_mo', 's08_else', 's10_benno', 's_fahrt', 's11_mo', 's12_emre', 's13_yara', 's14_nico', 's14_ziel', 's15_mo', 's17_benno', 's18_juna', 's19_rika', 's21_benno', 's21_wahl', 's22_ede'];
/** Titel der Szenen fürs Album. */
export const SZENEN_TITEL: Record<SceneId, string> = {
  s01_bahn: 'Ankunft im Regen', s03_kalle: 'Halbes Brötchen', s03_mo: 'Mo an der Tür', s06_benno: 'Der kurze Weg',
  s07_mira: 'Platter Hinterreifen', s07_mo: 'Die Klingel', s08_else: 'Unter der Uhr', s10_benno: 'G. A. 1991', s_fahrt: 'Bahnfahrt',
  s11_mo: 'Chef', s12_emre: 'Kein Lagerplatz', s13_yara: 'Am Eisvogel', s14_nico: 'Die Wette', s14_ziel: 'Am Tor', s15_mo: 'Der Stempel',
  s17_benno: 'Der rote Umschlag', s18_juna: 'Am Fleet', s19_rika: 'Der Hof', s21_benno: 'Hausversammlung', s21_wahl: 'Die Unterschrift', s22_ede: 'Schichtende',
};

/* ------------------------------ Gespräche ------------------------------ */

type Lage = StepId | 'kein_muster';
const g = (sprecher: NpcId | 'du', text: string): Zeile => ({ sprecher, text, ergaenzt: true });

/** Zeilen beim freien Ansprechen, je nach Schritt. Mehrere Zeilen wechseln sich ab. Alle ergänzt. */
export type Redner = 'mo' | 'benno' | 'kalle' | 'mira' | 'else' | 'emre' | 'yara' | 'nico' | 'levin' | 'juna' | 'rika' | 'ede';
export const istRedner = (n: string): n is Redner => n === 'mo' || n === 'benno' || n === 'kalle' || n === 'mira' || n === 'else' || n === 'emre' || n === 'yara' || n === 'nico' || n === 'levin' || n === 'juna' || n === 'rika' || n === 'ede';
const GESPRAECH: Record<Redner, Partial<Record<Lage, Zeile[]>> & { sonst: Zeile[] }> = {
  mo: {
    'm04.toepfe': [g('mo', 'Paula kennt jedes Blatt im Kiez. Zeig ihr die Zeichen unter den Töpfen.'), g('mo', 'Dreh die Töpfe ruhig um. Wilhelm hat unten immer was eingeritzt.')],
    'm04.paula': [g('mo', 'Paula hat geschrieben? Dann lies. Die antwortet nie umsonst.')],
    'm05.glocke': [g('mo', 'Die mit den blauen Glocken sieht fertig aus. Die anderen lass noch stehen.')],
    'm05.tisch': [g('mo', 'Auf dem Tisch liegt noch eine von Wilhelms Schachteln. Nimm die.')],
    'm06.auftrag': [g('mo', 'Dein Handy hat gebrummt. Bestimmt Benno.')],
    'm06.hof': [g('mo', 'Benno steht hinten im Hof. Durch den Laden oder über die Gasse.')],
    'm06.benno': [g('mo', 'Benno steht hinten im Hof. Durch den Laden oder über die Gasse.')],
    'kein_muster': [g('mo', 'Schachtel weg? Am Tisch liegt Papier. Pack einfach eine neue.')],
    'm07.rad': [g('mo', 'Na los, bring den Drahtesel her. Ich will die Klingel hören.')],
    sonst: [g('mo', 'Dreizehn Euro. Davon holen wir morgen die zweite Pizza.'), g('mo', 'Mira macht die Werkstatt wieder auf. Da steht ein altes Rad.'), g('mo', 'Schlaf ruhig. Ich pass auf, dass Kalle nichts mehr klaut.')],
  },
  benno: {
    'm06.auftrag': [g('benno', 'Ich hab dir geschrieben. Schau aufs Handy und sag kurz Bescheid.')],
    'm06.hof': [g('benno', 'Na, hast du was für mich?')],
    'm06.benno': [g('benno', 'Na, hast du was für mich?')],
    'kein_muster': [g('benno', 'Ohne Muster wird das nichts. Am Arbeitstisch oben kriegst du ein neues.')],
    'm07.mira': [g('benno', 'Mira ist wieder da. Die Werkstatt ist gleich hinter dir, das offene Tor.'), g('benno', 'Dreizehn Euro, ehrlich verdient. Wilhelm hätte genickt.'), g('benno', 'Frag Mira nach dem Rad. Das stand zwanzig Jahre bei ihr an der Wand.')],
    'm07.rad': [g('benno', 'Wilhelms Rad! Dass das noch fährt. Bring es vor zur Haltestelle.')],
    'm09.heim': [g('benno', 'Else hat schon angerufen. Der Rahmen hängt gerade, sagt sie.')],
    'frei': [g('benno', 'Der Anker passt zu dir. Pass gut auf den Schlüssel auf.'), g('benno', 'Hinterhofhändler. Klingt doch schon nach was.'), g('benno', 'Wilhelm stand jeden Abend hier. Schön, dass wieder Licht ist da oben.')],
    sonst: [g('benno', 'Moin. Du bist oben bei Wilhelm eingezogen, oder? Komm erst mal an.'), g('benno', 'Der Laden ist offen. Geld in die Dose, ich bin hier hinten.')],
  },
  mira: {
    'm07.rad': [g('mira', 'Schloss ist offen, Sattel passt. Aufsteigen musst du selber.'), g('mira', 'Brems lieber früh. Die Beläge sind so alt wie der Rahmen.')],
    sonst: [g('mira', 'Wenn was klappert, komm vorbei. Meistens ist es nur das Schutzblech.'), g('mira', 'Wilhelm hat das Rad nie abgeschlossen. Geklaut hat es trotzdem keiner.')],
  },
  else: {
    'm08.cafe': [g('else', 'Das Café ist drüben an der Nordseite, das mit der hellen Markise.')],
    sonst: [g('else', 'Von hier seh ich alles. Wer kommt, wer geht, wer nur so tut.'), g('else', 'Grüß Benno von mir. Er schuldet mir noch ein Glas Honig.')],
  },
  emre: {
    sonst: [g('emre', 'Am blauen Kran beginnt die Schicht. Wer zu spät kommt, steht im Plan ganz unten.'), g('emre', 'Ein guter Plan passt auf eine Karte. Alles andere ist ein Wunschzettel.')],
  },
  yara: {
    'm13.schild': [g('yara', 'Der Entwurf gehört ans Schaufenster, nicht in die Tasche.')],
    sonst: [g('yara', 'Der Eisvogel über der Tür ist von mir. Die Farbe hält seit sechs Wintern.'), g('yara', 'Ein Etikett sagt in einer Sekunde, ob man dir traut.')],
  },
  nico: {
    sonst: [g('nico', 'Der Radweg bis zum Pier hat kein einziges Schlagloch. Ich hab nachgezählt.'), g('nico', 'Irgendwann steht hier mein Radladen. Bis dahin verleih ich.')],
  },
  levin: {
    sonst: [g('levin', 'Die Brötchen sind seit sechs fertig. Mo nimmt immer zwei mit.'), g('levin', 'Wer hinterm Stand steht, isst im Stehen. Gewöhn dich dran.')],
  },
  juna: {
    sonst: [g('juna', 'Die Halle hatte mal vier Flügel. Zähl nach, wenn du davorstehst.'), g('juna', 'Ich schreib erst, wenn ich es zweimal belegt hab.')],
  },
  rika: {
    sonst: [g('rika', 'Mein Angebot liegt schriftlich vor. Mündlich sage ich nichts anderes.'), g('rika', 'Von der Dachbar sieht man die Werft. Abends lohnt sich das.')],
  },
  ede: {
    sonst: [g('ede', 'Die Spätschicht geht um zehn. Bis dahin sitz ich hier.'), g('ede', 'Dein Großvater konnte gut zuhören. Reden mochte er nicht.')],
  },
  kalle: {
    sonst: [g('du', 'Du schuldest mir ein halbes Brötchen.'), g('du', 'Schmeckt’s wenigstens?'), g('du', 'Guck nicht so. Mehr hab ich nicht.')],
  },
};

/** Liefert die Zeile fürs freie Ansprechen. `n` zählt die bisherigen Gespräche mit dieser Figur (Zeilen wechseln sich ab). */
export function gespraech(npc: Redner, lage: Lage, n: number): Zeile {
  const tab = GESPRAECH[npc];
  const liste = tab[lage] ?? tab.sonst;
  return liste[((n % liste.length) + liste.length) % liste.length];
}

/* ------------------------------- Hinweise ------------------------------- */

/** Ablehnungsgründe als Klartext: was fehlt und wo es weitergeht. */
export const HINWEIS = {
  bahn: 'Die Bahn hält gleich. Dann steigst du aus.',
  unbekannt: 'Das geht hier nicht.',
  schrittVorher: (weg: string) => `Dafür ist es noch zu früh. Erst: ${weg}.`,
  briefkastenWeit: 'Geh näher an den Briefkasten. Er hängt im Erdgeschoss vom Treppenhaus, gleich rechts.',
  umschlagWeg: 'Der Umschlag ist schon offen. Das Geld gibt es nur einmal.',
  dachtuerWeit: 'Geh bis vor die Wohnungstür im Dachgeschoss. Drei Treppen hoch.',
  schluesselFehlt: 'Dir fehlt der Schlüssel. Er steckt im Umschlag im Briefkasten unten im Treppenhaus.',
  dachOffen: 'Die Tür ist schon auf.',
  spiegelWeit: 'Stell dich vor den Spiegel. Er hängt rechts neben der Wohnungstür.',
  lookUngueltig: (grund: string) => `Die Figur passt noch nicht: ${grund}`,
  herkunftUnbekannt: 'Wähl eine der fünf Herkünfte.',
  herkunftFest: 'Deine Vergangenheit steht fest. Am Spiegel änderst du nur dein Aussehen.',
  fensterWeit: 'Geh ans Fenster. Es ist in der Giebelwand über der Fensterbank.',
  fensterOffen: 'Das Fenster ist schon offen.',
  kalleWeit: 'Geh näher ans Fenster. Kalle sitzt auf dem offenen Flügel.',
  tuerWeit: 'Geh zur Wohnungstür. Es klopft.',
  topfUnbekannt: 'Diesen Topf gibt es nicht. Auf der Fensterbank stehen drei.',
  topfWeit: 'Geh an die Fensterbank. Dort stehen die drei Töpfe.',
  topfNochNicht: 'Die Töpfe schaust du dir an, wenn Mo da war.',
  erstUntersuchen: 'Sieh dir den Topf erst an und dreh ihn um. Dann siehst du das Zeichen am Boden.',
  fotosFertig: 'Die drei Fotos hast du schon. Sie liegen im Album.',
  nachrichtUnbekannt: 'Diese Nachricht gibt es nicht.',
  handyZu: 'Dein Handy bleibt noch in der Tasche. Erst kommt Mo.',
  nichtReif: (stufe: string) => `Dieser Topf ist noch nicht so weit: ${stufe}. Nur der Topf mit den drei blauen Glocken ist reif.`,
  glockeSchon: 'Du hast schon eine Glocke gepflückt. Die anderen bleiben dran.',
  glockeNochNicht: 'Lass die Glocken noch dran. Erst muss Paula sagen, was das ist.',
  tischWeit: 'Geh an den Arbeitstisch. Er steht in der Dachwohnung an der Wand zur Küche hin.',
  glockeFehlt: 'Dir fehlt die blaue Glocke. Pflück sie am reifen Topf auf der Fensterbank.',
  aromaGesperrt: 'Aromen sind noch gesperrt. Für Benno bleibt das Muster ohne Aroma.',
  schachtelGesperrt: 'Es gibt erst die Originalschachtel. Andere Hüllen kommen später.',
  musterSchon: 'Das Muster ist schon gepackt. Mehr Schachteln gibt es später.',
  packenNochNicht: 'Am Tisch gibt es noch nichts zu tun. Erst brauchst du eine blaue Glocke.',
  ersatzNichtNoetig: 'Du hast das Muster noch. Ein neues gibt es nur, wenn es fehlt.',
  ersatzVorbei: 'Benno hat sein Muster. Ersatz gibt es nicht mehr.',
  ersatzZuFrueh: 'Hier gibt es noch nichts zu ersetzen. Pack erst dein erstes Muster.',
  auftragUnbekannt: 'Diesen Auftrag gibt es nicht.',
  auftragNochNicht: 'Benno hat dir noch nicht geschrieben.',
  auftragErstAnnehmen: 'Nimm erst Bennos Auftrag an. Er steht im Handy unter Aufträge.',
  auftragErledigt: 'Dieser Auftrag ist erledigt.',
  bennoWeit: 'Geh näher zu Benno. Er steht im Innenhof bei den Kisten.',
  bennoSicht: 'Du siehst Benno von hier nicht. Stell dich vor ihn.',
  musterFehlt: 'Dir fehlt das Muster. Am Arbeitstisch in der Dachwohnung bekommst du kostenlos ein neues.',
  kasseWeit: 'Geh an die Theke im Eck 24. Dort steht die Vertrauenskasse.',
  keinGeld: (preis: string, hast: string) => `Das kostet ${preis}. Du hast ${hast}.`,
  ladenZu: `${LADEN.name} hat zu. Offen von ${LADEN.zeiten}.`,
  ladenZuWeg: `${LADEN.name} hat zu. Offen von ${LADEN.zeiten}. In den Hof kommst du über die Seitengasse.`,
  artikelUnbekannt: 'Das gibt es hier nicht zu kaufen.',
  personFehlt: (name: string) => `${name} ist gerade nicht da.`,
  personWeit: (name: string) => `Geh näher zu ${name}. Zum Reden musst du davorstehen.`,
  personSicht: (name: string) => `Du siehst ${name} von hier nicht.`,
  personStumm: 'Mit wem willst du reden? Hier ist niemand.',
  bettWeit: 'Geh ans Bett in der Dachwohnung.',
  schlafNochNicht: 'Jetzt noch nicht. Erst richtig ankommen.',
  schlafSzene: 'Jetzt nicht. Hör erst zu Ende zu.',
  einstellung: 'Diese Einstellung gibt es nicht.',
  einstellungWert: 'Dieser Wert passt nicht zur Einstellung.',
  kameraUnbekannt: 'Diese Ansicht gibt es nicht.',
  szeneUnbekannt: 'Diese Szene gibt es nicht.',
  szeneNochNicht: 'Diese Szene ist noch nicht dran.',
  klopfen: 'Es klopft an der Tür.',
  haustuer: 'Die Haustür ist offen. Geh einfach rein.',
  werkstatt: 'Hofwerkstatt · Mira ist morgen wieder da',
  tischFrei: 'Der Tisch ist frei. Die nächste Schachtel kommt später.',
  rahmen: `Im Bilderrahmen steckt ein Zettel von Wilhelm: „${NOTIZ_RAHMEN}“.`,
  kontaktPaula: 'Mo hat dir Paulas Kontakt geschickt.',
  fotosGesendet: 'Die drei Fotos gehen an Paula.',
  lexikon: 'Neu im Album: Lexikon 001 · Kiez Kush',
  bennoSchreibt: 'Benno hat geschrieben.',
  ersatz: 'Neues Muster gepackt. Kostet nichts.',
  wohnrecht: 'Die Dachwohnung gehört jetzt dir.',
  befehlKaputt: 'Diese Eingabe ist unvollständig. Versuch es noch einmal.',
  andereWelt: 'Diese Eingabe gehört zu einer anderen Welt.',
  mussWarten: 'Jetzt nicht. Hör erst zu Ende zu.',
  moKlopft: 'Mo steht vor der Tür. Mach ihm erst auf.',
  kameraGleich: 'Diese Ansicht ist schon gewählt.',
  ladenZuKasse: `${LADEN.name} hat zu. Die Kasse ist von ${LADEN.zeiten} offen.`,
  toepfeSpaeter: 'An den Töpfen gibt es gerade nichts zu tun.',
  editorSpaeter: 'Dein Aussehen änderst du am Spiegel, sobald du angekommen bist.',
  miraWeit: 'Geh näher zu Mira. Sie steht am offenen Tor der Hofwerkstatt.',
  miraSicht: 'Du siehst Mira von hier nicht. Stell dich vor sie.',
  miraNochNicht: 'Die Hofwerkstatt hat noch zu. Mira kommt, wenn du bei Benno warst.',
  radKeins: 'Du hast noch kein Rad. Wilhelms alter Drahtesel steht bei Mira in der Hofwerkstatt.',
  radWeit: 'Geh näher an dein Rad.',
  radSchon: 'Du hast das Rad schon in der Hand.',
  radNichtDabei: 'Dafür musst du das Rad bei dir haben.',
  radDrinnen: 'Das Rad bleibt draußen. Stell es ab, bevor du reingehst.',
  radAufsteigen: 'Du schiebst das Rad. Mit dem Rad-Knopf steigst du auf.',
  radBremsen: 'Lass los und das Rad rollt aus. Drück nach unten, dann bremst du.',
  radAbstellen: 'Mit „Abstellen“ lässt du das Rad stehen. Es wartet dort auf dich.',
  radSteht: 'Das Rad steht. Du findest es hier wieder.',
  bahnWeit: 'Geh zur Haltestelle. Die Kiezbahn 1 hält am Schild.',
  bahnNochNicht: 'Die Kiezbahn 1 brauchst du noch nicht. Erst das Rad von Mira.',
  bahnHier: 'Hier bist du schon.',
  bahnUnbekannt: 'Diese Haltestelle fährt die Kiezbahn 1 noch nicht an.',
  // Etappe 2 Teil 2
  bahnSpaeter: 'Diese Strecke brauchst du noch nicht. Erst wartet Mo im Innenhof auf dich.',
  bahnLinie: 'Von hier fährt keine Bahn direkt dorthin. Steig am Nordmarkt um.',
  bahnWette: 'Nico: „Bahn fahren gilt nicht.“ Erst die Wette, dann die Bahn.',
  moNochNicht: 'Mo hat gerade nichts Neues. Das kommt noch.',
  liefernWeit: 'Geh näher ran. Dann kannst du das Muster abgeben.',
  liefernFalsch: 'Das ist Mos Auftrag. Deiner geht woanders hin.',
  quittungFrueh: 'Erst ausliefern, dann gibt es die Quittung.',
  schildFehlt: 'Dir fehlt der Entwurf. Yara am Speicherbogen malt ihn dir.',
  schaufensterWeit: 'Stell dich vor das Schaufenster von Eck 24, rechts neben der Ladentür.',
  schaufenster: 'Das Schaufenster von Eck 24. Benno hat dir unten rechts eine Ecke freigeräumt.',
  schaufensterSchild: 'Dein Entwurf hängt. Die Möwe guckt, als hätte sie schon bezahlt.',
  marktamtWeit: 'Geh zum Tor der Markthalle. Daneben hängt der Aushang des Marktmeisters.',
  standWeit: 'Geh zum freien Stand. Er steht links auf dem Markt unter den Bäumen.',
  standFrei: 'Ein leerer Marktstand. Am Pfosten hängt ein Aushang vom Marktmeister.',
  standDein: 'Dein Stand. Die nächste Schicht kommt im nächsten Teil.',
  buchenNochNicht: 'Die Probeschicht buchst du, wenn Mo dir vom freien Stand geschrieben hat.',
  marktamt: 'Aushang des Marktmeisters: Probeschichten sind kostenlos. Stand 7 ist frei.',
  wunschSchon: (name: string) => `${name} hast du schon gefragt.`,
  // Etappe 2 Teil 3
  bahnGlas: 'Im Glasviertel hast du noch nichts zu erledigen. Die Strecke lohnt sich später.',
  umschlagWeit: 'Stell dich vor das Schaufenster von Eck 24. Der rote Umschlag klebt unten rechts.',
  zusageSchon: (name: string) => `${name} hat schon zugesagt.`,
  buero: 'Das Bürohaus der Falkenberg-Gruppe. Ohne Termin kommt man nur bis zum Aushang im Foyer.',
  dachbar: 'Der Aufzug zur Dachbar fährt nur mit Firmenausweis.',
  hausBenno: 'Über dem Laden glänzt der alte Schriftzug wieder. Benno hat ihn restaurieren lassen.',
  hausEigen: 'Unter „Eck 24“ hängt jetzt dein eigenes Schild.',
  hausFalkenberg: 'Ein Glasvordach und ein Bauschild der Falkenberg-Gruppe. Benno wartet im Hof.',
  hausGenossenschaft: 'Der Laden gehört jetzt allen im Haus. Die Tafel mit den Namen hängt im Hof.',
  hofTafel: 'Hausgenossenschaft Eck 24. Dein Name steht ganz unten.',
  kantine: 'Die Werftkantine gibt nur an die Schicht aus. Emre nimmt dich später mit rein.',
  werkhalle: 'Die freie Werkstatt zeigt dir Emre, wenn es so weit ist.',
  atelier: 'Im Atelier trocknet Farbe. Yara lässt gerade niemanden rein.',
  galerie: 'Die Galerie öffnet erst zur Vernissage.',
  pierTor: 'Der Rummelpier öffnet später. Durchs Tor siehst du schon das Riesenrad.',
  radverleih: 'Nicos Leihräder. Du hast dein eigenes.',
  elseWeit: 'Geh näher zu Else. Sie steht unter der grünen Uhr.',
  elseSicht: 'Du siehst Else von hier nicht. Stell dich vor sie.',
  elseNochNicht: 'Else kennst du noch nicht. Mo erzählt dir von ihr, wenn du das Rad hast.',
  cafeWeit: 'Geh an die Fotowand. Sie hängt am Café Milchschaum neben der Tür.',
  rahmenFehlt: 'Dir fehlt der Bilderrahmen. Else gibt ihn dir an der grünen Uhr.',
  rahmenSchon: 'Der Rahmen hängt schon. Else hat bezahlt.',
  fotowand: 'Fotowand vom Café Milchschaum: der Nordmarkt in alten Bildern.',
  verkleidungWeit: 'Geh an die Holzverkleidung. Sie ist in der Dachwohnung an der Nordwand neben dem Arbeitstisch.',
  verkleidungNochNicht: 'An der Holzverkleidung gibt es noch nichts zu tun.',
  fachOffen: 'Das Fach ist schon offen.',
  fotoNochNicht: 'Erst das Fach hinter der Verkleidung öffnen.',
  fotoSchon: 'Das Foto hast du dir schon angesehen. Es liegt im Rucksack.',
  finishUnbekannt: 'Diese Wandfarbe gibt es nicht.',
  finishNochNicht: 'Die Wand gestaltest du, wenn das Fach offen war.',
  fotoFehlt: 'Dir fehlt das Gründerfoto. Es liegt im Fach hinter der Verkleidung.',
  schluesselSchon: 'Den Ankerschlüssel hast du schon.',
  ankerNochNicht: 'Benno hat dazu noch nichts zu sagen. Erst brauchst du das Foto.',
  marktZu: 'Die Markthalle hat noch zu. Der Marktmeister kommt im nächsten Teil.',
  baeckerei: 'Bäckerei am Markt · Levin backt gerade. Komm später wieder.',
  cafeTuer: 'Café Milchschaum · drinnen ist jeder Tisch besetzt.',
  baustelle: 'Hier wird gebaut. Der Weg geht später weiter.',
  rang: (titel: string) => `Neuer Rang: ${titel}`,
} as const;

/* ------------------------- Beschriftungen der Ziele ------------------------- */

export const ZIEL_TEXT = {
  haustuer: 'Haustür Nr. 24',
  briefkasten: 'Briefkasten öffnen',
  dachtuerAuf: 'Wohnungstür aufschließen',
  spiegel: 'In den Spiegel sehen',
  spiegelFrei: 'Aussehen ändern',
  fenster: 'Fenster öffnen',
  kalleBlick: 'Kalles Blick folgen',
  kalle: 'Kalle ansehen',
  tuerMo: 'Tür öffnen',
  moZuhoeren: 'Mo zuhören',
  toepfe: 'Töpfe untersuchen',
  glocke: 'Blaue Glocke wählen',
  fensterbank: 'Fensterbank ansehen',
  tisch: 'Schachtel gestalten',
  tischErsatz: 'Neues Muster packen',
  tischFrei: 'Arbeitstisch',
  benno: 'Benno ansprechen',
  mo: 'Mo ansprechen',
  bett: 'Schlafen',
  kasse: 'Vertrauenskasse',
  werkstatt: 'Hofwerkstatt',
  ladenZu: 'Eck 24 · geschlossen',
  rahmen: 'Bilderrahmen ansehen',
  mira: 'Mira ansprechen',
  radNehmen: 'Rad nehmen',
  halt: 'Kiezbahn 1',
  else: 'Else ansprechen',
  fotowand: 'Rahmen aufhängen',
  fotowandFrei: 'Fotowand ansehen',
  verkleidung: 'Verkleidung ansehen',
  wand: 'Wand gestalten',
  bennoFoto: 'Benno das Foto zeigen',
  markthalle: 'Markthalle',
  baeckerei: 'Bäckerei am Markt',
  cafe: 'Café Milchschaum',
  // Etappe 2 Teil 2
  halt2: 'Hafenbahn 2', haltBeide: 'Haltestelle',
  moPlan: 'Aufträge verteilen', moTreffen: 'Mo ansprechen', liefernMira: 'Muster abgeben', liefernHaus: 'Muster einwerfen', quittung: 'Quittungen abholen',
  emre: 'Emre ansprechen', emreKarten: 'Auftragskarten ordnen', yara: 'Yara ansprechen', yaraFarbe: 'Farbe aussuchen',
  schaufenster: 'Schaufenster', schaufensterSchild: 'Entwurf anbringen', nico: 'Nico ansprechen', pierTor: 'Rummelpier',
  standBuchen: 'Probeschicht buchen', standBesetzen: 'Stand besetzen', standAuslage: 'Sortiment auslegen', stand: 'Marktstand',
  levin: 'Levin ansprechen', wunsch: 'Nach Wünschen fragen',
  // Etappe 2 Teil 3
  umschlag: 'Roten Umschlag lesen', termin: 'Termin aussuchen', juna: 'Juna ansprechen', junaFoto: 'Aufnahmen vergleichen',
  rika: 'Rika ansprechen', rikaExpose: 'Exposé prüfen', zusage: 'Nach dem Hof fragen', versammlung: 'Versammlung eröffnen', hausWahl: 'Über Eck 24 entscheiden',
  ede: 'Ede ansprechen', edeFoto: 'Foto zeigen', buero: 'Büro Falkenberg', dachbar: 'Aufzug zur Dachbar', hofTafel: 'Tafel der Genossenschaft',
  kantine: 'Werftkantine', werkhalle: 'Freie Werkstatt', atelier: 'Atelier am Eisvogel', galerie: 'Galerie',
} as const;

/* ----------------------- Etappe 2 Teil 1: feste Daten ----------------------- */

export const HAUS_NAME: Record<import('../domain/types').HausWahl, string> = { benno: 'Benno kauft', eigen: 'Du kaufst', falkenberg: 'Falkenberg kauft', genossenschaft: 'Genossenschaft' };
export const RAENGE = ['Balkongärtner', 'Hinterhofhändler', 'Kiezkenner', 'Selbstständiger'] as const;
export const HALTE: Record<import('../domain/types').StopId, { name: string; unter: string }> = {
  kiezstrasse: { name: 'Kiezstraße', unter: 'Eck 24 · Hafen' },
  nordmarkt: { name: 'Nordmarkt', unter: 'Grüne Uhr · Markthalle' },
  werftkai: { name: 'Werftkai', unter: 'Blauer Kran · Werftkantine' },
  speicherbogen: { name: 'Speicherbogen', unter: 'Atelier am Eisvogel · Galerie' },
  suedstrand: { name: 'Südstrand', unter: 'Strandhütten · Radverleih' },
  rummelpier: { name: 'Rummelpier', unter: 'Tor zum Pier · Riesenrad' },
  glasviertel: { name: 'Glasviertel', unter: 'Goldene Strebe · Büro Falkenberg' },
};
/** Beide Bahnlinien in Fahrtrichtung (Baubuch). `offen: false` = noch nicht gebaut. */
export const LINIEN: ReadonlyArray<{ id: 'L1' | 'L2'; name: string; halte: ReadonlyArray<{ id: string; name: string; offen: boolean }> }> = [
  { id: 'L1', name: 'Kiezbahn 1', halte: [
    { id: 'lindenhoehe', name: 'Lindenhöhe', offen: false }, { id: 'nordmarkt', name: 'Nordmarkt', offen: true }, { id: 'altstadt', name: 'Altstadt', offen: false },
    { id: 'kiezstrasse', name: 'Kiezstraße', offen: true }, { id: 'suedstrand', name: 'Südstrand', offen: true }, { id: 'rummelpier', name: 'Rummelpier', offen: true },
  ] },
  { id: 'L2', name: 'Hafenbahn 2', halte: [
    { id: 'glasviertel', name: 'Glasviertel', offen: true }, { id: 'nordmarkt', name: 'Nordmarkt', offen: true }, { id: 'altstadt', name: 'Altstadt', offen: false },
    { id: 'speicherbogen', name: 'Speicherbogen', offen: true }, { id: 'werftkai', name: 'Werftkai', offen: true },
  ] },
];
/** Name der Linie, die beide Haltestellen ohne Umsteigen verbindet – sonst null. */
export function linieZwischen(a: string, b: string): string | null {
  for (const l of LINIEN) if (l.halte.some(h => h.id === a && h.offen) && l.halte.some(h => h.id === b && h.offen)) return l.name;
  return null;
}
export const FINISH: Record<import('../domain/types').FinishId, { name: string; hex: string }> = {
  kalk: { name: 'Kalkweiß', hex: '#EFE6D4' }, salbei: { name: 'Salbeigrün', hex: '#B9C4A6' },
  ocker: { name: 'Warmes Ocker', hex: '#DDB77A' }, hafenblau: { name: 'Hafenblau', hex: '#9DB6C4' },
};
export const FOTO = {
  vorn: 'Vier junge Leute vor einem Hoftor. Über dem Tor ein goldener Anker. Einer schaut an der Kamera vorbei.',
  hinten: 'G. A. 1991',
  hintenUnter: 'Hoftor · Kiezstraße 24',
} as const;

/* --------------------------- Banner und Titel --------------------------- */

export const BANNER = {
  spieltitel: { titel: 'Krautkiez', unterzeile: 'Das Vermächtnis der goldenen Anker' },
  erledigt: 'Erledigt',
  etappeEnde: { titel: 'Rang 2', unterzeile: 'Hinterhofhändler · Kapitel 2 beginnt' },
  rang3: { titel: 'Rang 3', unterzeile: 'Kiezkenner · Dein Stand am Nordmarkt' },
  teil2Ende: { titel: 'Stand 7', unterzeile: 'Zwei Stammgäste · Ein roter Umschlag wartet' },
  haus: { titel: 'Eck 24', unterzeile: 'Die Unterschrift steht · Dein Wohnrecht bleibt' },
  rang4: { titel: 'Rang 4', unterzeile: 'Selbstständiger · Zugang zur Werft' },
} as const;

/** Texte des Übergabe-Bildschirms (Bild 05-05). Der Betrag kommt aus dem Auftrag, nie aus diesem Text. */
export function uebergabeText(s: GameState): { oberzeile: string; titel: string; gruss: string; ware: string; wareUnterzeile: string } {
  void s;
  return {
    oberzeile: 'ECK 24 / INNENHOF', titel: 'Benno',
    gruss: ZEILEN['m06.benno.blau'].text,
    ware: 'Kiez Kush', wareUnterzeile: '1 Muster · ohne Aroma',
  };
}
