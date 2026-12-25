// Krautkiez – alle Inhalte und Regler als Daten. Alles frei erfunden.

export const BAL = {
  streak: { win: 150, per: 0.05, max: 0.25 },   // Serie: eigene Übergaben innerhalb von 150 Spielminuten, je weitere +5 % (höchstens +25 %)
  market: { hot: 1.25, free: 10, per: 0.02, min: 0.5 }, // Nachfrage: Sorte des Tages, Preisverfall je verkauftem Tütchen
  startMoney: 60,
  minPerSec: 1,          // 1 echte Sekunde = 1 Spielminute
  dayStart: 7 * 60,      // 07:00
  dayEnd: 26 * 60,       // 02:00 nachts: man schläft ein
  sleepFrom: 20 * 60,    // ab 20:00 darf man ins Bett
  mixerEvery: 1.1, mixerStock: 6, mixerKeep: 40,   // Mischerin: Sekunden je Gramm, Vorrat je Wunsch-Mischung, Geld-Reserve beim Zutatenkauf
  nightShift: 45,        // Sekunden, die Botanikerin und Abpacker nachts weiterarbeiten
  nightGrow: 70,         // Sekunden Wachstum über Nacht
  canMax: 8,             // Füllungen der Gießkanne
  waterPer: 0.55,        // Wasser pro Gießen
  drain: 1 / 100,        // Wasser pro Sekunde
  dryAt: 0.2,            // darunter leidet die Qualität
  speed: 4.2,            // Laufgeschwindigkeit m/s
  out: { day: 1.15, night: 0.25, drain: 1.5, yield: 1.25, pest: 1.6 }, // Beete im Freien
  reach: 1.35,           // Reichweite für Aktionen
  orderEvery: [16, 30],  // Sekunden zwischen Anfragen
  orderHours: [9 * 60, 24 * 60],
  deadline: 200,         // Spielminuten Zeit für eine Lieferung
  relDeal: 7, relMiss: -12, relQual: 6,
  palSampleEvery: 45,    // Sekunden Pause zwischen zwei Proben von Mo
  palAbo: 30, palRegular: 3, crewTip: 30, crewTipXp: 6,   // Mos Stammkunden, freiwilliger Bonus fürs Team
  breedCost: 400, breedSeeds: 3, ownOrder: 0.6, hypePer: 0.004, hypeMax: 0.5,   // eigene Kreuzungen
  sampleBase: 0.55,      // Chance, dass eine Probe überzeugt
  // Polizei: Streife mit Sichtkegel. Verdacht steigt nur, wenn man mit Ware gesehen wird.
  cop: { speed: 1.5, chase: 3.4, range: 6.5, half: 0.62, rise: 9, perBag: 1.5, decay: 5, catch: 0.95, lose: 11, loseT: 3, homeT: 2.5, cool: 25, carry: 10, fine: 0.25, minFine: 20, west: 2, second: 3 },
  haggle: 1.2,           // „Mehr verlangen“: Preis ×1.2, Erfolgschance 0.3 + Beziehung/140
  nightFrom: 22 * 60, nightPay: 1.15, // Nachtzuschlag auf Anfragen ab 22 Uhr
  big: { rank: 3, chance: 0.6, n: [10, 16], pay: 1.3, time: 1440, relMiss: -20 }, // Großauftrag: 1 Versuch pro Tag ab 10 Uhr
  thug: { speed: 1.3, chase: 3.7, catch: 0.95, lose: 10, loseT: 2.5, cool: 20 }, // Hafenbande
  turf: { deal: 7, rob: -5, pay: 1.15 }, // Einfluss am Hafen: pro Deal +7; bei 100 gehört er dir (+15 % dort)
  bike: 1.5,
  friend: 60,            // ab dieser Beziehung gilt der Vorteil des Kunden
  gift: 6,               // Beziehung pro Geschenk (1× pro Tag und Kunde)
  fertYield: 1.25, pestEvery: 260, pestDmg: 0.006,
  dur: { pest: 1.1, fert: 0.6, mix: 0.45, plant: 0.8, water: 0.55, harvest: 1.0, pack: 0.4, fill: 0.9, deal: 0.8, sample: 0.9, sleep: 1.6, punch: 0.45, booth: 0.5, ride: 0.5, coffee: 1.4, whole: 0.9, dance: 3.2 },
  ride: { fee: 2, min: 8 },                       // Kiezbahn: Preis und Fahrzeit in Spielminuten
  coffee: { fee: 6, min: 180, k: 0.22 },          // Kaffee: so lange läufst du schneller
  whole: { cap: 40, per: 5, k: 0.6 },             // Großhändler: g am Tag, g je Handschlag, Anteil vom Tütchenpreis
  club: { fee: 15, open: 20 * 60, rel: 3, n: 3 }, // Tanzen: einmal am Abend, Beziehung zu n Bekannten steigt
  sit: 3,                                         // auf der Bank sinkt der Verdacht so viel schneller
  fairGame: { fee: 20, plays: 3, throws: 3, zone: 0.2, speed: 1.1, faster: 0.35, win: [0, 10, 40, 120], xp: 15 },
};

// Zuchtziel einer eigenen Kreuzung: g = Wachstumszeit, y = Ertrag dazu, p = Preis
export const TRAITS = {
  mix:  { name: 'Ausgewogen', icon: '⚖️', text: 'von allem etwas', g: 0.9, y: 1, p: 1.4 },
  fast: { name: 'Blitzwuchs', icon: '⚡', text: 'wächst viel schneller', g: 0.7, y: 0, p: 1.25 },
  rich: { name: 'Ertragreich', icon: '🌾', text: 'deutlich mehr Ernte', g: 1, y: 3, p: 1.25 },
  fine: { name: 'Edel', icon: '💎', text: 'höchster Preis, braucht Zeit', g: 1.1, y: 0, p: 1.8 },
};
export const STRAINS = {
  hof:  { w: ['Kiez', 'kush'], name: 'Kiez Kush', seed: 10, grow: 110, yield: 6, price: 13, rank: 1, col: 0x6fcf4a, bud: 0xb7e36a },
  purp: { w: ['Lila', 'wolke'], name: 'Lila Wolke', seed: 26, grow: 150, yield: 7, price: 24, rank: 3, col: 0x4fae6a, bud: 0xb06ae0 },
  pilz: { w: ['Zauber', 'kappe'], name: 'Zauberkappen', form: 'shroom', seed: 16, grow: 85, yield: 5, price: 17, rank: 2, col: 0xd9c9a0, bud: 0xd0432f },
  tee:  { w: ['Mond', 'chai'], name: 'Mondschein-Chai', form: 'bloom', seed: 34, grow: 130, yield: 7, price: 27, rank: 3, col: 0x7fb89a, bud: 0xe8e2c6 },
  chili: { w: ['Drachen', 'atem'], name: 'Drachenatem', form: 'pod', seed: 44, grow: 165, yield: 9, price: 31, rank: 4, col: 0x3f9a4a, bud: 0xe0331f },
  gold: { w: ['Gold', 'rausch'], name: 'Goldrausch OG', seed: 70, grow: 190, yield: 8, price: 42, rank: 5, col: 0x8fc94a, bud: 0xf2c544 },
};

// Zutaten für den Mischtisch: 1 g lose Ware + 1 Zutat = 1 g Mischung. mul = Preisfaktor.
export const MIX = {
  zit:   { name: 'Zitrone', pack: 12, mul: 1.25, rank: 2, col: 0xf5e04a },
  minz:  { name: 'Eisminze', pack: 22, mul: 1.4,  rank: 3, col: 0x6fe0c0 },
  beere: { name: 'Waldbeere', pack: 30, mul: 1.5, rank: 3, col: 0x9a4fd0 },
  honig: { name: 'Wildhonig', pack: 40, mul: 1.6,  rank: 4, col: 0xf0a030 },
  vanille: { name: 'Vanille', pack: 50, mul: 1.75, rank: 4, col: 0xf3e2b0 },
  feuer: { name: 'Chili-Glut', pack: 65, mul: 1.9,  rank: 5, col: 0xf0503a },
};

export const RANKS = [
  { xp: 0, name: 'Balkongärtner' },
  { xp: 60, name: 'Hofdealer' },
  { xp: 220, name: 'Kiezgröße' },
  { xp: 600, name: 'Blockchef' },
  { xp: 1300, name: 'Viertelkönig' },
  { xp: 2600, name: 'Krautbaron' },
];

// Shop im Handy. kind: seed | item | up (einmalige Ausbauten)
export const SHOP = [
  { id: 'seed_hof', kind: 'seed', strain: 'hof', n: 1 },
  { id: 'seed_purp', kind: 'seed', strain: 'purp', n: 1 },
  { id: 'seed_gold', kind: 'seed', strain: 'gold', n: 1 },
  { id: 'seed_pilz', kind: 'seed', strain: 'pilz', n: 1 },
  { id: 'seed_tee', kind: 'seed', strain: 'tee', n: 1 },
  { id: 'seed_chili', kind: 'seed', strain: 'chili', n: 1 },
  { id: 'bags', kind: 'item', name: 'Tütchen ×10', desc: 'Zum Abpacken am Tisch', price: 6, rank: 1, give: { baggies: 10 } },
  { id: 'fert', kind: 'item', name: 'Ertragsdünger ×5', desc: '+25 % Ertrag für eine Pflanze', price: 15, rank: 2, give: { fert: 5 } },
  { id: 'turbo', kind: 'item', name: 'Turbodünger ×5', desc: 'Pflanze wächst 40 % schneller', price: 22, rank: 2, give: { turbo: 5 } },
  { id: 'bio', kind: 'item', name: 'Bio-Kompost ×5', desc: 'Mindestens Top-Qualität, keine Schädlinge', price: 28, rank: 3, give: { bio: 5 } },
  { id: 'wunder', kind: 'item', name: 'Wunderdünger ×3', desc: '+40 % Ertrag UND 25 % schneller', price: 60, rank: 4, give: { wunder: 3 } },
  { id: 'mixer', kind: 'up', name: 'Mischtisch', desc: 'Lose Ware mit Zutaten veredeln – mehr Geld pro Tütchen', price: 80, rank: 2 },
  { id: 'ing_zit', kind: 'ing', mix: 'zit', n: 5 },
  { id: 'ing_minz', kind: 'ing', mix: 'minz', n: 5 },
  { id: 'ing_beere', kind: 'ing', mix: 'beere', n: 5 },
  { id: 'ing_honig', kind: 'ing', mix: 'honig', n: 5 },
  { id: 'ing_vanille', kind: 'ing', mix: 'vanille', n: 5 },
  { id: 'ing_feuer', kind: 'ing', mix: 'feuer', n: 5 },
  { id: 'garden', kind: 'up', icon: '🌻', name: 'Schrebergarten', desc: '4 Beete im Freien neben dem Park (Tor links an der Hecke). Regen gießt, Sonne treibt, +25 % Ernte – nachts wächst dort kaum etwas', price: 350, rank: 2 },
  { id: 'pot4', kind: 'up', name: '4. Topf', desc: 'Mehr Platz zum Anbauen', price: 90, rank: 2, pots: 4 },
  { id: 'pot5', kind: 'up', name: '5. Topf', desc: 'Mehr Platz zum Anbauen', price: 160, rank: 3, pots: 5, need: 'pot4' },
  { id: 'pot6', kind: 'up', name: '6. Topf', desc: 'Mehr Platz zum Anbauen', price: 260, rank: 4, pots: 6, need: 'pot5' },
  { id: 'room2', kind: 'up', name: 'Nebenzimmer', desc: 'Wand durchbrechen: Platz für 6 weitere Töpfe', price: 1200, rank: 4, need: 'pot6' },
  { id: 'potx', kind: 'pot', name: 'Topf fürs Nebenzimmer', desc: 'Bis zu 12 Töpfe insgesamt', rank: 4, need: 'room2' },
  { id: 'bike', kind: 'up', name: 'Fahrrad', desc: 'Draußen 50 % schneller – ideal für Park und Hafen', price: 260, rank: 3 },
  { id: 'lamp', kind: 'up', name: 'Pflanzenlampe', desc: 'Pflanzen wachsen 30 % schneller', price: 400, rank: 3 },
  { id: 'can2', kind: 'up', name: 'Große Gießkanne', desc: '14 statt 8 Füllungen', price: 70, rank: 2 },
  { id: 'net', kind: 'up', name: 'Schädlingsnetz', desc: 'Schädlinge kommen nur noch halb so oft', price: 180, rank: 2 },
  { id: 'dryer', kind: 'up', name: 'Trockenschrank', desc: 'Jede Ernte wird eine Stufe besser (Qualität +10 %)', price: 450, rank: 3 },
  { id: 'scale', kind: 'up', name: 'Feinwaage', desc: 'Sauber abgewogen: +6 % Geld bei jedem Deal', price: 380, rank: 3 },
  { id: 'drip', kind: 'up', name: 'Tropfschlauch', desc: 'Erde trocknet nur halb so schnell', price: 650, rank: 4 },
  { id: 'spaeti', kind: 'biz', name: 'Späti „Eck 24“', desc: 'Dein erster Laden: bringt jeden Morgen 300 €', price: 3000, rank: 4, income: 300, x: -8.1, col: 0x3f8fd0, icon: '🏪' },
  { id: 'imbiss', kind: 'biz', name: 'Imbiss „Zur Kurve“', desc: 'Bringt jeden Morgen 800 €', price: 9000, rank: 5, income: 800, x: 14.5, col: 0xd9603b, icon: '🌭', need: 'spaeti' },
  { id: 'club', kind: 'biz', name: 'Club „Tiefgrün“', desc: 'Bringt jeden Morgen 2000 €', price: 24000, rank: 6, income: 2000, x: -15.5, col: 0x8a4fd0, icon: '🪩', need: 'imbiss' },
];

// Team: einmalige Ablöse + Tageslohn (wird morgens abgezogen).
// Dünger-Arten: Schlüssel = Zähler im Spielstand (s.fert, s.turbo …), pot.fert merkt sich die Art
export const FERTS = {
  fert: { name: 'Ertragsdünger', yield: 1.25 },
  turbo: { name: 'Turbodünger', grow: 1.4 },
  bio: { name: 'Bio-Kompost', q: 0.9, nopest: 1 },
  wunder: { name: 'Wunderdünger', yield: 1.4, grow: 1.25 },
};
export const CREW = {
  gardener: { name: 'Paula', job: 'Botanikerin', desc: 'Kümmert sich um alle Pflanzen – im Haus, im Nebenzimmer und im Schrebergarten', hire: 0, wage: 0, rank: 2, look: { top: 0x7ab648, leg: 0x4a5a3a, hair: 0x8a5a2a, skin: 0xf0c8a4 } },
  packer:   { name: 'Emre', job: 'Abpacker', desc: 'Packt lose Ware am Tisch in Tütchen und wird immer schneller', hire: 0, wage: 0, rank: 2, look: { top: 0xe08a3a, leg: 0x3a3f4a, hair: 0x1a1a1f, skin: 0xc9966b } },
  mixer:    { name: 'Yara', job: 'Mischerin', need: 'mixer', desc: 'Mischt lose Ware mit dem Lieblingsaroma deiner Kunden, kauft Zutaten selbst', hire: 0, wage: 0, rank: 2, look: { top: 0x8a5fd0, leg: 0x2f3440, hair: 0x2a1a12, skin: 0xd9a57a } },
  runner:   { name: 'Nico', job: 'Läufer', desc: 'Liefert angenommene Aufträge aus und behält 20 %', hire: 500, wage: 90, rank: 4, cut: 0.2, look: { top: 0x3a3f4a, leg: 0x23262b, hair: 0xd8b04a, skin: 0xe8b890 } },
};

// Kundschaft. like = Lieblingssorte, size = Bestellmenge, pay = Zahlfaktor,
// via = wer empfiehlt (ab Beziehung 35). Ohne via: per Probe auf der Straße gewinnen.
// Lehrling: kostet nichts, wächst mit Vertrauen (jede Tour +1) – Stufen schalten mehr frei
// Team-Stufen: Erfahrung kommt aus der eigenen Arbeit (s.cxp[k]); jede Stufe schaltet etwas frei.
export const TEAM = {
  gardener: [
    { xp: 0, title: 'Gärtnerin', text: 'gießt und bekämpft Schädlinge' },
    { xp: 12, title: 'Pflanzenkennerin', text: 'doppelt so schnell, erntet reife Pflanzen selbst' },
    { xp: 35, title: 'Züchterin', text: 'pflanzt nach deinem Anbauplan nach und kauft die Samen' },
    { xp: 70, title: 'Botanikerin', text: 'erfindet eine eigene Kreuzung', breeds: 1 },
    { xp: 140, title: 'Meisterbotanikerin', text: 'zweite Kreuzung, +15 % Ertrag bei jeder Ernte', breeds: 2, yield: 1.15 },
  ],
  packer: [
    { xp: 0, title: 'Abpacker', every: 1.5, text: '1 Tütchen alle 1,5 s' },
    { xp: 25, title: 'Schnellpacker', every: 0.9, text: 'packt deutlich schneller' },
    { xp: 80, title: 'Lagerist', every: 0.55, buy: 1, text: 'noch schneller' },
    { xp: 200, title: 'Bandführer', every: 0.15, buy: 1, belt: 1, text: 'Fließband: ein Tütchen nach dem anderen im Sekundentakt' },
    { xp: 500, title: 'Fabrikchef', every: 0.05, buy: 1, belt: 1, q: 0.05, text: 'Fließband auf Hochtouren, sauberer gepackt (+5 % Qualität)' },
  ],
};

// Späherin (v3.3): zweite Loyalitäts-Figur – steht Schmiere, der Verdacht der Polizei steigt langsamer
export const SCOUT = {
  name: 'Juna', rank: 2, col: 0x8a5cd6, post: [-2.3, 1.0], warnR: 11, warnEvery: 25,
  look: { top: 0x8a5cd6, leg: 0x2c3447, hair: 0x3a2418, skin: 0xe6b58f },
  lv: [
    { xp: 0, title: 'Aufpasserin', slow: 0.15, text: 'Verdacht steigt 15 % langsamer' },
    { xp: 3, title: 'Späherin', slow: 0.25, text: 'Verdacht steigt 25 % langsamer' },
    { xp: 8, title: 'Schatten', slow: 0.35, fine: 0.25, text: '35 % langsamer, Strafen 25 % kleiner' },
    { xp: 16, title: 'Sechster Sinn', slow: 0.45, fine: 0.5, text: '45 % langsamer, Strafen halbiert' },
  ],
};
// Reviere (v3.6): Viertel übernehmen, Aufpasser anheuern und bewaffnen, Angriffe der Bande abwehren
export const TURFS = [
  { id: 'street', name: 'Kiezstraße', icon: '🏠', cost: 600, inc: 40, at: [10, 8.8] },
  { id: 'park', name: 'Park', icon: '🌳', cost: 1200, inc: 70, at: [-0.6, 16.4] },
  { id: 'harbor', name: 'Hafen', icon: '⚓', cost: 2000, inc: 110, at: [34, 6] },
  { id: 'west', name: 'Weststadt', icon: '⛲', cost: 2500, inc: 130, at: [-38.5, 13.5] },
  { id: 'beach', name: 'Strand', icon: '🏖️', cost: 3000, inc: 150, at: [0, 30] },
  { id: 'isle', name: 'Möweninsel', icon: '🏝️', cost: 3500, inc: 170, at: [9.5, 48] },
  { id: 'fair', name: 'Rummelpier', icon: '🎡', cost: 4000, inc: 190, at: [35, 27] },
  { id: 'north', name: 'Nordviertel', icon: '🚋', cost: 2800, inc: 140, at: [-8.4, -14.6] },
];
export const GEAR = [
  { name: 'Fäuste', pw: 1, cost: 0 }, { name: 'Baseballschläger', pw: 2, cost: 300 },
  { name: 'Elektroschocker', pw: 3, cost: 900 }, { name: 'Schrotflinte', pw: 5, cost: 2500 },
];
// Gegenangriffe (v3.9): Verstecke der Bande, der Reihe nach; danach lässt sich das letzte für weniger Beute wiederholen
export const HIDEOUTS = [
  { name: 'Lagerhalle', icon: '🏚️', pw: 4, loot: 400 }, { name: 'Schrottplatz', icon: '🚗', pw: 8, loot: 900 },
  { name: 'Hinterhof-Club', icon: '🎰', pw: 14, loot: 1800 }, { name: 'Villa des Bosses', icon: '🏰', pw: 22, loot: 4000 },
];
// Spezialisten (v4.1): einer je Viertel, wechseln kostet erneut
export const SPECS = {
  brawl: { name: 'Schläger', icon: '🥊', desc: '+4 Stärke', pw: 4 },
  cash: { name: 'Kassierer', icon: '💼', desc: '+50 % Geld', inc: 1.5 },
  medic: { name: 'Sani', icon: '🩹', desc: 'kein Ausfall', save: 1 },
};
export const GANG = { specCost: 800, boss: { name: 'Eisen-Ede', pw: 30, warn: 40, hits: 12, loot: 6000, inc: 1.5, slow: 2 }, strikeT: 45, again: 0.4, calm: 150,  rank: 3, guard: 250, maxGuards: 4, wage: 15, every: 150, raidP: 0.6, warn: 70, here: 3, hereR: 9, lvXp: 2, maxLv: 4, names: ['Bruno', 'Mila', 'Ole', 'Senna', 'Karl', 'Nuri', 'Tessa', 'Vito', 'Hanne', 'Jasper', 'Luzie', 'Emre', 'Greta', 'Dario', 'Pia', 'Toni', 'Selma', 'Bo', 'Marek', 'Ida', 'Rocco', 'Finja', 'Anton', 'Yara', 'Kuno', 'Lotte', 'Sami', 'Wanda'], fightT: 14, maxHits: 6, pay: 1.1, loot: 30, look: { top: 0x23262b, leg: 0x23262b, hair: 0x14181c, skin: 0xd9a57c } };
export const PAL = {
  name: 'Mo', after: 5, tip: 25, look: { top: 0xf2c14e, leg: 0x3a4a6a, hair: 0x2a1d14, skin: 0xb98058 },
  lv: [
    { xp: 0, title: 'Neuling', ride: '', speed: 2.6, bonus: 0, dodge: 0.1, samp: 0, text: 'liefert jede Bestellung, verteilt Proben' },
    { xp: 5, title: 'Radkurier', ride: 'bike', speed: 3.8, bonus: 0.05, dodge: 0.3, samp: 0.05, text: 'fährt Fahrrad, +5 % Ertrag pro Deal' },
    { xp: 15, title: 'Kurier', ride: 'scooter', speed: 5.0, bonus: 0.1, dodge: 0.5, samp: 0.1, text: 'fährt E-Scooter, +10 % Ertrag, weicht der Streife oft aus' },
    { xp: 35, title: 'Vertrauter', ride: 'moped', speed: 6.4, bonus: 0.18, dodge: 0.7, samp: 0.15, text: 'fährt Moped, +18 % Ertrag, Proben überzeugen öfter' },
    { xp: 70, title: 'Partner', ride: 'car', speed: 8.5, bonus: 0.25, dodge: 0.9, samp: 0.2, scout: 1, text: 'fährt Auto, +25 % Ertrag, bringt jeden Morgen einen Kontakt mit' },
  ],
};
export const PEOPLE = [
  { id: 'benno', perk: { seedDay: 1 }, perkText: 'Schenkt dir jeden Morgen einen Kiez-Kush-Samen', name: 'Benno', like: 'hof', size: [1, 2], pay: 1.0, start: true, look: { top: 0xd9603b, leg: 0x33415c, hair: 0x3a2a1c, skin: 0xe8b890 }, say: 'Na, Nachbar? Hast du was da?' },
  { id: 'mira', perk: { discount: 0.1 }, perkText: '10 % Rabatt im Shop', name: 'Mira', like: 'hof', size: [1, 3], pay: 1.05, via: 'benno', mix: 'zit', look: { top: 0x3fa7a0, leg: 0x2b2b33, hair: 0x7a2f1d, skin: 0xf0c8a4 }, say: 'Benno meinte, du bist zuverlässig.' },
  { id: 'kalle', perk: { bagsDay: 5 }, perkText: 'Bringt dir jeden Morgen 5 Tütchen', name: 'Kalle', like: 'hof', mix: 'minz', size: [2, 3], pay: 0.95, look: { top: 0x5c6b7a, leg: 0x4a3b2a, hair: 0x15151a, skin: 0xc9966b }, say: 'Nicht schlecht, die Probe.' },
  { id: 'suse', perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Suse', like: 'purp', mix: 'zit', size: [1, 3], pay: 1.15, look: { top: 0xe2b33a, leg: 0x34495e, hair: 0xe7d28a, skin: 0xf3d0b0 }, say: 'Okay, du hast mich überzeugt.' },
  { id: 'tarek', perk: { slots: 1 }, perkText: 'Ein Auftrag mehr gleichzeitig', name: 'Tarek', like: 'purp', size: [2, 4], pay: 1.1, via: 'mira', mix: 'honig', look: { top: 0x8a4fd0, leg: 0x22252e, hair: 0x101014, skin: 0xb9855c }, say: 'Mira schickt mich. Gute Ware?' },
  { id: 'omaelse', perk: { heat: 1 }, perkText: 'Lenkt die Streife ab: Verdacht klingt doppelt so schnell ab', name: 'Oma Else', like: 'hof', mix: 'honig', size: [1, 2], pay: 1.3, look: { top: 0xb98fb0, leg: 0x6b5a6b, hair: 0xdedede, skin: 0xf0cdb5 }, say: 'Für meine Knie, junger Mann.' },
  { id: 'jo', perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Jo', like: 'gold', size: [2, 5], pay: 1.2, via: 'tarek', mix: 'feuer', look: { top: 0x1f1f24, leg: 0x1f1f24, hair: 0xc23b3b, skin: 0xe2b08c }, say: 'Tarek sagt, du hast das Beste im Kiez.' },
  { id: 'frieda', west: true, perk: { discount: 0.1 }, perkText: '10 % Rabatt im Shop', name: 'Marktfrau Frieda', like: 'hof', mix: 'zit', size: [3, 6], pay: 1.15, look: { top: 0xd0432f, leg: 0x3a3f4a, hair: 0xcfc8b6, skin: 0xf0c8a4 }, say: 'Zwischen Äpfeln und Eiern fällt das gar nicht auf. Bring mir was.' },
  { id: 'jimi', west: true, perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Gitarren-Jimi', like: 'pilz', mix: 'minz', size: [2, 4], pay: 1.2, look: { top: 0x2f80c4, leg: 0x1f1f24, hair: 0x6a4a2a, skin: 0xd9a57c }, say: 'Ich spiel am Brunnen. Mit deinem Zeug klingt die Gitarre besser.' },
  { id: 'gerda', west: true, perk: { seedDay: 1 }, perkText: 'Schenkt dir jeden Morgen einen Samen', name: 'Oma Gerda', like: 'pilz', mix: 'beere', size: [2, 5], pay: 1.1, look: { top: 0x9a7fd0, leg: 0x5a5a66, hair: 0xe8e2d6, skin: 0xf0c8a4 }, say: 'Für den Rücken, Kindchen. Und für die Tauben hab ich Brot.' },
  { id: 'ines', west: true, perk: { grow: 0.12 }, perkText: 'Pflanzen wachsen 12 % schneller', name: 'Försterin Ines', like: 'gold', mix: 'honig', size: [3, 6], pay: 1.3, look: { top: 0x4a6a3a, leg: 0x3a3426, hair: 0x8a5a2a, skin: 0xe2b08c }, say: 'Im Wald sieht uns keiner. Ich weiß, wie man Pflanzen glücklich macht.' },
  { id: 'pit', west: true, perk: { bagsDay: 5 }, perkText: 'Schenkt dir jeden Morgen 5 Tütchen', name: 'Angler Pit', like: 'pilz', size: [3, 5], pay: 1.2, look: { top: 0xb9856a, leg: 0x4a5a3a, hair: 0x3a2a1a, skin: 0xc9966b }, say: 'Die Fische beißen nicht. Dann wenigstens was zum Träumen.' },
  { id: 'vito', west: true, perk: { slots: 1 }, perkText: 'Ein Auftrag mehr gleichzeitig', name: 'Eismann Vito', like: 'gold', mix: 'feuer', size: [4, 7], pay: 1.35, look: { top: 0xf6f1e4, leg: 0xff6f91, hair: 0x14181c, skin: 0xb9855c }, say: 'Zwei Kugeln Vanille und dein Bestes – meine Stammgäste fragen schon.' },
  { id: 'maya', beach: true, perk: { speed: 0.07 }, perkText: 'Lauftraining: du läufst 7 % schneller', name: 'Surferin Maya', like: 'tee', mix: 'zit', size: [3, 5], pay: 1.25, look: { top: 0x39c1c1, leg: 0xf2c14e, hair: 0xe8c66a, skin: 0xd9a57c }, say: 'Nach der Welle ist vor der Welle. Dazwischen: dein Zeug.' },
  { id: 'rolf', beach: true, perk: { heat: 1 }, perkText: 'Warnt dich: Verdacht sinkt schneller', name: 'Bademeister Rolf', like: 'chili', mix: 'vanille', size: [3, 6], pay: 1.2, look: { top: 0xd0432f, leg: 0xf6f1e4, hair: 0x8a8a8a, skin: 0xc9966b }, say: 'Ich seh von meinem Turm alles. Auch die Streife. Verstehen wir uns?' },
  { id: 'achim', beach: true, perk: { discount: 0.1 }, perkText: '10 % Rabatt im Shop', name: 'Kiosk-Achim', like: 'gold', mix: 'honig', size: [4, 7], pay: 1.3, look: { top: 0x2f80c4, leg: 0x3a3f4a, hair: 0x3a2a1a, skin: 0xf0c8a4 }, say: 'Pommes, Eis, Sonnencreme – und unterm Tresen was Besonderes.' },
  { id: 'luzie', beach: true, perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Luzie', like: 'tee', mix: 'minz', size: [2, 5], pay: 1.3, look: { top: 0xff6f91, leg: 0x2f80c4, hair: 0x14181c, skin: 0xb9855c }, say: 'Strandparty heute Abend. Ich brauch was für die ganze Clique.' },
  { id: 'fiete', isle: true, perk: { heat: 1 }, perkText: 'Leuchtfeuer-Signal: Verdacht sinkt schneller', name: 'Leuchtturmwärter Fiete', like: 'gold', mix: 'honig', size: [4, 8], pay: 1.5, look: { top: 0x23364f, leg: 0x3a3f4a, hair: 0xe8e4da, skin: 0xe2b08c }, say: 'Hier draußen kommt keine Streife vorbei. Nur du und die Möwen.' },
  { id: 'coco', isle: true, perk: { tip: 0.1 }, perkText: '+10 % Trinkgeld auf alle Deals', name: 'Barkeeperin Coco', like: 'tee', mix: 'minz', size: [4, 7], pay: 1.45, look: { top: 0xff8a3c, leg: 0x39c1c1, hair: 0x5a2a1a, skin: 0xb9855c }, say: 'Meine Gäste zahlen für alles das Doppelte. Für deins auch.' },
  { id: 'nadja', north: true, perk: { tip: 0.05 }, perkText: '+5 % Trinkgeld auf alle Deals', name: 'Buchhändlerin Nadja', like: 'tee', mix: 'honig', size: [2, 5], pay: 1.3, look: { top: 0x7a4a5e, leg: 0x2f2a33, hair: 0x4a2a1c, skin: 0xe9c09c }, say: 'Etwas Ruhiges fürs Lesen am Abend, bitte.' },
  { id: 'sprayer', north: true, perk: { heat: 0.3 }, perkText: 'Kennt die Hinterhöfe: Verdacht sinkt 30 % schneller', name: 'Sprüher Enzo', like: 'hof', mix: 'zit', size: [2, 5], pay: 1.25, look: { top: 0xe0662a, leg: 0x3a3f36, hair: 0x23262b, skin: 0xc98f66 }, say: 'Die Wand am Bahnhof? War ich nicht. Hast du was?' },
  { id: 'gustav', north: true, perk: { seedDay: 1 }, perkText: 'Schenkt dir jeden Morgen einen Samen aus seinem Garten', name: 'Opa Gustav', like: 'pilz', size: [2, 4], pay: 1.2, look: { top: 0x6a6248, leg: 0x4a4038, hair: 0xe6e2da, skin: 0xe2b08c }, say: 'Früher haben wir das noch selbst gezogen, Junge.' },
  { id: 'ayla', north: true, perk: { slots: 1 }, perkText: 'Ein Auftrag mehr gleichzeitig', name: 'Barchefin Ayla', like: 'gold', mix: 'beere', size: [4, 8], pay: 1.5, look: { top: 0x23262e, leg: 0x4a2f5e, hair: 0x15151a, skin: 0xb98058 }, say: 'Das Kellerlicht macht um acht auf. Bis dahin brauch ich Nachschub.' },
  { id: 'flo', north: true, perk: { grow: 0.05 }, perkText: 'Blumenwissen: Pflanzen wachsen 5 % schneller', name: 'Floristin Flo', like: 'purp', mix: 'vanille', size: [2, 5], pay: 1.3, look: { top: 0xf0c9d8, leg: 0x4a6a8a, hair: 0xc8702a, skin: 0xf0c8a4 }, say: 'Lila passt immer. Zeig mal, was du da hast.' },
  { id: 'knut', north: true, perk: { bagsDay: 4 }, perkText: 'Schenkt dir jeden Morgen 4 Tütchen', name: 'Bahnfahrer Knut', like: 'chili', mix: 'feuer', size: [3, 6], pay: 1.35, look: { top: 0x2f5f8a, leg: 0x23262b, hair: 0xb9b2a4, skin: 0xe6b58f }, say: 'Nach der Schicht will ich nur noch Feierabend.' },
  { id: 'rita', fair: true, perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Losverkäuferin Rita', like: 'chili', size: [3, 7], pay: 1.5, look: { top: 0xd0432f, leg: 0x2c3447, hair: 0xf2c14e, skin: 0xe6b58f }, say: 'Jedes Los gewinnt. Bei dir hoffentlich auch.' },
  { id: 'bodo', fair: true, perk: { bagsDay: 4 }, perkText: 'Schenkt dir jeden Morgen 4 Tütchen', name: 'Schausteller Bodo', like: 'purp', mix: 'beere', size: [4, 8], pay: 1.55, look: { top: 0x3a6fd0, leg: 0x4a3a2a, hair: 0x23262b, skin: 0xc98f66 }, say: 'Zwölf Stunden Karussell-Musik. Ich brauch was für die Nerven.' },
  { id: 'zuck', fair: true, perk: { discount: 0.05 }, perkText: '5 % Rabatt im Shop', name: 'Zuckerwatte-Zoe', like: 'tee', size: [3, 6], pay: 1.45, look: { top: 0xf29ac0, leg: 0xfff8e0, hair: 0x8a5cd6, skin: 0xe2b08c }, say: 'Süß verkauf ich selbst. Von dir will ich das andere.' },
  { id: 'tauchi', isle: true, perk: { grow: 0.06 }, perkText: 'Algen-Tipp: Pflanzen wachsen 6 % schneller', name: 'Taucher Malte', like: 'pilz', mix: 'vanille', size: [3, 6], pay: 1.4, look: { top: 0x14181c, leg: 0x14181c, hair: 0xf2c14e, skin: 0xd9a57c }, say: 'Unter Wasser ist es still. Über Wasser hätte ich es auch gern so.' },
  { id: 'kapitaen', beach: true, perk: { slots: 1 }, perkText: 'Ein Auftrag mehr gleichzeitig', name: 'Tretboot-Kapitän Uwe', like: 'gold', mix: 'feuer', size: [4, 8], pay: 1.4, look: { top: 0xf6f1e4, leg: 0x23364f, hair: 0xcfc8b6, skin: 0xe2b08c }, say: 'Auf dem Wasser fragt keiner. Bring es an den Steg.' },
  { id: 'bruno', perk: { speed: 0.07 }, perkText: 'Lauftraining: du läufst 7 % schneller', name: 'Bruno', like: 'hof', mix: 'zit', size: [2, 4], pay: 1.1, park: true, look: { top: 0x7a5a3c, leg: 0x3d4b5c, hair: 0x4a3426, skin: 0xd9a57c }, say: 'Der Hund braucht Auslauf, ich brauch Entspannung.' },
  { id: 'lena', perk: { speed: 0.07 }, perkText: 'Lauftraining: du läufst 7 % schneller', name: 'Lena', like: 'purp', mix: 'minz', size: [2, 4], pay: 1.2, park: true, look: { top: 0xff6f91, leg: 0x1f1f24, hair: 0x5a3a22, skin: 0xf0c8a4 }, say: 'Nach dem Laufen genau das Richtige.' },
  { id: 'kim', perk: { discount: 0.1 }, perkText: '10 % Rabatt im Shop', name: 'Kim', like: 'hof', mix: 'feuer', size: [2, 5], pay: 1.0, via: 'suse', look: { top: 0x4fb4ff, leg: 0x34495e, hair: 0x15151a, skin: 0xe9c09c }, say: 'Suse sagt, du lieferst sogar in den Park?' },
  { id: 'prof', perk: { grow: 0.12 }, perkText: 'Anbau-Tipps: Pflanzen wachsen 12 % schneller', name: 'Prof. Ahn', like: 'gold', mix: 'honig', size: [2, 5], pay: 1.4, park: true, look: { top: 0x6b5a4a, leg: 0x3a3a3a, hair: 0xbdbdbd, skin: 0xe2b08c }, say: 'Rein zu Forschungszwecken, versteht sich.' },
  { id: 'vera', perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Vera', like: 'purp', mix: 'honig', size: [3, 6], pay: 1.25, via: 'kim', park: true, look: { top: 0xf2f2f2, leg: 0xc23b3b, hair: 0x2a6f6a, skin: 0xf3d0b0 }, say: 'Kim schwärmt von dir. Ich male besser damit.' },
  { id: 'graf', perk: { slots: 1 }, perkText: 'Ein Auftrag mehr gleichzeitig', name: 'Der Graf', like: 'gold', mix: 'feuer', size: [4, 8], pay: 1.5, via: 'doc', park: true, look: { top: 0x5a1f3a, leg: 0x1a1a1f, hair: 0x101014, skin: 0xe6c7b0 }, say: 'Der Doc bürgt für Sie. Enttäuschen Sie mich nicht.' },
  { id: 'hinnerk', perk: { tip: 0.08 }, perkText: '+8 % Trinkgeld auf alle Deals', name: 'Käpt’n Hinnerk', like: 'hof', mix: 'honig', size: [3, 6], pay: 1.25, harbor: true, look: { top: 0x1f3a5c, leg: 0x1a1f2a, hair: 0xe8e8e8, skin: 0xd9a57c }, say: 'Moin. Auf See braucht man was für die Nerven.' },
  { id: 'dana', perk: { speed: 0.07 }, perkText: 'Zeigt dir Abkürzungen: du läufst 7 % schneller', name: 'Dana', like: 'purp', mix: 'feuer', size: [3, 6], pay: 1.3, harbor: true, look: { top: 0xf2a23a, leg: 0x3a4a5a, hair: 0x2a1a12, skin: 0xb9855c }, say: 'Nach zwölf Stunden im Kran kommt das wie gerufen.' },
  { id: 'olli', perk: { discount: 0.1 }, perkText: '10 % Rabatt im Shop', name: 'Smutje Olli', like: 'gold', mix: 'minz', size: [3, 7], pay: 1.35, harbor: true, look: { top: 0xf2f2f2, leg: 0x2a2a2e, hair: 0xb04a2a, skin: 0xf0c8a4 }, say: 'Für die Kombüse. Rein zum Würzen, klar.' },
  { id: 'zoe', perk: { slots: 1 }, perkText: 'Ein Auftrag mehr gleichzeitig', name: 'DJ Zoe', like: 'gold', mix: 'feuer', size: [5, 9], pay: 1.5, via: 'dana', harbor: true, look: { top: 0xff3ea5, leg: 0x15151a, hair: 0x35e0d0, skin: 0xe9c09c }, say: 'Dana sagt, du versorgst den Hafen. Mein Club braucht Nachschub.' },
  { id: 'doc', perk: { fine: 1 }, perkText: 'Guter Anwalt: Strafen halbiert', name: 'Doc', like: 'gold', mix: 'minz', size: [3, 6], pay: 1.35, look: { top: 0xf2f2f2, leg: 0x3d4b5c, hair: 0x5a4632, skin: 0xe9c09c }, say: 'Diskretion ist alles. Verstanden?' },
];

// Welt-Geometrie (Meter). x nach rechts, z zur Kamera hin.
export const ROOM = { x0: -4, x1: 4, z0: -6, z1: 0, door: 0.8 };
export const STREET = { x0: -72, x1: 22, z0: 0.35, z1: 10.2, roadZ0: 3.2, roadZ1: 7.6 };
export const ROOM2 = { x0: 4.2, x1: 10.7, dz0: -4.3, dz1: -3.4 }; // Nebenzimmer rechts, Durchgang zwischen Spüle und Packtisch
export const POT_POS = [[-3.1, -5.1], [-1.7, -5.1], [-0.3, -5.1], [1.1, -5.1], [-3.1, -3.4], [-1.7, -3.4],
  [5.3, -5.1], [6.7, -5.1], [8.1, -5.1], [9.5, -5.1], [9.8, -3.3], [9.8, -1.6]];
export const MIXER = [3.2, -0.65];
export const SINK = [3.2, -5.2], TABLE = [3.15, -2.3], BED = [-2.9, -1.1];
export const SPOTS = [[-9, 1.6], [7.5, 1.4], [15, 2], [-15, 8.8], [3, 9], [-3.5, 2.1], [18, 8.9],
  [-11, 14], [-6, 20.3], [0.5, 16.5], [12.5, 20.6], [11.5, 12.8], // ab Index 7: Park
  [27, 3], [37, 6], [44.5, 13.5], [30, 17.5], [36.5, 11.8], [24, 7.5], // ab Index 12: Hafen
  [-30, 1.6], [-41, 8.9], [-52, 1.8], [-63, 8.8], [-40, 14.6], [-29, 21], [-36, 22.4], [-52, 15], [-66, 16], [-54, 28], [-67, 24], // ab Index 18: Weststadt
  [-12, 26], [6, 25.6], [16, 33.5], [-6, 34.5], [9, 41], [-15.5, 31.5], [-27, 30.2], [-38, 32], [-44, 29.6],
  [6.2, 47.6], [12.4, 46.2], [9.4, 50.6], [13.2, 49.2],
  [35, 23.6], [35.2, 30.8], [40.4, 26.2], [29.6, 25],
  [-24.3, -14.8], [-12.6, -15.2], [5.2, -9.7], [10.6, -15], [20.4, -9.6], [-16.5, -9.5]]; // ab Index 29: Strand + Promenade, ab 38: Möweninsel, ab 42: Rummelpier, ab 46: Nordviertel
export const HARBOR_SPOT = 12, WEST_SPOT = 18, BEACH_SPOT = 29, ISLE_SPOT = 38, FAIR_SPOT = 42, NORTH_SPOT = 46;
// Nordviertel (v6.0): hinter den Häusern, erreichbar durch zwei Gassen – Bahn, Markthalle, Café, Club, Nordplatz
export const ALLEYS = [[-24.4, 1.4], [19.6, 1.4]];   // [Mitte x, halbe Breite]
export const NORTH = { x0: -27, x1: 23, z0: -22.6, z1: -8.5, front: -16.4, rail: -12, plaza: [15.2, 23],
  hall: [-22, -10], cafe: [-7.4, 0.6], club: [3.4, 13.6], door: 1.7 };   // Räume: x-Bereich, Tür in der Mitte, z von −22,4 bis −16,6
export const CAFE = [-3.4, -19.3], WHOLE = [-16, -19.4], DANCE = [8.5, -18.4];
export const NBLOCKS = [[-21.6, -22.4, -18.4, -20.6], [-13.6, -22.4, -10.4, -20.6], [-18, -21.4, -14, -20.2], [-21.6, -18.9, -19.6, -17.6], [-12.4, -18.9, -10.4, -17.6],
  [-6.4, -21.4, -0.4, -20.2], [3.8, -22.4, 6.2, -21], [10.8, -21.6, 13.2, -20.4], [-0.6, -15.6, 3.4, -15.1]];
export const NCIRC = [[-6.2, -17.9, 0.5], [-0.6, -17.9, 0.5], [19.2, -19.4, 1.5], [16.4, -21.4, 0.45], [22, -21.4, 0.45], [22, -17.4, 0.45], [-8.7, -15.6, 0.3], [2, -8.9, 0.3], [14.4, -15.6, 0.3], [-20, -8.9, 0.3], [12, -8.9, 0.3]];
// Haltestellen der Kiezbahn: von jeder zu jeder
export const STOPS = [
  { id: 'home', name: 'Kiezstraße', icon: '🏠', at: [-8.4, 2.5] }, { id: 'north', name: 'Nordviertel', icon: '🚋', at: [1.4, -14.4] },
  { id: 'harbor', name: 'Hafen', icon: '⚓', at: [24.6, 2.2] }, { id: 'west', name: 'Marktplatz', icon: '⛲', at: [-34, 2.4] },
  { id: 'woods', name: 'Stadtwald', icon: '🌲', at: [-58.3, 8.9] }, { id: 'beach', name: 'Strand', icon: '🏖️', at: [2.8, 25.2] }];
// Sitzbänke [x, z, Blickrichtung]: Lehne hinten (0 = Blick zur Kamera)
export const BENCHES = [[-5, 13.9, Math.PI], [4, 13.9, Math.PI], [-10, 19.2, Math.PI], [9.5, 21.4, Math.PI], [17, -17.2, 0], [21, -17, 0], [-38, 11.4, 0], [-31.8, 22.8, Math.PI]];
// Orte zum Entdecken: Bereich [x0, z0, x1, z1] und Finderlohn
export const PLACES = [
  { id: 'park', name: 'Stadtpark', icon: '🌳', box: [-16, 11.8, 16, 22], pay: 10 }, { id: 'harbor', name: 'Hafen', icon: '⚓', box: [23, 0, 46, 20], pay: 15 },
  { id: 'plaza', name: 'Marktplatz', icon: '⛲', box: [-46, 10.6, -25.5, 24], pay: 15 }, { id: 'woods', name: 'Stadtwald', icon: '🌲', box: [-72, 11, -47, 31], pay: 20 },
  { id: 'beach', name: 'Südstrand', icon: '🏖️', box: [-20, 24.4, 21, 36], pay: 15 }, { id: 'isle', name: 'Möweninsel', icon: '🏝️', box: [3, 45, 15.5, 52], pay: 30 },
  { id: 'fair', name: 'Rummelpier', icon: '🎡', box: [28, 21, 42, 33], pay: 25 }, { id: 'north', name: 'Nordviertel', icon: '🚋', box: [-27, -16.2, 23, -8.5], pay: 25 },
  { id: 'hall', name: 'Markthalle', icon: '🧺', box: [-22, -22.4, -10, -16.8], pay: 10 }, { id: 'cafe', name: 'Café Milchschaum', icon: '☕', box: [-7.4, -22.4, 0.6, -16.8], pay: 10 },
  { id: 'club', name: 'Club Kellerlicht', icon: '🪩', box: [3.4, -22.4, 13.6, -16.8], pay: 10 }, { id: 'nplaza', name: 'Nordplatz', icon: '🗿', box: [15.2, -22.4, 23, -16.6], pay: 10 }];
// Rummelpier (v3.5): Holzpier südlich vom Hafen mit Riesenrad, Karussell und Buden
export const FAIR = { x0: 28, x1: 42, z0: 20.6, z1: 33, gx: 35, gate: 1.6, wheel: [38.6, 30.6, 1.5], caro: [31.6, 29, 1.9], booth: [30.5, 23.3] };
export const FCIRC = [FAIR.wheel, FAIR.caro];
export const FBLOCKS = [[29, 21.2, 32, 22.5], [38, 21.2, 41, 22.5]];
// Südufer (v2.5): Park-Südtor → Strand mit Steg, Promenade nach Westen bis in den Stadtwald
export const BEACH = { x0: -20, x1: 21, z0: 24.2, z1: 36, gate: 1.3, pier: [8, 36, 10, 44.6], prom: [-46, 28.6, -20, 33] };
// Möweninsel (v2.8): am Ende des Stegs – Strandbar, Leuchtturm, Palmen
export const ISLE = { x0: 3, x1: 15.5, z0: 44.2, z1: 52, bar: [3.6, 44.6, 7.0, 45.9], tower: [13.4, 51.0, 0.95] };
export const PALMS = [[14.6, 45.2], [4.2, 51.0], [8.2, 51.5], [11.6, 44.9]];
export const ICIRC = [[ISLE.tower[0], ISLE.tower[1], ISLE.tower[2]], ...PALMS.map(([x, z]) => [x, z, 0.25])];
export const UMBRELLAS = [[-14, 29], [-8, 31.5], [-2.5, 28.6], [4, 31.8], [12, 29.2], [17.5, 31.4]];
export const BCIRC = UMBRELLAS.map(([x, z]) => [x, z, 0.22]);
export const BBLOCKS = [[13.5, 24.4, 17.5, 26.2], [-19.6, 33.6, -18.2, 35], [-4.6, 24.6, -0.1 - 1.3, 24.9]]; // Kiosk, Wachturm, Fahrradständer
// Weststadt (v2.4): Straße bis x −72, südlich davon Marktplatz und Stadtwald mit See
export const PLAZA = { x0: -46, x1: -25.5, z0: 10.2, z1: 24, fountain: [-35, 17, 1.7] };
export const STALLS = [[-43.5, 11.6, -40.8, 13], [-31.5, 11.6, -28.8, 13], [-44.5, 20.6, -41.8, 22]];
export const WOODS = { x0: -72, x1: -46, z0: 10.2, z1: 31, lake: [-60, 23, 4.2], hut: [-71, 26.5, -68, 29], fire: [-63.5, 14.2, 0.55] };
// Hafen östlich der Straße: Container als Hindernisse [x0, z0, x1, z1], Bande läuft THUG_ROUTE ab
export const HARBOR = { x0: 22, x1: 46, z0: 0.35, z1: 20 };
export const HBLOCKS = [[30, 8, 35, 10.4], [39, 13.5, 41.4, 18.5], [25, 13, 27.4, 18], [33, 14, 38, 16.4], [22, 10.6, 26.3, 11.2], [43, 9, 44, 10], [43, 17, 44, 18]];
export const THUG_ROUTE = [[26, 5], [42, 5], [42, 12.5], [28, 12.5]];
export const PARK_SPOT = 7;
// Park hinter der Hecke: Tor in der Mitte, Teich und Bäume als runde Hindernisse [x, z, r]
export const PARK = { x0: -16, x1: 16, z0: 11.6, z1: 22, gate: 1.7 };
export const POND = [6.5, 16.8, 3.1];
// Schrebergarten westlich des Parks: Beete im Freien (Topf-Index ab 100), Regentonne zum Füllen
export const GARDEN = { x0: -22, x1: -17, z0: 11.4, z1: 16.6, gx: -19.5, gate: 1.0, shed: [-21.95, 15.9, -20.75, 16.6], barrel: [-19.9, 16.15] };
export const PLOTS = [[-20.9, 12.5], [-18.2, 12.5], [-20.9, 14.65], [-18.2, 14.65]];
export const WOOD_TREES = (() => {
  let a = 77; const r = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296), W = WOODS, out = [];
  const keep = [...SPOTS.slice(WEST_SPOT), [W.fire[0], W.fire[1]]];
  for (let n = 0; n < 400 && out.length < 30; n++) {
    const x = W.x0 + 1 + r() * (W.x1 - W.x0 - 2), z = W.z0 + 1.6 + r() * (W.z1 - W.z0 - 2.4);
    if (Math.hypot(x - W.lake[0], z - W.lake[1]) < W.lake[2] + 1.3) continue;
    if (Math.abs(x + 58.3) < 1.7 && z < 18.5) continue;                       // Waldweg
    if (x < W.hut[2] + 1.2 && z > W.hut[1] - 1.4) continue;
    if (x > -51.5 && z > 27.6) continue;                                      // Zugang zur Promenade
    if (keep.some((q) => Math.hypot(x - q[0], z - q[1]) < 2.4) || out.some((q) => Math.hypot(x - q[0], z - q[1]) < 2.3)) continue;
    out.push([+x.toFixed(2), +z.toFixed(2)]);
  }
  return out;
})();
export const WCIRC = [PLAZA.fountain, WOODS.lake, WOODS.fire, ...WOOD_TREES.map(([x, z]) => [x, z, 0.45])];
export const WBLOCKS = [...STALLS, WOODS.hut];
export const potPos = (i) => (i >= 100 ? PLOTS[i - 100] : POT_POS[i]);
export const PARK_TREES = [[-14.5, 12.6], [-13.8, 20.8], [-8.5, 17], [-2.8, 13.2], [14.6, 15.2], [14.2, 21], [3, 21.2], [-4.5, 21.3]];
export const CIRCLES = [POND, ...PARK_TREES.map(([x, z]) => [x, z, 0.45]), [-9, 12.3, 0.7], [1.5, 19.2, 0.7]];
// Hindernisse als Rechtecke [x0, z0, x1, z1]
export const BLOCKS = [
  [2.3, -5.9, 4, -4.6],   // Spüle
  [2.4, -3.1, 4, -1.5],   // Packtisch
  [-4, -2.0, -1.9, -0.2], // Bett
];
export const COP_ROUTE = [[-20, 1.8], [20, 1.8], [20, 8.9], [-20, 8.9]];
export const COP_WEST = [[-66, 1.8], [-27, 1.8], [-27, 8.9], [-66, 8.9]];   // Streife in der Weststadt

// Tagesereignisse (ab Tag 3 zufällig). Faktoren greifen in sim.js über sim.evf(k).
export const EVENTS = {
  fest:   { name: 'Straßenfest', icon: '🎉', text: 'Doppelt so viele Anfragen, Kunden zahlen 20 % mehr', w: 2, order: 0.5, pay: 1.2 },
  razzia: { name: 'Großkontrolle', icon: '🚓', text: 'Eine zusätzliche Streife, alle sind schneller unterwegs', w: 2, cops: 1, copSpeed: 1.35 },
  regen:  { name: 'Regentag', icon: '🌧', text: 'Erde trocknet nur halb so schnell, aber weniger Anfragen', w: 2, drain: 0.5, order: 1.4 },
  hitze:  { name: 'Hitzewelle', icon: '☀️', text: 'Erde trocknet viel schneller, Kunden zahlen 10 % mehr', w: 2, drain: 1.6, pay: 1.1 },
  markt:  { name: 'Sonderangebot', icon: '🏷', text: 'Alles im Shop 20 % günstiger', w: 2, discount: 0.2 },
};
export const EVENT_NONE_W = 5; // Gewicht für einen ganz normalen Tag

// Ziele der Reihe nach: get(S) liefert [Stand, Ziel]. Belohnung wird automatisch gutgeschrieben.
const known = (S, f = () => true) => PEOPLE.filter((p) => S.s.cust[p.id].known && f(p, S.s.cust[p.id])).length;
export const QUESTS = [
  { text: 'Schließe deinen ersten Deal ab', get: (S) => [S.s.stat.deals, 1], rw: { money: 20 } },
  { text: 'Gewinne 3 Kontakte (Proben an Passanten mit „?“)', get: (S) => [known(S), 3], rw: { seeds: 3, baggies: 10 } },
  { text: 'Verdiene insgesamt 300 €', get: (S) => [S.s.stat.earned, 300], rw: { money: 40 } },
  { text: 'Kauf den Mischtisch und stelle 5 g Mischung her', get: (S) => [S.s.stat.mixed, 5], rw: { ing: 5 } },
  { text: 'Besitze 6 Töpfe', get: (S) => [S.s.pots.length, 6], rw: { fert: 5 } },
  { text: 'Mach einen Kunden zum Freund (🎁 im Handy)', get: (S) => [known(S, (p, c) => c.rel >= BAL.friend), 1], rw: { money: 80 } },
  { text: 'Stell jemanden ins Team ein', get: (S) => [Object.keys(S.s.crew).length, 1], rw: { money: 100 } },
  { text: 'Gewinne 2 Kunden im Park', get: (S) => [known(S, (p) => p.park), 2], rw: { seeds: 4, money: 60 } },
  { text: 'Verdiene insgesamt 2.500 €', get: (S) => [S.s.stat.earned, 2500], rw: { money: 200 } },
  { text: 'Baue das Nebenzimmer', get: (S) => [S.s.ups.room2 ? 1 : 0, 1], rw: { fert: 10, baggies: 30 } },
  { text: 'Ernte Goldrausch OG', get: (S) => [S.s.seen.gold ? 1 : 0, 1], rw: { money: 300 } },
  { text: 'Habe 5 Freunde', get: (S) => [known(S, (p, c) => c.rel >= BAL.friend), 5], rw: { money: 500 } },
  { text: 'Besitze 12 Töpfe und ein volles Team', get: (S) => [S.s.pots.length + Object.keys(S.s.crew).length, 15], rw: { money: 600 } },
  { text: 'Gewinne 2 Kunden am Hafen (ganz im Osten)', get: (S) => [known(S, (p) => p.harbor), 2], rw: { money: 400 } },
  { text: 'Übernimm den Hafen: Einfluss 100 %', get: (S) => [S.s.turf, 100], rw: { money: 1000 } },
  { text: 'Kenne alle Leute im Kiez', get: (S) => [known(S), PEOPLE.length], rw: { money: 800 } },
  { text: 'Kaufe einen Laden im Kiez (Shop, ab Rang 4)', get: (S) => [S.s.ups.spaeti ? 1 : 0, 1], rw: { money: 500 } },
  { text: 'Verdiene insgesamt 50.000 € – werde Krautbaron', get: (S) => [S.s.stat.earned, 50000], rw: { money: 2000 } },
];
