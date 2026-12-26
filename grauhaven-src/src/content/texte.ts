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
  'msg:mo:unternehmer': { id: 'msg:mo:unternehmer', von: 'mo', kontakt: 'mo', text: 'Dein alter Geschäftspartner hat angerufen. Er hat von deinem ersten Kassenbon gehört. Ich hab nur gesagt, du meldest dich.', ergaenzt: true },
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
  }
}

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

export const SZENEN_IDS: readonly SceneId[] = ['s01_bahn', 's03_kalle', 's03_mo', 's06_benno'];
/** Titel der Szenen fürs Album. */
export const SZENEN_TITEL: Record<SceneId, string> = {
  s01_bahn: 'Ankunft im Regen', s03_kalle: 'Halbes Brötchen', s03_mo: 'Mo an der Tür', s06_benno: 'Der kurze Weg',
};

/* ------------------------------ Gespräche ------------------------------ */

type Lage = StepId | 'kein_muster';
const g = (sprecher: NpcId | 'du', text: string): Zeile => ({ sprecher, text, ergaenzt: true });

/** Zeilen beim freien Ansprechen, je nach Schritt. Mehrere Zeilen wechseln sich ab. Alle ergänzt. */
const GESPRAECH: Record<'mo' | 'benno' | 'kalle', Partial<Record<Lage, Zeile[]>> & { sonst: Zeile[] }> = {
  mo: {
    'm04.toepfe': [g('mo', 'Paula kennt jedes Blatt im Kiez. Zeig ihr die Zeichen unter den Töpfen.'), g('mo', 'Dreh die Töpfe ruhig um. Wilhelm hat unten immer was eingeritzt.')],
    'm04.paula': [g('mo', 'Paula hat geschrieben? Dann lies. Die antwortet nie umsonst.')],
    'm05.glocke': [g('mo', 'Die mit den blauen Glocken sieht fertig aus. Die anderen lass noch stehen.')],
    'm05.tisch': [g('mo', 'Auf dem Tisch liegt noch eine von Wilhelms Schachteln. Nimm die.')],
    'm06.auftrag': [g('mo', 'Dein Handy hat gebrummt. Bestimmt Benno.')],
    'm06.hof': [g('mo', 'Benno steht hinten im Hof. Durch den Laden oder über die Gasse.')],
    'm06.benno': [g('mo', 'Benno steht hinten im Hof. Durch den Laden oder über die Gasse.')],
    'kein_muster': [g('mo', 'Schachtel weg? Am Tisch liegt Papier. Pack einfach eine neue.')],
    sonst: [g('mo', 'Dreizehn Euro. Davon holen wir morgen die zweite Pizza.'), g('mo', 'Mira macht morgen die Werkstatt wieder auf. Da steht ein altes Rad.'), g('mo', 'Schlaf ruhig. Ich pass auf, dass Kalle nichts mehr klaut.')],
  },
  benno: {
    'm06.auftrag': [g('benno', 'Ich hab dir geschrieben. Schau aufs Handy und sag kurz Bescheid.')],
    'm06.hof': [g('benno', 'Na, hast du was für mich?')],
    'm06.benno': [g('benno', 'Na, hast du was für mich?')],
    'kein_muster': [g('benno', 'Ohne Muster wird das nichts. Am Arbeitstisch oben kriegst du ein neues.')],
    'frei': [g('benno', 'Dreizehn Euro, wie abgemacht. Komm wieder, wenn du mehr hast.'), g('benno', 'Mira ist morgen wieder in der Werkstatt. Frag sie nach dem alten Rad.'), g('benno', 'Wilhelm stand jeden Abend hier. Schön, dass wieder Licht im Dach ist.')],
    sonst: [g('benno', 'Moin. Du bist oben bei Wilhelm eingezogen, oder? Komm erst mal an.'), g('benno', 'Der Laden ist offen. Geld in die Dose, ich bin hier hinten.')],
  },
  kalle: {
    sonst: [g('du', 'Du schuldest mir ein halbes Brötchen.'), g('du', 'Schmeckt’s wenigstens?'), g('du', 'Guck nicht so. Mehr hab ich nicht.')],
  },
};

/** Liefert die Zeile fürs freie Ansprechen. `n` zählt die bisherigen Gespräche mit dieser Figur (Zeilen wechseln sich ab). */
export function gespraech(npc: 'mo' | 'benno' | 'kalle', lage: Lage, n: number): Zeile {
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
} as const;

/* --------------------------- Banner und Titel --------------------------- */

export const BANNER = {
  spieltitel: { titel: 'Krautkiez', unterzeile: 'Das Vermächtnis der goldenen Anker' },
  erledigt: 'Erledigt',
  etappeEnde: { titel: 'Zuhause', unterzeile: 'Der Block gehört dir. Die Hofwerkstatt öffnet in der nächsten Etappe.' },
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
