// Mambos Laden: acht Gegenstände. Er verkauft sie, sobald sein Level reicht; der Vorrat füllt sich nach ein paar Runden wieder auf.
// c = Preis, lvl = ab Mambos Level, n = Vorrat, nach = Runden bis ein verkauftes Stück nachkommt, runden = Wirkungsdauer (0 = für immer)
// alle = wirkt sofort, ohne einen Affen auszusuchen. Regeln in js/sim/laden.js.
export const WARE = {
  stein: { name: 'Wetzstein', lvl: 2, c: 200, n: 2, nach: 3, runden: 8, info: 'Der Affe nimmt 1 Schicht mehr.' },
  tee: { name: 'Flinker Tee', lvl: 2, c: 180, n: 2, nach: 3, runden: 8, info: 'Der Affe schießt 20 % schneller.' },
  fern: { name: 'Fernrohr', lvl: 2, c: 120, n: 2, nach: 3, runden: 10, info: 'Der Affe sieht 15 % weiter.' },
  amulett: { name: 'Schutzamulett', lvl: 5, c: 350, n: 1, nach: 8, alle: 1, info: 'Fängt die nächsten 15 Leben ab, die du verlieren würdest.' },
  tinte: { name: 'Zaubertinte', lvl: 7, c: 450, n: 1, nach: 6, runden: 0, info: 'Der Affe sieht für immer getarnte Gelees.' },
  brock: { name: 'Brockenbrecher', lvl: 11, c: 600, n: 1, nach: 4, runden: 8, info: 'Der Affe trifft große Brocken doppelt so hart.' },
  stiefel: { name: 'Goldener Stiefel', lvl: 15, c: 2400, n: 1, nach: 10, runden: 0, info: 'Der Affe schießt für immer 30 % schneller und sieht 10 % weiter.' },
  kompass: { name: 'Mondkompass', lvl: 19, c: 1200, n: 1, nach: 5, alle: 1, info: 'Alle Fähigkeiten sind sofort bereit.' },
};
export const WAREN = Object.keys(WARE), BASAR = ['stein', 'tee', 'fern', 'brock'], AMULETT = 15;
// Sonderangebot: Anteil und höchstens so viele Münzen je Ausbau
export const ANGEBOT = { f: .25, max: 1500 };
