// Mega-Formen: drei Endformen je Kreatur (eine je Pfad). A = Pfad 1 (Kampf), B = Pfad 2 (Kontrolle/Unterstützung), C = Pfad 3 (Präzision/Spezial).
// Freischaltung im Run: Stufe 5 auf dem Pfad + BAL.mega.kills Besiegte mit dieser Kreatur + Charakter-Level BAL.mega.lvl.
import { CREATURES } from './creatures.js';
import { FUSIONS } from './fusions.js';

export const MEGA_KIND = [
  { id: 'A', name: 'Zorn', desc: 'Rohe Gewalt: viel mehr Schaden, Fläche und Durchschlag.', atk: 'Zornschlag', atkDesc: 'alle 6 s eine gewaltige Explosion am stärksten Gegner' },
  { id: 'B', name: 'Bann', desc: 'Kontrolle: verlangsamt, betäubt und stärkt Verbündete in der Nähe.', atk: 'Bannkreis', atkDesc: 'alle 8 s ein Bann, der alle Gegner in Reichweite betäubt' },
  { id: 'C', name: 'Klinge', desc: 'Präzision: kritische Treffer, Tempo und Bossjagd.', atk: 'Klingensturm', atkDesc: 'alle 5 s kritische Klingen auf die 6 stärksten Gegner' },
];
// Eigene Namen für besondere Mega-Formen (sonst „Mega-<Name der Stufe 5>“)
const NAMES = {
  kitsune: ['Amaterasu-Kitsune', 'Seelenkönigin', 'Schattenkaiserin'],
  tiger: ['Raijin-Tiger', 'Gewitterfürst', 'Blitzreißer'],
  turtle: ['Genbu, Weltenpanzer', 'Gezeitenwächter', 'Titanenschild'],
  phoenix: ['Sonnengott-Phönix', 'Ewige Flamme', 'Aschenkaiser'],
  kirin: ['Himmelskirin', 'Segenskirin', 'Lichtspeer-Kirin'],
};
// Mega-Fusionen (Vision P11): Fusion mit Stufe 5 → gleiche drei Arten, eigener Name, stärkerer Bonus (stats.js)
const FUSE_NAMES = { solfox: 'Sonnenkaiser-Fuchs', thunderwolf: 'Sturmgott-Drachenwolf', bastion: 'Weltenberg', luckdeer: 'Goldener Glückshirsch', nightblade: 'Mondsichel-Klinge',
  aurora: 'Nordlicht-Phönix', hydra: 'Ur-Hydra', tengu: 'Tengu-König', cosmofox: 'Sternenmeer-Fuchs', riverdragon: 'Ryūjin, Flussgott', sunkirin: 'Morgenröte-Kirin', templeguard: 'Tempelgott',
  goldkettle: 'Bunbuku-Gottkessel', nightfrost: 'Polarnacht-Hase', forestgod: 'Uralter Waldgott', ryugu: 'Ryūgū-Drachenkönig', wispfox: 'Sternenschwarm-Fuchs', venomqueen: 'Kaiserin der Fäden',
  dreamstar: 'Kosmischer Traumfürst', stormsickle: 'Taifun-Sichelgott', reapwind: 'Schnitter des Windes', snowcrane: 'Kranich des ewigen Winters', lifecrane: 'Unsterblicher Ahnenkranich',
  isleback: 'Welteninsel-Wels', emberdaruma: 'Sonnenglut-Daruma', lavabull: 'Vulkangott-Stier' };
export const megaId = (cid, p) => cid + ':' + p;
export function megaDef(cid, p) {
  const d = CREATURES[cid]; if (!d) return null;
  if (d.fusion) return { id: megaId(cid, p), cid, p, kind: MEGA_KIND[p], fusion: true, name: (FUSE_NAMES[cid] || 'Mega-' + d.name) + ' · ' + MEGA_KIND[p].name, desc: 'Mega-Fusion – ' + MEGA_KIND[p].desc + ' Spezial: ' + MEGA_KIND[p].atk + '.' };
  const path = d.paths[p], name = NAMES[cid]?.[p] || 'Mega-' + path.tiers[4].name;
  return { id: megaId(cid, p), cid, p, kind: MEGA_KIND[p], name, desc: MEGA_KIND[p].desc + ' Spezial: ' + MEGA_KIND[p].atk + ' – ' + MEGA_KIND[p].atkDesc + '.' };
}
export const ALL_MEGAS = () => [...Object.values(CREATURES).filter(d => !d.fusion), ...FUSIONS.map(f => CREATURES[f.id])].flatMap(d => [0, 1, 2].map(p => megaDef(d.id, p)));
