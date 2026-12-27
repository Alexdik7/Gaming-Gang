export const VOEGEL: Record<number, string> = { 3: 'Spatz', 4: 'Papagei', 5: 'Eule', 6: 'Huhn', 17: 'Pfau', 18: 'Taube', 19: 'Kolibri', 20: 'Pelikan', 21: 'Flamingo', 22: 'Tukan', 23: 'Pinguin', 24: 'Ente' }
/** Scheitelpunkt je Vogel (Anteil am Bild) für die Hüte. */
export const KOPF: Record<number, [number, number]> = { 3: [.5, .14], 4: [.4, .16], 5: [.5, .16], 6: [.49, .22], 17: [.45, .24], 18: [.47, .17], 19: [.44, .2], 20: [.57, .14], 21: [.45, .11], 22: [.42, .17], 23: [.46, .17], 24: [.45, .17] }
export const HUETE = [{ id: 0, name: 'Ohne Hut', ab: 0 }, { id: 27, name: 'Partyhut', ab: 1 }, { id: 26, name: 'Piratenhut', ab: 3 }, { id: 28, name: 'Zylinder', ab: 6 }, { id: 25, name: 'Krone', ab: 10 }]
export const ORTE: { icon: number; name: string; zeile: string; bereich?: string }[] = [
  { icon: 29, name: 'Hauptnest', zeile: 'Mitspieler und neue Partie.' }, { icon: 30, name: 'Kuckucksei', zeile: 'Geheime Rollen, Lügen und Verdacht.', bereich: 'Ei' },
  { icon: 31, name: 'Vogelbühne', zeile: 'Darstellen, malen, erklären.', bereich: 'Bühne' }, { icon: 32, name: 'Eulenbibliothek', zeile: 'Rätsel und Wissen.', bereich: 'Bibliothek' },
  { icon: 33, name: 'Zwitscherbaum', zeile: 'Wie gut kennt ihr euch?', bereich: 'Zweig' }, { icon: 34, name: 'Gewitterast', zeile: 'Schnell sein, bevor es knallt.', bereich: 'Blitz' },
  { icon: 35, name: 'Lagerfeuer', zeile: 'Mut, Geschichten und Gespräche.', bereich: 'Feuer' }, { icon: 36, name: 'Goldener Baum', zeile: 'Teamturnier und eure Ergebnisse.' },
  { icon: 37, name: 'Federkammer', zeile: 'Vögel und freigespielte Hüte.' }, { icon: 38, name: 'Baumwerkstatt', zeile: 'Eigene Karten und Spielsets.' }]
